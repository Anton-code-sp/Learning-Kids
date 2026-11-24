process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret";
process.env.JWT_EXPIRES_IN = "1h";

const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert");
const request = require("supertest");
const { startTestDb, stopTestDb, clearTestDb } = require("./helpers/testDb");

let app;
let adminToken;

before(async () => {
  await startTestDb();
  app = require("../src/app");
});

after(async () => {
  await stopTestDb();
});

beforeEach(async () => {
  await clearTestDb();

  // Crea un administrador de apoyo para poder usar las rutas protegidas.
  const User = require("../src/models/User");
  await User.create({
    name: "Administrador",
    username: "admin",
    password: "secreta123",
    role: "ADMIN"
  });

  const login = await request(app)
    .post("/api/auth/login")
    .send({ username: "admin", password: "secreta123" });

  adminToken = login.body.data.token;
});

const auth = (req) => req.set("Authorization", `Bearer ${adminToken}`);

test("GET /api/users responde 200 con la lista de usuarios", async () => {
  const res = await auth(request(app).get("/api/users"));
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body.data));
});

test("POST /api/users crea un usuario y responde 201", async () => {
  const res = await auth(request(app).post("/api/users")).send({
    name: "Ana",
    username: "ana",
    password: "secreta",
    role: "STUDENT"
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.data.username, "ana");
});

test("GET /api/tutors responde 200 con la lista de tutores", async () => {
  const res = await auth(request(app).get("/api/tutors"));
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body.data));
});

test("GET /api/educational-fields responde 200 con la lista de campos", async () => {
  const res = await auth(request(app).get("/api/educational-fields"));
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body.data));
});
