# Arquitectura de las aplicaciones — Fase 1

**Estado:** propuesta para revisión
**Fecha:** 2026-12-03
**Ámbito:** apps docente y estudiante, contrato, paquetes compartidos, autenticación, PWA y despliegue
**Relacionado:** ADR-002, ADR-007, especificaciones 08 y 09, `contrato-api.md`, `modelo-datos.md`, `ia-harness.md`
**Plan ejecutable:** `docs/superpowers/plans/2026-12-03-frontend-fundacion.md`

## 1. Intención

Learning Kids necesita dos aplicaciones con públicos, dispositivos y ritmos distintos, pero con una sola API y un solo contrato. El docente diseña proyectos, administra grupos, revisa entregas y supervisa la IA desde un escritorio. El alumno consulta material, entrega actividades, recibe retroalimentación y pregunta a la IA desde un teléfono, con una PWA instalable y un lenguaje de sexto grado.

La arquitectura debe lograr cuatro cosas a la vez:

1. Que las dos apps puedan desplegarse y evolucionar por separado.
2. Que no dupliquen tipos, cliente HTTP ni reglas de sesión.
3. Que la app del alumno siga siendo ligera y segura en teléfonos de gama baja.
4. Que una persona nueva pueda trabajar en una funcionalidad sin entender todo el sistema.

La decisión central es: **dos aplicaciones desplegables, un solo repositorio, un solo contrato y una base compartida delgada**. No son dos proyectos independientes; tampoco son una sola SPA que cambia por rol.

## 2. Decisiones

| # | Decisión | Consecuencia |
|---|---|---|
| D1 | Dos apps: `docente-web` y `estudiante-pwa` | Builds, deploys, manifiestos y presupuestos de rendimiento independientes |
| D2 | Un monorepo con npm workspaces | Una instalación, un lockfile, tipos y configuración compartidos |
| D3 | Paquetes `contrato` y `ui`; sin paquete de páginas | Se comparte la base estable, no la superficie de cada audiencia |
| D4 | OpenAPI 3.1 como fuente de verdad | Tipos, cliente, mock, documentación y pruebas salen del mismo archivo |
| D5 | Vertical slices por funcionalidad | Cada feature es dueña de su UI, sus hooks y sus llamadas |
| D6 | TanStack Query para estado del servidor | Sin store global; la URL y el estado local cubren el resto |
| D7 | Cookie `lk_session` httpOnly | Sesión persistente y segura en la PWA; Bearer solo para máquinas |
| D8 | Tailwind + primitivas propias | UI consistente y accesible sin encerrarse en una librería |
| D9 | PWA de shell, no de contenido | Instalable y rápida; sin cachear datos privados ni PDFs |
| D10 | Vitest, Testing Library, Playwright y lint de contrato | Cada capa tiene una prueba proporcionada a su riesgo |
| D11 | Mismo origen: `/`, `/alumno/`, `/api` | Sin CORS, cookies de primera parte y un solo certificado |
| D12 | IA y voz como adaptadores; proveedores actuales | OpenRouter + Whisper/Piper hoy; cambiar después sin tocar apps |

## 3. Objetivos, no objetivos y anti-objetivos

### Objetivos

- Dos artefactos independientes que se puedan desplegar sin coordinar el otro.
- Un contrato tipado que impida que la API y las apps se desincronicen.
- Una PWA instalable en Android e iOS, usable en un teléfono de gama baja.
- Una app docente cómoda en escritorio, con tablas, formularios y supervisión.
- Sesión persistente, cookie httpOnly y cierre de sesión real.
- Una estructura de código predecible: `app → features → shared`.
- Pruebas de los casos felices y de los casos negativos de acceso.

### No objetivos de Fase 1

- SSR, SEO o renderizado en servidor.
- App nativa, APK, App Store o Google Play.
- Funcionamiento offline del contenido, las entregas o el chat.
- Notificaciones push, cámara, Bluetooth, NFC o sensores.
- Panel de administración web.
- Multi-escuela, co-docentes, rúbricas o banco de preguntas.
- Sistema de diseño completo o librería publicada.
- Streaming de IA, embeddings o voz dentro del chat.
- Proveedores nuevos de IA o voz.

### Anti-objetivos

