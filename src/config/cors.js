const cors = require("cors");

// Lee los orígenes permitidos desde CORS_ORIGINS (lista separada por comas).
// Si no hay configuración, se permiten todos los orígenes (modo desarrollo).
const getAllowedOrigins = () =>
  (process.env.CORS_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

const corsMiddleware = cors({
  origin(origin, callback) {
    const allowedOrigins = getAllowedOrigins();

    if (allowedOrigins.length === 0) return callback(null, true);
    if (!origin) return callback(null, true); // clientes sin navegador: robot, servicios
    if (allowedOrigins.includes(origin)) return callback(null, true);

    return callback(null, false);
  }
});

module.exports = corsMiddleware;
