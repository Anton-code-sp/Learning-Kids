require("dotenv").config();

const mongoose = require("mongoose");
const connectDatabase = require("../src/config/database");
const User = require("../src/models/User");
const EducationalField = require("../src/models/EducationalField");
const Project = require("../src/models/Project");
const Topic = require("../src/models/Topic");
const Test = require("../src/models/Test");
const Question = require("../src/models/Question");

// Agrega un proyecto de demostración. Se puede repetir: no duplica ni borra nada.
const ensure = async (Model, filter, data = {}) =>
  (await Model.findOne(filter)) || Model.create({ ...filter, ...data });

const run = async () => {
  await connectDatabase();

  const teacher =
    (await User.findOne({ role: "ADMIN" })) || (await User.findOne({ role: "TEACHER" }));
  if (!teacher) throw new Error("Primero ejecuta: npm run seed:admin");

  const field = await ensure(EducationalField, { name: "Saberes y pensamiento científico" });
  const project = await ensure(Project, { name: "Cuidemos el agua" }, {
    description: "Conoce el ciclo del agua y cómo cuidarla.",
    grade: "6",
    educationalFieldId: field._id,
    teacherId: teacher._id
  });
  const topic = await ensure(Topic, { name: "El ciclo del agua", projectId: project._id }, {
    description: "Evaporación, condensación y precipitación."
  });
  await ensure(Topic, { name: "Ahorro de agua en casa", projectId: project._id }, {
    description: "Acciones sencillas para no desperdiciarla."
  });
  const test = await ensure(Test, { name: "¿Qué sé del agua?", projectId: project._id }, {
    description: "Elige la respuesta correcta.",
    topicId: topic._id,
    teacherId: teacher._id
  });

  const questions = [
    ["¿Cómo se llama el paso del agua de líquido a vapor?", "MULTIPLE_CHOICE", ["Evaporación", "Condensación", "Precipitación"], "Evaporación"],
    ["La lluvia es una forma de precipitación.", "TRUE_FALSE", ["Verdadero", "Falso"], "Verdadero"],
    ["¿Qué acción ayuda a ahorrar agua?", "MULTIPLE_CHOICE", ["Dejar la llave abierta", "Cerrar la llave al cepillarse", "Lavar el patio con manguera"], "Cerrar la llave al cepillarse"]
  ];
  for (const [question, type, options, correctAnswer] of questions) {
    await ensure(Question, { testId: test._id, question }, { type, options, correctAnswer, points: 1 });
  }

  console.log("Contenido de demostración listo");
  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error("No se pudo crear la demostración:", error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