- Una sola SPA que decide por rol y carga todo en todos los dispositivos.
- Dos repositorios con dos copias del contrato y del cliente HTTP.
- Páginas o layouts compartidos entre docente y alumno.
- Redux, Zustand o un store global para datos del servidor.
- Claves de IA o voz en la PWA, el navegador o el robot.
- Acceso directo a MongoDB desde cualquier app.
- Microfrontends, Nx, Turborepo o Kubernetes en Fase 1.

## 4. Restricciones

- **Constitución:** principios I a X de `Declaraciones.md`; en particular, contenido controlado por el docente, seguridad de menores y API como único punto de integración.
- **Alcance:** solo lo que cierra el ciclo académico de `docs/producto/alcance-fase-1.md`.
- **Stack:** React + TypeScript + Vite (ADR-007). Node.js 22.22.2+, 24.15+ o 26+ según `engines.node` (se recomienda 24 LTS); npm como gestor. El piso lo impone jsdom 31; Vitest 5 y React Router 8 tampoco admiten Node 20, que ya está fuera de soporte. Vite 8 sí funciona desde Node 20.19, pero el conjunto obliga a subir.
- **API existente:** Node/Express + MongoDB; hoy usa Bearer y rutas heredadas. La migración al contrato nuevo es un plan aparte.
- **Idioma:** español de México; en la app del alumno, lenguaje de sexto grado, frases cortas y sin tecnicismos.
- **Privacidad:** datos personales mínimos; sin nombres, correos ni conversaciones de otros alumnos en respuestas de IA ni en logs del cliente.
- **Rendimiento:** JS inicial de la PWA del alumno ≤ 200 KB gzip; rutas lazy; sin fuentes externas bloqueantes.
- **Accesibilidad:** WCAG 2.2 AA; foco visible; etiquetas; objetivos táctiles de 44 px en la app del alumno.
- **Distribución:** HTTPS en producción (o `localhost` en desarrollo) para service worker y cookies `Secure`.
- **Proveedores:** se mantienen OpenRouter para texto y Whisper/Piper local para voz. No se agregan proveedores nuevos en Fase 1.

## 5. Vista del sistema

```text
Docente (escritorio)          Alumno (teléfono / PWA)
        |                              |
        +──────────────┬───────────────+
                       |
                 HTTPS, mismo origen
                       |
              Nginx / Caddy (proxy)
              ├─ /          → docente-web/dist
              ├─ /alumno/   → estudiante-pwa/dist
              └─ /api/      → api:3000
                                 |
                    ┌────────────┼─────────────┐
                    |            |             |
                 MongoDB      Proveedor IA   Servicio de voz
                 (Atlas)      (OpenRouter)   (Whisper/Piper)
                    |
                 Robot ESP32-S3 → /api/robot/* (token de dispositivo)
```

La API es el único punto de integración. Las apps no conocen MongoDB, el proveedor de IA ni el servicio de voz. El robot tampoco: habla solo con `/api/robot/*`.

## 6. Reparto de las aplicaciones

| Dimensión | Docente | Alumno |
|---|---|---|
| Público | Docente de sexto grado | Alumno de sexto grado |
| Dispositivo principal | Escritorio / laptop | Teléfono de gama baja |
| Densidad | Tablas, formularios, supervisión | Una columna, tarjetas grandes |
| Navegación | Barra superior + lateral | Encabezado + acciones grandes |
| PWA | No en Fase 1 | Sí, instalable |
| Presupuesto JS | ≤ 350 KB gzip | ≤ 200 KB gzip |
| Sesión | Cookie httpOnly | Cookie httpOnly |
| Deploy | `/` | `/alumno/` |

### Qué se separa

- Build, deploy, dominio o ruta, manifiesto PWA y presupuesto de rendimiento.
- Navegación, layouts, páginas y flujos de cada audiencia.
- Pruebas end-to-end y guards de rol.
- Dependencias que solo necesita una app (por ejemplo, el plugin PWA).

### Qué se comparte

- `openapi.yaml`, tipos generados y cliente HTTP.
- Normalización de errores, manejo de 401 y paginación.
- Tokens de diseño y primitivas accesibles.
- Configuración de TypeScript, ESLint, Prettier y CI.
- Catálogo de textos comunes de error, carga y vacío.

### La contradicción de las especificaciones

