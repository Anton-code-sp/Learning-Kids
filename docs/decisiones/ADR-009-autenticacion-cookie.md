# ADR-009 — Autenticación de personas con cookie httpOnly

- **Fecha:** 2026-12-04
- **Estado:** aceptada
- **Relacionado:** ADR-007, `docs/arquitectura/arquitectura-frontend.md` §10, `docs/arquitectura/contrato-api.md`

## Contexto

La API existente autentica personas con `Authorization: Bearer <jwt>`. Las
apps nuevas son una SPA de escritorio para el docente y una PWA instalable para
el alumno. Ambas deben conservar la sesión al recargar, al cerrar la pestaña y,
en la PWA, al abrirse desde el ícono del teléfono.

Guardar el JWT en `localStorage` lo deja legible para cualquier script de la
página. Un XSS —propio o de una dependencia— podría exfiltrarlo y mantener la
sesión fuera del navegador. Tampoco sirve un token solo en memoria: se pierde
en cada recarga y la PWA pediría credenciales otra vez, lo que rompe la
experiencia de una app instalada.

La fundación ya define un despliegue de mismo origen: `/` para el docente,
`/alumno/` para el alumno y `/api` para la API, detrás de un solo dominio y
un solo certificado. Ese contexto permite usar cookies de primera parte sin
CORS.

## Decisión

La sesión de personas viaja en una cookie **`lk_session`** con el JWT dentro,
no en el cuerpo de la respuesta:

- `HttpOnly`: JavaScript no puede leerla.
- `Secure` en producción; en `localhost` se omite para desarrollo.
- `SameSite=Lax`: bloquea la mayoría de las peticiones cruzadas y permite la
  navegación normal.
- `Path=/`.
- `Max-Age` igual a `JWT_EXPIRES_IN` (8 h por defecto).
- Sin `Domain`, porque todo vive en el mismo host.

Reglas del contrato:

- `POST /auth/login` y `POST /auth/register` devuelven solo el usuario y
  establecen la cookie con `Set-Cookie`. El token **nunca** aparece en el
  cuerpo.
- `GET /auth/me` reconstruye la sesión a partir de la cookie y devuelve `401`
  si no hay sesión válida.
- `POST /auth/logout` borra la cookie y responde `204`.
- Las apps usan `credentials: "include"` en el cliente HTTP; no leen, guardan
  ni envían el token.
- La API **deberá** validar `Origin`/`Referer` en métodos no seguros como
  defensa adicional contra CSRF. Es un requisito del contrato que se
  implementa junto con la cookie; hoy no existe en el mock.
- Las identidades máquina no cambian: robot con `x-device-token` y servicios
  con `x-api-key`. Bearer queda solo para herramientas locales.

El mock de `software/packages/contrato/mock` reproduce los mismos atributos y
la misma duración de cookie para que las apps se prueben sin la API real. No
firma un JWT: usa un id de sesión opaco, y todavía no valida `Origin`/`Referer`.
Esa validación es requisito de la API real.

## Consecuencias

- **API:** debe emitir y borrar la cookie, no solo firmar un JWT; el middleware
  de sesión lee `lk_session`. `/auth/logout` pasa a ser parte del contrato.
- **Apps:** el cliente compartido configura `credentials: "include"`; el
  estado de sesión se consulta con `/auth/me`. Ninguna app toca
  `localStorage` para autenticar.
- **Despliegue:** las apps y la API deben compartir origen. En desarrollo, el
  proxy de Vite envía `/api` al mock o a la API; no se necesita CORS.
- **Logout real:** el servidor invalida la cookie; no basta con limpiar el
  estado del cliente.
- **Pruebas:** las pruebas de apps, mock y E2E trabajan con cookies; los casos
  negativos comprueban `401` sin cookie.
- **Migración:** la API actual sigue aceptando Bearer mientras se implementa el
  contrato nuevo. Las apps nuevas no lo usan.
- **CSRF:** `SameSite=Lax` y, cuando la API implemente el contrato, la
  validación de origen cubrirán la Fase 1. Si se agrega un dominio cruzado, se
  reevalúa con token CSRF.

## Alternativas descartadas

- **Bearer en `localStorage`:** cualquier XSS puede leer el token y usarlo
  fuera del navegador. Es el patrón que este ADR evita.
- **Token en memoria sin refresco:** se pierde al recargar o al reabrir la PWA;
  obliga a iniciar sesión con cada apertura.
- **Refresh tokens con rotación:** agrega endpoints, almacenamiento,
  revocación y manejo de carreras. El alcance de Fase 1 no los necesita.
- **Sesión en `IndexedDB` o `sessionStorage`:** sigue siendo legible por
  JavaScript; no resuelve el riesgo de XSS.
- **Autenticación delegada (OAuth, Cognito, Auth0):** introduce un proveedor
  externo, costo y configuración que la Fase 1 no justifica.
- **Cookies de terceros o `SameSite=None`:** Safari y los navegadores móviles
  las bloquean cada vez más; además obligarían a CORS con credenciales.

## Criterio para cambiar

Se revisa esta decisión si:

1. Las apps y la API dejan de compartir origen y aparece un dominio cruzado.
2. Se necesita un cliente nativo o de escritorio que no maneje cookies.
3. Se requiere revocación por dispositivo, sesiones múltiples controladas o
   refresh tokens.
4. Un requisito de seguridad o privacidad exige token CSRF, doble envío o
   almacenamiento distinto.
5. Los navegadores objetivo bloquean cookies de primera parte en el escenario
   de despliegue.

Cualquier cambio se registra en un ADR nuevo que reemplace a este y se refleja
en `contrato-api.md`, `arquitectura-frontend.md` y el OpenAPI.
