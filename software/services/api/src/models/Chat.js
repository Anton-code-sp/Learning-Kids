const mongoose = require("mongoose");

// Conversación con Louz. Su dueño es la persona que la abrió (alumno o docente);
// el docente puede atarla a un proyecto para que Louz lea su material.
const chatSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student" },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project" },
  title: { type: String },
  creationDate: { type: Date, default: Date.now },
  lastUpdate: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Chat", chatSchema);
