process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret";
process.env.JWT_EXPIRES_IN = "1h";
process.env.SERVICE_API_KEYS = "service-key-1=backend";
process.env.ROBOT_DEVICE_TOKENS = "device-key-1=robot-aula-1";

const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert");
const request = require("supertest");
const { startTestDb, stopTestDb, clearTestDb } = require("./helpers/testDb");

let app;

const devicePost = (path) =>
  request(app).post(path).set("x-device-token", "device-key-1");

before(async () => {
  await startTestDb();
  app = require("../src/app");
});

after(async () => {
  await stopTestDb();
});

beforeEach(async () => {
  await clearTestDb();
});

test("el robot consulta con texto y recibe el contrato de audio", async () => {
  const res = await devicePost("/api/robot/ask").send({
    question: "¿Qué es la fotosíntesis?"
  });

  assert.equal(res.status, 200);
  assert.equal(res.body.data.transcript, "¿Qué es la fotosíntesis?");
  assert.ok(res.body.data.answer);
  assert.equal(res.body.data.action, null);
  assert.equal(res.body.data.stub, true);
});

test("la respuesta incluye audio WAV reproducible en base64", async () => {
  const res = await devicePost("/api/robot/ask").send({ question: "Hola" });

  const { audio } = res.body.data;
  assert.equal(audio.encoding, "base64");
  assert.equal(audio.format, "wav");

  const buffer = Buffer.from(audio.data, "base64");
  assert.equal(buffer.slice(0, 4).toString(), "RIFF");
});

test("el robot puede enviar un archivo de audio", async () => {
  const res = await devicePost("/api/robot/ask").attach(
    "audio",
    Buffer.from("audio de prueba"),
    { filename: "pregunta.wav", contentType: "audio/wav" }
  );

  assert.equal(res.status, 200);
  assert.ok(res.body.data.transcript);
  assert.ok(res.body.data.answer);
});

test("sin audio ni pregunta devuelve 400", async () => {
  const res = await devicePost("/api/robot/ask").send({});
  assert.equal(res.status, 400);
});

test("una persona no puede usar el audio del robot", async () => {
  const registration = await request(app)
    .post("/api/auth/register")
    .send({ name: "Ana", username: "ana", password: "secreta123", role: "STUDENT" });

  const res = await request(app)
    .post("/api/robot/ask")
    .set("Authorization", `Bearer ${registration.body.data.token}`)
    .send({ question: "Hola" });

  assert.equal(res.status, 403);
});

test("un servicio no puede usar el audio del robot", async () => {
  const res = await request(app)
    .post("/api/robot/ask")
    .set("x-api-key", "service-key-1")
    .send({ question: "Hola" });

  assert.equal(res.status, 403);
});

test("un dispositivo con token inválido recibe 401", async () => {
  const res = await request(app)
    .post("/api/robot/ask")
    .set("x-device-token", "malo")
    .send({ question: "Hola" });

  assert.equal(res.status, 401);
});
