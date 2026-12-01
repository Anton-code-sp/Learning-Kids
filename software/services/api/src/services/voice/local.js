const getBaseUrl = () =>
  (process.env.VOICE_SERVICE_URL || "http://localhost:8000").replace(/\/$/, "");

const requestError = (message, status = 502) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

// Envía el audio al servicio local de voz (faster-whisper) y devuelve el texto.
const transcribeAudio = async ({
  buffer,
  mimeType = "audio/wav",
  filename = "audio.wav"
}) => {
  const form = new FormData();
  form.append("audio", new Blob([buffer], { type: mimeType }), filename);

  let response;

  try {
    response = await fetch(`${getBaseUrl()}/stt`, { method: "POST", body: form });
  } catch (error) {
    throw requestError("No se pudo conectar con el servicio de voz");
  }

  if (!response.ok) {
    throw requestError(`El servicio de voz falló al transcribir (${response.status})`);
  }

  const data = await response.json();

  if (!data.text) {
    throw requestError("El servicio de voz no devolvió texto");
  }

  return data.text;
};

// Envía el texto al servicio local de voz (Piper/eSpeak) y devuelve el WAV.
const synthesizeSpeech = async (text) => {
  let response;

  try {
    response = await fetch(`${getBaseUrl()}/tts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });
  } catch (error) {
    throw requestError("No se pudo conectar con el servicio de voz");
  }

  if (!response.ok) {
    throw requestError(`El servicio de voz falló al sintetizar (${response.status})`);
  }

  const arrayBuffer = await response.arrayBuffer();

  return {
    format: "wav",
    mimeType: "audio/wav",
    encoding: "base64",
    data: Buffer.from(arrayBuffer).toString("base64")
  };
};

module.exports = { name: "local", transcribeAudio, synthesizeSpeech };
