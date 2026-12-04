# App del estudiante (PWA)

**Estado:** PWA shell funcional contra el mock. Faltan contenido, actividades,
chat y mensajería.

PWA instalable construida con React + TypeScript + Vite dentro del monorepo.
Comparte el contrato (`@learning-kids/contrato`) y las primitivas
(`@learning-kids/ui`) con la app del docente.

## Scripts

Desde la raíz del repositorio:

| Comando | Qué hace |
|---|---|
| `npm run dev:estudiante` | Vite en <http://localhost:5174> |
| `npm run build -w @learning-kids/estudiante-pwa` | Typecheck y build en `dist/` con `base: "/alumno/"` |
| `npm run preview -w @learning-kids/estudiante-pwa -- --port 4174 --strictPort` | Sirve el build en <http://localhost:4174/alumno/> |
| `npm test -w @learning-kids/estudiante-pwa` | Vitest + Testing Library |
| `npm run typecheck -w @learning-kids/estudiante-pwa` | TypeScript estricto |
| `npm run generate:pwa-assets -w @learning-kids/estudiante-pwa` | Regenera iconos desde `public/icons/` |

## Rutas

| Ruta | Pantalla |
|---|---|
| `/login` | Inicio de sesión |
| `/registro` | Registro de alumno |
| `/proyectos` | Proyectos asignados y publicados |
| `/unirse` | Unirse a un grupo con código |
| `/` | Redirige a `/proyectos` |
| `*` | Página no encontrada |

`BrowserRouter` usa `import.meta.env.BASE_URL`; en producción el prefijo es
`/alumno/`. Las rutas privadas pasan por `RequireAuth` y
`GET /api/auth/me`.

## PWA

- Manifest con `start_url` y `scope` en `/alumno/`.
- Service worker con `vite-plugin-pwa` y Workbox: precarga el shell,
  `navigateFallback` a `/alumno/index.html` y `NetworkOnly` para `/api/*` y
  PDFs.
- Apagado en desarrollo y en pruebas. Se prueba con `build + preview`.
- Aviso de actualización con `ReloadPrompt` y aviso sin conexión con
  `OfflineBanner`. No hay contenido ni entregas offline.

## Dependencias

- **Mock:** el proxy de Vite envía `/api` a `http://localhost:3001`; se
  levanta con `npm run mock`.
- **Contrato:** tipos y cliente salen de
  `software/packages/contrato/openapi.yaml`. La sesión usa la cookie
  `lk_session`; no se guardan tokens.
- **Auth:** ver [ADR-009](../../../docs/decisiones/ADR-009-autenticacion-cookie.md)
  y [ADR-007](../../../docs/decisiones/ADR-007-pwa-app-estudiante.md).

## Credenciales de la demo

`alumno.6a` o `alumno.6b` / `Demo1234!`. Cada uno ve solo los proyectos de su
grupo. Ver [entorno local](../../../docs/operacion/entorno-local.md).

## Alcance actual

Implementado: shell PWA, login, registro, unión por código, lista de proyectos,
sesión, aviso sin conexión y actualización del service worker. Pendiente:
detalle de proyecto, material, actividades, entregas, retroalimentación, chat
con IA y mensajería.
