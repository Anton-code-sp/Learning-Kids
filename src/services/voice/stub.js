const { createSilentWavBase64 } = require("../../utils/audio");

// Proveedor simulado: no procesa audio real.
const transcribeAudio = async () => "Pregunta recibida por audio (transcripción simulada).";

const synthesizeSpeech = async () => ({
  format: "wav",
  mimeType: "audio/wav",
  encoding: "base64",
  data: createSilentWavBase64()
});

module.exports = { name: "stub", transcribeAudio, synthesizeSpeech };