La especificación 08 dice “Fase 1: no compartir componentes”; la 09 y el ADR-007 dicen que sí. La resolución es:

- **Sí** se comparten tipos, cliente, tokens y primitivas (`Button`, `Input`, `Field`, `Alert`, `Spinner`, `EmptyState`, `Badge`, `Card`, `PageHeader`).
- **No** se comparten páginas, layouts ni componentes de flujo. Una tabla de entregas del docente y una tarjeta de actividad del alumno no son el mismo componente.
- Si un patrón se repite dos veces dentro de la misma app, se extrae a su `shared/` local. Solo se promueve a `packages/ui` cuando sea una primitiva sin lógica de negocio.

## 7. Monorepo

```text
software/
├─ apps/
│  ├─ docente-web/
│  │  ├─ src/app/            # router, providers, layout, guards
│  │  ├─ src/features/       # auth, groups, projects, ...
│  │  ├─ src/shared/         # solo lo propio de esta app
│  │  ├─ src/test/           # MSW y helpers
│  │  └─ vite.config.ts
│  └─ estudiante-pwa/
│     ├─ src/app/
│     ├─ src/features/
│     ├─ src/shared/
│     ├─ public/icons/
│     ├─ pwa-assets.config.ts
│     └─ vite.config.ts
├─ packages/
│  ├─ contrato/
│  │  ├─ openapi.yaml
│  │  ├─ src/schema.d.ts     # generado, no editar
│  │  ├─ src/client.ts
│  │  ├─ src/index.ts
│  │  └─ mock/               # servidor Express con fixtures
│  └─ ui/
│     ├─ src/styles/tokens.css
│     ├─ src/components/
│     └─ src/index.ts
└─ services/
   └─ api/                   # se queda como está por ahora
```

En la raíz viven `package.json`, `package-lock.json`, `tsconfig.base.json`, `eslint.config.js`, `prettier.config.js`, `playwright.config.ts` y `e2e/`.

La API **no entra todavía** en los workspaces: tiene su propio `package-lock.json`, sus 45 pruebas y un runtime CommonJS. Meterla ahora obligaría a hoisting y a tocar su configuración sin necesidad. Se integra cuando el contrato esté estable.

Los nombres de paquete son:

- `@learning-kids/docente-web`
- `@learning-kids/estudiante-pwa`
- `@learning-kids/contrato`
- `@learning-kids/ui`

## 8. Anatomía de una app

```text
src/
├─ app/
│  ├─ router.tsx             # rutas y lazy loading
│  ├─ providers.tsx          # QueryClient, sesión, toasts
│  ├─ layout/AppLayout.tsx
│  └─ guards/RequireAuth.tsx
├─ features/
│  ├─ auth/
│  │  ├─ api.ts              # llamadas al contrato
│  │  ├─ queries.ts          # TanStack Query
│  │  ├─ schemas.ts          # Zod
│  │  ├─ components/
│  │  ├─ pages/
│  │  └─ index.ts            # API pública de la feature
│  ├─ groups/
│  └─ projects/
├─ shared/
│  ├─ lib/                   # formatos, fechas, copy común
│  └─ components/            # solo lo usado por 2+ features de esta app
├─ styles.css
└─ main.tsx
```

Reglas de dependencia:

1. `app` puede importar `features` y `shared`.
2. Una feature puede importar `shared` y su propio interior.
3. Una feature **no** importa las tripas de otra; si necesita algo, la otra lo expone en su `index.ts` o se navega por el router.
4. `shared` no importa `features`.
5. Nadie importa `packages/contrato/src/schema.d.ts` directamente; se usan los tipos reexportados.

Cada feature expone solo lo que otra necesita. Las páginas se registran en el router; los componentes internos no salen.

## 9. Contrato y flujo de datos

### 9.1 OpenAPI

`software/packages/contrato/openapi.yaml` es la fuente de verdad. Usa OpenAPI 3.1.0 y cubre las rutas de Fase 1 que consumen las apps y el robot. Las rutas de administración se agregan en el plan de API.

Convenciones:

- Base `/api`.
- JSON UTF-8; fechas ISO 8601; ids como string de ObjectId.
- Éxito simple: `{ "data": T }`.
- Listas: `{ "data": T[], "meta": { "page", "limit", "total" } }`.
- Error: `{ "message": string, "code": string, "details"?: unknown }`.
- Seguridad: `cookieAuth` (`lk_session`) y `deviceToken` (`x-device-token`). `serviceKey` se agrega cuando exista un endpoint de servicio.
- Cada operación declara `400`, `401`, `403`, `404`, `409` cuando aplica.

