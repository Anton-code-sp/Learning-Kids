# Especificación — Actividades y entregas

**Estado:** propuesta
**Fase:** 1
**Depende de:** contenido y contrato
**Relacionado:** `docs/producto/alcance-fase-1.md` §4.5

## 1. Problema

El docente necesita una actividad del proyecto y el alumno necesita responderla
y recibir una calificación. La actividad debe impedir que el alumno vea las
respuestas correctas antes de entregar.

## 2. Usuarios y permisos

- **Docente:** crea, edita, publica y cierra actividades de sus proyectos.
- **Alumno:** ve actividades publicadas de proyectos asignados; entrega una vez.
- **Admin:** ve todo; sin interfaz web.

## 3. Alcance

### Incluye

- Actividad tipo `QUIZ`.
- Preguntas de opción múltiple, verdadero/falso y abierta.
- Puntos por pregunta.
- Una entrega por alumno, actividad y grupo.
- Calificación automática de preguntas objetivas.
- Calificación manual de la pregunta abierta.
- Puntaje total y estado.

### No incluye

- Fechas de apertura y cierre.
- Adjuntos.
- Múltiples intentos.
- Banco de preguntas.
- Rúbricas.
- Preguntas de arrastrar, emparejar o código.
- Calificación automática de preguntas abiertas.

## 4. Requisitos funcionales

1. `POST /projects/:id/activities` crea una actividad en `DRAFT`.
2. `POST /activities/:id/questions` agrega una pregunta.
3. `POST /activities/:id/publish` publica la actividad.
4. `GET /activities/:id` devuelve la actividad y sus preguntas sin
   `correctAnswer` para el alumno.
5. `POST /activities/:id/submissions` recibe las respuestas del alumno.
6. El servidor califica las preguntas objetivas y deja la abierta pendiente.
7. `POST /submissions/:id/grade` permite al docente calificar la abierta.
8. `GET /submissions/:id` devuelve la entrega al dueño y al docente del grupo.

## 5. Reglas y validaciones

- `title` obligatorio, 3–150 caracteres.
- Al menos una pregunta para publicar.
- `MULTIPLE_CHOICE` exige 2–6 opciones y una respuesta correcta que exista.
- `TRUE_FALSE` exige respuesta `true` o `false`.
- `OPEN` no exige respuesta correcta; el docente la califica.
- `points` entero entre 1 y 100.
- Una entrega por actividad, alumno y grupo; la segunda devuelve `409`.
- El alumno no puede entregar una actividad en `DRAFT` o `CLOSED`.
- El alumno no puede entregar si no pertenece al grupo del proyecto.
- El alumno no recibe `correctAnswer` antes de entregar.
- El docente solo califica entregas de sus grupos.
- La nota no puede superar el máximo de la actividad.

## 6. Criterios de aceptación

1. El docente crea una actividad con dos objetivas y una abierta.
2. El alumno la ve sin respuestas correctas.
3. El alumno entrega; las objetivas se califican y la abierta queda pendiente.
4. El alumno intenta entregar de nuevo: `409`.
5. El docente califica la abierta y la nota total se actualiza.
6. Un alumno de otro grupo no ve la actividad.
7. Un docente ajeno no ve la entrega.
8. El alumno no puede entregar después de que la actividad se cierra.

## 7. Pruebas mínimas

- Crear actividad y preguntas válidas e inválidas.
- Publicar sin preguntas (error) y con preguntas (éxito).
- Entregar como alumno del grupo, alumno ajeno y sin token.
- Entregar dos veces.
- Calificar como docente propio y ajeno.
- Verificar que la respuesta correcta no se filtra antes de entregar.

## 8. Riesgos y decisiones abiertas

- ¿El alumno ve si acertó cada pregunta después de entregar? Fase 1: sí, el
  puntaje; la respuesta correcta se muestra después de entregar.
- ¿Se permite reabrir una actividad? Fase 1: no; se archiva y se crea otra.
