const express = require("express");

const {
  createChatMessage,
  getChatMessages,
  getChatMessageById,
  updateChatMessage,
  deleteChatMessage
} = require("../controllers/chatMessageController");

const { askAI } = require("../controllers/chatController");
const { requirePerson, requirePersonOrService } = require("../middleware/auth");

const { rateLimit } = require("../middleware/rateLimit");

const router = express.Router();

// La consulta al asistente está abierta a personas y servicios.
router.post("/ask", requirePersonOrService, rateLimit({ max: 10, windowMs: 60000 }), askAI);

// El CRUD de mensajes es solo para personas.
router.post("/", requirePerson, createChatMessage);
router.get("/", requirePerson, getChatMessages);
router.get("/:id", requirePerson, getChatMessageById);
router.put("/:id", requirePerson, updateChatMessage);
router.delete("/:id", requirePerson, deleteChatMessage);

module.exports = router;