### 9.2 Generación y cliente

```text
openapi.yaml
   │ openapi-typescript
   ▼
src/schema.d.ts  ──>  openapi-fetch  ──>  src/client.ts
   │                                      ├─ api (baseUrl /api, credentials include)
   │                                      ├─ unwrap() → data o ApiError
   │                                      └─ evento lk:session-expired en 401
   ▼
apps: features/*/api.ts → queries.ts → pages
```

El cliente expone:

```ts
export const api: Client<paths>;
export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;
}
export async function unwrap<T>(result: ApiResult<T>): Promise<T>;
```

Ninguna app llama a `fetch` directo para la API. Tampoco usa una ruta que no esté en el OpenAPI.

### 9.3 Mock

`software/packages/contrato/mock/` es un servidor Express en memoria, en el puerto 3001. Implementa las rutas que consumen las apps de esta fase:

- Autenticación con cookie.
- Grupos y unión por código.
- Proyectos (los temas están en el contrato, aún no en el mock).
- Fixtures de la demo: docentes, grupos, alumnos y proyectos.

Se usa en desarrollo (`npm run mock`) y en Playwright. No se despliega en producción. Los planes de cada funcionalidad lo extienden.

### 9.4 Regla de cambio

1. Se cambia `openapi.yaml`.
2. Se regenera `schema.d.ts`.
3. Se actualiza el mock.
4. Se implementa la API y la app.
5. CI ejecuta `redocly lint`, generación y typecheck.

OpenAPI describe; no valida por sí solo. La API sigue validando cuerpos y consultas en el servidor. El contrato no sustituye esa validación.

## 10. Autenticación y sesión

### 10.1 Decisión

La sesión de personas usa una cookie `lk_session`:

- `HttpOnly`
- `Secure` en producción
- `SameSite=Lax`
- `Path=/`
- `Max-Age` igual a `JWT_EXPIRES_IN` (8 h por defecto)
- Sin `Domain` cuando todo vive en el mismo host

El JWT viaja dentro de la cookie. El cuerpo de `/auth/login` y `/auth/register` devuelve solo el usuario, **no** el token. `POST /auth/logout` borra la cookie. `GET /auth/me` reconstruye la sesión.

Las identidades máquina no cambian:

- Robot: `x-device-token`.
- Servicio: `x-api-key`.
- Herramientas locales: Bearer temporal, si hace falta.

### 10.2 Flujo

```text
Login → API valida → Set-Cookie lk_session (httpOnly)
App carga → GET /auth/me → usuario o 401
Petición cualquiera → 401 → limpia cache y vuelve a /login
Logout → POST /auth/logout → cookie borrada → /login
```

La app no decide permisos. Solo oculta lo que el servidor negaría. Toda regla de pertenencia se valida en la API.

### 10.3 CSRF y CORS

Con todo en el mismo origen no hay CORS. `SameSite=Lax` bloquea la mayoría de los POST cruzados; además, la API deberá validar `Origin`/`Referer` en métodos no seguros. Esa validación forma parte del contrato a implementar. No se agrega token CSRF en Fase 1.

Si en el futuro las apps viven en otro dominio, la alternativa es `SameSite=None; Secure` + CORS con credenciales + token CSRF. No es el camino por defecto.

La decisión se registra en `ADR-009`. El documento `contrato-api.md` se actualiza para dejar de describir Bearer como autenticación de personas.

## 11. Estado y navegación

- **Estado del servidor:** TanStack Query. Claves por feature: `["session"]`, `["groups"]`, `["projects"]`, `["project", id]`.
- **Estado de navegación:** URL y search params (filtros, página, id seleccionado).
- **Estado local:** `useState` para formularios y UI efímera.
- **Sesión:** TanStack Query (`["session"]`) y un listener de `lk:session-expired`; no es un store global.
- **Formularios:** React Hook Form + Zod. Zod valida en cliente; el servidor vuelve a validar.
- **Errores:** `ApiError` normalizado; mensajes en español; `ErrorState` con reintento.
- **Carga:** `Spinner` o esqueleto; nunca pantallas en blanco.
- **Vacío:** `EmptyState` con una acción clara.

