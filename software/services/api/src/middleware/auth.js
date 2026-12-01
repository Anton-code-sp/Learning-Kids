const { verifyToken } = require("../services/auth.services");
const { getServiceKeys, getDeviceTokens, safeEqual } = require("../config/credentials");

// Autenticación polimórfica: acepta JWT de persona, API key de servicio
// o token de dispositivo (robot) y adjunta la identidad en req.auth.
const authenticate = (req, res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  // 1) JWT de persona
  if (scheme === "Bearer" && token) {
    try {
      const payload = verifyToken(token);
      req.auth = { type: "user", userId: payload.sub, role: payload.role };
      return next();
    } catch (error) {
      if (error.status === 503) {
        return res.status(503).json({ message: error.message });
      }
      return res.status(401).json({ message: "Token inválido o expirado" });
    }
  }

  // 2) API key de servicio
  const apiKey = req.headers["x-api-key"];
  if (apiKey) {
    const match = getServiceKeys().find((entry) => safeEqual(entry.token, apiKey));

    if (!match) {
      return res.status(401).json({ message: "API key inválida" });
    }

    req.auth = { type: "service", serviceId: match.id };
    return next();
  }

  // 3) Token de dispositivo (robot)
  const deviceToken = req.headers["x-device-token"];
  if (deviceToken) {
    const match = getDeviceTokens().find((entry) => safeEqual(entry.token, deviceToken));

    if (!match) {
      return res.status(401).json({ message: "Token de dispositivo inválido" });
    }

    req.auth = { type: "device", deviceId: match.id };
    return next();
  }

  return res.status(401).json({ message: "Credenciales de autenticación requeridas" });
};

const requireType =
  (...types) =>
  (req, res, next) => {
    if (!req.auth) {
      return res.status(401).json({ message: "No autenticado" });
    }

    if (!types.includes(req.auth.type)) {
      return res.status(403).json({
        message: "No tienes permisos para esta acción"
      });
    }

    return next();
  };

const requirePerson = requireType("user");
const requirePersonOrService = requireType("user", "service");
const requireService = requireType("service");
const requireDevice = requireType("device");

// Restringe a personas con los roles indicados.
const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!req.auth) {
      return res.status(401).json({ message: "No autenticado" });
    }

    if (req.auth.type !== "user" || !roles.includes(req.auth.role)) {
      return res.status(403).json({
        message: "No tienes permisos para esta acción"
      });
    }

    return next();
  };

module.exports = {
  authenticate,
  authorize,
  requireType,
  requirePerson,
  requirePersonOrService,
  requireService,
  requireDevice
};
