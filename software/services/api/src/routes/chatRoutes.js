const express = require("express");
const { createChat, getChats, getChatById, updateChat, deleteChat } = require("../controllers/chatController");
const { requirePerson } = require("../middleware/auth");

const router = express.Router();

// Las conversaciones son solo para personas autenticadas.
router.use(requirePerson);

router.post("/", createChat);
router.get("/", getChats);
router.get("/:id", getChatById);
router.put("/:id", updateChat);
router.delete("/:id", deleteChat);

module.exports = router;
