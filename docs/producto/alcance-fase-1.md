# Alcance de la Fase 1 — Núcleo académico NEM

**Estado:** propuesta aprobada para planificación
**Fase:** 1
**Base:** `Declaraciones.md` y `docs/decisiones/ADR-003-proyecto-nem-y-grupo.md`

## 1. Objetivo

Demostrar el ciclo académico completo de Learning Kids con la Nueva Escuela
Mexicana:

> El docente diseña un proyecto, lo asigna a un grupo, publica contenido y una
> actividad; el alumno consulta el contenido, entrega la actividad y pregunta a
> la IA; la IA responde con el material del proyecto; el docente revisa, califica
> y retroalimenta.

La Fase 1 no es la plataforma completa. Es un **corte vertical** que prueba el
Principio I de la constitución: la IA responde con contenido del docente, no con
conocimiento general.

## 2. Principio de corte

Una característica entra en la Fase 1 solo si es necesaria para que el ciclo
anterior funcione de punta a punta. Si no bloquea el ciclo, va a Fase 2.

El ciclo mínimo es:

```
Proyecto → Grupo → Contenido → Actividad → Entrega → Retroalimentación
                              ↘ Chat con IA fundamentada
```

## 3. Alineación con la Nueva Escuela Mexicana

| Concepto NEM | Entidad del sistema | Uso en Fase 1 |
|---|---|---|
| Campo formativo | `EducationalField` | Uno por proyecto; se siembran los cuatro campos |
| Proyecto | `Project` | Unidad pedagógica del docente; reutilizable entre grupos |
| Contenido / PDA | `Topic` | Organiza el material y las actividades del proyecto |
| Eje articulador | `Project.axis` | Campo opcional de texto; no es entidad en Fase 1 |
| Fase | Derivada del grado | 6.º de primaria corresponde a Fase 5; no se almacena |
| Evaluación formativa | `Feedback` | Comentario del docente sobre la entrega |
| Grupo | `Group` | Aula o grupo de clase; unidad de acceso |
| Membresía | `Membership` | Relación estudiante-grupo |
| Asignación | `ProjectAssignment` | Relación proyecto-grupo |

La constitución habla de "Asignatura"; en la NEM se traduce a **campo
formativo**. Si más adelante se necesitan asignaturas tradicionales, se agregan
como etiqueta opcional sin cambiar el modelo.

## 4. Alcance incluido

### 4.1 Identidad y acceso

- Inicio y cierre de sesión.
- Roles `ADMIN`, `TEACHER` y `STUDENT`.
- Sesión persistente en las aplicaciones.
- Docente y administrador inicial creados por semilla; el registro público solo crea alumnos.
- Autorización por rol **y por pertenencia**; no basta con estar autenticado.

### 4.2 Proyectos NEM

- Crear, editar, publicar y archivar proyectos.
- Campos: nombre, descripción, grado, campo formativo, eje articulador
  opcional, docente autor y estado.
- Un proyecto se diseña una vez y se asigna a uno o varios grupos.
- El proyecto publicado es visible para los alumnos de los grupos asignados.

### 4.3 Grupos y pertenencia

- Crear y administrar grupos del docente.
- Código de unión único por grupo.
- El alumno se une con el código y queda como miembro activo.
- Aislamiento: un alumno solo ve los proyectos asignados a sus grupos.
- Un docente solo ve y administra sus propios grupos.

### 4.4 Contenido del proyecto

- Temas (`Topic`) ordenados dentro del proyecto.
- Material de texto y PDF con texto seleccionable.
- Estado borrador/publicado.
- El alumno solo ve material publicado de proyectos asignados a su grupo.
- El PDF escaneado o sin texto seleccionable queda fuera de la Fase 1.

### 4.5 Actividades y entregas

- Actividad con preguntas de opción múltiple, verdadero/falso y una pregunta
  abierta.
- Una actividad pertenece a un proyecto y a un tema.
- El alumno responde y entrega una vez.
- Las preguntas objetivas se califican automáticamente.
- La pregunta abierta queda pendiente de calificación del docente.
- El alumno no recibe las respuestas correctas antes de entregar.

### 4.6 Retroalimentación

- Comentario de texto del docente por entrega.
- Visible para el alumno.
- La calificación y la retroalimentación son cosas distintas: la nota es
  numérica; la retroalimentación es formativa.

### 4.7 Chat con IA fundamentada

- Chat de texto por proyecto y grupo.
- La IA recupera solo el material publicado del proyecto asignado al grupo del
  alumno.
- Cada respuesta incluye las fuentes usadas (título del material y tema).
- Si no hay evidencia suficiente, responde con la frase de contingencia:
  "No encuentro esa información en el material de tu clase; vamos a consultarlo
  con tu profesor."
- Historial de conversación por alumno y proyecto.
- Vista de supervisión para el docente del grupo.
- Límite de consultas por alumno para evitar abuso.
- El chat y el robot comparten un núcleo de IA; la arquitectura está en
  `docs/arquitectura/ia-harness.md`.

### 4.8 Mensajería básica

- Hilo 1:1 entre alumno y docente.
- Solo texto.
- Sin adjuntos, sin notificaciones, sin estados de leído.
- Es la primera pieza que se posterga si el núcleo académico se atrasa.

### 4.9 Aplicaciones

- **Docente web:** autoría, asignación, revisión, retroalimentación,
  supervisión de IA y mensajería.
- **Alumno PWA:** contenido, actividad, entrega, resultado,
  retroalimentación, chat y mensajería. Instalable desde el navegador, sin
  tienda de aplicaciones.
- La app del alumno es delgada: no contiene lógica crítica de negocio ni claves.

### 4.10 Contrato y calidad

- Contrato OpenAPI versionado.
- Tipos compartidos entre API y aplicaciones.
- Datos semilla para la demostración.
- Pruebas de los casos negativos de autorización y pertenencia.
- Documentación de cómo levantar y probar.

## 5. Fuera de alcance

La lista completa está en [`fuera-de-alcance.md`](fuera-de-alcance.md). En
resumen: admin web, escritorio, recuperación de contraseña, refresh tokens,
DOCX/PPTX/video, texto enriquecido, versiones, búsqueda avanzada, co-docentes,
multi-escuela, proyectos multi-campo, rúbricas, banco de preguntas, fechas,
adjuntos, múltiples intentos, chat grupal, notificaciones, IA por voz o
streaming, embeddings, autonomía del robot, cámara, analítica y exportación.

## 6. Criterio de aceptación

La Fase 1 se cierra cuando se puede ejecutar la demostración de
[`docs/operacion/demo-fase-1.md`](../operacion/demo-fase-1.md) sin tocar la
base de datos a mano, incluyendo los casos negativos.

## 7. Definición de terminado

Una pieza está terminada cuando:

1. Cumple su especificación en `docs/especificaciones/`.
2. Tiene pruebas de los casos felices y de los casos negativos.
3. Valida la entrada en el servidor.
4. Maneja errores de forma controlada.
5. No rompe las piezas existentes.
6. Actualiza el contrato si cambia la interfaz.
7. Tiene README de uso.

## 8. Dependencias entre entregables

```
Contrato y modelo
   ├── Proyectos, grupos y pertenencia
   │      ├── Contenido
   │      ├── Actividades y entregas
   │      └── Retroalimentación
   ├── Chat con IA
   └── Aplicaciones

Robot: pista paralela, no bloquea el cierre.
```

El contrato y el modelo son el primer bloqueante. Ninguna pantalla ni endpoint
debe empezar antes de que existan las entidades y las reglas de acceso.
