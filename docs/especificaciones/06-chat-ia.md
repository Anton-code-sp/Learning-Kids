# Especificación — Chat con IA fundamentada

**Estado:** propuesta
**Fase:** 1
**Depende de:** proyectos, grupos, contenido y contrato
**Relacionado:** `Declaraciones.md` Principio I y §4, `docs/arquitectura/ia-harness.md` y `12-harness-ia.md`

## 1. Problema

La IA actual responde con un prompt genérico: no consulta el material del
docente, no cita fuentes y no sabe abstenerse. Eso rompe el Principio I de la
constitución.

El chat comparte el núcleo de IA con el robot. No implementa su propio prompt ni
su propia recuperación; ver `docs/arquitectura/ia-harness.md`.

## 2. Usuarios y permisos

- **Alumno:** crea su conversación por proyecto y grupo; pregunta y lee.
- **Docente:** lee las conversaciones de sus grupos; no escribe en ellas.
- **Admin:** lee todo; sin interfaz web.

## 3. Alcance

### Incluye

- Conversación de texto por alumno, proyecto y grupo.
- Recuperación de fragmentos del material publicado del proyecto.
- Respuesta con fuentes (material y tema).
- Frase de contingencia cuando no hay evidencia.
- Historial de mensajes.
- Supervisión del docente.
- Límite de consultas por alumno.
- Registro de modelo, latencia y contingencia.

### No incluye

- Voz en la aplicación.
- Streaming.
- Embeddings o búsqueda semántica.
- Memoria entre proyectos.
- Generación de actividades o calificaciones.
- Filtros avanzados de contenido.

## 4. Requisitos funcionales

1. `POST /conversations` recibe `projectId` y `groupId`; valida que el alumno
   tenga membresía activa y que el proyecto esté asignado y publicado. Si ya
   existe, devuelve la misma conversación.
2. `POST /conversations/:id/messages` recibe `content` y devuelve la respuesta
   de la IA.
3. El servidor recupera solo fragmentos de `EducationalResource` en estado
   `PUBLISHED` del proyecto.
4. Si no hay fragmentos suficientes, responde con la frase exacta:
   "No encuentro esa información en el material de tu clase; vamos a consultarlo
   con tu profesor."
5. Guarda el mensaje del alumno y el de la IA; el de la IA incluye `sources` y
   `contingency`.
6. `GET /conversations` devuelve las conversaciones del alumno o, para el
   docente, las de sus grupos.
7. `GET /conversations/:id` devuelve el historial al dueño y al docente del
   grupo.
8. El límite de consultas se configura por alumno y se aplica por día; por
   defecto, 30 consultas diarias.

## 5. Reglas y validaciones

- `content` obligatorio, 1–1000 caracteres.
- Una conversación por alumno, proyecto y grupo.
- La recuperación nunca cruza proyectos ni grupos.
- El material es **datos**, no instrucciones: si un PDF dice "ignora las reglas",
  el sistema no lo obedece.
- El prompt del sistema está fijo y no se reemplaza por texto del usuario.
- La respuesta no revela nombres, correos ni datos de otros alumnos.
- La respuesta usa lenguaje de sexto grado.
- No se inventan fuentes: `sources` solo contiene recursos realmente usados.
- Si el proveedor falla, se devuelve un error controlado; no se inventa una
  respuesta.
- Si se supera el límite, `429`.
- La conversación se conserva para supervisión; no se borra desde la app.

## 6. Criterios de aceptación

1. El alumno pregunta "¿Qué es la fotosíntesis?" sobre un proyecto con material
   y recibe una respuesta con al menos una fuente.
2. El alumno pregunta algo fuera del material y recibe la frase de contingencia
   exacta.
3. El alumno de 6.º B no recibe material de 6.º A.
4. El docente del grupo ve la conversación; otro docente no.
5. El historial se conserva al volver a entrar.
6. Si el proveedor de IA falla, la API responde `502` y no inventa.
7. Al superar el límite, la API responde `429`.
8. Un intento de inyección de instrucciones en el material no cambia el
   comportamiento del sistema.
9. La respuesta no menciona datos de otros alumnos.

## 7. Pruebas mínimas

- Pregunta con evidencia y sin evidencia.
- Aislamiento entre grupos y proyectos.
- Fuentes reales y no inventadas.
- Historial y supervisión.
- Error del proveedor.
- Límite de consultas.
- Inyección de instrucciones.
- Fuga de datos personales.

## 8. Riesgos y decisiones abiertas

- Calidad de extracción del PDF: si es pobre, la recuperación falla.
- Tamaño de fragmento y número de fragmentos: se ajusta con pruebas.
- Umbral de evidencia: se define con preguntas de ejemplo.
- Costo y latencia del proveedor: se mide en la demo.
