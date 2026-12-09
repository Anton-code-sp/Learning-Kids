# Learning Kids (Expo + TypeScript)

Prototipo UI (móvil + web) basado en los mockups de `docs/` y assets de `docs/assetings`.

## Correr (Expo Go)
```bash
cd software/apps/learning-kids
npm.cmd install
npx.cmd expo start
```
- Móvil: escanea el QR con **Expo Go**.
- Web: presiona `w`.

## Conectar con la API (MongoDB)
1. Configura y levanta la API:
   ```bash
   cd software/services/api
   copy .env.example .env   # rellena MONGODB_URI y JWT_SECRET
   npm.cmd install
   npm.cmd run dev          # http://localhost:3000
   ```
2. En la app, crea `.env` desde el ejemplo y apunta a tu API:
   ```bash
   cd software/apps/learning-kids
   copy .env.example .env
   # EXPO_PUBLIC_API_URL=http://localhost:3000/api
   ```
   > En celular físico usa la IP de tu PC (ej. `http://192.168.1.10:3000/api`), no `localhost`.

## Auth
- Login: `POST /api/auth/login` (`username`, `password`).
- Registro: `POST /api/auth/register` (`name`, `username`, `password`, `role` STUDENT|TEACHER). Al fallar el login se ofrece crear cuenta.
- Roles se mapean a la UI: `STUDENT→alumno`, `TEACHER→docente`, `ADMIN→admin`.

## Nota
UI con datos de ejemplo en las secciones internas; auth ya conectada a la API/Mongo. Si se adopta Expo en lugar de PWA, formalizar con un ADR (hoy ADR-007 define PWA).
