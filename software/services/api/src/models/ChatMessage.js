const mongoose = require("mongoose");

// STUDENT o TEACHER según quién preguntó; AI es la respuesta de Louz.
const chatMessageSchema = new mongoose.Schema({
  chatId: { type: mongoose.Schema.Types.ObjectId, ref: "Chat", required: true, index: true },
  role: { type: String, required: true, enum: ["STUDENT", "TEACHER", "AI"] },
  content: { type: String, required: true },
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model("ChatMessage", chatMessageSchema);
