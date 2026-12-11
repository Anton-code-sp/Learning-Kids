const mongoose = require("mongoose");
const Chat = require("../models/Chat");
const ChatMessage = require("../models/ChatMessage");
const ai = require("../services/ai.services");
const { buildProjectContext } = require("../services/louzContext");

const HISTORY_TURNS = 8;
const isPerson = (req) => req.auth?.type === "user";
const isAdmin = (req) => isPerson(req) && req.auth.role === "ADMIN";
const isTeacher = (req) => isPerson(req) && ["TEACHER", "ADMIN"].includes(req.auth.role);

// Busca una conversación de la persona; el admin puede abrir cualquiera.
const findOwnChat = async (req, id) => {
  if (!mongoose.isValidObjectId(id)) return null;
  const chat = await Chat.findById(id);
  if (!chat) return null;
  if (!isAdmin(req) && String(chat.userId) !== String(req.auth.userId)) return null;
  return chat;
};

const titleFrom = (message) => {
  const clean = message.replace(/\s+/g, " ").trim();
  return clean.length > 60 ? `${clean.slice(0, 57)}…` : clean;
};

// Historial que manda el cliente: solo para servicios, que no guardan conversación.
const clientHistory = (body) =>
  (Array.isArray(body.history) ? body.history : [])
    .filter((turn) => ["user", "assistant"].includes(turn?.role) && typeof turn.content === "string" && turn.content.trim())
    .slice(-HISTORY_TURNS)
    .map(({ role, content }) => ({ role, content: content.slice(0, 2000) }));

const aiFailure = (res, error) => {
  console.error("Error de OpenRouter:", error.message);
  if (error.code === "AI_KEY_MISSING") {
    return res.status(503).json({ message: "La clave de OpenRouter no está configurada." });
  }
  return res.status(502).json({
    message: "No fue posible obtener una respuesta de la IA.",
    error: error.status === 401
      ? "La clave de OpenRouter no es válida."
      : error.status === 429
      ? "Se alcanzó un límite de uso. Intenta más tarde."
      : "Verifica la configuración y disponibilidad del servicio."
  });
};

// Pregunta a Louz. Las personas guardan la conversación: sin chatId se abre una
// nueva y la respuesta devuelve su chatId para seguirla.
const ask = async (req, res, next) => {
  try {
    const { message } = req.body;
    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ message: "Debes escribir una pregunta." });
    }
    if (message.length > 1000) {
      return res.status(400).json({ message: "Tu pregunta es muy larga. Intenta con menos palabras." });
    }
    const question = message.trim();
    const teacher = isTeacher(req);

    let chat = null;
    let history = clientHistory(req.body);
    if (isPerson(req) && req.body.chatId != null) {
      chat = await findOwnChat(req, req.body.chatId);
      if (!chat) return res.status(404).json({ message: "Conversación no encontrada" });
      const previous = await ChatMessage.find({ chatId: chat._id }).sort({ date: -1, _id: -1 }).limit(HISTORY_TURNS);
      history = previous.reverse().map((m) => ({ role: m.role === "AI" ? "assistant" : "user", content: m.content.slice(0, 2000) }));
    }

    // El docente puede atar la conversación a un proyecto: Louz lee su material.
    const projectId = teacher ? (chat ? chat.projectId : req.body.projectId) : null;
    let context = null;
    if (projectId != null) {
      context = await buildProjectContext(projectId);
      if (!context) return res.status(404).json({ message: "Proyecto no encontrado" });
    }

    let answer;
    try {
      answer = await ai.generateAnswer(question, history, { teacher, context: context?.text });
    } catch (error) {
      return aiFailure(res, error);
    }

    // Se guarda solo cuando hubo respuesta, para no dejar conversaciones vacías.
    if (isPerson(req)) {
      if (!chat) {
        chat = await Chat.create({ userId: req.auth.userId, projectId: projectId || undefined, title: titleFrom(question) });
      }
      const now = Date.now();
      await ChatMessage.insertMany([
        { chatId: chat._id, role: req.auth.role === "STUDENT" ? "STUDENT" : "TEACHER", content: question, date: new Date(now) },
        { chatId: chat._id, role: "AI", content: answer, date: new Date(now + 1) }
      ]);
      chat.lastUpdate = new Date(now + 1);
      await chat.save();
    }

    return res.status(200).json({
      message: "Respuesta generada correctamente",
      question,
      answer,
      chatId: chat ? chat._id : null
    });
  } catch (error) {
    return next(error);
  }
};

// Conversaciones propias (el admin ve todas), de la más reciente a la más antigua.
const listChats = async (req, res, next) => {
  try {
    const filter = isAdmin(req) ? {} : { userId: req.auth.userId };
    if (req.query.projectId != null) {
      if (!mongoose.isValidObjectId(req.query.projectId)) return res.status(400).json({ message: "El proyecto no es válido" });
      filter.projectId = req.query.projectId;
    }
    const data = await Chat.find(filter).sort({ lastUpdate: -1 }).limit(isAdmin(req) ? 500 : 50);
    return res.status(200).json({ message: "Conversaciones obtenidas correctamente", data });
  } catch (error) {
    return next(error);
  }
};

const getChat = async (req, res, next) => {
  try {
    const chat = await findOwnChat(req, req.params.id);
    if (!chat) return res.status(404).json({ message: "Conversación no encontrada" });
    return res.status(200).json({ message: "Conversación obtenida correctamente", data: chat });
  } catch (error) {
    return next(error);
  }
};

const getChatMessages = async (req, res, next) => {
  try {
    const chat = await findOwnChat(req, req.params.id);
    if (!chat) return res.status(404).json({ message: "Conversación no encontrada" });
    const data = await ChatMessage.find({ chatId: chat._id }).sort({ date: 1, _id: 1 });
    return res.status(200).json({ message: "Mensajes obtenidos correctamente", data, chat });
  } catch (error) {
    return next(error);
  }
};

// Borra la conversación con todos sus mensajes.
const deleteChat = async (req, res, next) => {
  try {
    const chat = await findOwnChat(req, req.params.id);
    if (!chat) return res.status(404).json({ message: "Conversación no encontrada" });
    await ChatMessage.deleteMany({ chatId: chat._id });
    await chat.deleteOne();
    return res.status(200).json({ message: "Conversación eliminada correctamente" });
  } catch (error) {
    return next(error);
  }
};

// Mensajes propios (el admin ve todos).
const listMessages = async (req, res, next) => {
  try {
    const filter = isAdmin(req) ? {} : { chatId: { $in: await Chat.find({ userId: req.auth.userId }).distinct("_id") } };
    const data = await ChatMessage.find(filter).sort({ date: -1 }).limit(500).populate("chatId");
    return res.status(200).json({ message: "Mensajes obtenidos correctamente", data });
  } catch (error) {
    return next(error);
  }
};

const getMessage = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: "El identificador no es válido" });
    const data = await ChatMessage.findById(id).populate("chatId");
    if (!data || !(await findOwnChat(req, data.chatId?._id))) return res.status(404).json({ message: "Mensaje no encontrado" });
    return res.status(200).json({ message: "Mensaje obtenido correctamente", data });
  } catch (error) {
    return next(error);
  }
};

module.exports = { ask, listChats, getChat, getChatMessages, deleteChat, listMessages, getMessage };
