# ADR-005 — Robot en pista paralela

- **Fecha:** 2026-12-01
- **Estado:** aceptada

## Contexto

La constitución dice que el robot es una funcionalidad independiente hasta
validar la viabilidad del núcleo de software. La electrónica y la mecánica están
avanzadas, pero el firmware no existe y la plataforma académica aún no cierra su
ciclo.

## Decisión

- El robot no es criterio de cierre de la Fase 1.
- La pista del robot trabaja en paralelo con un objetivo de banco:
  pregunta oral → API → respuesta oral.
- El firmware usa el mismo contrato `/api/robot/*`.
- El contexto del robot se registra en `RobotDevice` (grupo y proyecto); el
  firmware solo guarda `deviceId` y token. Ver `autenticacion-robot.md`.
- La IA nunca escribe GPIO; el firmware valida la lista blanca.
- No se usa con estudiantes hasta pasar la prueba de banco.

## Consecuencias

- El equipo del robot puede avanzar sin esperar la app del alumno.
- La demo académica no depende del hardware.
- La seguridad del robot se prueba en banco, no en aula.
- La integración en aula queda para una fase posterior.

> **Actualización (2026-12-03):** la autenticación y el contexto del robot se
> detallan en `docs/arquitectura/autenticacion-robot.md`.
