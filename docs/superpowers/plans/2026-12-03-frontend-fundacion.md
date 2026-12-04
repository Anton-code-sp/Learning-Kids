# Fundación frontend — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dejar un monorepo con contrato OpenAPI, mock con cookie auth, paquete UI y dos apps shell (docente y PWA alumno) que compilen, prueben y se puedan desplegar, para que las funcionalidades de Fase 1 se construyan en paralelo sobre una base estable.

**Architecture:** npm workspaces con dos apps Vite/React/TS y dos paquetes compartidos. OpenAPI 3.1 genera tipos y un cliente tipado; un mock Express con cookie auth sirve a desarrollo y Playwright. Cada app se organiza por vertical slices; TanStack Query maneja el estado del servidor y Tailwind + primitivas propias la UI. Todo se sirve en el mismo origen: `/` docente, `/alumno/` alumno y `/api` API.

**Tech Stack:** Node.js 20+, npm 10+, React 19+, TypeScript 5.7+, Vite 7+, React Router, TanStack Query, React Hook Form, Zod, Tailwind CSS 4, Vitest, Testing Library, MSW, Playwright, Redocly, openapi-typescript, openapi-fetch, Express, vite-plugin-pwa.

**Spec:** [Arquitectura de las aplicaciones](../../arquitectura/arquitectura-frontend.md) — este plan implementa su sección de fundación. También aplican [alcance Fase 1](../../producto/alcance-fase-1.md), [spec 08](../../especificaciones/08-app-docente.md), [spec 09](../../especificaciones/09-app-estudiante.md), [ADR-007](../../decisiones/ADR-007-pwa-app-estudiante.md), [contrato-api](../../arquitectura/contrato-api.md) y [modelo-datos](../../arquitectura/modelo-datos.md).

## Global Constraints

- Node.js >= 20; npm >= 10. El proyecto se instala desde la raíz con `npm install`.
- TypeScript estricto; `strict`, `noUncheckedIndexedAccess` y `verbatimModuleSyntax` activos.
- Español de México. En la app del alumno, frases de máximo 15 palabras y lenguaje de sexto grado.
- Sin secretos, claves de IA ni cadenas de MongoDB en el frontend.
- La API es el único punto de integración; ninguna app accede a MongoDB.
- Base de API `/api`; cookie de sesión `lk_session`, `HttpOnly`, `SameSite=Lax`, `Secure` en producción.
- Mismo origen: docente en `/`, alumno en `/alumno/`, API en `/api`. Sin CORS en el camino normal.
- JS inicial del alumno <= 200 KB gzip; docente <= 350 KB.
- WCAG 2.2 AA; foco visible; objetivos táctiles de 44 px en la app del alumno.
- PWA: service worker solo para el shell; `NetworkOnly` para `/api/*` y PDFs; nunca cachear datos privados.
- Proveedores actuales: OpenRouter para texto y Whisper/Piper local para voz. No se agregan proveedores nuevos.
- Cada instalación de dependencias actualiza y commitea el `package-lock.json` raíz; CI usa `npm ci`.
- Cada tarea termina con pruebas o verificación, y con un commit propio.

## Review Focus

Estos son los cinco fallos que más probablemente golpeen a una persona usando este software. Cada uno tiene una prueba en la tarea que lo posee.

1. **Sesión expirada o cookie ausente:** una petición devuelve 401 y la app debe volver a `/login` sin ciclo de redirecciones ni dejar datos viejos en cache. Prueba en Task 8 y Task 11.
2. **Aislamiento entre grupos:** el alumno de 6.º B no debe ver ni descargar el proyecto de 6.º A, y un docente no debe ver grupos de otro. Prueba en Task 6 y Task 11.
3. **PWA sin conexión:** el shell debe abrir sin red y la API debe fallar con un mensaje claro; la actualización de versión se revisa en la lista manual. Prueba en Task 10 y Task 11.
4. **Teléfono de gama baja:** el JS inicial del alumno no debe pasar de 200 KB gzip ni cargar chat/PDF en el arranque. Prueba en Task 11.
5. **Accesibilidad y lenguaje:** login usable con teclado, etiquetas asociadas, contraste AA y textos de sexto grado. Prueba en Task 7 y Task 11.

---

### Task 1: Espacio de trabajo y configuración compartida

**Files:**
- Create: `package.json`
- Create: `tsconfig.base.json`
- Create: `eslint.config.js`
- Create: `prettier.config.js`
- Create: `.editorconfig`
- Create: `software/packages/contrato/package.json` (mínimo)
- Create: `software/packages/ui/package.json` (mínimo)
- Create: `software/apps/docente-web/package.json` (mínimo)
- Create: `software/apps/estudiante-pwa/package.json` (mínimo)
- Modify: `.gitignore`

**Interfaces:**
- Consumes: nada.
- Produces: workspaces npm `software/apps/*` y `software/packages/*`; scripts raíz `dev:docente`, `dev:estudiante`, `build`, `test`, `typecheck`, `lint`, `mock`, `contract:lint`, `contract:generate`, `check:bundle`, `test:e2e`; TypeScript estricto y ESLint compartidos.

- [ ] **Step 1: Crear el `package.json` raíz**

```json
{
  "name": "learning-kids",
  "private": true,
  "type": "module",
  "workspaces": ["software/apps/*", "software/packages/*"],
  "engines": { "node": ">=20", "npm": ">=10" },
  "scripts": {
    "dev:docente": "npm run dev --workspace @learning-kids/docente-web",
    "dev:estudiante": "npm run dev --workspace @learning-kids/estudiante-pwa",
    "build": "npm run build --workspaces --if-present",
    "test": "npm run test --workspaces --if-present",
    "typecheck": "npm run typecheck --workspaces --if-present",
    "lint": "eslint .",
    "format": "prettier --write .",
    "contract:lint": "npm run lint --workspace @learning-kids/contrato",
    "contract:generate": "npm run generate --workspace @learning-kids/contrato",
    "mock": "npm run mock --workspace @learning-kids/contrato",
    "check:bundle": "node scripts/check-bundle.mjs software/apps/estudiante-pwa/dist 204800",
    "test:e2e": "playwright test"
  }
}
```

- [ ] **Step 2: Crear los `package.json` mínimos de los cuatro workspaces**

Cada uno lleva nombre, versión `0.1.0`, `"private": true` y `"type": "module"`. Nombres exactos: `@learning-kids/contrato`, `@learning-kids/ui`, `@learning-kids/docente-web`, `@learning-kids/estudiante-pwa`.

- [ ] **Step 3: Crear `tsconfig.base.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,
    "verbatimModuleSyntax": true,
    "isolatedModules": true,
    "resolveJsonModule": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true
  }
}
```

- [ ] **Step 4: Crear ESLint y Prettier**

`eslint.config.js`:

```js
import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";

export default tseslint.config(
  {
    ignores: [
      "**/dist/**",
      "**/coverage/**",
      "**/node_modules/**",
      "**/dev-dist/**",
      "**/playwright-report/**",
      "**/test-results/**",
      "**/schema.d.ts",
      "software/services/**",
      "robot/**",
      "entregables/**"
    ]
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{js,mjs,cjs}"],
    languageOptions: { globals: { ...globals.node } }
  },
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { "react-hooks": reactHooks, "react-refresh": reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }]
    }
  }
);
```

`prettier.config.js`:

```js
export default {
  semi: true,
  singleQuote: false,
  printWidth: 100,
  trailingComma: "all"
};
```

- [ ] **Step 5: Añadir entradas a `.gitignore`**

Agregar al final: `dev-dist/`, `playwright-report/`, `test-results/`, `*.tsbuildinfo`, `.eslintcache`.

- [ ] **Step 6: Instalar herramientas raíz y verificar**

Ejecutar:

```bash
npm install -D typescript eslint @eslint/js typescript-eslint eslint-plugin-react-hooks eslint-plugin-react-refresh globals prettier @playwright/test
npm install
```

Esperado: se crea `package-lock.json`, sin errores, y `npm ls --workspaces --depth=0` lista los cuatro workspaces.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json tsconfig.base.json eslint.config.js prettier.config.js .editorconfig .gitignore software/apps software/packages
git commit -m "chore: crea el monorepo y la configuración compartida"
```

---

### Task 2: Contrato — autenticación y sesión

**Files:**
- Modify: `software/packages/contrato/package.json`
- Create: `software/packages/contrato/openapi.yaml`
- Create: `software/packages/contrato/redocly.yaml`
- Create: `software/packages/contrato/tsconfig.json`
- Create: `software/packages/contrato/vitest.config.ts`
- Create: `software/packages/contrato/src/index.ts`
- Create: `software/packages/contrato/test/auth-contract.test.ts`
- Create: `software/packages/contrato/src/schema.d.ts` (generado; no editar a mano)
- Modify: `software/packages/contrato/README.md`

**Interfaces:**
- Consumes: Task 1.
- Produces: `openapi.yaml` con `cookieAuth` (`lk_session`), rutas `/auth/register`, `/auth/login`, `/auth/logout`, `/auth/me`; esquemas `User`, `LoginRequest`, `RegisterRequest`, `AuthSession`, `AuthSessionEnvelope`, `UserEnvelope`, `Error`; `schema.d.ts` con `paths` y `components`.

- [ ] **Step 1: Escribir la prueba que falla**

`software/packages/contrato/test/auth-contract.test.ts`:

```ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

