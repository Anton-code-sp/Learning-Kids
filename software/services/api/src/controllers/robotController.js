const RobotCommand = require("../models/RobotCommand");
const { ROBOT_ACTIONS } = require("../constants/robot");
const { generateAnswer } = require("../services/ai.services");
const voice = require("../services/voice");

const FALLBACK_ANSWER =
  "No puedo consultar al modelo de IA en este momento. Revisa la configuración de OpenRouter.";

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

// Consulta del robot: audio o texto -> transcripción -> IA -> voz.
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

    const transcript = hasAudio
      ? await voice.transcribeAudio({
          buffer: req.file.buffer,
          mimeType: req.file.mimetype,
          filename: req.file.originalname
        })
      : question;

    let answer;

    try {
      answer = await generateAnswer(transcript);
    } catch (error) {
      console.error("No se pudo generar la respuesta con IA:", error.message);
      answer = FALLBACK_ANSWER;
    }

    const audio = await voice.synthesizeSpeech(answer);

    return res.status(200).json({
      message: "Respuesta generada correctamente",
      data: {
        transcript,
        answer,
        audio,
        action: null,
        provider: voice.name,
        stub: voice.name === "stub"
      }
    });
  } catch (error) {
    console.error("Error en /robot/ask:", error.message);

    if (error.status === 502) {
      return res.status(502).json({
        message: "El servicio de voz no está disponible."
      });
    }

    return res.status(500).json({
      message: "No fue posible procesar la consulta del robot."
    });
  }
};

module.exports = { postCommand, getState, askRobot };