Rutas:

- Docente: `/login`, `/grupos`, `/grupos/:id`, `/proyectos`, `/proyectos/:id`, `/actividades/:id/entregas`, `/ia`, `/mensajes`.
- Alumno: `/login`, `/registro`, `/unirse`, `/proyectos`, `/proyectos/:id`, `/actividades/:id`, `/chat`, `/mensajes`.

Las rutas protegidas usan `RequireAuth`. Si `/auth/me` devuelve 401, se redirige a `/login` con un destino por defecto; conservar la ruta original aún no está implementado.

## 12. UI y patrón de diseño

### 12.1 Tokens

En `packages/ui/src/styles/tokens.css`:

- Colores: marca, superficie, texto, texto suave, borde, éxito, aviso, peligro.
- Tipografía: familia del sistema, tamaños 12/14/16/20/24/32, pesos 400/600/700.
- Espaciado: escala de 4 px.
- Radios: 8, 12, 16 px.
- Sombras: una suave para tarjetas; ninguna decorativa.
- Foco: anillo visible de 2 px con contraste AA.

La app del alumno usa la misma base, pero con más espacio en blanco, texto más grande y objetivos táctiles de 44 px.

### 12.2 Primitivas

`Button`, `Input`, `Textarea`, `Field`, `Select`, `Checkbox`, `Alert`, `Spinner`, `EmptyState`, `Badge`, `Card`, `PageHeader`.

No se agrega Radix hasta que haga falta un diálogo, un menú o un tabs con manejo de foco. Para Fase 1, los elementos nativos bien etiquetados son suficientes.

### 12.3 Patrones por audiencia

**Docente**

- Barra superior con nombre y salir; lateral con secciones.
- Contenido máximo de 1200 px.
- Tablas con encabezados claros y desplazamiento horizontal en pantallas angostas.
- Formularios en tarjetas, con ayuda breve y errores junto al campo.
- Acciones destructivas con confirmación.

**Alumno**

- Una columna; sin tablas.
- Tarjetas grandes con título, descripción y una acción.
- Botón principal fijo al final del formulario cuando sea largo.
- Navegación inferior cuando existan chat y mensajes.
- Mensajes de error que digan qué hacer, no códigos.

### 12.4 Lenguaje

- Docente: directo y profesional; “Tus grupos”, “Nuevo proyecto”, “Entregas”.
- Alumno: “Tu clase”, “Tu proyecto”, “Pregunta a Louz”; frases de máximo 15 palabras; sin “usuario”, “recurso”, “endpoint” ni “token”.
- Contingencia de IA exacta: “No encuentro esa información en el material de tu clase; vamos a consultarlo con tu profesor.”
- Errores: “No pudimos cargar tus grupos. Intenta de nuevo.”; nunca “Error 500”.

### 12.5 Accesibilidad

- Etiqueta visible en cada campo; `aria-describedby` para ayuda y error.
- Foco visible y orden de tabulación lógico.
- Contraste AA.
- `prefers-reduced-motion` respetado.
- Prueba con teclado en login y formularios críticos.
- `axe` en Playwright sobre las pantallas de login.

## 13. PWA del alumno

### 13.1 Manifest

- `name`: Learning Kids
- `short_name`: Learning Kids
- `lang`: es
- `start_url` y `scope`: `/alumno/`
- `display`: standalone
- `background_color` y `theme_color`: los de la marca
- Iconos 192, 512 y maskable; `apple-touch-icon`
- `categories`: education

### 13.2 Service worker

`vite-plugin-pwa` con Workbox:

- Precarga el shell (HTML, JS, CSS, iconos, fuentes locales).
- `navigateFallback` dentro de `/alumno/`.
- `NetworkOnly` para `/api/*` y para PDFs.
- No cachea respuestas privadas, entregas, mensajes ni conversaciones.
- `cleanupOutdatedCaches`.
- Actualización con aviso: “Hay una versión nueva” → actualizar o después.
- En desarrollo el service worker está apagado; se prueba en `build + preview`.

### 13.3 Sin conexión

La app sigue abriendo desde el shell. Las llamadas a la API fallan con un mensaje claro y un botón de reintento. No hay contenido, entregas ni chat offline.

