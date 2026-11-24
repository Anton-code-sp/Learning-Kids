const crypto = require("crypto");

// Parsea listas como "token=id,token2" en entradas { token, id }.
const parseEntries = (raw, defaultId) =>
  (raw || "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const separator = entry.indexOf("=");
      if (separator === -1) return { token: entry, id: defaultId };

      return {
        token: entry.slice(0, separator).trim(),
        id: entry.slice(separator + 1).trim() || defaultId
      };
    });

// Comparación en tiempo constante para no filtrar información por longitud de tiempo.
const safeEqual = (a, b) => {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));

  if (left.length !== right.length) return false;

  return crypto.timingSafeEqual(left, right);
};

const getServiceKeys = () => parseEntries(process.env.SERVICE_API_KEYS, "service");
const getDeviceTokens = () => parseEntries(process.env.ROBOT_DEVICE_TOKENS, "robot");

module.exports = { parseEntries, safeEqual, getServiceKeys, getDeviceTokens };
