# Mock de la API

Servidor Express de **solo desarrollo** que simula el contrato de
`@learning-kids/contrato` con datos en memoria. Útil para levantar las apps
docente/estudiante sin depender de la API real.

> ⚠️ **Solo para desarrollo.** Las contraseñas están en texto plano, no hay
> persistencia y los datos se reinician con cada arranque. Nunca usar en
> producción.

## Arranque

```bash
npm run mock -w @learning-kids/contrato
# o desde la raíz:
npm run mock
```

Escucha en <http://localhost:3001>. Verificación rápida:

```bash
curl http://localhost:3001/api/health
# → { "status": "ok" }
```

## Credenciales de la demo

| Usuario       | Rol     | Contraseña  |
| ------------- | ------- | ----------- |
| `ana.docente`  | TEACHER | `Demo1234!` |
| `beto.docente` | TEACHER | `Demo1234!` |
| `alumno.6a`    | STUDENT | `Demo1234!` |
| `alumno.6b`    | STUDENT | `Demo1234!` |

## Datos sembrados

- **Grupos**: `6.º A` (código `6A-2026`), `6.º B` (código `6B-2026`),
  ambos de `ana.docente`; `6.º C` de `beto.docente`.
- **Proyectos**: `proj-fotosintesis` (Fotosíntesis, asignado a 6.º A) y
  `proj-ciclo-agua` (El ciclo del agua, asignado a 6.º B), publicados.
- **Membresías**: `alumno.6a` → 6.º A, `alumno.6b` → 6.º B.

## Endpoints implementados

- `POST /api/auth/login`, `POST /api/auth/register` (alumno),
  `POST /api/auth/logout`, `GET /api/auth/me`.
- `GET /api/groups`, `POST /api/groups/join`.
- `GET /api/projects`, `GET /api/projects/:id`.
- `GET /api/health`.

## Reglas de acceso

- La sesión viaja en una cookie `lk_session` `HttpOnly` (sin `Secure`, es
  localhost), `SameSite=Lax`, 8 horas de vida.
- Un docente ve solo sus grupos y proyectos; un alumno ve los grupos a los que
  pertenece y los proyectos **publicados** asignados a sus grupos.
- El acceso a un proyecto que no corresponde devuelve `404` (no `403`) para
  no revelar su existencia.
