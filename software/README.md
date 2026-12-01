# Software

| Ruta | Qué es | Estado |
|---|---|---|
| `services/api/` | API REST Node/Express + MongoDB | Funciona |
| `services/voz/` | Servicio Python de STT/TTS | Funciona en Docker |
| `apps/docente-web/` | Plataforma del docente (React + TS) | Pendiente |
| `apps/estudiante-movil/` | App del estudiante (React Native + TS) | Pendiente |
| `packages/contrato/` | OpenAPI, tipos y simulador del robot | Pendiente |
| `infra/` | Orquestación y despliegue | Pendiente |

Todas las apps consumen la API. Ninguna accede directamente a MongoDB.
