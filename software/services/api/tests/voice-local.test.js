process.env.NODE_ENV = "test";

const { test, before, after } = require("node:test");
const assert = require("node:assert");
const http = require("node:http");

let server;
let baseUrl;

before(async () => {
  server = http.createServer((req, res) => {
    if (req.method === "POST" && req.url === "/stt") {
      const chunks = [];
      req.on("data", (chunk) => chunks.push(chunk));
      req.on("end", () => {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ text: "texto transcrito" }));
      });
      return;
    }

    if (req.method === "POST" && req.url === "/tts") {
      const chunks = [];
      req.on("data", (chunk) => chunks.push(chunk));
      req.on("end", () => {
        res.writeHead(200, { "Content-Type": "audio/wav" });
        res.end(Buffer.from("RIFF-fake-wav"));
      });
      return;
    }

    res.writeHead(404);
    res.end();
  });

  await new Promise((resolve) => server.listen(0, resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test("transcribeAudio envía el audio y devuelve el texto", async () => {
  process.env.VOICE_SERVICE_URL = baseUrl;
  const local = require("../src/services/voice/local");

  const text = await local.transcribeAudio({
    buffer: Buffer.from("audio"),
    mimeType: "audio/wav"
  });

  assert.equal(text, "texto transcrito");
});

test("synthesizeSpeech devuelve el audio en base64", async () => {
  process.env.VOICE_SERVICE_URL = baseUrl;
  const local = require("../src/services/voice/local");

  const audio = await local.synthesizeSpeech("hola");

  assert.equal(audio.format, "wav");
  assert.equal(audio.encoding, "base64");
  assert.equal(Buffer.from(audio.data, "base64").toString(), "RIFF-fake-wav");
});

test("si el servicio de voz no responde, lanza un error 502", async () => {
  process.env.VOICE_SERVICE_URL = "http://127.0.0.1:1";
  const local = require("../src/services/voice/local");

  await assert.rejects(
    () => local.transcribeAudio({ buffer: Buffer.from("audio") }),
    (error) => error.status === 502
  );
});
