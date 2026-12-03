# LearningKids API

Backend REST para **Learning Kids**, la plataforma educativa de primaria. Guarda contenido
docente, gestiona usuarios y responde consultas con IA. Atiende a alumnos, maestros,
administradores, otros servicios y al robot ESP32.

- **Stack:** Node.js + Express + MongoDB (Mongoose)
- **Arquitectura:** monolito modular
- **Asistente de IA:** "Louz" (OpenRouter)

El alcance completo y el plan por días están en [`docs/alcance-y-plan-api.md`](docs/alcance-y-plan-api.md).

---

## Requisitos

- Node.js 20+ (probado con Node 26)
- Una base MongoDB (Atlas o local)

## Instalación

```bash
npm install
cp .env.example .env   # en Windows: copy .env.example .env
```

Completa las variables de `.env`. Como mínimo `MONGODB_URI`. Para usar la IA, añade
`OPENROUTER_API_KEY`.

## Scripts

| Comando | Descripción |
|---|---|
| `npm start` | Inicia el servidor |
| `npm run dev` | Inicia con recarga automática (nodemon) |
| `npm test` | Ejecuta la suite de pruebas (Node test + MongoDB en memoria) |
| `npm run seed:admin` | Crea el administrador inicial (`ADMIN_USERNAME`/`ADMIN_PASSWORD`) |

## Docker

El proyecto incluye dos servicios: `api` (Node) y `voice` (Whisper + Piper/eSpeak).

```bash
docker compose up --build
```

- API: http://localhost:3000
- Voz: http://localhost:8000

El servicio de voz descarga el modelo de Whisper (`small` por defecto) la primera vez que
transcribe. El mismo compose funciona en tu PC y en un servidor.

Los modelos se guardan en el volumen `voice-models`, así no se descargan de nuevo. La voz de
salida usa **eSpeak NG** por defecto; para una voz más natural con **Piper**, define
`PIPER_MODEL` con la ruta al `.onnx` dentro del contenedor.

Para usar solo la API con voz simulada:

```bash
VOICE_PROVIDER=stub docker compose up --build
```

En PowerShell: `$env:VOICE_PROVIDER="stub"; docker compose up --build`.

**GPU opcional:** con Docker Desktop + WSL2 y NVIDIA Container Toolkit, añade `gpus: all` al
servicio `voice` y usa `WHISPER_DEVICE=cuda`, `WHISPER_COMPUTE_TYPE=float16`.

## Variables de entorno

| Variable | Uso |
|---|---|
| `PORT` | Puerto del servidor (por defecto 3000) |
| `MONGODB_URI` | Cadena de conexión de MongoDB |
| `OPENROUTER_API_KEY` | Clave para el asistente de IA |
| `OPENROUTER_MODEL` | Modelo de OpenRouter (opcional) |
| `JWT_SECRET` / `JWT_EXPIRES_IN` | Autenticación de personas |
| `CORS_ORIGINS` | Orígenes permitidos, separados por comas |
| `SERVICE_API_KEYS` | API keys de servicios externos |
| `ROBOT_DEVICE_TOKENS` | Tokens de dispositivos robot |
| `VOICE_PROVIDER` | `stub` (simulado) o `local` (servicio de voz) |
| `VOICE_SERVICE_URL` | URL del servicio de voz (por defecto `http://localhost:8000`) |
| `WHISPER_MODEL` / `WHISPER_DEVICE` | Modelo y dispositivo de faster-whisper |
| `PIPER_MODEL` | Ruta opcional al modelo Piper; si falta, usa eSpeak NG |

## Endpoints

Base: `/api`.

### Autenticación de personas

| Método | Ruta | Acceso |
|---|---|---|
| `POST` | `/api/auth/register` | Público (roles `STUDENT` o `TEACHER`) |
| `POST` | `/api/auth/login` | Público |
| `GET` | `/api/auth/me` | Requiere JWT |

El registro y el login devuelven `{ data: { user, token } }`. Envía el token como
`Authorization: Bearer <token>`.

El rol `ADMIN` no se puede crear desde el registro: usa `npm run seed:admin`.

### Identidades máquina

| Tipo | Credencial | Acceso |
|---|---|---|
| Servicio ("otra API") | cabecera `x-api-key` | Lectura de contenido y consulta al asistente |
| Robot ESP32 | cabecera `x-device-token` | Solo `/api/robot/*` |

**Fase 1:** los dispositivos se registrarán en `RobotDevice` con contexto de
grupo y proyecto; `ROBOT_DEVICE_TOKENS` queda solo para pruebas locales. Ver
`docs/arquitectura/autenticacion-robot.md`.

Las claves se configuran en `SERVICE_API_KEYS` y `ROBOT_DEVICE_TOKENS`, con formato
`token=id` y separadas por comas. Ejemplo:

```
SERVICE_API_KEYS=clave-secreta=backend-movil
ROBOT_DEVICE_TOKENS=token-robot=robot-aula-1
```

### Robot

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/api/robot/commands` | Ejecuta un comando permitido: `{ "action": "AVANZAR" }` |
| `GET` | `/api/robot/state` | Estado del dispositivo y acciones permitidas |
| `POST` | `/api/robot/ask` | Envía audio (`multipart`, campo `audio`) o `{ "question": "..." }` |

Respuesta de `/api/robot/ask`:

```json
{
  "data": {
    "transcript": "¿Qué es la fotosíntesis?",
    "answer": "La fotosíntesis es...",
    "audio": {
      "format": "wav",
      "mimeType": "audio/wav",
      "encoding": "base64",
      "data": "..."
    },
    "action": null,
    "provider": "local",
    "stub": false
  }
}
```

Con `VOICE_PROVIDER=local` la transcripción y el audio son reales; con `stub` son simulados.

Acciones permitidas: `AVANZAR`, `RETROCEDER`, `GIRAR_IZQUIERDA`, `GIRAR_DERECHA`,
`SALUDAR`, `DETENER`. Cada comando aceptado queda registrado para auditoría.

### Recursos

- `GET /api/health` — comprobación de estado (público).
- `POST /api/chat-messages/ask` — consulta al asistente de IA (autenticado).
- Recursos CRUD: `/users`, `/students`, `/tutors`, `/educational-fields`, `/projects`,
  `/topics`, `/educational-resources`, `/tests`, `/questions`, `/results`, `/chats`,
  `/chat-messages`.

Cada recurso expone `POST /`, `GET /`, `GET /:id`, `PUT /:id` y `DELETE /:id`. Todos los
recursos requieren JWT. Las escrituras de contenido y la gestión de usuarios están
restringidas por rol.

## Estructura

```
server.js                 arranque (DB + servidor)
src/
  app.js                  middlewares, rutas y manejo de errores
  config/                 conexión a MongoDB y CORS
  controllers/            lógica de cada recurso
  middleware/             manejo centralizado de errores
  models/                 esquemas Mongoose
  routes/                 definición de rutas
  services/               IA y voz (proveedores stub/local)
../voz/                    servicio Python de STT/TTS (Whisper + Piper/eSpeak)
docker-compose.yml        API + servicio de voz
Dockerfile                imagen de la API
tests/                    pruebas de integración
docs/                     alcance y plan
```

## Pruebas

```bash
npm test
```

Las pruebas levantan un MongoDB en memoria y no tocan tu base real.
