# Consola Learning Kids

Consola web en HTML + Bootstrap 5 + JavaScript vanilla para administrar los datos de la API de Learning Kids. No requiere build ni dependencias: se sirve como archivos estáticos.

## Requisitos

- API de Learning Kids corriendo (por defecto en `http://localhost:3000`).
- Un navegador moderno.

## Cómo ejecutarla

```bash
npx serve software/apps/consola-web -l 5173
```

También sirve cualquier servidor estático, por ejemplo:

```bash
python -m http.server 5173 --directory software/apps/consola-web
```

Abre `http://localhost:5173`.

> Usa un puerto distinto al de la API (3000) para evitar conflictos.

> No abras `index.html` con `file://`: usa un servidor estático para evitar problemas de CORS con la API.

## Configurar la API

La URL de la API se toma de `localStorage["lk_api_base"]` y por defecto es `http://localhost:3000`.

Para cambiarla, abre la consola del navegador (F12) y ejecuta:

```js
localStorage.setItem("lk_api_base", "http://localhost:4000");
location.reload();
```

## CORS

Si la API define `CORS_ORIGINS`, agrega el origen de la consola (por ejemplo `http://localhost:5173`). Si `CORS_ORIGINS` está vacío, la API permite cualquier origen.

## Roles

- **ADMIN**: acceso total, incluida la gestión de usuarios (`/api/users`).
- **TEACHER**: acceso a contenido, resultados, alumnos y tutores; chats y mensajes. No puede gestionar usuarios.
- **STUDENT**: acceso a chats y mensajes. Los resultados solo los consultan ADMIN y TEACHER.

El registro desde la consola solo permite crear `STUDENT` o `TEACHER`.

## Qué incluye

- Inicio de sesión y registro con JWT.
- CRUD de los modelos actuales:
  - Campos formativos, proyectos, temas, recursos, exámenes, preguntas y resultados.
  - Alumnos, tutores y usuarios.
  - Chats y mensajes.
- Búsqueda en tablas y contador de registros.
- Selects de referencias (proyecto, tema, examen, campo formativo, alumno, etc.).
- Panel **Consultar IA** que usa `POST /api/chat-messages/ask`.
- Manejo de sesión expirada (HTTP 401) y mensajes de error.

## Notas

- Los campos de contraseña se dejan vacíos al editar un usuario para no cambiarla.
- `answers` en Resultados se captura como JSON; por ejemplo:
  ```json
  [{"questionId":"...","answer":"...","correct":true}]
  ```
- La ruta `/api/robot` no se incluye: usa token de dispositivo, no JWT.
