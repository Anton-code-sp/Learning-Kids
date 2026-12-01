const providers = {
  stub: require("./stub"),
  local: require("./local")
};

const name = process.env.VOICE_PROVIDER || "stub";
const provider = providers[name];

if (!provider) {
  throw new Error(`VOICE_PROVIDER no válido: ${name}. Usa "stub" o "local".`);
}

module.exports = provider;
