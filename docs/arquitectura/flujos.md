# Flujos — Fase 1

## 1. Docente crea y publica un proyecto

**Actor:** docente.

1. Inicia sesión.
2. Crea un proyecto en estado `DRAFT` con nombre, grado y campo formativo.
3. Agrega temas.
4. Agrega material de texto o PDF a cada tema.
5. Crea una actividad con preguntas.
6. Publica el proyecto y la actividad.
7. Asigna el proyecto a uno o varios de sus grupos.

**Reglas:** solo el docente autor puede editar el proyecto; solo puede asignarlo
a sus propios grupos; para publicar exige al menos un tema y una actividad
publicada.

## 2. Alumno se une a un grupo

**Actor:** alumno.

1. Se registra o inicia sesión.
2. Ingresa el código de unión del grupo.
3. El sistema valida que el código exista y que el grupo esté activo.
4. Crea una `Membership` activa.
5. El alumno ve los proyectos publicados asignados a ese grupo.

**Errores:** código inválido (`404`), ya es miembro (`409`), grupo inactivo
(`403`).

## 3. Alumno consulta contenido

**Actor:** alumno.

1. Lista sus proyectos asignados y publicados.
2. Abre un proyecto.
3. Ve los temas en orden.
4. Abre un material de texto o descarga un PDF.

**Reglas:** si el proyecto no está asignado a un grupo del alumno, no aparece;
si el material está en borrador, no aparece; la descarga del PDF exige token y
pertenencia.

## 4. Alumno entrega una actividad

**Actor:** alumno.

1. Abre la actividad publicada de un proyecto asignado.
2. Responde las preguntas.
3. Envía.
4. El servidor califica las preguntas objetivas.
5. La pregunta abierta queda pendiente.
6. El alumno ve su puntaje parcial y el estado `SUBMITTED`.

**Reglas:** una entrega por actividad y grupo; no se aceptan respuestas después
de la primera entrega en Fase 1; el alumno no ve `correctAnswer` antes de
entregar.

## 5. Docente califica y retroalimenta

**Actor:** docente.

1. Ve las entregas de sus grupos.
2. Abre una entrega.
3. Califica la pregunta abierta.
4. Escribe una retroalimentación.
5. La entrega pasa a `GRADED`.
6. El alumno ve la nota y el comentario.

**Reglas:** solo el docente del grupo puede calificar; la retroalimentación es
texto; el alumno no puede editar la entrega después de calificada.

## 6. Alumno pregunta a la IA

**Actor:** alumno.

1. Abre el chat del proyecto.
2. Escribe una pregunta.
3. El servidor recupera los fragmentos publicados del proyecto asignado al
   grupo del alumno.
4. Construye el prompt con esos fragmentos y las reglas educativas.
5. El modelo responde.
6. El servidor guarda el mensaje con las fuentes o con la marca de contingencia.
7. El alumno ve la respuesta y las fuentes.

**Reglas:**

- Solo se recupera material del proyecto y grupo del alumno.
- Si no hay fragmentos suficientes, se responde con la frase de contingencia.
- La respuesta no revela datos de otros alumnos ni de otros grupos.
- Se registra la interacción para supervisión.
- Límite de consultas por alumno.

## 7. Docente supervisa la IA

**Actor:** docente.

1. Abre la supervisión de IA de uno de sus grupos.
2. Ve las conversaciones de sus alumnos.
3. Abre una conversación y lee pregunta, respuesta, fuentes y si hubo
   contingencia.

**Reglas:** solo lectura; solo sus grupos; no puede editar mensajes.

## 8. Mensajería estudiante-docente

**Actor:** alumno o docente.

1. El alumno abre el hilo con su docente.
2. Envía un mensaje de texto.
3. El docente ve el hilo en su bandeja.
4. Responde.
5. El alumno ve la respuesta al entrar.

**Reglas:** 1:1; solo texto; sin adjuntos; sin notificaciones; solo participantes
del hilo.

## 9. Robot (pista paralela)

**Actor:** dispositivo.

1. El alumno pulsa el mando.
2. El robot captura audio.
3. Envía el audio a `/api/robot/ask` con su token y el contexto configurado.
4. El backend transcribe, recupera material del proyecto configurado y genera la
   respuesta.
5. Devuelve texto, audio y una acción permitida.
6. El robot reproduce y ejecuta solo acciones de la lista blanca.

**Reglas:** la IA nunca escribe GPIO; el robot valida la acción; si no hay
conexión, se detiene; el robot no es criterio de cierre de la Fase 1.
