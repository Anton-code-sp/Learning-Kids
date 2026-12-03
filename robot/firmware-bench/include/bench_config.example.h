#pragma once

// Copia este archivo a bench_config.h y ajusta los valores.
// bench_config.h esta ignorado por Git: no subas credenciales.

// Wi-Fi
#define WIFI_SSID "TU_WIFI"
#define WIFI_PASSWORD "TU_PASSWORD"

// API
#define API_BASE_URL "http://192.168.1.100:3000"
#define API_ROBOT_ASK_PATH "/api/robot/ask"
#define BENCH_DEVICE_TOKEN "bench-token"
#define BENCH_DEVICE_ID "bench-robot"
#define USE_HTTPS 0
#define BENCH_INSECURE_TLS 1

// Captura
#define SAMPLE_RATE 16000
#define RECORD_SECONDS 3

// I2S: microfono INMP441 y amplificador MAX98357A comparten BCLK y WS.
// Ajusta estos GPIO al cableado real antes de flashear.
#define I2S_PORT I2S_NUM_0
#define I2S_BCLK 4
#define I2S_WS 5
#define I2S_MIC_DIN 6
#define I2S_SPK_DOUT 7

// Boton de banco (activo en bajo)
#define BENCH_BUTTON_PIN 47
