process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret";
process.env.JWT_EXPIRES_IN = "1h";

const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert");
const request = require("supertest");
const mongoose = require("mongoose");
const { startTestDb, stopTestDb, clearTestDb } = require("./helpers/testDb");

let app;

const registerAna = (overrides = {}) =>
  request(app)
    .post("/api/auth/register")
    .send({
      name: "Ana Alumna",
      username: "ana",
      password: "secreta123",
      role: "STUDENT",
      ...overrides
    });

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

test("registro crea el usuario y devuelve un token", async () => {
  const res = await registerAna();

  assert.equal(res.status, 201);
  assert.ok(res.body.data.token);
  assert.equal(res.body.data.user.username, "ana");
  assert.equal(res.body.data.user.password, undefined);
});

test("la contraseña se guarda hasheada en la base de datos", async () => {
  await registerAna();

  const raw = await mongoose.connection.collection("users").findOne({ username: "ana" });

  assert.ok(raw.password);
  assert.notEqual(raw.password, "secreta123");
  assert.match(raw.password, /^\$2/);
});

test("login con credenciales correctas devuelve un token", async () => {
  await registerAna();

  const res = await request(app)
    .post("/api/auth/login")
    .send({ username: "ana", password: "secreta123" });

  assert.equal(res.status, 200);
  assert.ok(res.body.data.token);
  assert.equal(res.body.data.user.username, "ana");
});

test("login con contraseña incorrecta devuelve 401", async () => {
  await registerAna();

  const res = await request(app)
    .post("/api/auth/login")
    .send({ username: "ana", password: "incorrecta" });

  assert.equal(res.status, 401);
});

test("login con usuario inexistente devuelve 401", async () => {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ username: "nadie", password: "secreta123" });

  assert.equal(res.status, 401);
});

test("GET /api/auth/me sin token devuelve 401", async () => {
  const res = await request(app).get("/api/auth/me");
  assert.equal(res.status, 401);
});

test("GET /api/auth/me con token devuelve el perfil", async () => {
  const registration = await registerAna();
  const token = registration.body.data.token;

  const res = await request(app)
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${token}`);

  assert.equal(res.status, 200);
  assert.equal(res.body.data.username, "ana");
  assert.equal(res.body.data.password, undefined);
});

test("el registro rechaza el rol ADMIN", async () => {
  const res = await registerAna({ role: "ADMIN" });
  assert.equal(res.status, 400);
});

test("el registro rechaza un username duplicado", async () => {
  await registerAna();
  const res = await registerAna();
  assert.equal(res.status, 400);
});
