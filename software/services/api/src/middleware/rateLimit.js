// Límite sencillo en memoria por cuenta (no por IP: en la escuela todos comparten red).
const rateLimit = ({ max, windowMs }) => {
  const hits = new Map();

  return (req, res, next) => {
    const now = Date.now();
    if (hits.size > 5000) {
      for (const [id, value] of hits) if (value.resetAt <= now) hits.delete(id);
    }

    const key = req.auth?.userId || req.auth?.serviceId || req.ip;
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }

    entry.count += 1;
    if (entry.count > max) {
      return res.status(429).json({
        message: "Hiciste muchas preguntas seguidas. Espera un minuto e intenta otra vez."
      });
    }
    return next();
  };
};

module.exports = { rateLimit };
