# Especificación — Harness de IA

**Estado:** propuesta
**Fase:** 1
**Depende de:** contrato, modelo, contenido y chat
**Relacionado:** `ADR-008`, `docs/arquitectura/ia-harness.md`

## 1. Problema

El chat y el robot usan hoy una llamada genérica al proveedor. No comparten
recuperación, validador, seguridad ni telemetría. Sin un harness común, las
respuestas no son auditables y el robot puede divergir del chat.

## 2. Alcance

### Incluye

- Un núcleo `AiCore` compartido.
- Adaptador de chat y adaptador de robot.
- Resolución de contexto y alcance.
- Recuperación textual con fragmentos y fuentes.
- Prompt fijo con reglas educativas y contingencia.
- Validador de respuesta.
- Seguridad, límites y telemetría.
- Política de comandos del robot.
- Arnés de evaluación.

### No incluye

- Embeddings o búsqueda semántica.
- Streaming.
- Tool calling o agentes.
- Fine-tuning.
- Voz en el chat.
- Memoria entre proyectos.

## 3. Requisitos funcionales

1. Chat y robot llaman al mismo `AiCore.answer`.
2. El núcleo recibe un `scope` resuelto por el adaptador; no acepta un
   `projectId` sin validar.
3. La recuperación solo usa recursos publicados del proyecto y grupo del
   `scope`.
4. Si no hay evidencia sobre el umbral, la respuesta es la frase de
   contingencia exacta.
5. Las fuentes devueltas son recursos realmente recuperados.
6. El validador bloquea datos de otros alumnos y fuentes inventadas.
7. El chat guarda historial y fuentes; el robot guarda transcripción,
   respuesta, fuentes y contingencia, no audio.
8. La acción del robot la decide `RobotCommandPolicy`, no el modelo.
9. El rate limit se aplica por alumno en chat y por dispositivo en robot.
10. La telemetría registra modelo, prompt, fragmentos, tokens, latencia,
    contingencia y error.
11. El arnés de evaluación corre los casos dorados y produce un reporte.

## 4. Criterios de aceptación

1. Una misma pregunta respondible produce una respuesta fundamentada en chat y
   en robot, con la misma fuente.
2. Una pregunta fuera del material produce la frase de contingencia exacta en
   ambos.
3. El robot no recibe material de otro grupo.
4. El robot no ejecuta una acción que no esté en la lista blanca.
5. El robot no se mueve si falla la red, el STT, el modelo o el TTS.
6. El chat muestra fuentes reales; no inventa citas.
7. El validador bloquea una respuesta con datos de otro alumno.
8. El rate limit devuelve `429` en chat y robot.
9. El reporte de evaluación incluye recuperación, fundamentación, contingencia,
   aislamiento, latencia y costo.
10. Cambiar el prompt o el modelo exige volver a correr la evaluación.

## 5. Pruebas mínimas

- Casos dorados: respondibles, no respondibles, improcedentes e inyección.
- Aislamiento entre grupos y proyectos.
- Fuentes reales y no inventadas.
- Validador de PII.
- Rate limit.
- Proveedor caído.
- Robot: comando fuera de lista, error de STT/TTS, pérdida de red.
- Evaluación de regresión.

## 6. Riesgos y decisiones abiertas

- La calidad de extracción del PDF afecta la recuperación.
- El umbral de evidencia se calibra con casos reales.
- El modelo puede citar mal; el validador lo corrige.
- El costo y la latencia se miden en la evaluación.
- ¿Se usa un modelo distinto para robot? Se decide con latencia y costo.
