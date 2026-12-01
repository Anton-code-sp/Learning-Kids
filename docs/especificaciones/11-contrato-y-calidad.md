# Especificación — Contrato y calidad

**Estado:** propuesta
**Fase:** 1
**Depende de:** todas las especificaciones
**Relacionado:** `docs/arquitectura/contrato-api.md`

## 1. Problema

Sin un contrato versionado, las apps y el firmware adivinan rutas y tipos. Sin
pruebas negativas, la autorización se rompe sin que nadie lo note.

## 2. Alcance

### Incluye

- OpenAPI 3.1 en `software/packages/contrato/openapi.yaml`.
- Tipos compartidos para las apps.
- Datos semilla de demostración.
- Pruebas de contrato y de autorización.
- README de cada servicio y app.
- Guion de demo.

### No incluye

- CI mientras el repositorio sea solo local.
- Pruebas de carga.
- Auditoría externa.
- Publicación automática del contrato.

## 3. Requisitos funcionales

1. El OpenAPI describe todas las rutas de la Fase 1, sus permisos, cuerpos y
   respuestas de error.
2. Los tipos compartidos se generan o se escriben a partir del OpenAPI.
3. La semilla crea:
   - un docente;
   - dos grupos (6.º A y 6.º B);
   - un alumno en cada grupo;
   - un proyecto con un tema y material de texto y PDF;
   - una actividad con dos objetivas y una abierta;
   - una conversación de ejemplo.
4. Las pruebas cubren la matriz de autorización:
   - sin token;
   - rol insuficiente;
   - recurso de otro grupo;
   - recurso de otro docente.
5. Cada app y servicio tiene README con cómo levantarlo y probarlo.
6. La demo se ejecuta sin tocar la base de datos a mano.

## 4. Criterios de aceptación

1. El OpenAPI valida sin errores.
2. Los tipos compilan.
3. La semilla es idempotente: se puede correr dos veces sin duplicar.
4. Las pruebas de la API pasan.
5. Las pruebas negativas devuelven `401`, `403` o `404` según la matriz.
6. La demo de `docs/operacion/demo-fase-1.md` se completa.
7. No hay secretos en el repositorio.

## 5. Pruebas mínimas

- Validación del OpenAPI.
- Contrato: cada ruta documentada existe y responde.
- Matriz de autorización.
- Semilla idempotente.
- Demo completa.

## 6. Riesgos y decisiones abiertas

- ¿Se genera el cliente de las apps desde el OpenAPI o se escribe a mano? Fase 1:
  tipos a mano o generados; el contrato manda.
- ¿Se publica el contrato en una URL? Fase 1: archivo en el repositorio.
