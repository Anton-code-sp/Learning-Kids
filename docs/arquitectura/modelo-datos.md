# Modelo de datos — Fase 1

## Principio

Hay dos capas que no se mezclan:

- **Capa pedagógica NEM:** `EducationalField` → `Project` → `Topic` →
  `EducationalResource` / `Activity`.
- **Capa de acceso:** `Group` → `Membership`; `ProjectAssignment` une un
  proyecto con uno o varios grupos.

Un proyecto se diseña una vez y se asigna a varios grupos. El grupo no es el
proyecto.

## Diagrama

```
User (TEACHER) ──owns──> Group ──has──> Membership <──has── User (STUDENT)
  │                        │
  │                        └── ProjectAssignment ──> Project
  │                                                     │
  └──owns──> Project ────────────────────────────────────┤
                                                         ├── Topic
                                                         │     ├── EducationalResource
                                                         │     └── Activity ──> Question
                                                         │                         │
                                                         │                    Submission
                                                         │                         │
                                                         │                     Feedback
                                                         │
                                                         └── Conversation ──> Message

User (STUDENT) <── Thread ──> User (TEACHER)
                    └── DirectMessage
```

## Colecciones

### User

- `_id`, `name`, `username` (único), `password` (hash), `role`
  (`ADMIN`, `TEACHER`, `STUDENT`), `email` opcional, `active`,
  `createdAt`, `updatedAt`.
- Índices: `username` único.

### Student

Perfil académico del usuario con rol `STUDENT`.

- `_id`, `userId` (único), `grade`, `active`, `createdAt`.
- `group` desaparece: la pertenencia vive en `Membership`.
- `tutorId` queda fuera de la Fase 1.

### Group

- `_id`, `name` (por ejemplo "6.º A"), `grade` ("6"), `schoolYear`,
  `joinCode` (único), `teacherId`, `active`, `createdAt`, `updatedAt`.
- Índices: `teacherId`, `joinCode` único.

### Membership

- `_id`, `groupId`, `userId`, `role` (`STUDENT`), `active`,
  `joinedAt`.
- Índice único: `(groupId, userId)`.
- Índice: `userId`.

### EducationalField

- `_id`, `name` (único), `description`, `active`.
- Semilla: Lenguajes; Saberes y Pensamiento Científico; Ética, Naturaleza y
  Sociedades; De lo Humano y lo Comunitario.

### Project

- `_id`, `name`, `description`, `grade`, `educationalFieldId`,
  `axis` opcional, `teacherId`, `status` (`DRAFT`, `PUBLISHED`,
  `ARCHIVED`), `createdAt`, `updatedAt`.
- Índices: `teacherId`, `status`, `grade`.
- Un proyecto puede estar en varios grupos mediante `ProjectAssignment`.

### ProjectAssignment

- `_id`, `projectId`, `groupId`, `assignedBy`, `active`,
  `assignedAt`.
- Índice único: `(projectId, groupId)`.
- Índices: `groupId`, `projectId`.

### Topic

- `_id`, `projectId`, `name`, `description`, `order`, `createdAt`.
- Índice: `(projectId, order)`.

### EducationalResource

- `_id`, `title`, `description`, `type` (`TEXT`, `PDF`),
  `content` (texto, si `TEXT`), `filePath` (si `PDF`), `fileName`,
  `mimeType`, `size`, `extractedText` (texto para RAG), `projectId`,
  `topicId`, `teacherId`, `status` (`DRAFT`, `PUBLISHED`),
  `createdAt`, `updatedAt`.
- Índices: `(projectId, topicId)`, `status`.
- `TEXT` exige `content`. `PDF` exige `filePath` y `extractedText`.
- El archivo no se sirve como estático: se descarga por endpoint autenticado.

### ResourceChunk

- `_id`, `resourceId`, `projectId`, `topicId`, `order`, `text`,
  `tokens`, `hash`, `createdAt`.
- Índices: `(projectId, resourceId)` y un índice de texto sobre `text`.
- Se genera al publicar un recurso con texto extraíble.
- No se sirve al cliente; es material interno para recuperación.

### Activity

- `_id`, `title`, `instructions`, `type` (`QUIZ`), `projectId`,
  `topicId`, `teacherId`, `status` (`DRAFT`, `PUBLISHED`, `CLOSED`),
  `createdAt`, `updatedAt`.
- Índices: `(projectId, topicId)`, `status`.
- En Fase 1 solo existe `QUIZ`; la pregunta abierta es un tipo de pregunta.