const doc = parse(
  readFileSync(new URL("../openapi.yaml", import.meta.url), "utf8")
) as any;

describe("contrato de autenticación", () => {
  it("usa una cookie llamada lk_session", () => {
    expect(doc.components.securitySchemes.cookieAuth).toMatchObject({
      type: "apiKey",
      in: "cookie",
      name: "lk_session"
    });
  });

  it("expone login, logout y me", () => {
    expect(doc.paths["/auth/login"]?.post).toBeDefined();
    expect(doc.paths["/auth/logout"]?.post).toBeDefined();
    expect(doc.paths["/auth/me"]?.get).toBeDefined();
  });

  it("no devuelve el token en el cuerpo", () => {
    expect(doc.components.schemas.AuthSession.properties).not.toHaveProperty("token");
  });
});
```

- [ ] **Step 2: Ejecutar la prueba y ver que falla**

```bash
npm test -w @learning-kids/contrato -- --run test/auth-contract.test.ts
```

Esperado: FAIL porque `openapi.yaml` no existe.

- [ ] **Step 3: Escribir `openapi.yaml` con la parte de autenticación**

Cabecera y esquemas de seguridad:

```yaml
openapi: 3.1.0
info:
  title: Learning Kids API
  version: 1.0.0
  description: Contrato de la Fase 1 para las apps, la API, el robot y los servicios.
servers:
  - url: /api
tags:
  - name: Auth
security:
  - cookieAuth: []
paths:
  /auth/register:
    post:
      tags: [Auth]
      summary: Registra un alumno
      security: []
      requestBody:
        required: true
        content:
          application/json:
            schema: { $ref: "#/components/schemas/RegisterRequest" }
      responses:
        "201":
          description: Cuenta creada; la cookie lk_session viaja en Set-Cookie
          headers:
            Set-Cookie:
              schema: { type: string }
          content:
            application/json:
              schema: { $ref: "#/components/schemas/AuthSessionEnvelope" }
        "400": { $ref: "#/components/responses/BadRequest" }
        "409": { $ref: "#/components/responses/Conflict" }
  /auth/login:
    post:
      tags: [Auth]
      summary: Inicia sesión
      security: []
      requestBody:
        required: true
        content:
          application/json:
            schema: { $ref: "#/components/schemas/LoginRequest" }
      responses:
        "200":
          description: Sesión iniciada; la cookie lk_session viaja en Set-Cookie
          headers:
            Set-Cookie:
              schema: { type: string }
          content:
            application/json:
              schema: { $ref: "#/components/schemas/AuthSessionEnvelope" }
        "400": { $ref: "#/components/responses/BadRequest" }
        "401": { $ref: "#/components/responses/Unauthorized" }
  /auth/logout:
    post:
      tags: [Auth]
      summary: Cierra la sesión y borra la cookie
      responses:
        "204": { description: Sesión cerrada }
        "401": { $ref: "#/components/responses/Unauthorized" }
  /auth/me:
    get:
      tags: [Auth]
      summary: Devuelve la sesión actual
      responses:
        "200":
          description: Sesión vigente
          content:
            application/json:
              schema: { $ref: "#/components/schemas/UserEnvelope" }
        "401": { $ref: "#/components/responses/Unauthorized" }
```

Componentes:

```yaml
components:
  securitySchemes:
    cookieAuth:
      type: apiKey
      in: cookie
      name: lk_session
  schemas:
    Error:
      type: object
      required: [message, code]
      properties:
        message: { type: string }
        code: { type: string }
        details: { type: object, additionalProperties: true }
    User:
      type: object
      required: [_id, name, username, role, active]
      properties:
        _id: { type: string }
        name: { type: string }
        username: { type: string }
        role: { type: string, enum: [ADMIN, TEACHER, STUDENT] }
        email: { type: string, format: email }
        active: { type: boolean }
        createdAt: { type: string, format: date-time }
        updatedAt: { type: string, format: date-time }
    LoginRequest:
      type: object
      required: [username, password]
      properties:
        username: { type: string, minLength: 1 }
        password: { type: string, minLength: 1 }
    RegisterRequest:
      type: object
      required: [name, username, password]
      properties:
        name: { type: string, minLength: 2 }
        username: { type: string, minLength: 3 }
        password: { type: string, minLength: 8 }
        email: { type: string, format: email }
    AuthSession:
      type: object
      required: [user]
      properties:
        user: { $ref: "#/components/schemas/User" }
    AuthSessionEnvelope:
      type: object
      required: [data]
      properties:
        data: { $ref: "#/components/schemas/AuthSession" }
    UserEnvelope:
      type: object
      required: [data]
      properties:
        data: { $ref: "#/components/schemas/User" }
  responses:
    BadRequest:
      description: Datos inválidos
      content:
        application/json:
          schema: { $ref: "#/components/schemas/Error" }
    Unauthorized:
      description: Sin sesión o sesión expirada
      content:
        application/json:
          schema: { $ref: "#/components/schemas/Error" }
    Forbidden:
      description: Sin permiso
      content:
        application/json:
          schema: { $ref: "#/components/schemas/Error" }
    NotFound:
      description: No encontrado
      content:
        application/json:
          schema: { $ref: "#/components/schemas/Error" }
    Conflict:
      description: Conflicto
      content:
        application/json:
          schema: { $ref: "#/components/schemas/Error" }
```

- [ ] **Step 4: Instalar dependencias del contrato y generar**

```bash
npm install -w @learning-kids/contrato openapi-fetch express@4 cookie-parser
npm install -D -w @learning-kids/contrato openapi-typescript @redocly/cli vitest tsx supertest yaml @types/express@4 @types/cookie-parser @types/supertest @types/node typescript
```

`redocly.yaml`:

```yaml
extends:
  - recommended
rules:
  operation-4xx-response: off
```

`tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": { "types": ["node"] },
  "include": ["src", "test", "mock", "vitest.config.ts"]
}
```

`vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "test/**/*.test.ts", "mock/**/*.test.ts"]
  }
});
```

`src/index.ts`:

```ts
export type { components, paths } from "./schema";
```

Ejecutar:

```bash
npm run generate -w @learning-kids/contrato
npm run lint -w @learning-kids/contrato
npm test -w @learning-kids/contrato
npm run typecheck -w @learning-kids/contrato
```

Esperado: generación sin errores, lint sin errores y 3 pruebas en verde.

- [ ] **Step 5: Actualizar el README del contrato**

Explicar que `openapi.yaml` es la fuente de verdad, que `schema.d.ts` se genera y que las apps no editan el archivo generado.

- [ ] **Step 6: Commit**

```bash
git add software/packages/contrato package-lock.json
git commit -m "feat(contrato): define autenticación con cookie y tipos base"
```

---

### Task 3: Contrato — identidad académica, grupos y proyectos

**Files:**
- Modify: `software/packages/contrato/openapi.yaml`
- Create: `software/packages/contrato/test/groups-contract.test.ts`
- Modify: `software/packages/contrato/src/index.ts` si hace falta reexportar

**Interfaces:**
- Consumes: Task 2.
- Produces: esquemas `EducationalField`, `Group`, `GroupInput`, `GroupMember`, `JoinGroupRequest`, `Project`, `ProjectInput`, `ProjectAssignment`, `Topic`, `TopicInput`, `PaginationMeta`, `GroupList`, `ProjectList`, `TopicList`, `GroupEnvelope`, `ProjectEnvelope`, `TopicEnvelope`; rutas de grupos, proyectos y temas.

- [ ] **Step 1: Escribir la prueba que falla**

```ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

const doc = parse(
  readFileSync(new URL("../openapi.yaml", import.meta.url), "utf8")
) as any;

