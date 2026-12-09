process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret";

const { test, before, after, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert");
const request = require("supertest");
const { startTestDb, stopTestDb, clearTestDb } = require("./helpers/testDb");

let app;
before(async () => { await startTestDb(); app = require("../src/app"); });
after(stopTestDb);
beforeEach(clearTestDb);
afterEach(() => { delete process.env.TEACHER_REGISTRATION_CODE; });

const register = (role, username, extra = {}) =>
  request(app).post("/api/auth/register").send({ name: username, username, password: "secreta123", role, ...extra });

const call = (method, url, token, body) =>
  request(app)[method](url).set("Authorization", `Bearer ${token}`).send(body);

const setup = async () => {
  const teacher = (await register("TEACHER", "profe")).body.data;
  const create = async (url, body) => (await call("post", url, teacher.token, body)).body.data;
  const field = await create("/api/educational-fields", { name: "Ciencias" });
  const teacherId = teacher.user._id;
  const project = await create("/api/projects", { name: "Agua", grade: "5", educationalFieldId: field._id, teacherId });
  const topic = await create("/api/topics", { name: "Ciclo", projectId: project._id });
  const quiz = await create("/api/tests", { name: "Quiz", projectId: project._id, topicId: topic._id, teacherId });
  const q = (question, extra) => create("/api/questions", { testId: quiz._id, question, points: 1, ...extra });
  return {
    quiz,
    q1: await q("A", { type: "TRUE_FALSE", correctAnswer: "Verdadero" }),
    q2: await q("B", { type: "MULTIPLE_CHOICE", options: ["x", "y"], correctAnswer: "x" }),
    q3: await q("C", { type: "OPEN" }),
    student: (await register("STUDENT", "ana")).body.data.token,
    other: (await register("STUDENT", "beto")).body.data.token
  };
};

test("el alumno entrega, se califica en el servidor y solo ve lo suyo", async () => {
  const s = await setup();
  const answers = [[s.q1, "verdadero"], [s.q2, "y"], [s.q3, "libre"]].map(([q, answer]) => ({ questionId: q._id, answer }));
  const res = await call("post", "/api/results/submit", s.student, { testId: s.quiz._id, answers, grade: 10 });

  assert.equal(res.status, 201);
  assert.equal(res.body.data.grade, 5);
  assert.equal(res.body.pendingReview, true);
  assert.equal((await call("get", "/api/results/mine", s.student)).body.data.length, 1);
  assert.equal((await call("get", "/api/results/mine", s.other)).body.data.length, 0);
});

test("una entrega incompleta se rechaza y no se puede inventar una calificación", async () => {
  const s = await setup();
  assert.equal((await call("post", "/api/results/submit", s.student, { testId: s.quiz._id, answers: [] })).status, 400);
  assert.equal((await call("post", "/api/results", s.student, { grade: 10 })).status, 403);
});

test("el alumno no recibe las respuestas correctas", async () => {
  const s = await setup();
  const all = await call("get", "/api/questions", s.student);
  assert.equal(all.body.data.length, 3);
  assert.ok(all.body.data.every((q) => !("correctAnswer" in q)));
  assert.ok(!("correctAnswer" in (await call("get", `/api/questions/${s.q1._id}`, s.student)).body.data));
});

test("el registro docente exige el código cuando está configurado", async () => {
  process.env.TEACHER_REGISTRATION_CODE = "escuela";
  assert.equal((await register("TEACHER", "a")).status, 403);
  assert.equal((await register("TEACHER", "b", { teacherCode: "mal" })).status, 403);
  assert.equal((await register("TEACHER", "c", { teacherCode: "escuela" })).status, 201);
  assert.equal((await register("STUDENT", "d")).status, 201);
});

test("la IA avisa si falta la clave y limita preguntas por cuenta", async () => {
  delete process.env.OPENROUTER_API_KEY;
  const token = (await register("STUDENT", "ana")).body.data.token;
  const ask = () => call("post", "/api/chat-messages/ask", token, { message: "hola" });
  assert.equal((await ask()).status, 503);
  for (let i = 0; i < 9; i += 1) await ask();
  assert.equal((await ask()).status, 429);
});
