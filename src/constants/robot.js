// Acciones físicas permitidas del robot. La IA nunca envía GPIO directo.
const ROBOT_ACTIONS = Object.freeze([
  "AVANZAR",
  "RETROCEDER",
  "GIRAR_IZQUIERDA",
  "GIRAR_DERECHA",
  "SALUDAR",
  "DETENER"
]);

module.exports = { ROBOT_ACTIONS };
