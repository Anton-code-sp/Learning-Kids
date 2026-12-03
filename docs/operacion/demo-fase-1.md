# Demostración de la Fase 1

**Objetivo:** comprobar el ciclo académico completo, incluidos los casos
negativos, sin tocar la base de datos a mano.

## Preparación

1. MongoDB disponible (local o Atlas).
2. API levantada con `.env` completo.
3. Semilla de demostración ejecutada.
4. App docente y PWA del alumno levantadas; la PWA es instalable.
5. Dos grupos: 6.º A y 6.º B; un alumno en cada uno.
6. Un proyecto con un tema, material de texto y PDF, y una actividad con dos
   preguntas objetivas y una abierta.

## Guion

1. El docente inicia sesión.
2. Crea el grupo 6.º A y muestra el código de unión.
3. El alumno abre la PWA (instalada o en el navegador), se registra, ingresa
   el código y queda en el grupo.
4. El docente crea el proyecto "Fotosíntesis", agrega un tema y publica material
   de texto y un PDF.
5. El docente crea una actividad con dos preguntas objetivas y una abierta, la
   publica y asigna el proyecto a 6.º A.
6. El alumno de 6.º A ve el proyecto y lee el material.
7. El alumno responde la actividad y entrega.
8. El sistema muestra el puntaje de las objetivas y deja la abierta pendiente.
9. El alumno abre el chat y pregunta "¿Qué es la fotosíntesis?".
10. La respuesta usa el material y muestra al menos una fuente.
11. El alumno pregunta algo que no está en el material.
12. La respuesta es la frase de contingencia exacta.
13. El docente ve la entrega, califica la abierta y escribe retroalimentación.
14. El alumno ve la nota y la retroalimentación.
15. El docente ve la conversación de IA del alumno.
16. El alumno envía un mensaje al docente y el docente responde.

## Casos negativos

1. El alumno de 6.º B no ve el proyecto de 6.º A.
2. El alumno de 6.º B no puede descargar el PDF de 6.º A.
3. Un alumno no puede crear proyectos, grupos ni material.
4. Un docente no ve el grupo ni las entregas de otro docente.
5. Sin token, la API devuelve `401`.
6. Con rol insuficiente, la API devuelve `403`.
7. El alumno no recibe `correctAnswer` antes de entregar.
8. El alumno no puede entregar dos veces la misma actividad.
9. El alumno no puede leer la conversación de otro alumno.
10. Un mensaje vacío devuelve `400`.

## Evidencias

- Capturas de las pantallas del docente y del alumno.
- Salida de `npm test`.
- Respuesta de la IA con fuentes y respuesta de contingencia.
- Registro de la conversación en la vista del docente.
- Lista de casos negativos con el código HTTP observado.

## Criterio de cierre

La Fase 1 se cierra cuando el guion y los casos negativos se ejecutan sin pasos
manuales ocultos y sin tocar MongoDB directamente.
