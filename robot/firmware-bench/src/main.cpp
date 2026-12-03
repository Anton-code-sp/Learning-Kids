// Firmware de banco para Learning Kids.
// Prueba Wi-Fi, microfono I2S, API, STT, IA y TTS sin el flujo de provision
// de RobotDevice. Usa un token fijo de desarrollo.
//
// NO USAR EN AULA. NO ES EL FIRMWARE DE PRODUCCION.

#include <Arduino.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <ArduinoJson.h>
#include <driver/i2s.h>
#include <mbedtls/base64.h>
#include <vector>
#include <algorithm>
#include <cstring>

#if __has_include("bench_config.h")
#include "bench_config.h"
#else
#include "bench_config.example.h"
#endif

static const char *BOUNDARY = "----LearningKidsBenchBoundary";

static uint16_t read16(const uint8_t *p) {
  return (uint16_t)p[0] | ((uint16_t)p[1] << 8);
}

static uint32_t read32(const uint8_t *p) {
  return (uint32_t)p[0] | ((uint32_t)p[1] << 8) |
         ((uint32_t)p[2] << 16) | ((uint32_t)p[3] << 24);
}

static void write16(uint8_t *p, uint16_t v) {
  p[0] = (uint8_t)(v & 0xff);
  p[1] = (uint8_t)((v >> 8) & 0xff);
}

static void write32(uint8_t *p, uint32_t v) {
  p[0] = (uint8_t)(v & 0xff);
  p[1] = (uint8_t)((v >> 8) & 0xff);
  p[2] = (uint8_t)((v >> 16) & 0xff);
  p[3] = (uint8_t)((v >> 24) & 0xff);
}

static void writeWavHeader(uint8_t *h, uint32_t dataSize, uint32_t sampleRate,
                           uint16_t channels, uint16_t bits) {
  memcpy(h, "RIFF", 4);
  write32(h + 4, 36 + dataSize);
  memcpy(h + 8, "WAVE", 4);
  memcpy(h + 12, "fmt ", 4);
  write32(h + 16, 16);
  write16(h + 20, 1);
  write16(h + 22, channels);
  write32(h + 24, sampleRate);
  write32(h + 28, sampleRate * channels * bits / 8);
  write16(h + 32, channels * bits / 8);
  write16(h + 34, bits);
  memcpy(h + 36, "data", 4);
  write32(h + 40, dataSize);
}

static bool installI2sRx() {
  i2s_driver_uninstall(I2S_PORT);

  i2s_config_t config = {};
  config.mode = (i2s_mode_t)(I2S_MODE_MASTER | I2S_MODE_RX);
  config.sample_rate = SAMPLE_RATE;
  config.bits_per_sample = I2S_BITS_PER_SAMPLE_32BIT;
  config.channel_format = I2S_CHANNEL_FMT_ONLY_LEFT;
  config.communication_format = I2S_COMM_FORMAT_STAND_I2S;
  config.intr_alloc_flags = ESP_INTR_FLAG_LEVEL1;
  config.dma_buf_count = 8;
  config.dma_buf_len = 256;
  config.use_apll = false;
  config.tx_desc_auto_clear = false;
  config.fixed_mclk = 0;

  if (i2s_driver_install(I2S_PORT, &config, 0, nullptr) != ESP_OK) {
    return false;
  }

  i2s_pin_config_t pins = {};
  pins.mck_io_num = I2S_PIN_NO_CHANGE;
  pins.bck_io_num = I2S_BCLK;
  pins.ws_io_num = I2S_WS;
  pins.data_out_num = I2S_PIN_NO_CHANGE;
  pins.data_in_num = I2S_MIC_DIN;

  if (i2s_set_pin(I2S_PORT, &pins) != ESP_OK) {
    return false;
  }

  i2s_zero_dma_buffer(I2S_PORT);
  return true;
}

static bool installI2sTx(uint32_t sampleRate) {
  i2s_driver_uninstall(I2S_PORT);

  i2s_config_t config = {};
  config.mode = (i2s_mode_t)(I2S_MODE_MASTER | I2S_MODE_TX);
  config.sample_rate = sampleRate;
  config.bits_per_sample = I2S_BITS_PER_SAMPLE_16BIT;
  config.channel_format = I2S_CHANNEL_FMT_ONLY_LEFT;
  config.communication_format = I2S_COMM_FORMAT_STAND_I2S;
  config.intr_alloc_flags = ESP_INTR_FLAG_LEVEL1;
  config.dma_buf_count = 8;
  config.dma_buf_len = 256;
  config.use_apll = false;
  config.tx_desc_auto_clear = true;
  config.fixed_mclk = 0;

  if (i2s_driver_install(I2S_PORT, &config, 0, nullptr) != ESP_OK) {
    return false;
  }

  i2s_pin_config_t pins = {};
  pins.mck_io_num = I2S_PIN_NO_CHANGE;
  pins.bck_io_num = I2S_BCLK;
  pins.ws_io_num = I2S_WS;
  pins.data_out_num = I2S_SPK_DOUT;
  pins.data_in_num = I2S_PIN_NO_CHANGE;

  if (i2s_set_pin(I2S_PORT, &pins) != ESP_OK) {
    return false;
  }

  i2s_zero_dma_buffer(I2S_PORT);
  return true;
}

