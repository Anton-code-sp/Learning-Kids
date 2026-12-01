# ADR-004 — Alcance de la Fase 1

- **Fecha:** 2026-12-01
- **Estado:** aceptada

## Contexto

El proyecto completo incluye plataforma, apps, robot y administración. Intentar
todo a la vez impide demostrar el Principio I: la IA fundamentada en el material
del docente.

## Decisión

La Fase 1 es un **corte vertical**:

```
Proyecto → Grupo → Contenido → Actividad → Entrega → Retroalimentación
                              ↘ Chat con IA fundamentada
```

Incluye:

- Identidad, roles y sesión.
- Proyectos NEM reutilizables.
- Grupos, código de unión y pertenencia.
- Contenido de texto y PDF.
- Actividades, entregas y calificación.
- Retroalimentación de texto.
- Chat con IA, RAG, fuentes y contingencia.
- Mensajería 1:1 delgada.
- App docente web y app alumno móvil delgada.
- Contrato, semilla y pruebas negativas.
- Robot en pista paralela, sin ser criterio de cierre.

No incluye: admin web, escritorio, recuperación de contraseña, refresh tokens,
DOCX/PPTX/video, texto enriquecido, versiones, búsqueda avanzada, co-docentes,
multi-escuela, proyectos multi-campo, rúbricas, banco de preguntas, fechas,
adjuntos, múltiples intentos, chat grupal, notificaciones, IA por voz o streaming,
embeddings, autonomía del robot, cámara, analítica y exportación.

La lista completa está en `docs/producto/fuera-de-alcance.md`.

## Consecuencias

- Las apps son delgadas y consumen el contrato.
- El panel de administración queda en la API, sin interfaz.
- La mensajería es la primera pieza que se posterga.
- El robot no bloquea la demo académica.
- La recuperación de contraseña y el refresh son deuda constitucional para
  Fase 2, no olvido.

## Criterio para cambiar el alcance

Una característica entra solo si es necesaria para que el ciclo anterior funcione
de punta a punta. Si no, se queda en Fase 2.
