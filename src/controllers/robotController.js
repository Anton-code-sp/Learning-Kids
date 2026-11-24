const RobotCommand = require("../models/RobotCommand");
const { ROBOT_ACTIONS } = require("../constants/robot");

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

module.exports = { postCommand, getState };