### 13.4 Instalación

- Android Chrome: banner de instalación.
- iOS Safari: “Compartir → Agregar a pantalla de inicio”; se muestran instrucciones visuales.
- HTTPS obligatorio; `localhost` es la excepción.
- Lighthouse retiró la categoría PWA; la instalación se comprueba con el manifiesto, el service worker y una lista manual en Android/iOS. No se usa “Lighthouse instalable” como criterio único.

## 14. Rendimiento

- Presupuesto inicial del alumno: 200 KB gzip de JS; del docente: 350 KB.
- Rutas lazy; el chat, el visor de PDF y la supervisión van en chunks aparte.
- Sin librerías de UI pesadas; sin fuentes externas; iconos SVG.
- Imágenes con `loading="lazy"` y dimensiones explícitas.
- Un script de CI lee los JS referenciados por `index.html` y falla si el gzip supera el presupuesto.
- Prueba manual en un Android de gama baja o en la emulación de CPU 4x de DevTools.

## 15. Pruebas y CI

| Capa | Herramienta | Qué cubre |
|---|---|---|
| Contrato | Redocly + Vitest | Sintaxis, rutas y decisiones del contrato |
| Paquete UI | Vitest + Testing Library | Primitivas, etiquetas, estados |
| Features | Vitest + Testing Library + MSW | Formularios, carga, vacío, error |
| Mock | Vitest + Supertest | Cookies, 401, aislamiento por grupo |
| E2E | Playwright | Login, grupos, proyectos, PWA, offline |
| Accesibilidad | axe-core en Playwright | Login sin violaciones graves |
| Rendimiento | Script de bundle | Presupuesto del alumno |

CI en GitHub Actions:

1. `npm ci`
2. `npm run contract:lint`
3. `npm run typecheck`
4. `npm run lint`
5. `npm test`
6. `npm run build`
7. `npm run check:bundle`
8. `npx playwright install --with-deps chromium`
9. `npm run test:e2e`

Casos negativos obligatorios:

- Sin cookie, `/auth/me` devuelve 401.
- Alumno de 6.º B no ve el proyecto de 6.º A.
- Docente no ve grupos de otro docente.
- Docente no puede abrir una entrega de otro grupo.
- Mensaje vacío devuelve 400.
- Alumno no recibe `correctAnswer` antes de entregar.

## 16. Despliegue y Docker

### 16.1 Desarrollo

```text
Vite docente   :5173 ─┐
Vite alumno    :5174 ─┼─ proxy /api ─> mock :3001 o API :3000
                       │
                       └─> voz :8000 (solo robot/voz)
```

No hace falta Docker para las apps. El mock es un proceso Node.

### 16.2 Demo y producción

```text
Nginx / Caddy :443
├─ /          → docente-web/dist
├─ /alumno/   → estudiante-pwa/dist
├─ /api/      → api:3000
└─ (interno)  → voice:8000
     api → MongoDB Atlas
     api → OpenRouter (HTTPS)
```

