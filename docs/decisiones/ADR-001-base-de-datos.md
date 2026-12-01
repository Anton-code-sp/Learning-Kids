# ADR-001 — Base de datos: MongoDB

- **Fecha:** 2026-12-01
- **Estado:** aceptada
- **Reemplaza:** la propuesta de PostgreSQL en `Declaraciones.md` §3.4 y §10

## Contexto

La constitución original proponía PostgreSQL por su integridad referencial.
La API ya está construida con MongoDB y Mongoose, tiene 45 pruebas de
integración y funciona. Mantener dos verdades obligaría a reescribir el
backend o a dejar la constitución desactualizada.

## Decisión

Usar **MongoDB + Mongoose** como base de datos del proyecto.

## Consecuencias

- Las relaciones se modelan con `ObjectId` y `ref`; no hay llaves foráneas.
- La API valida la existencia de las referencias antes de guardar.
- Los esquemas de Mongoose validan tipos, enums y campos obligatorios.
- Las operaciones que afectan varios documentos usan transacciones.
- Las consultas de supervisión se resuelven con `populate`, agregaciones e
  índices; no hay `JOIN` SQL.
- El proveedor de alojamiento se decide después (Atlas o instancia local).
- Los respaldos y la retención de datos se definen antes de usar datos reales
  de menores.

## Lo que no cambia

- La API sigue siendo el único punto de acceso; las apps no tocan la base.
- La validación se hace en el servidor.
- La información de menores se recopila al mínimo.
