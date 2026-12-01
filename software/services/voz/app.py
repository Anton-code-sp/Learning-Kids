import os
import shutil
import subprocess
import tempfile
import wave

import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.responses import Response
from faster_whisper import WhisperModel

app = FastAPI(title="LearningKids Voice Service")

WHISPER_MODEL = os.getenv("WHISPER_MODEL", "small")
WHISPER_DEVICE = os.getenv("WHISPER_DEVICE", "cpu")
WHISPER_COMPUTE_TYPE = os.getenv("WHISPER_COMPUTE_TYPE", "int8")
WHISPER_LANGUAGE = os.getenv("WHISPER_LANGUAGE", "es")

PIPER_BIN = os.getenv("PIPER_BIN", "piper")
PIPER_MODEL = os.getenv("PIPER_MODEL", "")
ESPEAK_BIN = os.getenv("ESPEAK_BIN", "espeak-ng")
ESPEAK_VOICE = os.getenv("ESPEAK_VOICE", "es")

_model = None


def get_model() -> WhisperModel:
    """Carga el modelo de Whisper una sola vez (la primera petición puede tardar)."""
    global _model
    if _model is None:
        _model = WhisperModel(
            WHISPER_MODEL,
            device=WHISPER_DEVICE,
            compute_type=WHISPER_COMPUTE_TYPE,
        )
    return _model


def decode_to_array(path: str) -> np.ndarray:
    """Convierte cualquier audio a PCM 16 kHz mono (float32) usando ffmpeg.

    Evita depender de PyAV para decodificar, que cambia entre versiones.
    """
    converted = f"{path}.16k.wav"
    try:
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-i",
                path,
                "-ar",
                "16000",
                "-ac",
                "1",
                "-f",
                "wav",
                converted,
            ],
            check=True,
            capture_output=True,
        )
        with wave.open(converted, "rb") as wav_file:
            frames = wav_file.readframes(wav_file.getnframes())
        return np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32768.0
    finally:
        if os.path.exists(converted):
            os.unlink(converted)


@app.get("/health")
def health():
    return {"status": "ok", "whisper_model": WHISPER_MODEL}


@app.post("/stt")
async def stt(audio: UploadFile = File(...)):
    data = await audio.read()
    if not data:
        raise HTTPException(status_code=400, detail="Audio vacío")

    temp_path = None
    try:
        with tempfile.NamedTemporaryFile(suffix=".bin", delete=False) as tmp:
            tmp.write(data)
            temp_path = tmp.name

        audio_array = decode_to_array(temp_path)
        segments, _info = get_model().transcribe(
            audio_array,
            language=WHISPER_LANGUAGE,
            vad_filter=True,
        )
        text = " ".join(segment.text.strip() for segment in segments).strip()
    finally:
        if temp_path and os.path.exists(temp_path):
            os.unlink(temp_path)

    return {"text": text}


@app.post("/tts")
async def tts(payload: dict):
    text = str((payload or {}).get("text", "")).strip()
    if not text:
        raise HTTPException(status_code=400, detail="Texto vacío")

    return Response(content=synthesize(text), media_type="audio/wav")


def synthesize(text: str) -> bytes:
    """Sintetiza voz con Piper si hay modelo; si no, usa eSpeak NG."""
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as out:
        output_path = out.name

    try:
        if PIPER_MODEL and shutil.which(PIPER_BIN):
            subprocess.run(
                [PIPER_BIN, "--model", PIPER_MODEL, "--output_file", output_path],
                input=text.encode("utf-8"),
                check=True,
                capture_output=True,
            )
        else:
            subprocess.run(
                [ESPEAK_BIN, "-v", ESPEAK_VOICE, "--stdin", "-w", output_path],
                input=text.encode("utf-8"),
                check=True,
                capture_output=True,
            )

        with open(output_path, "rb") as audio_file:
            return audio_file.read()
    finally:
        if os.path.exists(output_path):
            os.unlink(output_path)
