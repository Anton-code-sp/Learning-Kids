# Contrato de API

Paquete `@learning-kids/contrato`. Aquí vive el contrato compartido por las
apps, la API y el robot.

## Fuente de verdad

`openapi.yaml` es la **fuente de verdad** del contrato. Describe las rutas de
`/api/*`, los esquemas y los mecanismos de seguridad. Cualquier cambio de la
API empieza aquí.

- Versión: OpenAPI 3.1.
- Seguridad: cookie `lk_session` (esquema `cookieAuth`, `apiKey` en
  `cookie`). El token **nunca** viaja en el cuerpo de la respuesta; la sesión
  se establece con la cabecera `Set-Cookie`.
- Rutas de autenticación: `/auth/register`, `/auth/login`,
  `/auth/logout` y `/auth/me`.

## Tipos generados

`src/schema.d.ts` se **genera** a partir de `openapi.yaml` con
[openapi-typescript](https://openapi-typescript.dev/):

```bash
npm run generate -w @learning-kids/contrato
```

Reglas:

- **No edites `src/schema.d.ts` a mano.** Se regenera y cualquier cambio
  manual se pierde.
- Las apps y los paquetes consumen los tipos a través de `src/index.ts`
  (`components` y `paths`), nunca tocando el archivo generado.

## Verificación

```bash
npm run generate  -w @learning-kids/contrato  # regenera schema.d.ts
npm run lint      -w @learning-kids/contrato  # Redocly lint de openapi.yaml
npm test          -w @learning-kids/contrato  # pruebas de contrato (Vitest)
npm run typecheck -w @learning-kids/contrato  # TypeScript estricto
```

Las pruebas de contrato (`test/`) validan decisiones del contrato que no se
pueden inferir de la mera sintaxis de OpenAPI: el nombre de la cookie, la
ausencia del token en el cuerpo y las rutas expuestas.

## Mock

`mock/` es un servidor Express en memoria para desarrollar las apps sin la API
real. Nunca se despliega en producción.

```bash
npm run mock   # desde la raíz; escucha en http://localhost:3001
```

Implementa login, registro, logout, `/auth/me`, grupos, unión por código y
proyectos con las mismas reglas de cookie y aislamiento del contrato. Las
credenciales de la demo son `ana.docente`, `alumno.6a` o `alumno.6b` con
`Demo1234!`. Detalles en [`mock/README.md`](mock/README.md).

## Envolventes

- Éxito simple: `{ "data": T }`.
- Listas: `{ "data": T[], "meta": { "page", "limit", "total" } }`.
- Error: `{ "message", "code", "details"? }`.

El OpenAPI es la fuente de verdad; este README solo lo resume.