describe("contrato de grupos y proyectos", () => {
  it("declara las rutas principales", () => {
    for (const path of [
      "/groups",
      "/groups/join",
      "/groups/{id}/members",
      "/projects",
      "/projects/{id}/publish",
      "/projects/{id}/assignments",
      "/projects/{id}/topics",
      "/topics/{id}"
    ]) {
      expect(doc.paths[path], path).toBeDefined();
    }
  });

  it("Group exige código de unión y docente", () => {
    expect(doc.components.schemas.Group.required).toEqual(
      expect.arrayContaining(["joinCode", "teacherId"])
    );
  });

  it("Project declara los estados de Fase 1", () => {
    expect(doc.components.schemas.Project.properties.status.enum).toEqual([
      "DRAFT",
      "PUBLISHED",
      "ARCHIVED"
    ]);
  });
});
```

- [ ] **Step 2: Ejecutar la prueba y ver que falla**

```bash
npm test -w @learning-kids/contrato -- --run test/groups-contract.test.ts
```

Esperado: FAIL porque las rutas y esquemas no existen.

- [ ] **Step 3: Agregar esquemas y rutas**

Campos exactos (todos los `_id` son string; las fechas, `date-time`):

| Esquema | Campos requeridos |
|---|---|
| `EducationalField` | `_id`, `name`, `active`; opcional `description` |
| `Group` | `_id`, `name`, `grade`, `schoolYear`, `joinCode`, `teacherId`, `active`, `createdAt`, `updatedAt` |
| `GroupInput` | `name`, `grade`, `schoolYear` |
| `GroupMember` | `userId`, `name`, `username`, `joinedAt` |
| `JoinGroupRequest` | `code` |
| `Project` | `_id`, `name`, `description`, `grade`, `educationalFieldId`, `teacherId`, `status`, `createdAt`, `updatedAt`; opcional `axis` |
| `ProjectInput` | `name`, `description`, `grade`, `educationalFieldId`; opcional `axis` |
| `ProjectAssignment` | `_id`, `projectId`, `groupId`, `assignedBy`, `active`, `assignedAt` |
| `Topic` | `_id`, `projectId`, `name`, `description`, `order`, `createdAt` |
| `TopicInput` | `name`, `description`; opcional `order` |
| `PaginationMeta` | `page`, `limit`, `total` |

Rutas (OpenAPI usa llaves, no dos puntos):

| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/educational-fields` | `{ data: EducationalField[] }` |
| GET | `/groups` | `GroupList` |
| POST | `/groups` | `GroupEnvelope` (201) |
| GET | `/groups/{id}` | `GroupEnvelope` |
| PUT | `/groups/{id}` | `GroupEnvelope` |
| DELETE | `/groups/{id}` | 204 |
| POST | `/groups/join` | `GroupEnvelope` |
| GET | `/groups/{id}/members` | `{ data: GroupMember[] }` |
| POST | `/groups/{id}/members` | 201 |
| DELETE | `/groups/{id}/members/{userId}` | 204 |
| POST | `/groups/{id}/rotate-code` | `GroupEnvelope` |
| GET | `/projects` | `ProjectList` |
| POST | `/projects` | `ProjectEnvelope` (201) |
| GET | `/projects/{id}` | `ProjectEnvelope` |
| PUT | `/projects/{id}` | `ProjectEnvelope` |
| DELETE | `/projects/{id}` | 204 |
| POST | `/projects/{id}/publish` | `ProjectEnvelope` |
| POST | `/projects/{id}/archive` | `ProjectEnvelope` |
| POST | `/projects/{id}/assignments` | 201 |
| DELETE | `/projects/{id}/assignments/{groupId}` | 204 |
| GET | `/projects/{id}/topics` | `TopicList` |
| POST | `/projects/{id}/topics` | `TopicEnvelope` (201) |
| PUT | `/topics/{id}` | `TopicEnvelope` |
| DELETE | `/topics/{id}` | 204 |

Las listas paginadas usan `?page=1&limit=20` y devuelven `{ data, meta }`. Todas las operaciones declaran 400, 401, 403, 404 y 409 cuando aplica. La autorización por rol y pertenencia se describe en `description`; el servidor la aplica.

- [ ] **Step 4: Regenerar, validar y probar**

```bash
npm run generate -w @learning-kids/contrato
npm run lint -w @learning-kids/contrato
npm test -w @learning-kids/contrato
```

Esperado: todo en verde.

- [ ] **Step 5: Commit**

```bash
git add software/packages/contrato
git commit -m "feat(contrato): agrega grupos, proyectos y temas"
```

---

### Task 4: Contrato — contenido, actividades, entregas y retroalimentación

**Files:**
- Modify: `software/packages/contrato/openapi.yaml`
- Create: `software/packages/contrato/test/assessment-contract.test.ts`

**Interfaces:**
- Consumes: Task 3.
- Produces: `Resource`, `ResourceInput`, `ResourceType`, `ResourceStatus`, `Activity`, `ActivityInput`, `Question`, `QuestionWithAnswer`, `QuestionInput`, `QuestionType`, `Submission`, `SubmissionInput`, `SubmissionAnswer`, `Feedback`, `FeedbackInput`; rutas de recursos, actividades, preguntas, entregas y retroalimentación.

- [ ] **Step 1: Escribir la prueba que falla**

```ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

const doc = parse(
  readFileSync(new URL("../openapi.yaml", import.meta.url), "utf8")
) as any;

describe("contrato de contenido y evaluación", () => {
  it("la pregunta pública no expone la respuesta correcta", () => {
    expect(doc.components.schemas.Question.properties).not.toHaveProperty("correctAnswer");
  });

  it("la pregunta del docente sí expone la respuesta correcta", () => {
    expect(doc.components.schemas.QuestionWithAnswer.properties).toHaveProperty("correctAnswer");
  });

  it("el recurso público no expone texto extraído ni ruta de archivo", () => {
    expect(doc.components.schemas.Resource.properties).not.toHaveProperty("extractedText");
    expect(doc.components.schemas.Resource.properties).not.toHaveProperty("filePath");
  });

  it("declara la clave de respuestas y la descarga de PDF", () => {
    expect(doc.paths["/activities/{id}/answer-key"]).toBeDefined();
    expect(doc.paths["/resources/{id}/file"]).toBeDefined();
  });
});
```

- [ ] **Step 2: Ejecutar la prueba y ver que falla**

```bash
npm test -w @learning-kids/contrato -- --run test/assessment-contract.test.ts
```

Esperado: FAIL.

- [ ] **Step 3: Agregar esquemas y rutas**

| Esquema | Campos requeridos |
|---|---|
| `Resource` | `_id`, `title`, `type`, `projectId`, `topicId`, `status`, `createdAt`, `updatedAt`; opcionales `description`, `content` (TEXT), `fileName`, `mimeType`, `size` |
| `ResourceInput` | `title`, `type`, `topicId`; opcionales `description`, `content`, `file` (binary, PDF) |
| `Activity` | `_id`, `title`, `instructions`, `type`, `projectId`, `topicId`, `teacherId`, `status`, `createdAt`, `updatedAt` |
| `ActivityInput` | `title`, `instructions`, `type`, `topicId` |
| `Question` | `_id`, `prompt`, `type`, `points`, `order`; opcional `options` |
| `QuestionWithAnswer` | todo lo de `Question` + `correctAnswer` |
| `QuestionInput` | `prompt`, `type`, `points`; opcionales `options`, `correctAnswer`, `order` |
| `Submission` | `_id`, `activityId`, `studentId`, `groupId`, `answers`, `status`, `score`, `maxScore`, `submittedAt` |
| `SubmissionInput` | `answers`: arreglo de `{ questionId, answer }` |
| `Feedback` | `_id`, `submissionId`, `teacherId`, `comment`, `createdAt`, `updatedAt` |

Rutas:

| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/projects/{id}/resources` | `{ data: Resource[] }` |
| POST | `/projects/{id}/resources` | `Resource` (201, multipart) |
| GET | `/resources/{id}` | `Resource` |
| PUT | `/resources/{id}` | `Resource` |
| DELETE | `/resources/{id}` | 204 |
| POST | `/resources/{id}/publish` | `Resource` |
| POST | `/resources/{id}/unpublish` | `Resource` |
| GET | `/resources/{id}/file` | `application/pdf` binario |
| GET | `/projects/{id}/activities` | `{ data: Activity[] }` |
| POST | `/projects/{id}/activities` | `Activity` (201) |
| GET | `/activities/{id}` | `Activity` |
| PUT | `/activities/{id}` | `Activity` |
| DELETE | `/activities/{id}` | 204 |
| POST | `/activities/{id}/publish` | `Activity` |
| POST | `/activities/{id}/close` | `Activity` |
| GET | `/activities/{id}/questions` | `{ data: Question[] }` |
| GET | `/activities/{id}/answer-key` | `{ data: QuestionWithAnswer[] }` (docente/admin) |
| POST | `/activities/{id}/questions` | `QuestionWithAnswer` (201) |
| PUT | `/questions/{id}` | `QuestionWithAnswer` |
| DELETE | `/questions/{id}` | 204 |
| POST | `/activities/{id}/submissions` | `Submission` (201) |
| GET | `/activities/{id}/submissions` | `{ data: Submission[] }` |
| GET | `/submissions/{id}` | `Submission` |
| POST | `/submissions/{id}/grade` | `Submission` |
| POST | `/submissions/{id}/feedback` | `Feedback` (201) |
| DELETE | `/submissions/{id}/feedback` | 204 |

La subida de PDF usa `multipart/form-data` con `file` binario. La descarga exige cookie y pertenencia; nunca se sirve como archivo estático. `Question` no incluye `correctAnswer`; la clave vive en `QuestionWithAnswer` y solo la consume el docente. Define `QuestionWithAnswer` como objeto plano con todas las propiedades; no uses `allOf`, porque la prueba y los tipos generados esperan `properties.correctAnswer`.

- [ ] **Step 4: Regenerar, validar y probar**

```bash
npm run generate -w @learning-kids/contrato
npm run lint -w @learning-kids/contrato
npm test -w @learning-kids/contrato
```

Esperado: todo en verde.

- [ ] **Step 5: Commit**

```bash
git add software/packages/contrato
git commit -m "feat(contrato): agrega contenido, actividades y entregas"
```

---

### Task 5: Contrato — chat, mensajería y robot

**Files:**
- Modify: `software/packages/contrato/openapi.yaml`
- Create: `software/packages/contrato/test/chat-contract.test.ts`

**Interfaces:**
- Consumes: Task 4.
- Produces: `Conversation`, `ConversationSummary`, `Message`, `MessageSource`, `ConversationList`, `MessageList`, `SendMessageRequest`, `Thread`, `ThreadList`, `DirectMessage`, `DirectMessageList`, `SendDirectMessageRequest`, `RobotCommandRequest`, `RobotState`, `RobotAskResponse`; rutas de conversaciones, hilos y robot.

- [ ] **Step 1: Escribir la prueba que falla**

```ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

