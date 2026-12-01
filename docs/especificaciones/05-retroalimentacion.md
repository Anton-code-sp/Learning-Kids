# Especificación — Retroalimentación

**Estado:** propuesta
**Fase:** 1
**Depende de:** actividades y entregas
**Relacionado:** `docs/producto/alcance-fase-1.md` §4.6

## 1. Problema

La evaluación formativa de la NEM no se reduce a una nota. El docente necesita
explicar al alumno qué mejorar, y el alumno necesita ver ese comentario.

## 2. Usuarios y permisos

- **Docente:** escribe y edita la retroalimentación de entregas de sus grupos.
- **Alumno:** lee la retroalimentación de sus propias entregas.
- **Admin:** lee todo; sin interfaz web.

## 3. Alcance

### Incluye

- Comentario de texto por entrega.
- Una retroalimentación por entrega.
- Visible para el alumno dueño.
- Editable por el docente.

### No incluye

- Rúbricas.
- Retroalimentación por audio.
- Comentarios por pregunta.
- Notificaciones.
- Retroalimentación generada por IA.

## 4. Requisitos funcionales

1. `POST /submissions/:id/feedback` crea o actualiza la retroalimentación.
2. `GET /submissions/:id` incluye la retroalimentación para el dueño y el
   docente.
3. `DELETE /submissions/:id/feedback` permite al docente eliminarla.
4. El alumno no puede crear ni editar retroalimentación.

## 5. Reglas y validaciones

- `comment` obligatorio, 1–2000 caracteres.
- Solo el docente del grupo de la entrega puede escribirla.
- Solo el alumno dueño y el docente del grupo pueden leerla.
- La retroalimentación no cambia la nota; la nota se cambia con la calificación.
- Si se elimina, el alumno deja de verla.

## 6. Criterios de aceptación

1. El docente escribe una retroalimentación en una entrega.
2. El alumno dueño la ve.
3. Otro alumno no la ve.
4. Un docente ajeno no la ve ni la edita.
5. El docente puede editarla y el cambio se refleja.
6. La nota y la retroalimentación se muestran por separado.

## 7. Pruebas mínimas

- Crear, editar y eliminar retroalimentación.
- Leer como alumno dueño, alumno ajeno, docente propio y docente ajeno.
- Validar comentario vacío y demasiado largo.

## 8. Riesgos y decisiones abiertas

- ¿Se permite más de una retroalimentación por entrega? Fase 1: una.
- ¿Se notifica al alumno? Fase 1: no; la ve al entrar.
