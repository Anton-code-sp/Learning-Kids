# Entorno local

## Requisitos

- Node.js 22.22.2+, 24.15+ o 26+ según `engines.node` (se recomienda 24 LTS).
  El piso lo impone jsdom 31; Vitest 5 y React Router 8 tampoco admiten Node 20,
  que ya está fuera de soporte. Vite 8 sí funciona desde Node 20.19.
- MongoDB local o MongoDB Atlas (solo para la API real; el mock no lo necesita).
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
- La semilla de demostración (`seed:demo`) se creará con el contrato y el modelo
  de la Fase 1. Debe crear docente, grupos, alumnos, proyecto, material,
  actividad y conversación de ejemplo.

## Apps web (monorepo)

Una sola instalación desde la raíz cubre las dos apps y los paquetes
compartidos:

```bash
npm install
npm run mock           # terminal 1: API simulada
npm run dev:docente    # terminal 2: app del docente
npm run dev:estudiante # terminal 3: PWA del alumno
```

| Proceso | URL | Puerto |
|---|---|---|
| Mock de la API | `http://localhost:3001` | 3001 |
| App docente (Vite) | `http://localhost:5173` | 5173 |
| PWA del alumno (Vite) | `http://localhost:5174` | 5174 |

5173 y 5174 son los puertos por defecto de Vite; si están ocupados, Vite usará
el siguiente disponible. Los previews de Playwright sí usan `--strictPort`.

Las apps proxean `/api` al mock (`http://localhost:3001`), así que no
necesitan CORS ni MongoDB. La API real escucha en 3000 y se cambia el destino
del proxy cuando se integre.

### Credenciales de la demo

| Usuario | Rol | Contraseña |
|---|---|---|
| `ana.docente` | Docente de 6.º A y 6.º B | `Demo1234!` |
| `beto.docente` | Docente de 6.º C | `Demo1234!` |
| `alumno.6a` | Alumno de 6.º A | `Demo1234!` |
| `alumno.6b` | Alumno de 6.º B | `Demo1234!` |

Los datos se reinician cada vez que se levanta el mock.

### PWA: build y preview

El service worker está apagado en desarrollo; para probar la instalación hay
que compilar y servir `dist/`:

```bash
npm run build -w @learning-kids/estudiante-pwa
npm run preview -w @learning-kids/estudiante-pwa -- --port 4174 --strictPort
```

Abrir `http://localhost:4174/alumno/`. El build usa `base: "/alumno/"`; en
los E2E, Playwright compila y sirve ambos previews (4173 para docente y 4174
para alumno) junto con el mock. La PWA no requiere Android Studio ni Xcode.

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

La fuente de verdad es `software/packages/contrato/openapi.yaml`;
`docs/arquitectura/contrato-api.md` es el resumen legible. Comandos:

```bash
npm run generate -w @learning-kids/contrato  # regenera src/schema.d.ts
npm run lint -w @learning-kids/contrato      # Redocly lint del OpenAPI
npm test -w @learning-kids/contrato          # pruebas de contrato
npm run mock                                 # servidor simulado en 3001
```

Nunca se edita `src/schema.d.ts` a mano.

## Problemas comunes

| Síntoma | Causa probable |
|---|---|
| `ECONNREFUSED 27017` | MongoDB no está corriendo |
| `401` en todo | Falta la cookie `lk_session`, expiró o el mock se reinició |
| `503` en IA | Falta `OPENROUTER_API_KEY` |
| La voz tarda la primera vez | Se está descargando el modelo de Whisper |
| `docker compose` no encuentra la voz | Ejecutar desde `software/services/api` |

## Seguridad

- `.env` no se versiona.
- Los tokens de robot y las API keys no se comparten.
- No se usan datos reales de menores en desarrollo.