- Un solo dominio, un solo certificado, cookies de primera parte.
- `/alumno/` es el `scope` de la PWA.
- La API y la voz se comunican por la red interna; la voz no se expone.
- Cabeceras: HSTS, CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`.
- CSP inicial: `default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src 'self'`. Se ajusta si hace falta.

### 16.3 Qué va en Docker

| Pieza | Contenedor | Nota |
|---|---|---|
| `api` | Sí | Node/Express; lógica, auth, RAG |
| `voice` | Sí | Python, Whisper, Piper/eSpeak; dependencias pesadas |
| `web` | Opcional | Nginx/Caddy que sirve los dos `dist/` y hace proxy |
| `mongo` | Solo desarrollo | En producción, Atlas o gestionado |
| Frontends | No | Son archivos estáticos; el contenedor `web` los sirve |
| IA | No | OpenRouter es un servicio externo |
| Robot | No | Firmware en el ESP32-S3 |

No se parte la API en microservicios. Es un monolito modular. El único proceso separado por tecnología es la voz. Un solo `compose` para el demo es suficiente; Kubernetes no aporta nada en Fase 1.

El `docker-compose.yml` actual (API + voz) se conserva. El compose de demo con `web` y `mongo` se agrega en el plan de integración, no en la fundación.

## 17. IA y voz

Hoy hay exactamente dos proveedores:

- **Texto:** OpenRouter, desde la API.
- **Voz:** Whisper local para STT y Piper/eSpeak para TTS, en el servicio de voz.

No se agregan proveedores nuevos en Fase 1. Lo que sí se deja listo es la separación lógica:

```text
AiProvider.generate({ messages, model, temperature, maxTokens })
SttProvider.transcribe(audio, language)
TtsProvider.synthesize(text, voice)
```

La API orquesta: resuelve el contexto, recupera material, construye el prompt, llama al proveedor, valida y registra. El servicio de voz solo hace STT/TTS. La PWA y el robot hablan con la API, nunca con el proveedor.

Reglas:

- El RAG y el aislamiento por grupo/proyecto son de la API. No se delegan al proveedor.
- Las claves viven solo en el backend.
- Cada adaptador maneja timeout, reintentos, circuit breaker y telemetría.
- Cambiar de proveedor es configuración, no reescritura de apps.
- El contrato de `/conversations` y `/robot/ask` no cambia al cambiar de proveedor.

## 18. Riesgos

| Riesgo | Impacto | Mitigación |
|---|---|---|
| La API aún no implementa el contrato nuevo | Las apps no cierran el ciclo real | Contrato + mock primero; plan de API en paralelo; integración al final |
| Cookie en dominios distintos | Sesión rota en Safari | Mismo origen; evitar `SameSite=None` |
| PWA en iOS | Instalación manual y menos funciones | Instrucciones visuales; probar en Safari real |
| Visor de PDF en iOS | Descarga en vez de abrir inline | Aceptar el comportamiento nativo en Fase 1; evaluar pdf.js después |
| Teléfonos de gama baja | Bundle lento o memoria escasa | Presupuesto, lazy routes, sin librerías pesadas |
| Acoplar la UI compartida | Cambios del docente rompen al alumno | Solo primitivas; nunca páginas |
| Deriva del contrato | Tipos y API divergen | OpenAPI, generación y lint en CI |
| Scope creep | No se cierra la Fase 1 | Mensajería al final; fuera de alcance congelado |
| Mock distinto de la API | Demo engañosa | Pruebas de contrato y integración final |

## 19. Planes de implementación

| # | Plan | Alcance | Depende de |
|---|---|---|---|
| 1 | `2026-12-03-frontend-fundacion.md` | Monorepo, contrato, mock, UI, dos shells, auth, PWA, CI | Este documento |
| 2 | API Fase 1 | Implementar el contrato, cookie auth, seed de demo | Contrato del plan 1 |
| 3 | Docente — autoría | Grupos, proyectos, temas, material, actividades, publicar/asignar | Plan 1 y mock |
| 4 | Alumno — núcleo | Unirse, proyectos, material, actividad, entrega, retroalimentación | Plan 1 y mock |
| 5 | Chat IA y supervisión | Conversaciones, fuentes, contingencia, vista docente | Planes 3 y 4; API de IA |
| 6 | Mensajería | Hilos 1:1 texto | Planes 3 y 4 |
| 7 | Integración y demo | API real, seed, compose, evidencias | Todos |

Los planes 3 y 4 pueden ejecutarse en paralelo después de la fundación. El plan 2 (API) puede empezar en paralelo con la fundación. El chat depende de que exista contenido publicado; la mensajería es la primera pieza que se posterga si el núcleo se atrasa.

## 20. Decisiones abiertas y valores por defecto

Estas no bloquean la fundación; se resuelven cuando aparezcan:

- **Identidad visual:** se usan tokens neutros con un acento verde/azul; el logo y la paleta final se definen antes de la demo.
- **Hosting:** para el demo, una sola máquina con Docker Compose; para producción, estático + API + voz detrás de un proxy.
- **Visor de PDF:** navegador nativo en Fase 1; pdf.js solo si iOS lo exige.
- **PWA docente:** no es requisito de Fase 1; el mismo stack permite agregarla después.
- **Radix:** se agrega cuando exista un diálogo, menú o tabs que lo necesite.
- **Paginación:** 20 elementos por defecto en listas.
- **Proveedores:** OpenRouter y Whisper/Piper hasta que haya una razón medida para cambiar.

Cualquier cambio a estas decisiones se registra en un ADR y se actualiza este documento.