### Question

- `_id`, `activityId`, `prompt`, `type` (`MULTIPLE_CHOICE`,
  `TRUE_FALSE`, `OPEN`), `options` (solo opción múltiple),
  `correctAnswer`, `points`, `order`.
- Índice: `(activityId, order)`.
- `correctAnswer` nunca se envía al alumno antes de entregar.

### Submission

- `_id`, `activityId`, `studentId`, `groupId`,
  `answers` [ { `questionId`, `answer`, `correct`, `points` } ],
  `status` (`SUBMITTED`, `GRADED`), `score`, `maxScore`,
  `submittedAt`, `gradedAt`, `gradedBy`.
- Índice único: `(activityId, studentId, groupId)`.
- Índices: `studentId`, `groupId`.

### Feedback

- `_id`, `submissionId`, `teacherId`, `comment`, `createdAt`,
  `updatedAt`.
- Índice único: `submissionId` (una retroalimentación por entrega en Fase 1).

### Conversation

- `_id`, `studentId`, `projectId`, `groupId`, `title`,
  `createdAt`, `lastMessageAt`.
- Índice único: `(studentId, projectId, groupId)`.
- Una conversación por alumno, proyecto y grupo; el alumno continúa el mismo
  hilo.

### Message

- `_id`, `conversationId`, `role` (`STUDENT`, `AI`), `content`,
  `sources` [ { `resourceId`, `title`, `topicId` } ], `contingency`
  (booleano), `model`, `promptVersion`, `retrievalIds`, `tokensIn`,
  `tokensOut`, `latencyMs`, `error`, `createdAt`.
- Índice: `(conversationId, createdAt)`.

### Thread

- `_id`, `studentId`, `teacherId`, `groupId`, `createdAt`,
  `lastMessageAt`.
- Índice único: `(studentId, teacherId, groupId)`.

### DirectMessage

- `_id`, `threadId`, `senderId`, `content`, `createdAt`, `readAt`.
- Índice: `(threadId, createdAt)`.

### RobotCommand

- `_id`, `deviceId`, `groupId`, `projectId`, `action`, `createdAt`.
- El contexto se toma de `RobotDevice` y se guarda para auditoría.

### RobotDevice

- `_id`, `deviceId` (único), `name`, `tokenHash`, `tokenPrefix`,
  `groupId`, `projectId`, `active`, `lastSeenAt`, `rotatedAt`,
  `firmwareVersion`, `createdAt`.
- Índice único: `deviceId`.
- El token se muestra una sola vez; solo se guarda el hash.
- El contexto del robot sale de este documento, no de la petición.

### RobotInteraction

- `_id`, `deviceId`, `groupId`, `projectId`, `transcript`, `answer`,
  `sources`, `contingency`, `model`, `promptVersion`, `retrievalIds`,
  `tokensIn`, `tokensOut`, `latencyMs`, `error`, `action`, `createdAt`.
- No guarda audio.
- Índice: `(deviceId, createdAt)`.

## Correspondencia con el modelo actual

| Actual | Destino Fase 1 |
|---|---|
| `Test` | `Activity` |
| `Question.testId` | `Question.activityId` |
| `Result` | `Submission` |
| `Chat` | `Conversation` |
| `ChatMessage` | `Message` |
| `Student.group` (texto) | `Membership` |
| `Student.tutorId` | Fuera de Fase 1 |
| `Tutor` | Fuera de Fase 1 |
| — | `Group`, `Membership`, `ProjectAssignment`, `Feedback`, `Thread`, `DirectMessage` |
| — | `ResourceChunk`, `RobotDevice`, `RobotInteraction` |

## Invariantes

1. `Group.joinCode` es único.
2. Un alumno no puede tener dos membresías activas en el mismo grupo.
3. Un proyecto no se asigna dos veces al mismo grupo.
4. Un alumno entrega una sola vez por actividad y grupo.
5. Una entrega tiene una sola retroalimentación en Fase 1.
6. Un alumno no recibe `correctAnswer` antes de entregar.
7. Un docente solo opera sobre sus grupos y sus proyectos.
8. El material de un proyecto solo es visible si el proyecto está publicado y
   asignado a un grupo del alumno.
9. Un `ResourceChunk` pertenece al mismo proyecto y recurso que lo generó.
10. Un `RobotDevice` solo puede consultar el proyecto asignado a su grupo.
11. Un `RobotInteraction` no guarda audio y no contiene datos de alumnos.
