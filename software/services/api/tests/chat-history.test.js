process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret";

const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert");
const request = require("supertest");
const { startTestDb, stopTestDb, clearTestDb } = require("./helpers/testDb");
const ai = require("../src/services/ai.services");

let app;
let calls;
before(async () => { await startTestDb(); app = require("../src/app"); });
after(stopTestDb);
beforeEach(async () => {
  calls = [];
  // Louz de prueba: responde con la pregunta y recuerda qué historial recibió.
  ai.generateAnswer = async (question, history, options) => {
    calls.push({ question, history, options });
    return `Respuesta a: ${question}`;
  };
  await clearTestDb();
});

const register = async (role, username) =>
  (await request(app).post("/api/auth/register").send({ name: username, username, password: "secreta123", role })).body.data.token;
const call = (method, url, token, body) =>
  request(app)[method](url).set("Authorization", `Bearer ${token}`).send(body);

test("la conversación se guarda y Louz recibe el historial guardado", async () => {
  const ana = await register("STUDENT", "ana");

  const first = await call("post", "/api/chat-messages/ask", ana, { message: "¿Qué es la lluvia?" });
  assert.equal(first.status, 200);
  const { chatId } = first.body;
  assert.ok(chatId);

  const second = await call("post", "/api/chat-messages/ask", ana, { message: "¿Y el granizo?", chatId, history: [{ role: "user", content: "inventado" }] });
  assert.equal(second.body.chatId, chatId);
  // El historial sale de la base, no del cliente.
  assert.deepEqual(calls[1].history.map((t) => t.role), ["user", "assistant"]);
  assert.equal(calls[1].history[0].content, "¿Qué es la lluvia?");

  const list = await call("get", "/api/chats", ana);
  assert.equal(list.body.data.length, 1);
  assert.equal(list.body.data[0].title, "¿Qué es la lluvia?");

  const messages = await call("get", `/api/chats/${chatId}/messages`, ana);
  assert.deepEqual(messages.body.data.map((m) => m.role), ["STUDENT", "AI", "STUDENT", "AI"]);
});

test("nadie ve ni borra las conversaciones de otro", async () => {
  const ana = await register("STUDENT", "ana");
  const beto = await register("STUDENT", "beto");
  const { chatId } = (await call("post", "/api/chat-messages/ask", ana, { message: "Hola" })).body;

  assert.equal((await call("get", "/api/chats", beto)).body.data.length, 0);
  assert.equal((await call("get", "/api/chat-messages", beto)).body.data.length, 0);
  assert.equal((await call("get", `/api/chats/${chatId}`, beto)).status, 404);
  assert.equal((await call("get", `/api/chats/${chatId}/messages`, beto)).status, 404);
  assert.equal((await call("delete", `/api/chats/${chatId}`, beto)).status, 404);
  assert.equal((await call("post", "/api/chat-messages/ask", beto, { message: "Hola", chatId })).status, 404);
  assert.equal((await call("post", "/api/chat-messages", beto, { chatId, role: "AI", content: "x" })).status, 403);

  assert.equal((await call("delete", `/api/chats/${chatId}`, ana)).status, 200);
  assert.equal((await call("get", "/api/chat-messages", ana)).body.data.length, 0);
});

test("si la IA falla no se guarda una conversación vacía", async () => {
  const ana = await register("STUDENT", "ana");
  ai.generateAnswer = async () => { const e = new Error("sin clave"); e.code = "AI_KEY_MISSING"; throw e; };
  assert.equal((await call("post", "/api/chat-messages/ask", ana, { message: "Hola" })).status, 503);
  assert.equal((await call("get", "/api/chats", ana)).body.data.length, 0);
});
