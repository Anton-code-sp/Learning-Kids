const mongoose = require("mongoose");
const Project = require("../models/Project");
require("../models/EducationalField"); // para populate fuera del servidor
const Topic = require("../models/Topic");
const EducationalResource = require("../models/EducationalResource");
const Test = require("../models/Test");
const Question = require("../models/Question");

// Tope del contexto: suficiente para un proyecto de aula, sin disparar el costo del modelo.
const MAX_CHARS = 9000;
const MAX_RESOURCE_CHARS = 2500;

const clip = (text, max) => {
  const value = String(text || "").trim();
  return value.length > max ? `${value.slice(0, max)}…` : value;
};

// Arma el texto que Louz lee del proyecto: temas, material subido y actividades.
// Devuelve null si el proyecto no existe o el identificador no es válido.
const buildProjectContext = async (projectId) => {
  if (!mongoose.isValidObjectId(projectId)) return null;

  const project = await Project.findById(projectId).populate("educationalFieldId");
  if (!project) return null;

  const [topics, resources, tests] = await Promise.all([
    Topic.find({ projectId }),
    EducationalResource.find({ projectId }).sort({ uploadDate: 1 }),
    Test.find({ projectId }).sort({ creationDate: 1 })
  ]);
  const questions = await Question.find({ testId: { $in: tests.map((t) => t._id) } });
  const topicName = (id) => topics.find((t) => String(t._id) === String(id))?.name;

  const lines = [
    `PROYECTO: ${project.name} (${project.grade}° de primaria)`,
    project.educationalFieldId?.name ? `Campo formativo: ${project.educationalFieldId.name}` : null,
    project.description ? `Descripción: ${project.description}` : null,
    "",
    "TEMAS:",
    ...topics.map((t) => `- ${t.name}${t.description ? `: ${t.description}` : ""}`),
    "",
    "MATERIAL QUE SUBIÓ EL DOCENTE:",
    ...resources.map((r) =>
      [`### ${r.title}${topicName(r.topicId) ? ` (tema: ${topicName(r.topicId)})` : ""}`, clip(r.description, MAX_RESOURCE_CHARS)].join("\n")
    ),
    "",
    "ACTIVIDADES Y PREGUNTAS:",
    ...tests.flatMap((t) => [
      `- ${t.name}${topicName(t.topicId) ? ` (tema: ${topicName(t.topicId)})` : ""}`,
      ...questions
        .filter((q) => String(q.testId) === String(t._id))
        .map((q) => `  · ${q.question}${q.correctAnswer ? ` → ${q.correctAnswer}` : " (abierta)"}`)
    ])
  ].filter((line) => line !== null);

  return { name: project.name, text: clip(lines.join("\n"), MAX_CHARS) };
};

module.exports = { buildProjectContext };
