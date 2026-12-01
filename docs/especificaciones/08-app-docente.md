# Especificación — App docente (web)

**Estado:** propuesta
**Fase:** 1
**Depende de:** contrato, proyectos, grupos, contenido, actividades y chat
**Relacionado:** `Declaraciones.md` §3.2

## 1. Problema

El docente necesita un lugar donde diseñar el proyecto, administrar su grupo,
revisar entregas y supervisar la IA sin tocar la API a mano.

## 2. Usuarios y permisos

- **Docente:** todas las pantallas de sus grupos y proyectos.
- **Admin:** no tiene interfaz en Fase 1.
- **Alumno:** no usa esta app.

## 3. Alcance

### Incluye

- Inicio y cierre de sesión.
- Panel de grupos.
- Detalle del grupo: código de unión, miembros, proyectos asignados.
- Editor de proyecto: datos, temas, material de texto/PDF, actividades.
- Revisión de entregas y calificación.
- Retroalimentación.
- Supervisión de conversaciones de IA.
- Bandeja de mensajes.

### No incluye

- Panel de administración.
- Analítica.
- Editor de texto enriquecido.
- Arrastrar y soltar.
- Modo offline.
- Notificaciones.
- Gestión de tutores.

## 4. Pantallas y flujos

1. **Login:** usuario y contraseña; error claro; sesión persistente.
2. **Grupos:** lista de grupos; crear; abrir.
3. **Detalle del grupo:** código, miembros, proyectos; agregar/quitar alumno.
4. **Proyectos:** lista; crear; abrir editor.
5. **Editor de proyecto:** datos, campo formativo, eje, temas, material,
   actividades; publicar; asignar a grupos.
6. **Material:** texto o PDF; estado; previsualización.
7. **Actividad:** preguntas; publicar; cerrar.
8. **Entregas:** lista por actividad; abrir; calificar; retroalimentar.
9. **Supervisión IA:** conversaciones por grupo; leer pregunta, respuesta,
   fuentes y contingencia.
10. **Mensajes:** hilos por grupo; responder.

## 5. Reglas

- La app no contiene lógica de negocio ni claves.
- Consume solo el contrato OpenAPI.
- No muestra grupos, proyectos ni entregas ajenas.
- No muestra respuestas correctas al alumno; esta app es del docente.
- Maneja estados de carga, vacío y error.
- Textos en español, claros y breves.
- No usa datos personales innecesarios.

## 6. Criterios de aceptación

1. El docente inicia sesión y ve solo sus grupos.
2. Crea un grupo y obtiene su código.
3. Crea un proyecto, agrega un tema, material y una actividad; publica y asigna.
4. Ve las entregas del grupo y califica la pregunta abierta.
5. Escribe retroalimentación y el alumno la ve.
6. Ve la conversación de IA de un alumno de su grupo.
7. Responde un mensaje.
8. No ve grupos ni proyectos de otro docente.

## 7. Pruebas mínimas

- Pruebas de componentes de los formularios críticos.
- Prueba de integración contra la API real o un mock del contrato.
- Checklist manual de las diez pantallas.
- Caso negativo: docente ajeno.

## 8. Riesgos y decisiones abiertas

- ¿La app docente y la app alumno comparten componentes? Fase 1: no; se
  prioriza claridad.
- ¿Se permite editar un proyecto publicado? Fase 1: sí, con advertencia; los
  cambios se reflejan al alumno.
