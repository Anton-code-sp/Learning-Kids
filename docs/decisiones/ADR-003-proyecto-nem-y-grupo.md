# ADR-003 — Proyecto NEM y grupo de acceso

- **Fecha:** 2026-12-01
- **Estado:** aceptada

## Contexto

La constitución mezcla "proyecto", "grupo" y "asignatura". La API actual tiene
`Project` (grado, campo formativo, docente) pero no tiene `Group`; el grupo es
un texto en `Student`. La Nueva Escuela Mexicana organiza el trabajo por
proyectos, no por grupos de acceso.

## Decisión

- `Project` es la unidad pedagógica NEM y se conserva.
- `Group` es la unidad de acceso y pertenencia.
- `Membership` une estudiante y grupo.
- `ProjectAssignment` une proyecto y grupo.
- Un proyecto se diseña una vez y se asigna a uno o varios grupos.
- `Student.group` desaparece; la pertenencia vive en `Membership`.
- El material y las actividades cuelgan del proyecto, no del grupo.
- La IA filtra por la intersección: proyecto asignado + grupo del alumno.

## Alternativas descartadas

- **Convertir `Project` en `Group`:** confunde la unidad pedagógica con el aula
  y obliga a duplicar proyectos por grupo.
- **Mantener solo `Group`:** pierde la organización NEM y la reutilización.
- **Dejar el grupo como texto:** impide verificar pertenencia y aislamiento.

## Consecuencias

- Se agregan `Group`, `Membership` y `ProjectAssignment`.
- Se migra `Student.group` a `Membership`.
- El contrato usa `/groups`, `/memberships` y `/projects/:id/assignments`.
- La app docente crea el proyecto y lo asigna; la app alumno ve proyectos
  asignados a sus grupos.
- La IA no puede consultar material de un proyecto no asignado.
- El modelo actual de `Test`/`Result` se adapta a `Activity`/`Submission`.

## Lo que no cambia

- `Declaraciones.md` sigue siendo la constitución.
- La API sigue siendo el único punto de acceso.
- El docente conserva el control del contenido y de la IA.