const doc = parse(
  readFileSync(new URL("../openapi.yaml", import.meta.url), "utf8")
) as any;

describe("contrato de chat, mensajería y robot", () => {
  it("declara conversaciones e hilos", () => {
    for (const path of ["/conversations", "/conversations/{id}", "/threads", "/threads/{id}/messages"]) {
      expect(doc.paths[path], path).toBeDefined();
    }
  });

  it("Message no expone telemetría interna", () => {
    expect(doc.components.schemas.Message.properties).not.toHaveProperty("tokensIn");
    expect(doc.components.schemas.Message.properties).not.toHaveProperty("model");
  });

  it("el robot usa token de dispositivo", () => {
    expect(doc.paths["/robot/ask"].post.security).toEqual([{ deviceToken: [] }]);
  });

  it("un mensaje vacío no es válido", () => {
    expect(doc.components.schemas.SendMessageRequest.properties.content.minLength).toBe(1);
  });
});
```

- [ ] **Step 2: Ejecutar la prueba y ver que falla**

```bash
npm test -w @learning-kids/contrato -- --run test/chat-contract.test.ts
```

Esperado: FAIL.

- [ ] **Step 3: Agregar esquemas y rutas**

| Esquema | Campos requeridos |
|---|---|
| `Conversation` | `_id`, `studentId`, `projectId`, `groupId`, `title`, `createdAt`, `lastMessageAt` |
| `ConversationSummary` | `_id`, `title`, `student`, `projectId`, `groupId`, `lastMessageAt` |
| `Message` | `_id`, `conversationId`, `role`, `content`, `sources`, `contingency`, `createdAt` |
| `MessageSource` | `resourceId`, `title`, `topicId` |
| `SendMessageRequest` | `content` (mínimo 1 carácter) |
| `Thread` | `_id`, `studentId`, `teacherId`, `groupId`, `createdAt`, `lastMessageAt` |
| `DirectMessage` | `_id`, `threadId`, `senderId`, `content`, `createdAt` |
| `SendDirectMessageRequest` | `content` (mínimo 1 carácter) |
| `RobotCommandRequest` | `action` (enum: AVANZAR, RETROCEDER, GIRAR_IZQUIERDA, GIRAR_DERECHA, SALUDAR, DETENER) |
| `RobotState` | `deviceId`, `groupId`, `projectId`, `actions`, `active` |
| `RobotAskResponse` | `transcript`, `answer`, `sources`, `contingency`, `action`, `provider`, `stub`; opcional `audio` |

Agrega el esquema `deviceToken` (`x-device-token`) a `components.securitySchemes`. Cada ruta `/robot/*` declara `security: [{ deviceToken: [] }]`.

Rutas:

| Método | Ruta | Seguridad | Respuesta |
|---|---|---|---|
| GET | `/conversations` | cookie | `ConversationList` |
| POST | `/conversations` | cookie | `Conversation` (201) |
| GET | `/conversations/{id}` | cookie | `Conversation` |
| POST | `/conversations/{id}/messages` | cookie | `Message` (201) |
| GET | `/threads` | cookie | `ThreadList` |
| POST | `/threads` | cookie | `Thread` (201) |
| GET | `/threads/{id}/messages` | cookie | `DirectMessageList` |
| POST | `/threads/{id}/messages` | cookie | `DirectMessage` (201) |
| POST | `/robot/commands` | deviceToken | `RobotCommandRequest` |
| GET | `/robot/state` | deviceToken | `RobotState` |
| POST | `/robot/ask` | deviceToken | `RobotAskResponse` |

`/robot/ask` acepta `multipart/form-data` con `audio` o `application/json` con `question`. El contexto del robot sale de su token, no del cuerpo.

- [ ] **Step 4: Regenerar, validar y probar**

```bash
npm run generate -w @learning-kids/contrato
npm run lint -w @learning-kids/contrato
npm test -w @learning-kids/contrato
```

Esperado: todo en verde. El contrato de apps y robot queda completo.

- [ ] **Step 5: Commit**

```bash
git add software/packages/contrato
git commit -m "feat(contrato): agrega chat, mensajería y robot"
```

---

### Task 6: Cliente tipado, mock y fixtures

**Files:**
- Create: `software/packages/contrato/src/client.ts`
- Modify: `software/packages/contrato/src/index.ts`
- Create: `software/packages/contrato/src/client.test.ts`
- Create: `software/packages/contrato/mock/fixtures.ts`
- Create: `software/packages/contrato/mock/server.ts`
- Create: `software/packages/contrato/mock/server.test.ts`
- Create: `software/packages/contrato/mock/README.md`
- Modify: `software/packages/contrato/package.json`

**Interfaces:**
- Consumes: Tasks 2-5.
- Produces: `api` (cliente `openapi-fetch` con `baseUrl: "/api"` y `credentials: "include"`), `unwrap`, `ApiError`; mock en `http://localhost:3001` con `GET /api/health`, cookie `lk_session` y fixtures de la demo.

- [ ] **Step 1: Escribir las pruebas que fallan**

`src/client.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { ApiError, unwrap } from "./client";

describe("unwrap", () => {
  it("convierte el error del contrato en ApiError", async () => {
    const response = new Response(null, { status: 401 });
    await expect(
      unwrap({
        error: { message: "Credenciales incorrectas", code: "INVALID_CREDENTIALS" },
        response
      })
    ).rejects.toMatchObject({ status: 401, code: "INVALID_CREDENTIALS" });
  });

  it("devuelve los datos cuando la respuesta es correcta", async () => {
    const response = new Response(null, { status: 200 });
    await expect(unwrap({ data: { ok: true }, response })).resolves.toEqual({ ok: true });
  });
});
```

`mock/server.test.ts`:

```ts
import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "./server";

describe("mock de autenticación y acceso", () => {
  it("el login pone una cookie HttpOnly", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ username: "ana.docente", password: "Demo1234!" });

    expect(res.status).toBe(200);
    expect(res.headers["set-cookie"]?.[0]).toMatch(/lk_session=/);
    expect(res.headers["set-cookie"]?.[0]).toMatch(/HttpOnly/);
  });

  it("sin cookie, /auth/me devuelve 401", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.status).toBe(401);
  });

  it("el alumno de 6.º B no puede leer el proyecto de 6.º A", async () => {
    const login = await request(app)
      .post("/api/auth/login")
      .send({ username: "alumno.6b", password: "Demo1234!" });

    const res = await request(app)
      .get("/api/projects/proj-fotosintesis")
      .set("Cookie", login.headers["set-cookie"]![0]!.split(";")[0]);

    expect(res.status).toBe(404);
  });

  it("el docente solo ve sus grupos", async () => {
    const login = await request(app)
      .post("/api/auth/login")
      .send({ username: "ana.docente", password: "Demo1234!" });

    const res = await request(app)
      .get("/api/groups")
      .set("Cookie", login.headers["set-cookie"]![0]!.split(";")[0]);

    expect(res.status).toBe(200);
    expect(res.body.data.map((g: { name: string }) => g.name)).toEqual(["6.º A", "6.º B"]);
  });
});
```

- [ ] **Step 2: Ejecutar y ver que fallan**

```bash
npm test -w @learning-kids/contrato -- --run src/client.test.ts mock/server.test.ts
```

Esperado: FAIL porque `client.ts` y `server.ts` no existen.

- [ ] **Step 3: Implementar el cliente**

`src/client.ts`:

```ts
import createClient from "openapi-fetch";
import type { components, paths } from "./schema";

export type ApiResult<T> = {
  data?: T;
  error?: components["schemas"]["Error"];
  response: Response;
};

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const api = createClient<paths>({
  baseUrl: "/api",
  credentials: "include"
});

api.use({
  onResponse({ request, response }) {
    if (
      response.status === 401 &&
      typeof window !== "undefined" &&
      !request.url.includes("/auth/login") &&
      !request.url.includes("/auth/register")
    ) {
      window.dispatchEvent(new Event("lk:session-expired"));
    }
  }
});

export async function unwrap<T>(result: ApiResult<T>): Promise<T> {
  const { data, error, response } = result;

  if (error) {
    throw new ApiError(response.status, error.code, error.message, error.details);
  }

  if (!response.ok) {
    throw new ApiError(response.status, "HTTP_ERROR", "No pudimos completar la solicitud.");
  }

  return data as T;
}
```

`src/index.ts`:

```ts
export { api, ApiError, unwrap } from "./client";
export type { ApiResult } from "./client";
export type { components, paths } from "./schema";
```

- [ ] **Step 4: Implementar fixtures y mock**

Fixtures: `ana.docente` (docente, grupos 6.º A y 6.º B), `beto.docente` (docente, grupo 6.º C), `alumno.6a`, `alumno.6b`, contraseña `Demo1234!` para todos. Proyectos `proj-fotosintesis` (Fotosíntesis, asignado a 6.º A) y `proj-ciclo-agua` (El ciclo del agua, asignado a 6.º B). Códigos de unión `6A-2026` y `6B-2026`.

El servidor:

- Usa `express`, `express.json()` y `cookie-parser`.
- Guarda sesiones en un `Map<string, userId>`; el valor de `lk_session` es un `randomUUID()`.
- `POST /api/auth/login` valida credenciales y hace `res.cookie("lk_session", id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 8 * 60 * 60 * 1000 })`.
- `POST /api/auth/register` crea un alumno en memoria y también inicia sesión.
- `POST /api/auth/logout` borra la cookie y la sesión.
- `GET /api/auth/me` lee la cookie y devuelve `{ data: user }` o 401.
- `GET /api/groups` filtra por docente o por membresía del alumno.
- `POST /api/groups/join` valida el código y agrega la membresía.
- `GET /api/projects` devuelve los proyectos del docente o los publicados asignados a los grupos del alumno.
- `GET /api/projects/{id}` aplica la misma regla; si no pertenece, 404.
- `GET /api/health` devuelve `{ status: "ok" }`.
- Exporta `app` y solo escucha en el puerto 3001 cuando se ejecuta directamente.

`mock/README.md` documenta credenciales, IDs, endpoints y la advertencia de que es solo para desarrollo.

- [ ] **Step 5: Ejecutar pruebas y el mock**

```bash
npm test -w @learning-kids/contrato
npm run mock
# en otra terminal:
curl http://localhost:3001/api/health
```

Esperado: pruebas en verde y `{ "status": "ok" }`.

- [ ] **Step 6: Commit**

```bash
git add software/packages/contrato
git commit -m "feat(contrato): agrega cliente tipado y mock con cookie auth"
```

---

### Task 7: Paquete UI — tokens y primitivas

**Files:**
- Modify: `software/packages/ui/package.json`
- Create: `software/packages/ui/tsconfig.json`
- Create: `software/packages/ui/vitest.config.ts`
- Create: `software/packages/ui/src/styles/tokens.css`
- Create: `software/packages/ui/src/lib/cn.ts`
- Create: `software/packages/ui/src/components/Button.tsx`
- Create: `software/packages/ui/src/components/Input.tsx`
- Create: `software/packages/ui/src/components/Textarea.tsx`
- Create: `software/packages/ui/src/components/Field.tsx`
- Create: `software/packages/ui/src/components/Alert.tsx`
- Create: `software/packages/ui/src/components/Spinner.tsx`
- Create: `software/packages/ui/src/components/EmptyState.tsx`
- Create: `software/packages/ui/src/components/Badge.tsx`
- Create: `software/packages/ui/src/components/Card.tsx`
- Create: `software/packages/ui/src/components/PageHeader.tsx`
- Create: `software/packages/ui/src/components/Select.tsx`
- Create: `software/packages/ui/src/components/Checkbox.tsx`
- Create: `software/packages/ui/src/test/setup.ts`
- Create: `software/packages/ui/src/index.ts`
- Create: `software/packages/ui/src/components/components.test.tsx`

**Interfaces:**
- Consumes: Task 1.
- Produces: exports `Button`, `Input`, `Textarea`, `Field`, `Alert`, `Spinner`, `EmptyState`, `Badge`, `Card`, `PageHeader`; hoja `@learning-kids/ui/styles.css` con tokens.

- [ ] **Step 1: Configurar el paquete**

`package.json`:

```json
{
  "name": "@learning-kids/ui",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "exports": {
    ".": "./src/index.ts",
    "./styles.css": "./src/styles/tokens.css"
  },
  "scripts": {
    "test": "vitest run",
    "typecheck": "tsc --noEmit"
  },
  "peerDependencies": {
    "react": ">=19",
    "react-dom": ">=19"
  }
}
```

Instalar:

```bash
npm install -D -w @learning-kids/ui typescript vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @types/react @types/react-dom react react-dom
```

`tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": { "types": ["vitest/globals"] },
  "include": ["src", "vitest.config.ts"]
}
```

`vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { environment: "jsdom", setupFiles: ["./src/test/setup.ts"] }
});
```

Crear `src/test/setup.ts` con `import "@testing-library/jest-dom/vitest";`.

- [ ] **Step 2: Escribir las pruebas que fallan**

`src/components/components.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Alert, Button, EmptyState, Field, Input } from "../index";

describe("primitivas", () => {
  it("Button muestra el texto y se desactiva mientras carga", () => {
    render(<Button loading>Guardar</Button>);
    const button = screen.getByRole("button", { name: "Guardar" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });

  it("Field asocia etiqueta, error y aria-describedby", () => {
    render(
      <Field label="Usuario" htmlFor="username" error="Escribe tu usuario">
        <Input id="username" />
      </Field>
    );

    const input = screen.getByLabelText("Usuario");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", "username-error");
    expect(screen.getByText("Escribe tu usuario")).toHaveAttribute("id", "username-error");
  });

  it("Alert anuncia su contenido", () => {
    render(<Alert variant="danger">No pudimos cargar tus grupos.</Alert>);
    expect(screen.getByRole("alert")).toHaveTextContent("No pudimos cargar tus grupos.");
  });

  it("EmptyState muestra título y acción", () => {
    render(<EmptyState title="Aún no tienes grupos" action={<button>Crear grupo</button>} />);
    expect(screen.getByText("Aún no tienes grupos")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Crear grupo" })).toBeInTheDocument();
  });
});
```

- [ ] **Step 3: Ejecutar y ver que fallan**

```bash
npm test -w @learning-kids/ui
```

Esperado: FAIL porque los componentes no existen.

- [ ] **Step 4: Implementar tokens y primitivas**

`src/styles/tokens.css` con `@theme`:

```css
@theme {
  --color-brand-50: #ecfdf5;
  --color-brand-100: #d1fae5;
  --color-brand-500: #0f766e;
  --color-brand-600: #0d5f59;
  --color-surface: #ffffff;
  --color-canvas: #f8fafc;
  --color-ink: #0f172a;
  --color-muted: #475569;
  --color-border: #cbd5e1;
  --color-danger: #b91c1c;
  --color-success: #15803d;
  --color-warning: #b45309;
  --font-sans: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  --radius-control: 0.5rem;
  --radius-card: 1rem;
}

:root {
  color-scheme: light;
  font-family: var(--font-sans);
  color: var(--color-ink);
  background: var(--color-canvas);
}

:focus-visible {
  outline: 2px solid var(--color-brand-600);
  outline-offset: 2px;
}
```

`Field.tsx` debe usar `cloneElement` para inyectar `aria-describedby` y `aria-invalid` en el hijo, con ids `${htmlFor}-hint` y `${htmlFor}-error`.

El resto de las primitivas:

- `Button`: variantes `primary | secondary | ghost | danger`, tamaños `sm | md | lg`, `loading` y `disabled`.
- `Input` y `Textarea`: `forwardRef`, borde, foco y `aria-invalid`.
- `Alert`: variantes `info | success | warning | danger`; `role="alert"` en peligro y `role="status"` en el resto.
- `Spinner`: `role="status"` y texto accesible “Cargando”.
- `Select` y `Checkbox`: elementos nativos con etiqueta y foco.
- `Badge`, `Card` y `PageHeader`: composición simple con `className`.
- `cn`: `[].filter(Boolean).join(" ")`.

`src/index.ts` exporta todas las primitivas y tipos de props.

- [ ] **Step 5: Ejecutar pruebas y typecheck**

```bash
npm test -w @learning-kids/ui
npm run typecheck -w @learning-kids/ui
```

Esperado: 4 pruebas en verde y sin errores de tipos.

- [ ] **Step 6: Commit**

```bash
git add software/packages/ui package-lock.json
git commit -m "feat(ui): agrega tokens y primitivas accesibles"
```

---

### Task 8: App docente — shell, login y grupos

**Files:**
- Modify: `software/apps/docente-web/package.json`
- Create: `software/apps/docente-web/index.html`
- Create: `software/apps/docente-web/vite.config.ts`
- Create: `software/apps/docente-web/tsconfig.json`
- Create: `software/apps/docente-web/src/vite-env.d.ts`
- Create: `software/apps/docente-web/src/main.tsx`
- Create: `software/apps/docente-web/src/styles.css`
- Create: `software/apps/docente-web/src/app/App.tsx`
- Create: `software/apps/docente-web/src/app/router.tsx`
- Create: `software/apps/docente-web/src/app/providers.tsx`
- Create: `software/apps/docente-web/src/app/layout/AppLayout.tsx`
- Create: `software/apps/docente-web/src/app/guards/RequireAuth.tsx`
- Create: `software/apps/docente-web/src/app/SessionExpiryListener.tsx`
- Create: `software/apps/docente-web/src/features/auth/api.ts`
- Create: `software/apps/docente-web/src/features/auth/queries.ts`
- Create: `software/apps/docente-web/src/features/auth/schemas.ts`
- Create: `software/apps/docente-web/src/features/auth/pages/LoginPage.tsx`
- Create: `software/apps/docente-web/src/features/groups/api.ts`
- Create: `software/apps/docente-web/src/features/groups/queries.ts`
- Create: `software/apps/docente-web/src/features/groups/pages/GroupsPage.tsx`
- Create: `software/apps/docente-web/src/test/setup.ts`
- Create: `software/apps/docente-web/src/test/server.ts`
- Create: `software/apps/docente-web/src/test/renderApp.tsx`
- Create: `software/apps/docente-web/src/features/auth/LoginPage.test.tsx`
- Create: `software/apps/docente-web/src/features/groups/GroupsPage.test.tsx`
- Create: `software/apps/docente-web/src/app/guards/RequireAuth.test.tsx`

**Interfaces:**
- Consumes: Tasks 6 y 7; mock en 3001.
- Produces: app en `/`; rutas `/login` y `/grupos`; query keys `["session"]` y `["groups"]`; guard `RequireAuth`; layout con nombre y salir.

- [ ] **Step 1: Configurar la app**

`package.json`:

```json
{
  "name": "@learning-kids/docente-web",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "typecheck": "tsc --noEmit"
  }
}
```

Instalar:

```bash
npm install -w @learning-kids/docente-web react react-dom react-router @tanstack/react-query react-hook-form @hookform/resolvers zod @learning-kids/contrato @learning-kids/ui
npm install -D -w @learning-kids/docente-web vite @vitejs/plugin-react @tailwindcss/vite tailwindcss typescript vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event msw @types/react @types/react-dom
```

`vite.config.ts`:

```ts
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy: { "/api": "http://localhost:3001" } },
  preview: { proxy: { "/api": "http://localhost:3001" } },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    css: false
  }
});
```

`tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": { "types": ["vite/client", "vitest/globals"] },
  "include": ["src", "vite.config.ts"]
}
```

`src/styles.css`:

```css
@import "tailwindcss";
@import "@learning-kids/ui/styles.css";
@source "../../../packages/ui/src";
```

`index.html` debe tener `<html lang="es">` y título “Learning Kids — Docente”.

- [ ] **Step 2: Escribir las pruebas que fallan**

`LoginPage.test.tsx`:

```tsx
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "../../test/server";
import { renderApp } from "../../test/renderApp";

describe("LoginPage", () => {
  it("muestra el error cuando las credenciales fallan", async () => {
    server.use(
      http.post("/api/auth/login", () =>
        HttpResponse.json(
          { message: "Credenciales incorrectas", code: "INVALID_CREDENTIALS" },
          { status: 401 }
        )
      )
    );

    const user = userEvent.setup();
    renderApp("/login");

    await user.type(screen.getByLabelText("Usuario"), "ana.docente");
    await user.type(screen.getByLabelText("Contraseña"), "mala");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Usuario o contraseña incorrectos."
    );
  });
});
```

`GroupsPage.test.tsx`:

```tsx
import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "../../test/server";
import { renderApp } from "../../test/renderApp";

describe("GroupsPage", () => {
  it("muestra los grupos del docente", async () => {
    server.use(
      http.get("/api/auth/me", () =>
        HttpResponse.json({ data: { _id: "u1", name: "Ana", username: "ana.docente", role: "TEACHER", active: true } })
      ),
      http.get("/api/groups", () =>
        HttpResponse.json({
          data: [
            { _id: "g1", name: "6.º A", grade: "6", schoolYear: "2026-2027", joinCode: "6A-2026", teacherId: "u1", active: true },
            { _id: "g2", name: "6.º B", grade: "6", schoolYear: "2026-2027", joinCode: "6B-2026", teacherId: "u1", active: true }
          ],
          meta: { page: 1, limit: 20, total: 2 }
        })
      )
    );

    renderApp("/grupos");
    expect(await screen.findByText("6.º A")).toBeInTheDocument();
    expect(screen.getByText("6.º B")).toBeInTheDocument();
  });
});
```

`RequireAuth.test.tsx`: sin sesión (`/api/auth/me` 401), `renderApp("/grupos")` debe terminar en la pantalla de login.

- [ ] **Step 3: Ejecutar y ver que fallan**

```bash
npm test -w @learning-kids/docente-web
```

Esperado: FAIL porque las páginas y el router no existen.

- [ ] **Step 4: Implementar auth, layout y grupos**

- `auth/api.ts`: `login` → `api.POST("/auth/login", { body })`, `logout` → `api.POST("/auth/logout")`, `me` → `api.GET("/auth/me")`; extraer `data` con `unwrap`.
- `auth/queries.ts`: `useSession` con `retry: false`, `staleTime: 5 * 60_000`; `useLogin` y `useLogout`; al salir, `queryClient.clear()` y navegar a `/login`.
- `auth/schemas.ts`: `loginSchema` con `username` y `password` requeridos.
- `LoginPage`: React Hook Form + Zod; error 401 → “Usuario o contraseña incorrectos.”; botón con `loading`; al entrar, ir a `/grupos`.
- `RequireAuth`: si `useSession` carga, `Spinner`; si 401, `Navigate to="/login"`; si hay usuario, `Outlet`.
- `SessionExpiryListener`: escucha `lk:session-expired`, limpia el cache y navega a `/login`.
- `AppLayout`: nombre del usuario, botón “Salir” y `Outlet`.
- `GroupsPage`: encabezado “Mis grupos”; tarjetas con nombre, grado y código; estados de carga, vacío y error con reintento.
- Router: `/login` pública; `/` con `RequireAuth` → `/grupos`; `*` a una página “No encontramos esta página”.

- [ ] **Step 5: Ejecutar pruebas, typecheck y build**

```bash
npm test -w @learning-kids/docente-web
npm run typecheck -w @learning-kids/docente-web
npm run build -w @learning-kids/docente-web
```

Esperado: pruebas en verde y `dist/index.html` generado.

- [ ] **Step 6: Commit**

```bash
git add software/apps/docente-web package-lock.json
git commit -m "feat(docente): agrega shell, login y lista de grupos"
```

---

### Task 9: PWA del alumno — shell, registro/login, proyectos e instalación

**Files:**
- Modify: `software/apps/estudiante-pwa/package.json`
- Create: `software/apps/estudiante-pwa/index.html`
- Create: `software/apps/estudiante-pwa/vite.config.ts`
- Create: `software/apps/estudiante-pwa/pwa-assets.config.ts`
- Create: `software/apps/estudiante-pwa/tsconfig.json`
- Create: `software/apps/estudiante-pwa/src/vite-env.d.ts`
- Create: `software/apps/estudiante-pwa/src/main.tsx`
- Create: `software/apps/estudiante-pwa/src/styles.css`
- Create: `software/apps/estudiante-pwa/src/app/router.tsx`
- Create: `software/apps/estudiante-pwa/src/app/providers.tsx`
- Create: `software/apps/estudiante-pwa/src/app/layout/AppLayout.tsx`
- Create: `software/apps/estudiante-pwa/src/app/guards/RequireAuth.tsx`
- Create: `software/apps/estudiante-pwa/src/app/ReloadPrompt.tsx`
- Create: `software/apps/estudiante-pwa/src/features/auth/api.ts`
- Create: `software/apps/estudiante-pwa/src/features/auth/queries.ts`
- Create: `software/apps/estudiante-pwa/src/features/auth/schemas.ts`
- Create: `software/apps/estudiante-pwa/src/features/auth/pages/LoginPage.tsx`
- Create: `software/apps/estudiante-pwa/src/features/auth/pages/RegisterPage.tsx`
- Create: `software/apps/estudiante-pwa/src/features/projects/api.ts`
- Create: `software/apps/estudiante-pwa/src/features/projects/queries.ts`
- Create: `software/apps/estudiante-pwa/src/features/projects/pages/ProjectsPage.tsx`
- Create: `software/apps/estudiante-pwa/src/test/setup.ts`
- Create: `software/apps/estudiante-pwa/src/test/server.ts`
- Create: `software/apps/estudiante-pwa/src/test/renderApp.tsx`
- Create: `software/apps/estudiante-pwa/public/icons/icon.svg`
- Create: `software/apps/estudiante-pwa/src/features/auth/LoginPage.test.tsx`
- Create: `software/apps/estudiante-pwa/src/features/projects/ProjectsPage.test.tsx`

**Interfaces:**
- Consumes: Tasks 6 y 7.
- Produces: app en `/alumno/`; rutas `/login`, `/registro`, `/proyectos`; manifest con `start_url` y `scope` `/alumno/`; service worker de shell; aviso de actualización.

- [ ] **Step 1: Configurar la app y la PWA**

`package.json`:

```json
{
  "name": "@learning-kids/estudiante-pwa",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "typecheck": "tsc --noEmit",
    "generate:pwa-assets": "pwa-assets-generator"
  }
}
```

Instalar:

```bash
npm install -w @learning-kids/estudiante-pwa react react-dom react-router @tanstack/react-query react-hook-form @hookform/resolvers zod @learning-kids/contrato @learning-kids/ui
npm install -D -w @learning-kids/estudiante-pwa vite @vitejs/plugin-react @tailwindcss/vite tailwindcss typescript vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event msw @types/react @types/react-dom vite-plugin-pwa @vite-pwa/assets-generator
```

`vite.config.ts`:

```ts
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vitest/config";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => ({
  base: mode === "production" ? "/alumno/" : "/",
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      disable: mode === "test",
      registerType: "prompt",
      includeAssets: ["apple-touch-icon-180x180.png"],
      manifest: {
        name: "Learning Kids",
        short_name: "Learning Kids",
        description: "Contenido, actividades y apoyo académico para sexto grado.",
        lang: "es",
        start_url: "/alumno/",
        scope: "/alumno/",
        display: "standalone",
        background_color: "#f8fafc",
        theme_color: "#0f766e",
        categories: ["education"],
        icons: [
          { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
          { src: "maskable-icon-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
        ]
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff2}"],
        navigateFallback: "/alumno/index.html",
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: /\/api\//,
            handler: "NetworkOnly"
          },
          {
            urlPattern: /\.pdf$/,
            handler: "NetworkOnly"
          }
        ]
      },
      devOptions: { enabled: false }
    })
  ],
  server: { proxy: { "/api": "http://localhost:3001" } },
  preview: { proxy: { "/api": "http://localhost:3001" } },
  test: { environment: "jsdom", setupFiles: ["./src/test/setup.ts"], css: false }
}));
```

`src/styles.css`:

```css
@import "tailwindcss";
@import "@learning-kids/ui/styles.css";
@source "../../../packages/ui/src";
```

`pwa-assets.config.ts`:

```ts
import { defineConfig, minimal2023Preset } from "@vite-pwa/assets-generator/config";

export default defineConfig({
  preset: minimal2023Preset,
  images: ["public/icons/icon.svg"]
});
```

`public/icons/icon.svg`:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="96" fill="#0f766e"/>
  <text x="256" y="320" font-family="system-ui, sans-serif" font-size="200" font-weight="700" fill="#ffffff" text-anchor="middle">LK</text>
</svg>
```

- [ ] **Step 2: Generar iconos**

```bash
npm run generate:pwa-assets -w @learning-kids/estudiante-pwa
```

Esperado: `pwa-192x192.png`, `pwa-512x512.png`, `maskable-icon-512x512.png` y `apple-touch-icon-180x180.png` en `public/`.

- [ ] **Step 3: Escribir las pruebas que fallan**

`LoginPage.test.tsx`: credenciales válidas → aparece “Tus proyectos”; credenciales inválidas → alerta “Usuario o contraseña incorrectos.”.

`ProjectsPage.test.tsx`: con sesión y `/api/projects` devolviendo “Fotosíntesis”, la página muestra el proyecto; con lista vacía, muestra “Aún no tienes proyectos”.

- [ ] **Step 4: Ejecutar y ver que fallan**

```bash
npm test -w @learning-kids/estudiante-pwa
```

Esperado: FAIL.

- [ ] **Step 5: Implementar pantallas y PWA**

- Login y registro con React Hook Form + Zod; registro crea alumno y entra.
- `RequireAuth` igual que en docente, pero con textos de alumno.
- `ProjectsPage`: tarjetas grandes con nombre y descripción; estados de carga, vacío y error.
- `ReloadPrompt`: usa `useRegisterSW` de `virtual:pwa-register/react`; banner “Hay una versión nueva” con “Actualizar” y “Después”.
- Layout móvil de una columna, encabezado con nombre y “Salir”.
- El encabezado de la pantalla de proyectos es “Tus proyectos”.
- Router con `basename: import.meta.env.BASE_URL` para que funcione en `/` y `/alumno/`.
- `src/vite-env.d.ts` incluye `/// <reference types="vite/client" />` y `/// <reference types="vite-plugin-pwa/client" />`.
- `main.tsx` importa `./styles.css` y monta el árbol de React.

- [ ] **Step 6: Verificar build, manifest y service worker**

```bash
npm run build -w @learning-kids/estudiante-pwa
node -e "const fs=require('fs');const m=JSON.parse(fs.readFileSync('software/apps/estudiante-pwa/dist/manifest.webmanifest','utf8'));if(m.start_url!=='/alumno/'||m.scope!=='/alumno/')throw new Error('manifest incorrecto');if(!fs.existsSync('software/apps/estudiante-pwa/dist/sw.js'))throw new Error('falta sw.js');console.log('PWA OK')"
```

Esperado: `PWA OK`.

- [ ] **Step 7: Commit**

```bash
git add software/apps/estudiante-pwa package-lock.json
git commit -m "feat(alumno): agrega shell PWA, registro, login y proyectos"
```

---

### Task 10: Alumno — unirse a grupo y aviso sin conexión

**Files:**
- Create: `software/apps/estudiante-pwa/src/features/groups/api.ts`
- Create: `software/apps/estudiante-pwa/src/features/groups/queries.ts`
- Create: `software/apps/estudiante-pwa/src/features/groups/pages/JoinGroupPage.tsx`
- Create: `software/apps/estudiante-pwa/src/shared/useOnlineStatus.ts`
- Create: `software/apps/estudiante-pwa/src/shared/OfflineBanner.tsx`
- Modify: `software/apps/estudiante-pwa/src/app/router.tsx`
- Modify: `software/apps/estudiante-pwa/src/app/layout/AppLayout.tsx`
- Create: `software/apps/estudiante-pwa/src/features/groups/JoinGroupPage.test.tsx`
- Create: `software/apps/estudiante-pwa/src/shared/OfflineBanner.test.tsx`

**Interfaces:**
- Consumes: Task 9; mock `POST /api/groups/join`.
- Produces: ruta `/unirse`; `useOnlineStatus` y `OfflineBanner`; invalidación de `["projects"]` al unirse.

- [ ] **Step 1: Escribir las pruebas que fallan**

`JoinGroupPage.test.tsx`: código válido → llama a `POST /api/groups/join` y navega a `/proyectos`; código inválido (404) → “No encontramos ese código. Revísalo con tu profesor.”

`OfflineBanner.test.tsx`: `<OfflineBanner online={false} />` muestra “Sin conexión. Revisa tu internet.”; `online={true}` no renderiza nada.

- [ ] **Step 2: Ejecutar y ver que fallan**

```bash
npm test -w @learning-kids/estudiante-pwa
```

Esperado: FAIL.

- [ ] **Step 3: Implementar**

- `JoinGroupPage`: campo “Código del grupo”, botón “Unirme”; usa `useMutation`; al éxito invalida `["projects"]` y navega.
- `useOnlineStatus`: `useSyncExternalStore` con `online`/`offline` de `window`; devuelve `navigator.onLine`.
- `OfflineBanner`: `Alert variant="warning"` cuando no hay red.
- El router debe tener un layout raíz con `OfflineBanner` y `Outlet`; login y rutas protegidas cuelgan de él. Agregar la ruta `/unirse`.
- En `ProjectsPage`, si no hay proyectos, ofrecer “Unirme a un grupo” hacia `/unirse`.

- [ ] **Step 4: Ejecutar pruebas y build**

```bash
npm test -w @learning-kids/estudiante-pwa
npm run build -w @learning-kids/estudiante-pwa
```

Esperado: todo en verde.

- [ ] **Step 5: Commit**

```bash
git add software/apps/estudiante-pwa
git commit -m "feat(alumno): agrega unión por código y aviso sin conexión"
```

---

### Task 11: E2E, presupuesto de bundle y CI

**Files:**
- Create: `playwright.config.ts`
- Create: `e2e/docente.spec.ts`
- Create: `e2e/estudiante.spec.ts`
- Create: `scripts/check-bundle.mjs`
- Create: `.github/workflows/frontend.yml`
- Modify: `package.json` (agrega `@axe-core/playwright`)

**Interfaces:**
- Consumes: Tasks 8-10.
- Produces: `npm run test:e2e` con dos proyectos; `npm run check:bundle`; workflow de CI.

- [ ] **Step 1: Instalar axe y escribir los E2E que fallan**

```bash
npm install -D @axe-core/playwright
```

`e2e/docente.spec.ts`:

```ts
import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";

test("el docente entra y ve sus grupos", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Usuario").fill("ana.docente");
  await page.getByLabel("Contraseña").fill("Demo1234!");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("heading", { name: "Mis grupos" })).toBeVisible();
  await expect(page.getByText("6.º A")).toBeVisible();
  await expect(page.getByText("6.º B")).toBeVisible();
});

test("sin sesión, /grupos vuelve al login", async ({ page }) => {
  await page.context().clearCookies();
  await page.goto("/grupos");
  await expect(page.getByLabel("Usuario")).toBeVisible();
});

test("el login no tiene violaciones graves de accesibilidad", async ({ page }) => {
  await page.goto("/login");
  const results = await new AxeBuilder({ page }).analyze();
  expect(
    results.violations.filter((v) => v.impact === "serious" || v.impact === "critical")
  ).toEqual([]);
});
```

`e2e/estudiante.spec.ts`:

```ts
import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";

test("el alumno entra, ve su proyecto y el manifest es instalable", async ({ page }) => {
  await page.goto("/alumno/login");
  await page.getByLabel("Usuario").fill("alumno.6a");
  await page.getByLabel("Contraseña").fill("Demo1234!");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByText("Fotosíntesis")).toBeVisible();

  const manifest = await page.evaluate(async () => {
    const link = document.querySelector('link[rel="manifest"]');
    if (!link) return null;
    const response = await fetch((link as HTMLLinkElement).href);
    return response.json();
  });

  expect(manifest).toMatchObject({ start_url: "/alumno/", scope: "/alumno/" });
});

test("el alumno de 6.º B no ve el proyecto de 6.º A", async ({ page }) => {
  await page.goto("/alumno/login");
  await page.getByLabel("Usuario").fill("alumno.6b");
  await page.getByLabel("Contraseña").fill("Demo1234!");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByText("El ciclo del agua")).toBeVisible();
  await expect(page.getByText("Fotosíntesis")).toHaveCount(0);
});

test("muestra el aviso cuando no hay conexión", async ({ page, context }) => {
  await page.goto("/alumno/login");
  await context.setOffline(true);
  await page.evaluate(() => window.dispatchEvent(new Event("offline")));
  await expect(page.getByText("Sin conexión. Revisa tu internet.")).toBeVisible();
});

test("el login del alumno no tiene violaciones graves", async ({ page }) => {
  await page.goto("/alumno/login");
  const results = await new AxeBuilder({ page }).analyze();
  expect(
    results.violations.filter((v) => v.impact === "serious" || v.impact === "critical")
  ).toEqual([]);
});
```

- [ ] **Step 2: Configurar Playwright**

`playwright.config.ts`:

```ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { trace: "retain-on-failure" },
  projects: [
    {
      name: "docente",
      testMatch: /docente\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], baseURL: "http://localhost:4173" }
    },
    {
      name: "estudiante",
      testMatch: /estudiante\.spec\.ts/,
      use: { ...devices["Pixel 7"], baseURL: "http://localhost:4174" }
    }
  ],
  webServer: [
    {
      command: "npm run mock",
      url: "http://localhost:3001/api/health",
      reuseExistingServer: !process.env.CI
    },
    {
      command: "npm run build -w @learning-kids/docente-web && npm run preview -w @learning-kids/docente-web -- --port 4173 --strictPort",
      url: "http://localhost:4173",
      reuseExistingServer: !process.env.CI
    },
    {
      command: "npm run build -w @learning-kids/estudiante-pwa && npm run preview -w @learning-kids/estudiante-pwa -- --port 4174 --strictPort",
      url: "http://localhost:4174/alumno/",
      reuseExistingServer: !process.env.CI
    }
  ]
});
```

- [ ] **Step 3: Ejecutar los E2E**

```bash
npx playwright install chromium
npm run test:e2e
```

Esperado: 7 pruebas en verde. Si el login falla, revisar que el proxy de `preview` apunte a 3001 y que la cookie no sea `Secure` en localhost.

- [ ] **Step 4: Añadir presupuesto de bundle**

`scripts/check-bundle.mjs`:

```js
import { readFileSync, existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";

const [dir, limitArg] = process.argv.slice(2);
const limit = Number(limitArg);
const html = readFileSync(join(dir, "index.html"), "utf8");
const files = [...html.matchAll(/(?:src|href)="([^"]+\.js)"/g)].map((m) => m[1]);
let total = 0;

for (const file of files) {
  const path = join(dir, file.replace(/^\/alumno\//, ""));
  if (!existsSync(path)) continue;
  total += gzipSync(readFileSync(path)).length;
}

if (total > limit) {
  console.error(`JS inicial: ${total} bytes gzip; límite: ${limit}`);
  process.exit(1);
}

console.log(`JS inicial: ${total} bytes gzip (límite ${limit})`);
```

Ejecutar:

```bash
npm run build
npm run check:bundle
```

Esperado: pasa el límite de 204800 bytes.

- [ ] **Step 5: Añadir CI**

`.github/workflows/frontend.yml`:

```yaml
name: Frontend

on:
  push:
    paths: ["software/apps/**", "software/packages/**", "e2e/**", "scripts/**", "package.json", "package-lock.json", "tsconfig.base.json", "eslint.config.js", "playwright.config.ts"]
  pull_request:
    paths: ["software/apps/**", "software/packages/**", "e2e/**", "scripts/**", "package.json", "package-lock.json", "tsconfig.base.json", "eslint.config.js", "playwright.config.ts"]

jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run contract:lint
      - run: npm run typecheck
      - run: npm run lint
      - run: npm test
      - run: npm run build
      - run: npm run check:bundle
      - run: npx playwright install --with-deps chromium
      - run: npm run test:e2e
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 7
```

- [ ] **Step 6: Commit**

```bash
git add playwright.config.ts e2e scripts .github package.json package-lock.json
git commit -m "test: agrega e2e, presupuesto de bundle y CI"
```

---

### Task 12: Documentación, ADR y cierre de la fundación

**Files:**
- Create: `docs/decisiones/ADR-009-autenticacion-cookie.md`
- Modify: `docs/arquitectura/contrato-api.md`
- Modify: `docs/arquitectura/README.md`
- Modify: `docs/operacion/entorno-local.md`
- Modify: `Mapa del proyecto.md`
- Modify: `README.md`
- Modify: `STATUS.md`
- Modify: `software/apps/docente-web/README.md`
- Modify: `software/apps/estudiante-pwa/README.md`
- Modify: `software/packages/contrato/README.md`

**Interfaces:**
- Consumes: Tasks 1-11.
- Produces: documentación coherente con la cookie auth, el monorepo y los comandos reales.

- [ ] **Step 1: Escribir el ADR-009**

Contenido mínimo: contexto (Bearer actual vs PWA), decisión (cookie `lk_session` httpOnly, SameSite Lax, Secure, logout, sin token en el cuerpo), consecuencias (API debe emitir/borrar cookie; apps usan `credentials: "include"`; mismo origen), alternativas descartadas (Bearer en `localStorage`, token en memoria sin refresh, refresh tokens fuera de alcance), criterio para cambiar.

- [ ] **Step 2: Actualizar el contrato y el mapa**

- `contrato-api.md`: la autenticación de personas es cookie; agregar `POST /auth/logout` y `GET /activities/{id}/answer-key`; el éxito usa `{ data }` y las listas `{ data, meta }`; el OpenAPI es la fuente de verdad.
- `docs/arquitectura/README.md`: agregar la fila de `arquitectura-frontend.md`.
- `Mapa del proyecto.md`: enlazar la arquitectura frontend en la sección 2 y el ADR-009 en la sección 5.
- `README.md`: enlazar `arquitectura-frontend.md` y actualizar el estado de las apps.

- [ ] **Step 3: Actualizar la operación local y los README de las apps**

- `entorno-local.md`: comandos `npm install`, `npm run dev:docente`, `npm run dev:estudiante`, `npm run mock`; puertos 5173, 5174 y 3001; credenciales de la demo; cómo probar la PWA con `build + preview`.
- READMEs de apps: scripts, rutas, dependencia del mock y del contrato.
- README del contrato: generación, lint y mock.

- [ ] **Step 4: Actualizar `STATUS.md`**

Estados honestos después de la fundación:

- Contrato: “OpenAPI de apps y robot; mock; falta implementación en la API”.
- App docente: “Esqueleto funcional contra mock; faltan autoría y revisión”.
- App estudiante: “PWA shell funcional contra mock; faltan contenido, actividades, chat y mensajería”.
- API: sin cambios en este plan.

- [ ] **Step 5: Verificar**

```bash
git diff --check
npm run lint
npm run typecheck
npm test
```

Esperado: sin errores. Revisar que los enlaces relativos nuevos existan.

- [ ] **Step 6: Commit**

```bash
git add docs "Mapa del proyecto.md" README.md STATUS.md software/apps software/packages/contrato/README.md
git commit -m "docs: registra la arquitectura frontend y el estado de la fundación"
```

---

## Self-review del plan

- **Cobertura del spec:** fundación (monorepo, contrato, mock, UI, shells, auth, PWA, CI, docs). Las funcionalidades completas quedan en los planes 3-7 de la arquitectura; este plan no las implementa.
- **Consistencia de tipos:** `api` y `unwrap` se definen en Task 6 y se consumen en Tasks 8-10. Los nombres de rutas, cookie, puertos y credenciales son únicos.
- **Casos negativos:** 401 sin cookie, aislamiento 6.º A/6.º B, docente ajeno, mensaje vacío (contrato) y respuesta correcta fuera del alcance del alumno.
- **Review Focus:** cada uno tiene prueba en la tarea que lo posee, como se indicó arriba.
- **Fuera de alcance:** cambios en la API, implementación de autoría, actividades, chat y mensajería. Se ejecutan en los planes siguientes.
