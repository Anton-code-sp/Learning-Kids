process.env.NODE_ENV = "test";

const { test, before } = require("node:test");
const assert = require("node:assert");
const request = require("supertest");

let app;

before(() => {
  app = require("../src/app");
});

test("un JSON malformado devuelve 400 en formato JSON", async () => {
  const res = await request(app)
    .post("/api/users")
    .set("Content-Type", "application/json")
    .send('{"name": "roto"');

  assert.equal(res.status, 400);
  assert.match(res.headers["content-type"], /application\/json/);
  assert.ok(res.body.message);
});

test("un origen permitido recibe la cabecera CORS", async () => {
  process.env.CORS_ORIGINS = "http://localhost:5173";

  const res = await request(app)
    .get("/api/health")
    .set("Origin", "http://localhost:5173");

  assert.equal(res.headers["access-control-allow-origin"], "http://localhost:5173");
});

test("el preflight responde 204 con CORS", async () => {
  process.env.CORS_ORIGINS = "http://localhost:5173";

  const res = await request(app)
    .options("/api/health")
    .set("Origin", "http://localhost:5173")
    .set("Access-Control-Request-Method", "GET");

  assert.equal(res.status, 204);
  assert.equal(res.headers["access-control-allow-origin"], "http://localhost:5173");
});

test("una ruta inexistente responde 404 en JSON", async () => {
  const res = await request(app).get("/api/no-existe");
  assert.equal(res.status, 404);
  assert.match(res.headers["content-type"], /application\/json/);
  assert.equal(res.body.message, "Ruta no encontrada");
});
