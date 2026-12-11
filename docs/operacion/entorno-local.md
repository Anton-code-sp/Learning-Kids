# Entorno local

## Requisitos

- Node.js 20 o superior.
- MongoDB local o MongoDB Atlas.
- Docker Desktop (opcional, para el servicio de voz).
- Python 3.12 (solo si se corre la voz sin Docker).
- Git.
- PlatformIO (solo para el firmware del robot).

## API

```bash
cd software/services/api
npm install
cp .env.example .env
npm test
npm run dev
```

Variables mínimas en `.env`:

- `MONGODB_URI`
- `JWT_SECRET`
- `OPENROUTER_API_KEY` (para la IA)
- `SERVICE_API_KEYS` y `ROBOT_DEVICE_TOKENS` (si se prueban identidades máquina)

La API escucha en `http://localhost:3000`.

## MongoDB

Opción local con Docker:

```bash
docker run -d --name learning-kids-mongo -p 27017:27017 mongo:7
```

Cadena: `mongodb://localhost:27017/learning_kids`.

## Servicio de voz

```bash
cd software/services/api
docker compose up --build
```

Voz simulada:

```bash
VOICE_PROVIDER=stub docker compose up --build
```

El primer arranque descarga el modelo de Whisper. La voz de salida usa eSpeak NG;
Piper es opcional.

## Semilla

- `npm run seed:admin` crea el administrador inicial.
- `npm run seed:demo` carga el ejemplo para presentar: la docente
  `maestra.laura`, el grupo 6° A con 8 alumnos, el proyecto "Cuidemos el agua"
  con 3 temas, 3 materiales, 3 actividades y 11 entregas (3 con pregunta
  abierta por revisar). La alumna de muestra `sofia.ramirez` tiene 2 entregas (una ya revisada) y 1 pendiente. El contenido está en `scripts/demoContent.js`. Todas las
  cuentas usan `DEMO_PASSWORD` o, si no existe, `LearningKids2026`. Se puede
  repetir sin duplicar. Escribe las páginas del material en
  `apps/learning-kids/public/material/` (y en `dist/` si ya existe).

## Apps

- Docente: `cd software/apps/docente-web && npm install && npm run dev`.
- Alumno (PWA): `cd software/apps/estudiante-pwa && npm install && npm run dev`.
- Build de la PWA: `npm run build` y servir `dist/` por HTTPS o `localhost`.
- La PWA debe tener manifest, iconos y service worker para ser instalable.

Ambas están pendientes de crear. Hasta entonces, la API se prueba con `npm test`
y con un cliente HTTP. La app del alumno no requiere Android Studio ni Xcode.

## Robot

Antes de compilar, crear el dispositivo:

```bash
curl -X POST http://localhost:3000/api/robot-devices \
  -H "Authorization: Bearer <jwt-admin>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Robot aula 1","groupId":"<id>","projectId":"<id>"}'
```

La respuesta trae `deviceId` y el token una sola vez. Guardarlo en la NVS del
ESP32-S3; no ponerlo en el repositorio.

```bash
cd robot/firmware
pio run
pio run -t upload
```

El firmware no necesita `ROBOT_GROUP_ID` ni `ROBOT_PROJECT_ID`: el contexto sale
del dispositivo registrado. La autenticación se detalla en
`docs/arquitectura/autenticacion-robot.md`.

### Firmware de banco

Para probar voz, API e IA antes de implementar `RobotDevice`:

```bash
cd robot/firmware-bench
copy include\bench_config.example.h include\bench_config.h
pio run
pio run -t upload
pio device monitor
```

El servidor debe tener `ROBOT_DEVICE_TOKENS=bench-token=bench-robot` y el
firmware el mismo token. Es solo para banco; ver
`robot/firmware-bench/README.md`.

## Contrato

El contrato vivirá en `software/packages/contrato/openapi.yaml`. Mientras no
exista, la referencia es `docs/arquitectura/contrato-api.md`.

## Problemas comunes

| Síntoma | Causa probable |
|---|---|
| `ECONNREFUSED 27017` | MongoDB no está corriendo |
| `401` en todo | Falta `Authorization: Bearer` o el token expiró |
| `503` en IA | Falta `OPENROUTER_API_KEY` |
| La voz tarda la primera vez | Se está descargando el modelo de Whisper |
| `docker compose` no encuentra la voz | Ejecutar desde `software/services/api` |

## Seguridad

- `.env` no se versiona.
- Los tokens de robot y las API keys no se comparten.
- No se usan datos reales de menores en desarrollo.
