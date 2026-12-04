# Arquitectura

| Documento | Qué contiene |
|---|---|
| [`modelo-datos.md`](modelo-datos.md) | Entidades, relaciones, índices e invariantes |
| [`flujos.md`](flujos.md) | Flujos del docente, alumno, IA, mensajería y robot |
| [`contrato-api.md`](contrato-api.md) | Convenciones y mapa de endpoints |
| [`arquitectura-frontend.md`](arquitectura-frontend.md) | Apps, monorepo, contrato, autenticación, PWA y despliegue |

El contrato formal vive en `software/packages/contrato/openapi.yaml` y es la
fuente de verdad de tipos, cliente, mock y pruebas. La implementación de cada
servicio vive en `software/`.
