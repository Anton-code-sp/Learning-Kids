# Contrato de API — Fase 1

**Fuente de verdad:** `software/packages/contrato/openapi.yaml`. Este
documento resume el contrato; si hay discrepancia, manda el OpenAPI. Los tipos,
el cliente HTTP, el mock y las pruebas de contrato salen de ese archivo.

## Convenciones

- Base: `/api`.
- Formato: JSON UTF-8; fechas ISO 8601; ids como string de ObjectId.
- Autenticación de personas: cookie `lk_session` (JWT dentro de la cookie
  `HttpOnly`, `SameSite=Lax` y `Secure` en producción). El token no viaja
  en el cuerpo de la respuesta.
- Autenticación de servicio: `x-api-key`.
- Autenticación de robot: `x-device-token`.
- `Authorization: Bearer` queda solo para herramientas locales, no para las
  apps.
- Éxito simple: `{ "data": T }`.
- Listas: `{ "data": T[], "meta": { "page", "limit", "total" } }`.
- Paginación: `?page=1&limit=20`; 20 elementos por defecto.
- Errores:
  ```json
  { "message": "Texto para la persona", "code": "CODIGO_ESTABLE", "details": {} }
  ```
- Nunca se devuelve `password`, `correctAnswer` antes de entregar, ni datos de
  otros alumnos.

## Endpoints

### Autenticación

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/auth/register` | Público (solo STUDENT); establece la cookie |
| POST | `/auth/login` | Público; establece la cookie |
| POST | `/auth/logout` | Cookie; borra la sesión y responde `204` |
| GET | `/auth/me` | Cookie; devuelve el usuario o `401` |

La cookie se llama `lk_session`; es `HttpOnly`, `SameSite=Lax`,
`Path=/` y `Secure` en producción. Su `Max-Age` es el de
`JWT_EXPIRES_IN` (8 h por defecto). Las apps mandan
`credentials: "include"`; ninguna guarda el token. Ver
[`ADR-009`](../decisiones/ADR-009-autenticacion-cookie.md).

### Administración (sin interfaz web)

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/users` | Admin |
| POST | `/users` | Admin (crea docentes y alumnos) |
| PUT | `/users/:id` | Admin, o el propio usuario para su perfil |
| GET | `/educational-fields` | Autenticado |
| POST | `/educational-fields` | Admin |
| PUT | `/educational-fields/:id` | Admin |
| DELETE | `/educational-fields/:id` | Admin |
| GET | `/robot-devices` | Admin |
| POST | `/robot-devices` | Admin (devuelve el token una vez) |
| PUT | `/robot-devices/:id` | Admin |
| POST | `/robot-devices/:id/rotate-token` | Admin (devuelve el token una vez) |
| DELETE | `/robot-devices/:id` | Admin (desactiva) |

### Grupos y membresías

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/groups` | Docente: propios; admin: todos |
| POST | `/groups` | Docente, admin |
| GET | `/groups/:id` | Miembro, docente del grupo o admin |
| PUT | `/groups/:id` | Docente del grupo o admin |
| DELETE | `/groups/:id` | Docente del grupo o admin (archiva) |
| POST | `/groups/join` | Alumno con código |
| GET | `/groups/:id/members` | Docente del grupo o admin |
| POST | `/groups/:id/members` | Docente del grupo o admin |
| DELETE | `/groups/:id/members/:userId` | Docente del grupo o admin |
| POST | `/groups/:id/rotate-code` | Docente del grupo |

### Proyectos, temas y asignaciones

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/projects` | Docente: propios; alumno: asignados publicados; admin: todos |
| POST | `/projects` | Docente |
| GET | `/projects/:id` | Autor, miembro asignado, admin |
| PUT | `/projects/:id` | Autor |
| DELETE | `/projects/:id` | Autor (archiva) |
| POST | `/projects/:id/publish` | Autor |
| POST | `/projects/:id/archive` | Autor |
| POST | `/projects/:id/assignments` | Autor, a sus grupos |
| DELETE | `/projects/:id/assignments/:groupId` | Autor |
| GET | `/projects/:id/topics` | Autor, alumno asignado, admin |
| POST | `/projects/:id/topics` | Autor |
| PUT | `/topics/:id` | Autor |
| DELETE | `/topics/:id` | Autor |

### Material

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/projects/:id/resources` | Autor, alumno asignado (publicados), admin |
| POST | `/projects/:id/resources` | Autor (texto o PDF) |
| GET | `/resources/:id` | Autor, alumno asignado (publicado), admin |
| PUT | `/resources/:id` | Autor |
| DELETE | `/resources/:id` | Autor |
| POST | `/resources/:id/publish` | Autor |
| POST | `/resources/:id/unpublish` | Autor |
| GET | `/resources/:id/file` | Autor, alumno asignado, admin (descarga autenticada) |

### Actividades, preguntas y entregas

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/projects/:id/activities` | Autor, alumno asignado (publicadas), admin |
| POST | `/projects/:id/activities` | Autor |
| GET | `/activities/:id` | Autor, alumno asignado, admin |
| PUT | `/activities/:id` | Autor |
| DELETE | `/activities/:id` | Autor |
| POST | `/activities/:id/publish` | Autor |
| POST | `/activities/:id/close` | Autor |
| GET | `/activities/:id/questions` | Autor, admin; alumno sin respuestas correctas |
| GET | `/activities/:id/answer-key` | Autor, admin; nunca el alumno |
| POST | `/activities/:id/questions` | Autor |
| PUT | `/questions/:id` | Autor |
| DELETE | `/questions/:id` | Autor |
| POST | `/activities/:id/submissions` | Alumno asignado |
| GET | `/activities/:id/submissions` | Autor, admin |
| GET | `/submissions/:id` | Alumno dueño, docente del grupo, admin |
| POST | `/submissions/:id/grade` | Docente del grupo |
| POST | `/submissions/:id/feedback` | Docente del grupo |
| DELETE | `/submissions/:id/feedback` | Docente del grupo |

### Chat con IA

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/conversations` | Alumno: propias; docente: sus grupos; admin: todas |
| POST | `/conversations` | Alumno asignado (proyecto y grupo) |
| GET | `/conversations/:id` | Alumno dueño, docente del grupo, admin |
| POST | `/conversations/:id/messages` | Alumno dueño |

### Mensajería

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/threads` | Participantes, admin |
| POST | `/threads` | Alumno con su docente |
| GET | `/threads/:id/messages` | Participantes, admin |
| POST | `/threads/:id/messages` | Participantes |

### Robot

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/robot/commands` | Dispositivo |
| GET | `/robot/state` | Dispositivo |
| POST | `/robot/ask` | Dispositivo |

Autenticación del robot: cabecera `x-device-token` por HTTPS. El contexto
(`groupId`, `projectId`) sale de `RobotDevice`; si el cuerpo envía uno distinto,
la API responde `403`. Ver `autenticacion-robot.md`.

## Rutas heredadas

Las rutas actuales `/students`, `/tutors`, `/tests`, `/results`, `/chats` y
`/chat-messages` se conservan solo durante la migración. El contrato nuevo usa `/groups`, `/memberships`,
`/projects`, `/activities`, `/submissions`, `/conversations` y
`/threads`.

## Regla de trabajo

Ninguna aplicación ni firmware consume una ruta que no esté en el OpenAPI. Si
una ruta cambia, primero se actualiza el contrato y luego el código.
