require("dotenv").config();

const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const connectDatabase = require("../src/config/database");
const User = require("../src/models/User");
const Student = require("../src/models/Student");
const EducationalField = require("../src/models/EducationalField");
const EducationalResource = require("../src/models/EducationalResource");
const Project = require("../src/models/Project");
const Topic = require("../src/models/Topic");
const Test = require("../src/models/Test");
const Question = require("../src/models/Question");
const Result = require("../src/models/Result");
const Chat = require("../src/models/Chat");
const ChatMessage = require("../src/models/ChatMessage");
const demo = require("./demoContent");

// Carga el ejemplo completo para presentar la plataforma: docente, grupo con
// alumnos, proyecto, temas, material, actividades y entregas.
// Se puede repetir: no duplica ni borra nada.
// Contraseña de todas las cuentas del ejemplo: DEMO_PASSWORD o la de abajo.
const PASSWORD = process.env.DEMO_PASSWORD || "LearningKids2026";
const DAY = 24 * 60 * 60 * 1000;

const ensure = async (Model, filter, data = {}) =>
  (await Model.findOne(filter)) || Model.create({ ...filter, ...data });

const ensureUser = async (name, username, role) => {
  const existing = await User.findOne({ username });
  if (existing) return existing;
  return User.create({ name, username, password: PASSWORD, role });
};

// Página sencilla del material, servida junto con la app web en /material/.
const APP_DIR = path.resolve(__dirname, "../../../apps/learning-kids");
const escapeHtml = (text) => text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const writeMaterialPage = (item) => {
  const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(item.title)} · Learning Kids</title>
