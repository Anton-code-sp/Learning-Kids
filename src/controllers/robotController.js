const RobotCommand = require("../models/RobotCommand");
const { ROBOT_ACTIONS } = require("../constants/robot");
const { createSilentWavBase64 } = require("../utils/audio");

const STUB_ANSWER =
  "Esta es una respuesta de prueba de Louz. Cuando se integre el modelo de IA con el material de tu clase, aquí aparecerá una explicación fundamentada.";

// Ejecuta (registra) un comando permitido enviado por el robot.
const postCommand = async (req, res) => {
  try {
    const { action } = req.body;

    if (!ROBOT_ACTIONS.includes(action)) {
      return res.status(400).json({
        message: "Acción no permitida",
        allowed: ROBOT_ACTIONS
      });
    }

    const command = await RobotCommand.create({
      deviceId: req.auth.deviceId,
      action
    });

    return res.status(200).json({
      message: "Comando aceptado",
      data: {
        deviceId: command.deviceId,
        action: command.action,
        acceptedAt: command.createdAt
      }
    });
  } catch (error) {
    console.error("Error al procesar comando del robot:", error.message);
    return res.status(500).json({
      message: "No fue posible procesar el comando"
    });
  }
};

// Devuelve el estado del dispositivo y las acciones que puede ejecutar.
const getState = (req, res) => {
  return res.status(200).json({
    message: "Estado del dispositivo",
    data: {
      deviceId: req.auth.deviceId,
      online: true,
      allowedActions: ROBOT_ACTIONS
    }
  });
};

// Consulta del robot: recibe audio o texto y devuelve el contrato completo.
// En esta fase la transcripción y el audio son simulados (stubs).
const askRobot = async (req, res) => {
  try {
    const question =
      typeof req.body.question === "string" ? req.body.question.trim() : "";
    const hasAudio = Boolean(req.file);

    if (!hasAudio && !question) {
      return res.status(400).json({
        message: "Envía un archivo de audio o una pregunta de texto."
      });
    }

    const transcript =
      question || "Pregunta recibida por audio (transcripción simulada).";

    return res.status(200).json({
      message: "Respuesta generada en modo de prueba",
      data: {
        transcript,
        answer: STUB_ANSWER,
        audio: {
          format: "wav",
          mimeType: "audio/wav",
          encoding: "base64",
          data: createSilentWavBase64()
        },
        action: null,
        stub: true
      }
    });
  } catch (error) {
    console.error("Error en /robot/ask:", error.message);
    return res.status(500).json({
      message: "No fue posible procesar la consulta del robot."
    });
  }
};

module.exports = { postCommand, getState, askRobot };
