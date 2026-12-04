# App del docente

**Estado:** esqueleto funcional contra el mock. Faltan autoría de proyectos y
revisión de entregas.

Aplicación de escritorio del docente, construida con React + TypeScript + Vite
dentro del monorepo. Consume el contrato compartido con `@learning-kids/contrato`
y las primitivas de `@learning-kids/ui`.

## Scripts

Desde la raíz del repositorio:

| Comando | Qué hace |
|---|---|
| `npm run dev:docente` | Vite en <http://localhost:5173> |
| `npm run build -w @learning-kids/docente-web` | Typecheck y build en `dist/` |
| `npm run preview -w @learning-kids/docente-web -- --port 4173 --strictPort` | Sirve el build en <http://localhost:4173> |
| `npm test -w @learning-kids/docente-web` | Vitest + Testing Library |
| `npm run typecheck -w @learning-kids/docente-web` | TypeScript estricto |
| `npm run lint` | ESLint de todo el monorepo |

## Rutas

| Ruta | Pantalla |
|---|---|
| `/login` | Inicio de sesión |
| `/grupos` | Grupos del docente |
| `/` | Redirige a `/grupos` |
| `*` | Página no encontrada |

Las rutas privadas pasan por `RequireAuth`, que consulta `GET /api/auth/me`.
La sesión vive en la cookie `lk_session`; la app no guarda tokens.

## Dependencias

- **Mock:** el proxy de Vite envía `/api` a `http://localhost:3001`. Hay que
  tener `npm run mock` corriendo en otra terminal.
- **Contrato:** los tipos y el cliente salen de
  `software/packages/contrato/openapi.yaml`. No se llama a `fetch` directo ni
  se usan rutas fuera del OpenAPI.
- **Auth:** cookie `lk_session` `HttpOnly`, `SameSite=Lax` y `Secure` en
  producción. Ver [ADR-009](../../../docs/decisiones/ADR-009-autenticacion-cookie.md).

## Credenciales de la demo

`ana.docente` / `Demo1234!` (6.º A y 6.º B) o `beto.docente` / `Demo1234!`
(6.º C). Ver [entorno local](../../../docs/operacion/entorno-local.md).

## Alcance actual

Implementado: shell, login, sesión, lista de grupos y estados de carga, vacío y
error. Pendiente: creación de grupos, proyectos, temas, material, actividades,
publicación, asignación y revisión de entregas.