<style>body{font-family:system-ui,sans-serif;max-width:720px;margin:40px auto;padding:0 20px;line-height:1.6;color:#1d2b4f}h1{color:#2f6fed}p{white-space:pre-line}small{color:#6b7a99}</style>
</head><body><small>${escapeHtml(demo.TEACHER.name)} · ${escapeHtml(demo.PROJECT.name)} · ${escapeHtml(item.topic)}</small>
<h1>${escapeHtml(item.title)}</h1>${item.body.split("\n\n").map((p) => `<p>${escapeHtml(p)}</p>`).join("\n")}
</body></html>
`;
  for (const dir of ["public", "dist"]) {
    const folder = path.join(APP_DIR, dir, "material");
    if (!fs.existsSync(path.join(APP_DIR, dir))) continue;
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(path.join(folder, `${item.slug}.html`), html);
  }
};

const run = async () => {
  await connectDatabase();

  // Docente y grupo.
  const teacher = await ensureUser(demo.TEACHER.name, demo.TEACHER.username, "TEACHER");
  const students = {};
  for (const [name, username] of demo.STUDENTS) {
    const user = await ensureUser(name, username, "STUDENT");
    const profile = await ensure(Student, { userId: user._id }, { grade: demo.PROJECT.grade });
    if (profile.group !== demo.GROUP) {
      profile.group = demo.GROUP;
      await profile.save();
    }
    students[username] = profile;
  }

  // Proyecto y temas. Si ya existía, queda a cargo de la docente del ejemplo.
  const field = await ensure(EducationalField, { name: demo.FIELD });
  const project = await ensure(Project, { name: demo.PROJECT.name }, {
    ...demo.PROJECT,
    educationalFieldId: field._id,
    teacherId: teacher._id
  });
  await Project.updateOne({ _id: project._id }, { teacherId: teacher._id, description: demo.PROJECT.description });

  const topics = {};
  for (const [name, description] of demo.TOPICS) {
    topics[name] = await ensure(Topic, { name, projectId: project._id }, { description });
  }

  // Material que subió la docente.
  for (const item of demo.MATERIAL) {
    writeMaterialPage(item);
    const data = {
      description: `${item.summary}\n\n${item.body}`,
      type: "LINK",
      url: `/material/${item.slug}.html`,
      teacherId: teacher._id,
      topicId: topics[item.topic]._id
    };
    const existing = await EducationalResource.findOne({ title: item.title, projectId: project._id });
    if (existing) await EducationalResource.updateOne({ _id: existing._id }, data);
    else await EducationalResource.create({ title: item.title, projectId: project._id, ...data });
  }

  // Actividades con sus preguntas.
  const activities = [];
  for (const activity of demo.ACTIVITIES) {
    const test = await ensure(Test, { name: activity.name, projectId: project._id }, {
      description: activity.description,
      topicId: topics[activity.topic]._id,
      teacherId: teacher._id
    });
    await Test.updateOne({ _id: test._id }, { teacherId: teacher._id });
    const questions = [];
    for (const [question, type, options, correctAnswer] of activity.questions) {
      questions.push(await ensure(Question, { testId: test._id, question }, {
        type, options, points: 1, ...(correctAnswer ? { correctAnswer } : {})
      }));
    }
    activities.push({ test, questions });
  }

  // Entregas, calificadas igual que en la API: las abiertas quedan por revisar.
  const normalize = (value) => String(value ?? "").trim().toLowerCase();
  let created = 0;
  for (const [username, index, answers, daysAgo] of demo.SUBMISSIONS) {
    const student = students[username];
    const { test, questions } = activities[index];
    if (await Result.exists({ studentId: student._id, testId: test._id })) continue;
    let score = 0;
    let max = 0;
    const graded = questions.map((q, i) => {
      if (q.type === "OPEN" || !q.correctAnswer) return { questionId: q._id, answer: answers[i], correct: false };
      const correct = normalize(answers[i]) === normalize(q.correctAnswer);
      max += q.points;
      if (correct) score += q.points;
      return { questionId: q._id, answer: answers[i], correct };
    });
    const date = new Date(Date.now() - daysAgo * DAY - (created % 5) * 47 * 60 * 1000);
    await Result.create({
      studentId: student._id,
      testId: test._id,
      grade: max ? Math.round((score / max) * 100) / 10 : 0,
      attempt: 1,
      answers: graded,
      date
    });
    created += 1;
  }

  // Revisiones de la docente: las abiertas se marcan correctas y se recalifica.
  for (const [username, index] of demo.REVIEWED) {
    const { test, questions } = activities[index];
    const result = await Result.findOne({ studentId: students[username]._id, testId: test._id });
    if (!result) continue;
    let score = 0;
    let max = 0;
    for (const answer of result.answers) {
      const q = questions.find((item) => String(item._id) === String(answer.questionId));
      if (!q) continue;
      if (q.type === "OPEN") answer.correct = true;
      max += q.points;
      if (answer.correct) score += q.points;
    }
    result.grade = max ? Math.round((score / max) * 100) / 10 : 0;
    await result.save();
  }

  // Conversaciones de ejemplo con Louz (no se repiten si ya existen).
  for (const [username, withProject, daysAgo, turns] of demo.CONVERSATIONS) {
    const user = await User.findOne({ username });
    const title = turns[0][1].length > 60 ? `${turns[0][1].slice(0, 57)}…` : turns[0][1];
    if (!user || (await Chat.exists({ userId: user._id, title }))) continue;
    const start = Date.now() - daysAgo * DAY;
    const chat = await Chat.create({ userId: user._id, projectId: withProject ? project._id : undefined, title, creationDate: new Date(start), lastUpdate: new Date(start + turns.length * 60000) });
    await ChatMessage.insertMany(turns.map(([who, content], i) => ({
      chatId: chat._id,
      role: who === "assistant" ? "AI" : user.role === "STUDENT" ? "STUDENT" : "TEACHER",
      content,
      date: new Date(start + i * 60000)
    })));
  }

  console.log("Ejemplo listo:");
  console.log(`  Docente:  ${demo.TEACHER.username}`);
  console.log(`  Alumnos:  ${demo.STUDENTS.length} en ${demo.GROUP} (p. ej. ${demo.STUDENTS[0][1]})`);
  console.log(`  Proyecto: ${demo.PROJECT.name}: ${demo.TOPICS.length} temas, ${demo.MATERIAL.length} materiales, ${demo.ACTIVITIES.length} actividades`);
  console.log(`  Entregas nuevas: ${created}`);
  console.log(`  Alumna de muestra: ${demo.SHOWCASE_STUDENT} (2 entregadas, 1 pendiente)`);
  console.log(`  Contraseña de todas las cuentas: ${process.env.DEMO_PASSWORD ? "la de DEMO_PASSWORD" : PASSWORD}`);
  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error("No se pudo crear la demostración:", error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
