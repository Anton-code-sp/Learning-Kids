# Firmware de banco — voz e IA

**Estado:** banco, no producción.
**Placa:** ESP32-S3 DevKitC-1.
**Objetivo:** probar Wi-Fi, micrófono I2S, API, STT, IA y TTS sin implementar
el flujo de provisión y rotación de `RobotDevice`.

> **No usar en aula.** Este firmware usa un token fijo de desarrollo y, por
> defecto, HTTP en la red local. El firmware de producción usará `RobotDevice`,
> HTTPS con certificado y rotación de token.

## Qué prueba

- Conexión Wi-Fi.
- Captura de audio por I2S (INMP441).
- Envío multipart a `/api/robot/ask`.
- Transcripción con el servicio de voz.
- Respuesta de la IA con OpenRouter.
- Reproducción de la respuesta por I2S (MAX98357A).
- Botón físico y comandos por serial.

## Qué no prueba

- Provisión de `RobotDevice` ni rotación de token.
- Contexto de grupo/proyecto en la consulta (el endpoint actual es genérico).
- RAG sobre material del docente.
- Motores, pantalla TFT, mando RF o sensor de distancia.
- TLS con certificado válido (usa `setInsecure` si se activa HTTPS).

## Hardware mínimo

| Módulo | Conexión |
|---|---|
| INMP441 | VDD 3.3 V, GND, SCK → GPIO 4, WS → GPIO 5, SD → GPIO 6, L/R → GND |
| MAX98357A | VIN 5 V, GND, BCLK → GPIO 4, LRC → GPIO 5, DIN → GPIO 7 |
| Altavoz | SPK+ / SPK− del MAX98357A |
| Botón | GPIO 47 a GND; pull-up interno |
| Alimentación | GND común entre módulos; 5 V para el amplificador |

Los GPIO son una propuesta de banco. Ajústalos en `bench_config.h` según el cableado
real y el mapa de pines del robot. El INMP441 y el MAX98357A comparten BCLK y
WS; el firmware reconfigura el mismo puerto I2S entre escucha y reproducción.

## Servidor

En `software/services/api/.env`:

```
ROBOT_DEVICE_TOKENS=bench-token=bench-robot
VOICE_PROVIDER=local
OPENROUTER_API_KEY=tu_clave
```

Para una primera prueba sin voz real:

```
VOICE_PROVIDER=stub
```

Levanta API y voz:

```bash
cd software/services/api
docker compose up --build
```

La API debe ser accesible desde el robot en la red local. Si usas Docker, publica
el puerto 3000 y usa la IP de la computadora, no `localhost`.

## Configuración del firmware

```bash
cd robot/firmware-bench
copy include\bench_config.example.h include\bench_config.h
```

Edita `include/bench_config.h`:

- `WIFI_SSID` y `WIFI_PASSWORD`.
- `API_BASE_URL` con la IP de la computadora, por ejemplo
  `http://192.168.1.100:3000`.
- `BENCH_DEVICE_TOKEN` igual al token del servidor (`bench-token`).
- Pines I2S y botón.

`bench_config.h` está ignorado por Git.

## Compilar y flashear

```bash
pio run
pio run -t upload
pio device monitor
```

Si no tienes PlatformIO:

```bash
pip install platformio
```

## Uso

1. Abre el monitor serial a 115200.
2. Pulsa el botón o envía `c`.
3. El monitor muestra `TRANSCRIPT` y `ANSWER`.
4. El altavoz reproduce la respuesta.
5. `i` muestra la IP y la URL; `h` muestra la ayuda.

## Problemas comunes

| Síntoma | Causa probable |
|---|---|
| `HTTP 401` | El token no coincide con `ROBOT_DEVICE_TOKENS` |
| `HTTP 400` | Audio vacío o formato no aceptado |
| `HTTP 502` | Servicio de voz o proveedor de IA no disponible |
| No hay audio | Pines I2S, alimentación del MAX98357A o altavoz |
| Micrófono en silencio | L/R del INMP441, 3.3 V o pin SD |
| No conecta Wi-Fi | ESP32 solo usa 2.4 GHz; revisa SSID y password |
| Se queda grabando | Pines I2S o DMA; revisa el monitor serial |

## Seguridad

- Este firmware es de banco. No se usa con estudiantes.
- El token es fijo y de desarrollo. Al terminar, elimínalo de
  `ROBOT_DEVICE_TOKENS`.
- HTTP solo en una red local aislada. En cualquier red compartida usa HTTPS.
- `BENCH_INSECURE_TLS 1` desactiva la validación de certificado; es solo para
  banco.
- No subas `bench_config.h` ni tokens al repositorio.
- El firmware de producción usará `RobotDevice`, contexto de grupo/proyecto,
  rotación y TLS validado.

## Relación con la autenticación

No se abre un endpoint sin autenticación. El firmware usa un token fijo que la
API ya acepta en `ROBOT_DEVICE_TOKENS`, sin implementar la provisión ni la
rotación de `RobotDevice`. Es la forma segura de probar voz y API antes de la
autenticación definitiva.

Ver `docs/arquitectura/autenticacion-robot.md`.
