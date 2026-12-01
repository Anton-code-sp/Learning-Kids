# Contrato de API

**Estado:** pendiente.

Aquí debe vivir el contrato que comparten las apps, la API y el robot:

- Especificación OpenAPI de `/api/*`.
- Tipos TypeScript generados o escritos a mano.
- Ejemplos de solicitud y respuesta.
- Simulador del robot para probar sin hardware.

Hoy el contrato existe solo como tablas en
`software/services/api/README.md` y en
`software/services/api/docs/alcance-y-plan-api.md`. El primer paso es
convertirlo en un archivo versionado y añadir pruebas de contrato.
