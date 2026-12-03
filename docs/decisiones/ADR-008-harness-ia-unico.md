# ADR-008 — Un solo núcleo de IA con dos adaptadores

- **Fecha:** 2026-12-03
- **Estado:** aceptada

## Contexto

La IA se usa en dos superficies: el chat del alumno y el robot. Hoy
`src/services/ai.services.js` es una llamada genérica al proveedor; el chat y
el robot la usan sin recuperación de material, sin validador de fuentes y sin
telemetría común.

Si se construyen dos IAs separadas, los prompts, la recuperación y las reglas de
seguridad divergen. El robot terminaría respondiendo distinto al chat y sería
más difícil de auditar.

## Decisión

Un **núcleo de IA compartido** y **dos adaptadores**:

- `ChatAdapter`: texto, historial, fuentes, supervisión y límite diario.
- `RobotAdapter`: audio, respuesta corta, sin historial y política de comandos.

El núcleo resuelve:

- Contexto y alcance de acceso.
- Recuperación del material del proyecto.
- Construcción del prompt.
- Llamada al proveedor.
- Validación de fuentes, contingencia y datos personales.
- Seguridad y límites.
- Telemetría.

La acción del robot la decide una **política de comandos** separada. El modelo
nunca elige movimientos.

El **arnés de evaluación** forma parte del núcleo: casos dorados, métricas y
regresión antes de cambiar prompt, modelo o fragmentación.

## Alternativas descartadas

- **Dos IAs separadas:** duplica prompts, recuperación y seguridad.
- **Un solo endpoint para chat y robot:** mezcla formatos de entrada y salida;
  el robot necesita audio y respuestas cortas, el chat necesita historial y
  fuentes.
- **Agentes o tool calling en Fase 1:** el alcance no los necesita y aumentan el
  riesgo de que la IA ejecute acciones.

## Consecuencias

- El chat y el robot comparten retrieval, prompt, validador y telemetría.
- El robot usa el mismo material, pero con respuesta breve y sin historial.
- La acción del robot se mantiene en la lista blanca y se audita.
- El arnés de evaluación se ejecuta antes de cambiar el comportamiento.
- Los controladores quedan delgados; la lógica vive en `src/ai/`.

## Lo que no cambia

- El contrato de `/conversations` y `/robot/ask`.
- La regla de que la IA no escribe GPIO.
- La separación entre personas, servicios y dispositivos.
