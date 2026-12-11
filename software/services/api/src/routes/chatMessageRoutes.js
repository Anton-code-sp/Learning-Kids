const express = require("express");
const { createChatMessage, updateChatMessage, deleteChatMessage } = require("../controllers/chatMessageController");
const { ask, listMessages, getMessage } = require("../controllers/louzController");
const { authorize, requirePerson, requirePersonOrService } = require("../middleware/auth");
const { rateLimit } = require("../middleware/rateLimit");

const router = express.Router();

// Preguntar a Louz: personas (se guarda la conversación) y servicios (no se guarda).
router.post("/ask", requirePersonOrService, rateLimit({ max: 10, windowMs: 60000 }), ask);

// Cada persona lee solo sus mensajes; escribirlos a mano es solo para el admin.
router.get("/", requirePerson, listMessages);
router.get("/:id", requirePerson, getMessage);
router.post("/", authorize("ADMIN"), createChatMessage);
router.put("/:id", authorize("ADMIN"), updateChatMessage);
router.delete("/:id", authorize("ADMIN"), deleteChatMessage);

module.exports = router;
