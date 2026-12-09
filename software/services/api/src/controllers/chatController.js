
const mongoose = require("mongoose");
const Model = require("../models/Chat");
const { generateAnswer } = require("../services/ai.services");

const references = { studentId: "Student" };
const populateFields = ["studentId"];

// Genera handlers CRUD y valida las referencias de MongoDB.
const createHandlers = () => {
  const populate = (query) => {
    for (const field of populateFields) {
      query = query.populate(field);
    }
    return query;
  };

  const checkReferences = async (data) => {
    for (const [field, modelName] of Object.entries(references)) {
      if (field.includes(".") || data[field] == null || data[field] === "") {
        continue;
      }

      if (!mongoose.isValidObjectId(data[field])) {
        return "La referencia " + field + " no tiene un identificador válido";
      }

      if (!(await mongoose.model(modelName).exists({ _id: data[field] }))) {
        return "La referencia " + field + " no existe";
      }
    }

    if (Array.isArray(data.answers)) {
      for (const answer of data.answers) {
        if (answer.questionId == null) continue;

        if (!mongoose.isValidObjectId(answer.questionId)) {
          return "La referencia questionId no tiene un identificador válido";
        }

        if (!(await mongoose.model("Question").exists({
          _id: answer.questionId
        }))) {
          return "La pregunta referenciada no existe";
        }
      }
    }

    return null;
  };

  const fail = (res, error, action) => {
    if (error.code === 11000 && Model.modelName === "User") {
      return res.status(400).json({
        message: "El nombre de usuario ya existe"
      });
    }

    if (
      error.name === "ValidationError" ||
      error.name === "CastError" ||
      error.code === 11000
    ) {
      return res.status(400).json({
        message: "Los datos enviados no son válidos",
        error: error.message
      });
    }

    console.error("Error en Chat:", error.message);

    return res.status(500).json({
      message: "Error al " + action + " conversación",
      error: error.message
    });
  };

  return {
    // Crear conversación
    create: async (req, res) => {
      try {
        const issue = await checkReferences(req.body);
        if (issue) {
          return res.status(400).json({ message: issue });
        }

        const created = await Model.create(req.body);
        const data = await populate(Model.findById(created._id));

        return res.status(201).json({
          message: "Conversación creada correctamente",
          data
        });
      } catch (error) {
        return fail(res, error, "crear");
      }
    },

    // Obtener todas las conversaciones
    getAll: async (req, res) => {
      try {
        const data = await populate(Model.find());

        return res.status(200).json({
          message: "Registros de conversación obtenidos correctamente",
          data
        });
      } catch (error) {
        return fail(res, error, "obtener");
      }
    },

    // Obtener conversación por ID
    getById: async (req, res) => {
      try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
          return res.status(400).json({
            message: "El identificador no es válido"
          });
        }

        const data = await populate(Model.findById(id));

        if (!data) {
          return res.status(404).json({
            message: "Conversación no encontrada"
          });
        }

        return res.status(200).json({
          message: "Conversación obtenida correctamente",
          data
        });
      } catch (error) {
        return fail(res, error, "obtener");
      }
    },

    // Actualizar conversación
    update: async (req, res) => {
      try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
          return res.status(400).json({
            message: "El identificador no es válido"
          });
        }

        const existing = await Model.findById(id);

        if (!existing) {
          return res.status(404).json({
            message: "Conversación no encontrada"
          });
        }

        const issue = await checkReferences(req.body);
        if (issue) {
          return res.status(400).json({ message: issue });
        }

        const data = await populate(
          Model.findByIdAndUpdate(id, req.body, {
            new: true,
            runValidators: true
          })
        );

        return res.status(200).json({
          message: "Conversación actualizada correctamente",
          data
        });
      } catch (error) {
        return fail(res, error, "actualizar");
      }
    },

    // Eliminar conversación
    remove: async (req, res) => {
      try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
          return res.status(400).json({
            message: "El identificador no es válido"
          });
        }

        const data = await Model.findByIdAndDelete(id);

        if (!data) {
          return res.status(404).json({
            message: "Conversación no encontrada"
          });
        }

        return res.status(200).json({
          message: "Conversación eliminada correctamente"
        });
      } catch (error) {
        return fail(res, error, "eliminar");
      }
    },

    // Consultar la IA de OpenRouter (delegado al servicio unificado)
    askAI: async (req, res) => {
      try {
        const { message } = req.body;

        if (
          typeof message !== "string" ||
          !message.trim()
        ) {
          return res.status(400).json({
            message: "Debes escribir una pregunta."
          });
        }

        if (message.length > 1000) {
          return res.status(400).json({
            message: "Tu pregunta es muy larga. Intenta con menos palabras."
          });
        }

        // Últimos turnos de la charla, para que Louz entienda preguntas de seguimiento.
        const history = (Array.isArray(req.body.history) ? req.body.history : [])
          .filter((turn) =>
            ["user", "assistant"].includes(turn?.role) &&
            typeof turn.content === "string" && turn.content.trim()
          )
          .slice(-8)
          .map(({ role, content }) => ({ role, content: content.slice(0, 2000) }));

        const answer = await generateAnswer(message.trim(), history);

        return res.status(200).json({
          message: "Respuesta generada correctamente",
          question: message.trim(),
          answer
        });
      } catch (error) {
        console.error("Error de OpenRouter:", error.message);

        if (error.code === "AI_KEY_MISSING") {
          return res.status(503).json({
            message: "La clave de OpenRouter no está configurada."
          });
        }

        return res.status(502).json({
          message: "No fue posible obtener una respuesta de la IA.",
          error: error.status === 401
            ? "La clave de OpenRouter no es válida."
            : error.status === 429
            ? "Se alcanzó un límite de uso. Intenta más tarde."
            : "Verifica la configuración y disponibilidad del servicio."
        });
      }
    }
  };
};

const handlers = createHandlers();

module.exports = {
  createChat: handlers.create,
  getChats: handlers.getAll,
  getChatById: handlers.getById,
  updateChat: handlers.update,
  deleteChat: handlers.remove,
  askAI: handlers.askAI
};
