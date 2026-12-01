process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret";
process.env.JWT_EXPIRES_IN = "1h";

const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert");
const request = require("supertest");
const { startTestDb, stopTestDb, clearTestDb } = require("./helpers/testDb");

let app;

const registerAndLogin = async (role, username) => {
  const res = await request(app)
    .post("/api/auth/register")
    .send({ name: username, username, password: "secreta123", role });

  return res.body.data.token;
};

const loginAsAdmin = async () => {
  const User = require("../src/models/User");
  await User.create({
    name: "Administrador",
    username: "admin",
    password: "secreta123",
    role: "ADMIN"
  });

  const res = await request(app)
    .post("/api/auth/login")
    .send({ username: "admin", password: "secreta123" });

  return res.body.data.token;
};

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

test("una ruta protegida sin token devuelve 401", async () => {
  const res = await request(app).get("/api/users");
  assert.equal(res.status, 401);
});

test("un estudiante no puede crear un campo formativo (403)", async () => {
  const token = await registerAndLogin("STUDENT", "alumno");

  const res = await request(app)
    .post("/api/educational-fields")
    .set("Authorization", `Bearer ${token}`)
    .send({ name: "Matemáticas" });

  assert.equal(res.status, 403);
});

test("un maestro puede crear un campo formativo (201)", async () => {
  const token = await registerAndLogin("TEACHER", "maestro");

  const res = await request(app)
    .post("/api/educational-fields")
    .set("Authorization", `Bearer ${token}`)
    .send({ name: "Matemáticas", description: "Números y operaciones" });

  assert.equal(res.status, 201);
});

test("un estudiante no puede crear usuarios (403)", async () => {
  const token = await registerAndLogin("STUDENT", "alumno");

  const res = await request(app)
    .post("/api/users")
    .set("Authorization", `Bearer ${token}`)
    .send({ name: "Otro", username: "otro", password: "x", role: "STUDENT" });

  assert.equal(res.status, 403);
});

test("un administrador puede crear usuarios (201)", async () => {
  const token = await loginAsAdmin();

  const res = await request(app)
    .post("/api/users")
    .set("Authorization", `Bearer ${token}`)
    .send({ name: "Otro", username: "otro", password: "x", role: "STUDENT" });

  assert.equal(res.status, 201);
});

test("cualquier persona autenticada puede leer contenido", async () => {
  const token = await registerAndLogin("STUDENT", "alumno");

  const res = await request(app)
    .get("/api/projects")
    .set("Authorization", `Bearer ${token}`);

  assert.equal(res.status, 200);
});