static void connectWiFi() {
  Serial.printf("WiFi: conectando a %s\n", WIFI_SSID);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  uint32_t start = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - start < 20000) {
    delay(500);
    Serial.print(".");
  }
  Serial.println();

  if (WiFi.status() == WL_CONNECTED) {
    Serial.printf("WiFi OK: %s\n", WiFi.localIP().toString().c_str());
  } else {
    Serial.println("WiFi ERROR: revisa SSID y password");
  }
}

static bool recordWav(std::vector<uint8_t> &wav) {
  if (!installI2sRx()) {
    Serial.println("I2S RX init failed");
    return false;
  }

  const size_t targetSamples = (size_t)SAMPLE_RATE * RECORD_SECONDS;
  std::vector<int16_t> pcm;
  pcm.reserve(targetSamples);

  int32_t buffer[256];

  while (pcm.size() < targetSamples) {
    size_t bytesRead = 0;
    esp_err_t err = i2s_read(I2S_PORT, buffer, sizeof(buffer), &bytesRead,
                             pdMS_TO_TICKS(1000));
    if (err != ESP_OK || bytesRead == 0) {
      continue;
    }

    size_t samples = bytesRead / sizeof(int32_t);
    for (size_t i = 0; i < samples && pcm.size() < targetSamples; ++i) {
      int32_t sample = buffer[i] >> 16;
      sample = std::max<int32_t>(-32768, std::min<int32_t>(32767, sample));
      pcm.push_back((int16_t)sample);
    }
  }

  wav.resize(44 + pcm.size() * 2);
  writeWavHeader(wav.data(), (uint32_t)(pcm.size() * 2), SAMPLE_RATE, 1, 16);
  memcpy(wav.data() + 44, pcm.data(), pcm.size() * 2);
  return true;
}

static std::vector<uint8_t> buildMultipart(const std::vector<uint8_t> &wav) {
  String head = String("--") + BOUNDARY + "\r\n";
  head += "Content-Disposition: form-data; name=\"audio\"; filename=\"bench.wav\"\r\n";
  head += "Content-Type: audio/wav\r\n\r\n";

  String tail = String("\r\n--") + BOUNDARY + "--\r\n";

  std::vector<uint8_t> body;
  body.reserve(head.length() + wav.size() + tail.length());
  const char *h = head.c_str();
  body.insert(body.end(), h, h + head.length());
  body.insert(body.end(), wav.begin(), wav.end());
  const char *t = tail.c_str();
  body.insert(body.end(), t, t + tail.length());
  return body;
}

static bool postAudio(std::vector<uint8_t> &body, String &response) {
  String url = String(API_BASE_URL) + API_ROBOT_ASK_PATH;

#if USE_HTTPS
  WiFiClientSecure client;
  if (BENCH_INSECURE_TLS) {
    client.setInsecure();
  }
  HTTPClient http;
  if (!http.begin(client, url)) {
    return false;
  }
#else
  WiFiClient client;
  HTTPClient http;
  if (!http.begin(client, url)) {
    return false;
  }
#endif

  http.setTimeout(60000);
  http.addHeader("Content-Type", String("multipart/form-data; boundary=") + BOUNDARY);
  http.addHeader("x-device-token", BENCH_DEVICE_TOKEN);

  int code = http.POST(body.data(), body.size());
  response = http.getString();
  http.end();

  if (code < 200 || code >= 300) {
    Serial.printf("HTTP %d: %s\n", code, response.c_str());
    return false;
  }

  return true;
}

static bool decodeBase64(const char *input, std::vector<uint8_t> &output) {
  size_t len = strlen(input);
  output.resize((len * 3) / 4 + 4);
  size_t outLen = 0;
  int ret = mbedtls_base64_decode(output.data(), output.size(), &outLen,
                                  (const unsigned char *)input, len);
  if (ret != 0) {
    return false;
  }
  output.resize(outLen);
  return true;
}

