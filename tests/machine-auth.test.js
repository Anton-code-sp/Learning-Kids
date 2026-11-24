process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret";
process.env.JWT_EXPIRES_IN = "1h";
process.env.SERVICE_API_KEYS = "service-key-1=backend";
process.env.ROBOT_DEVICE_TOKENS = "device-key-1=robot-aula-1";

const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert");
const request = require("supertest");
const mongoose = require("mongoose");
const { startTestDb, stopTestDb, clearTestDb } = require("./helpers/testDb");

let app;

const serviceGet = (path) =>
  request(app).get(path).set("x-api-key", "service-key-1");

const devicePost = (path) =>
  request(app).post(path).set("x-device-token", "device-key-1");

const deviceGet = (path) =>
  request(app).get(path).set("x-device-token", "device-key-1");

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

test("un servicio con API key válida puede leer contenido", async () => {
  const res = await serviceGet("/api/projects");
  assert.equal(res.status, 200);
});

test("una API key inválida devuelve 401", async () => {
  const res = await request(app).get("/api/projects").set("x-api-key", "mala");
  assert.equal(res.status, 401);
});

test("el robot con token válido ejecuta un comando permitido", async () => {
  const res = await devicePost("/api/robot/commands").send({ action: "AVANZAR" });

  assert.equal(res.status, 200);
  assert.equal(res.body.data.action, "AVANZAR");
  assert.equal(res.body.data.deviceId, "robot-aula-1");
});

test("el comando aceptado queda registrado para auditoría", async () => {
  await devicePost("/api/robot/commands").send({ action: "DETENER" });

  const count = await mongoose.connection
    .collection("robotcommands")
    .countDocuments({ deviceId: "robot-aula-1" });

  assert.equal(count, 1);
});

test("un comando fuera de la lista blanca devuelve 400", async () => {
  const res = await devicePost("/api/robot/commands").send({ action: "VOLAR" });

  assert.equal(res.status, 400);
  assert.ok(res.body.allowed.includes("AVANZAR"));
});

test("un token de dispositivo inválido devuelve 401", async () => {
  const res = await request(app)
    .post("/api/robot/commands")
    .set("x-device-token", "malo")
    .send({ action: "AVANZAR" });

  assert.equal(res.status, 401);
});

test("una persona no puede ejecutar comandos del robot", async () => {
  const registration = await request(app)
    .post("/api/auth/register")
    .send({ name: "Ana", username: "ana", password: "secreta123", role: "STUDENT" });

  const token = registration.body.data.token;

  const res = await request(app)
    .post("/api/robot/commands")
    .set("Authorization", `Bearer ${token}`)
    .send({ action: "AVANZAR" });

  assert.equal(res.status, 403);
});

test("un servicio no puede ejecutar comandos del robot", async () => {
  const res = await request(app)
    .post("/api/robot/commands")
    .set("x-api-key", "service-key-1")
    .send({ action: "AVANZAR" });

  assert.equal(res.status, 403);
});

test("el robot no puede leer usuarios", async () => {
  const res = await deviceGet("/api/users");
  assert.equal(res.status, 403);
});

test("el robot obtiene su estado", async () => {
  const res = await deviceGet("/api/robot/state");

  assert.equal(res.status, 200);
  assert.equal(res.body.data.deviceId, "robot-aula-1");
  assert.ok(res.body.data.allowedActions.includes("AVANZAR"));
});

test("sin credenciales devuelve 401", async () => {
  const res = await request(app).get("/api/projects");
  assert.equal(res.status, 401);
});
