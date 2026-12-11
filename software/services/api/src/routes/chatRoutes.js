const express = require("express");
const { createChat, updateChat } = require("../controllers/chatController");
const { listChats, getChat, getChatMessages, deleteChat } = require("../controllers/louzController");
const { authorize, requirePerson } = require("../middleware/auth");

const router = express.Router();

// Cada persona ve y borra solo sus conversaciones; el admin, todas.
// Las conversaciones se crean al preguntar a Louz (POST /api/chat-messages/ask).
router.use(requirePerson);

router.get("/", listChats);
router.get("/:id", getChat);
router.get("/:id/messages", getChatMessages);
router.delete("/:id", deleteChat);
router.post("/", authorize("ADMIN"), createChat);
router.put("/:id", authorize("ADMIN"), updateChat);

module.exports = router;
