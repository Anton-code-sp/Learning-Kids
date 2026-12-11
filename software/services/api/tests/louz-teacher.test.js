process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret";

const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert");
const request = require("supertest");
const { startTestDb, stopTestDb, clearTestDb } = require("./helpers/testDb");

let app;
before(async () => { await startTestDb(); app = require("../src/app"); });
after(stopTestDb);
beforeEach(() => { delete process.env.OPENROUTER_API_KEY; return clearTestDb(); });

const register = async (role, username) =>
  (await request(app).post("/api/auth/register").send({ name: username, username, password: "secreta123", role })).body.data;
const call = (method, url, token, body) =>
  request(app)[method](url).set("Authorization", `Bearer ${token}`).send(body);

test("Louz arma el contexto del docente con temas, material y actividades", async () => {
  const { buildProjectContext } = require("../src/services/louzContext");
  const teacher = await register("TEACHER", "profe");
  const create = async (url, body) => (await call("post", url, teacher.token, body)).body.data;
  const field = await create("/api/educational-fields", { name: "Ciencias" });
  const project = await create("/api/projects", { name: "Agua", grade: "6", educationalFieldId: field._id, teacherId: teacher.user._id });
  const topic = await create("/api/topics", { name: "Ciclo del agua", projectId: project._id });
  await create("/api/educational-resources", { title: "Lectura de la gota", description: "La gota se evapora con el Sol.", type: "LINK", url: "/material/gota.html", teacherId: teacher.user._id, projectId: project._id, topicId: topic._id });
  const quiz = await create("/api/tests", { name: "Quiz", projectId: project._id, topicId: topic._id, teacherId: teacher.user._id });
  await create("/api/questions", { testId: quiz._id, question: "¿Qué hace el Sol?", type: "OPEN", points: 1 });

  const context = await buildProjectContext(project._id);
  assert.equal(context.name, "Agua");
  for (const part of ["Ciclo del agua", "Lectura de la gota", "La gota se evapora con el Sol.", "Quiz", "¿Qué hace el Sol? (abierta)"]) {
    assert.ok(context.text.includes(part), `falta "${part}" en el contexto`);
  }
  assert.equal(await buildProjectContext("no-es-id"), null);
});

test("el docente con un proyecto inexistente recibe 404; sin clave de IA, 503", async () => {
  const teacher = await register("TEACHER", "profe");
  const missing = "64b000000000000000000000";
  assert.equal((await call("post", "/api/chat-messages/ask", teacher.token, { message: "Adapta", projectId: missing })).status, 404);
  assert.equal((await call("post", "/api/chat-messages/ask", teacher.token, { message: "Adapta" })).status, 503);
});
