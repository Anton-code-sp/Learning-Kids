// Genera un WAV silencioso en base64 para el contrato de prueba del robot.
const createSilentWavBase64 = (durationMs = 300, sampleRate = 8000) => {
  const sampleCount = Math.floor((sampleRate * durationMs) / 1000);
  const dataSize = sampleCount * 2; // 16 bits mono
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28); // bytes por segundo
  buffer.writeUInt16LE(2, 32); // alineación de bloque
  buffer.writeUInt16LE(16, 34); // bits por muestra
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  // Las muestras quedan en 0: silencio.
  return buffer.toString("base64");
};

module.exports = { createSilentWavBase64 };