static bool playWav(const std::vector<uint8_t> &wav) {
  if (wav.size() < 44 || memcmp(wav.data(), "RIFF", 4) != 0 ||
      memcmp(wav.data() + 8, "WAVE", 4) != 0) {
    Serial.println("WAV invalido");
    return false;
  }

  uint32_t sampleRate = 16000;
  uint16_t channels = 1;
  uint16_t bits = 16;
  const uint8_t *pcm = nullptr;
  size_t pcmSize = 0;

  size_t pos = 12;
  while (pos + 8 <= wav.size()) {
    char id[5] = {0};
    memcpy(id, wav.data() + pos, 4);
    uint32_t chunkSize = read32(wav.data() + pos + 4);

    if (memcmp(id, "fmt ", 4) == 0 && pos + 8 + 16 <= wav.size()) {
      channels = read16(wav.data() + pos + 10);
      sampleRate = read32(wav.data() + pos + 12);
      bits = read16(wav.data() + pos + 22);
    }

    if (memcmp(id, "data", 4) == 0) {
      pcm = wav.data() + pos + 8;
      pcmSize = chunkSize;
      size_t available = wav.size() - (pos + 8);
      if (pcmSize > available) {
        pcmSize = available;
      }
      break;
    }

    pos += 8 + chunkSize + (chunkSize & 1);
  }

  if (!pcm || pcmSize == 0) {
    Serial.println("WAV sin datos");
    return false;
  }

  if (bits != 16) {
    Serial.printf("WAV bits no soportados: %u\n", bits);
    return false;
  }

  (void)channels;

  if (!installI2sTx(sampleRate)) {
    Serial.println("I2S TX init failed");
    return false;
  }

  size_t written = 0;
  while (written < pcmSize) {
    size_t chunk = std::min<size_t>(1024, pcmSize - written);
    size_t bytesOut = 0;
    i2s_write(I2S_PORT, pcm + written, chunk, &bytesOut, pdMS_TO_TICKS(1000));
    written += bytesOut;
    if (bytesOut == 0) {
      break;
    }
  }

  delay(50);
  i2s_driver_uninstall(I2S_PORT);
  return true;
}

static void handleResponse(const String &payload) {
  JsonDocument doc;
  DeserializationError err = deserializeJson(doc, payload);
  if (err) {
    Serial.printf("JSON error: %s\n", err.c_str());
    return;
  }

  const char *transcript = doc["data"]["transcript"] | "";
  const char *answer = doc["data"]["answer"] | "";
  const char *audio = doc["data"]["audio"]["data"] | "";

  Serial.printf("TRANSCRIPT: %s\n", transcript);
  Serial.printf("ANSWER: %s\n", answer);

  if (audio && strlen(audio) > 0) {
    std::vector<uint8_t> wav;
    if (decodeBase64(audio, wav)) {
      playWav(wav);
    } else {
      Serial.println("Base64 decode failed");
    }
  }
}

static void captureAndAsk() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("Sin WiFi; no se puede enviar");
    return;
  }

  Serial.println("Grabando...");
  std::vector<uint8_t> wav;
  if (!recordWav(wav)) {
    Serial.println("Fallo la grabacion");
    return;
  }

  Serial.printf("Grabado: %u bytes\n", (unsigned)wav.size());
  std::vector<uint8_t> body = buildMultipart(wav);

  String response;
  if (!postAudio(body, response)) {
    Serial.println("Fallo el envio");
    return;
  }

  handleResponse(response);
  installI2sRx();
}

static void printHelp() {
  Serial.println("Comandos: c = grabar y preguntar, i = info, h = ayuda");
  Serial.println("Boton: pulsa para grabar");
}

static void printInfo() {
  Serial.printf("Device: %s\n", BENCH_DEVICE_ID);
  Serial.printf("API: %s%s\n", API_BASE_URL, API_ROBOT_ASK_PATH);
  Serial.printf("WiFi: %s\n", WiFi.status() == WL_CONNECTED ? "OK" : "ERROR");
  if (WiFi.status() == WL_CONNECTED) {
    Serial.printf("IP: %s\n", WiFi.localIP().toString().c_str());
  }
  Serial.printf("I2S: BCLK=%d WS=%d MIC=%d SPK=%d\n", I2S_BCLK, I2S_WS,
                I2S_MIC_DIN, I2S_SPK_DOUT);
}

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println();
  Serial.println("Learning Kids - firmware de banco");
  Serial.println("NO USAR EN AULA. Token fijo de desarrollo.");

  pinMode(BENCH_BUTTON_PIN, INPUT_PULLUP);
  connectWiFi();

  if (!installI2sRx()) {
    Serial.println("I2S RX init failed al arrancar");
  }

  printHelp();
  printInfo();
}

void loop() {
  static bool lastButton = HIGH;
  static uint32_t lastDebounce = 0;

  bool button = digitalRead(BENCH_BUTTON_PIN);
  if (lastButton == HIGH && button == LOW && millis() - lastDebounce > 400) {
    lastDebounce = millis();
    captureAndAsk();
  }
  lastButton = button;

  if (Serial.available()) {
    char c = (char)Serial.read();
    if (c == 'c' || c == 'C') {
      captureAndAsk();
    } else if (c == 'i' || c == 'I') {
      printInfo();
    } else if (c == 'h' || c == 'H') {
      printHelp();
    }
  }

  delay(20);
}
