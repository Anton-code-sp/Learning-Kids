# Alcance y plan — API Learning Kids

**Versión:** 1.0
**Fecha:** 2026-11-23
**Plazo:** 1 semana (entrega)
**Backend:** Node.js + Express + MongoDB (Mongoose)
**Arquitectura:** Monolito modular

---

## 1. Contexto

Learning Kids es una plataforma educativa para estudiantes de primaria (sexto grado). Los
docentes cargan material de clase y los alumnos hacen preguntas para repasar. La API es el
"cerebro" que guarda el contenido, gestiona usuarios y responde consultas con IA.

Además de la web, el sistema se consume desde otras plataformas (móvil, escritorio) y desde un
**robot físico basado en ESP32** que recibe preguntas por voz, las envía a la API y reproduce la
respuesta, ejecutando movimientos básicos permitidos.

El objetivo de esta semana es dejar la API lista para **todos esos consumidores**, de forma
incremental: cada día debe dejar algo demostrable.

---

## 2. Consumidores y qué necesita cada uno

| Consumidor | Tipo de identidad | Qué hace | Credencial |
|---|---|---|---|
| Alumnos | Persona (`STUDENT`) | Consultar material, resolver tests, usar el chat | JWT |
| Maestros | Persona (`TEACHER`) | Crear proyectos, temas, recursos y tests | JWT |
| Administradores | Persona (`ADMIN`) | Gestionar usuarios y configuración | JWT |
| Otra API / servicio | Máquina | Integraciones sistema-a-sistema | API key |
| Robot ESP32 | Dispositivo | Enviar audio, reproducir respuesta, ejecutar comandos | Token de dispositivo |

La misma API atiende a todos. Lo que cambia entre ellos es **cómo se autentican y qué permisos
tienen**, no el hecho de tener backends separados.

---

## 3. Decisión de arquitectura: monolito modular

### En lenguaje simple

Todo el backend vive en **un solo proyecto** y **un solo despliegue**. Dentro, el código está
organizado en módulos con límites claros, de modo que si algún día un módulo (por ejemplo el chat
de IA) necesita crecer por separado, se puede extraer sin reescribir el resto.

### Por qué no microservicios

- El equipo y el dominio son pequeños y todavía cambian.
- Todos los datos viven en una sola base MongoDB y los recursos están acoplados por referencias
  (`Project → Topic → Test → Question`, etc.). Partirlos obligaría a transacciones distribuidas y
  comunicación entre servicios sin ningún beneficio.
- El plazo es de una semana. Operar varios servicios (despliegues, descubrimiento, tracing,
  redes) es inviable en ese tiempo.
- Que existan varios tipos de consumidor **no** exige microservicios: son clientes distintos de la
  misma API.

Los microservicios se justificarían más adelante solo si aparecen varias razones medidas: varios
equipos, escalado independiente real o ciclos de despliegue separados.

### En lenguaje técnico

Monolito modular en Express: routers por dominio, controladores delgados, lógica de acceso a datos
en modelos Mongoose y servicios transversales (auth, IA, voz) en `src/services`. Los límites por
dominio son:

- **Identidad y acceso**: `User`, autenticación JWT, API keys y tokens de dispositivo.
- **Contenido educativo**: `Project`, `Topic`, `EducationalResource`.
- **Evaluación**: `Test`, `Question`, `Result`.
- **Asistente / IA**: `Chat`, `ChatMessage` y el pipeline de voz del robot.

La extracción futura de un módulo (p. ej. el de IA) es posible porque las dependencias entre
dominios son referencias por ID, no llamadas cruzadas arbitrarias.

---

## 4. Estado actual del código (diagnóstico)

Fortalezas:

- Estructura MVC clara: `models`, `controllers`, `routes`, `services`, `config`.
- 12 recursos con CRUD completo.
- Validación de referencias entre colecciones en los controladores.
- Integración de IA con OpenRouter.

Problemas detectados que se corrigen en este plan:

1. **Bug de `populateFields`**: en `userController`, `tutorController` y
   `educationalFieldController` la constante es `{}` (objeto) pero se recorre con `for...of`, que
   exige un iterable. Lanza `TypeError: ... is not iterable` y rompe `create/getAll/getById/update`
   de esos recursos. Debe ser `[]`.
2. **Servicio de IA duplicado y muerto**: `src/services/ai.services.js` usa `import/export` (ESM)
   mientras el resto es CommonJS, y nadie lo importa. La llamada real está duplicada dentro de
   `chatController`. Se unifica en un único servicio CommonJS.
3. **Sin autenticación ni autorización** pese a tener roles y contraseñas en texto plano.
4. **Sin CORS**: un frontend en otro origen no podría consumir la API.
5. **Sin manejo centralizado de errores ni validación de entrada**.
6. **Falta de entorno y documentación**: no hay `.env` ni README.
7. **El endpoint de IA no persiste la conversación**; los mensajes se guardan por separado.

---

## 5. Alcance

### 5.1 Incluido en esta entrega

- Corrección de los problemas del diagnóstico (§4).
- Autenticación de personas con JWT y contraseñas hasheadas (bcrypt).
- Autorización por rol (`ADMIN`, `TEACHER`, `STUDENT`).
- API key para el consumidor "otra API".
- Token de dispositivo y permisos acotados para el robot.
- Endpoint de comandos del robot con lista blanca validada.
- Endpoint de consulta por audio del robot (contrato estable; stubs primero, proveedor real después).
- Recuperación de contenido docente (RAG ligero) para fundamentar respuestas.
- Frase de contingencia obligatoria cuando no hay evidencia suficiente.
- CORS configurable, manejo de errores y validación básica.
- README y `.env.example` actualizados.

### 5.2 Fuera de alcance

- Microservicios.
- WebSockets o streaming de audio en tiempo real (el robot es por turnos).
- OAuth social y refresh tokens complejos.
- Búsqueda semántica con embeddings como **requisito** (queda como mejora si sobra tiempo).
- Aplicaciones frontend (web/móvil/escritorio): esta entrega es solo la API y su contrato.
- Firmware del ESP32: el equipo de robot lo desarrolla contra el contrato de esta API.
- Navegación autónoma, cámara o manipulación de objetos del robot.

---

## 6. Modelo de identidades y autorización

### Personas

- Registro con contraseña hasheada (bcrypt).
- Login que devuelve un **JWT** firmado con `JWT_SECRET` y expiración configurable.
- El token incluye `sub` (id de usuario), `role` y `type: "user"`.
- Middleware `authenticate` valida el token y adjunta la identidad a `req.auth`.
- Middleware `authorize(...roles)` restringe rutas por rol.

### Servicios ("otra API")

- Se autentican con una **API key** enviada en la cabecera `x-api-key`.
- La clave se compara contra un valor de entorno (o contra claves hasheadas en base de datos).
- Identidad resultante: `{ type: "service", scopes: [...] }`.

### Robot (ESP32)

- Se autentica con un **token de dispositivo** (cabecera `x-device-token` o `Authorization`).
- Solo puede acceder a los endpoints de robot; no a CRUD de usuarios ni de contenido.
- Identidad resultante: `{ type: "device", deviceId }`.

### Middleware polimórfico

Un único middleware detecta el tipo de credencial (JWT, API key o token de dispositivo), valida y
adjunta `req.auth`. Las rutas se protegen con combinaciones de tipo y rol/scope.

---

## 7. Contrato de API (resumen)

Base: `/api`.

### 7.1 Autenticación de personas

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/auth/register` | Crea usuario con contraseña hasheada |
| `POST` | `/auth/login` | Devuelve JWT |
| `GET` | `/auth/me` | Perfil del usuario autenticado |

### 7.2 Recursos existentes

Se mantienen los 12 recursos (`/users`, `/students`, `/tutors`, `/educational-fields`,
`/projects`, `/topics`, `/educational-resources`, `/tests`, `/questions`, `/results`, `/chats`,
`/chat-messages`) ahora protegidos según rol/tipo de credencial.

### 7.3 Robot

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/robot/commands` | Ejecuta una acción permitida: `{ action }` |
| `POST` | `/robot/ask` | Envía audio y recibe `{ transcript, answer, audio, action }` |
| `GET` | `/robot/state` | Estado actual del dispositivo (opcional) |

Acciones permitidas (lista blanca fija): `AVANZAR`, `RETROCEDER`, `GIRAR_IZQUIERDA`,
`GIRAR_DERECHA`, `SALUDAR`, `DETENER`. La IA **nunca** envía instrucciones directas a los GPIO.

Respuesta de `/robot/ask` (forma del contrato):

```json
{
  "transcript": "¿Qué es la fotosíntesis?",
  "answer": "La fotosíntesis es...",
  "audio": { "format": "mp3", "encoding": "base64", "data": "..." },
  "action": "SALUDAR"
}
```

Durante el Día 3, `transcript`, `answer` y `audio` se devuelven con **stubs** para que el firmware
pueda integrarse; en el Día 4 se sustituyen por STT/TTS reales.

### 7.4 Variables de entorno previstas

```
PORT
MONGODB_URI
OPENROUTER_API_KEY
JWT_SECRET
JWT_EXPIRES_IN
CORS_ORIGINS
SERVICE_API_KEYS
ROBOT_DEVICE_TOKENS
VOICE_PROVIDER
VOICE_API_KEY
```

---

## 8. Plan de 7 días

Cada día deja algo demostrable. El orden va de lo más estable y de bajo riesgo a lo más incierto
(la voz real).

### Día 0 — Fundación

- **En simple:** dejar la casa en orden antes de meter muebles nuevos.
- **Técnico:** corregir `populateFields` (`{}` → `[]`) en los tres controladores; unificar el
  servicio de IA en un único módulo CommonJS; añadir middleware de errores global, validación de
  entrada, CORS configurable y `express.json` con límite; crear `.env.example` y README; verificar
  `GET /api/health`.
- **Entregable:** la API arranca limpia y responde.

### Día 1 — Autenticación de personas

- **En simple:** que alumnos, maestros y admin tengan usuario y contraseña de verdad.
- **Técnico:** hashing con bcrypt; `POST /auth/register` y `POST /auth/login`; firma y verificación
  de JWT; middlewares `authenticate` y `authorize(...roles)`; protección de rutas por rol.
- **Entregable:** login real y rutas restringidas por rol.

### Día 2 — Identidades máquina

- **En simple:** que la otra API y el robot entren con su propia llave, y que el robot solo pueda
  hacer lo que le corresponde.
- **Técnico:** API key para servicios; token de dispositivo para el robot; middleware que distingue
  tipos de credencial; `POST /robot/commands` validado contra lista blanca; auditoría mínima.
- **Entregable:** autorización de robot y comandos seguros.

### Día 3 — Contrato de audio del robot

- **En simple:** definir exactamente qué manda y qué recibe el robot, aunque la voz aún sea falsa.
- **Técnico:** `POST /robot/ask` con `multipart/form-data`; respuesta con `{ transcript, answer,
  audio, action }`; implementación con stubs; documentación del contrato para el firmware.
- **Entregable:** el firmware puede integrarse ya contra una respuesta estable.

### Día 4 — Voz real

- **En simple:** que el robot entienda lo que se dice y responda con voz.
- **Técnico:** integrar STT (audio → texto) y TTS (texto → audio) con un proveedor; manejo de
  tiempos de espera, errores y límites; variables de entorno para claves.
- **Entregable:** pregunta hablada → respuesta hablada real.

### Día 5 — Contenido docente (RAG ligero)

- **En simple:** que las respuestas salgan del material de la clase, no de la nada.
- **Técnico:** extraer texto de `EducationalResource` (texto/PDF/DOCX; lo demás se referencia por
  URL), trocear, buscar por relevancia (texto/BM25 como base) y construir el prompt con los
  fragmentos recuperados; incluir la frase de contingencia cuando no haya evidencia.
- **Entregable:** respuestas fundamentadas en el curso.

### Día 6 — Integración y pruebas

- **En simple:** probar que todo funciona junto y que nadie puede hacer lo que no debe.
- **Técnico:** pruebas del flujo completo; pruebas de roles y tipos de credencial; revisión de
  seguridad (hashes, expiración, permisos); colección Postman/Thunder Client; README de integración
  para el firmware.
- **Entregable:** checklist verde.

### Día 7 — Buffer y demo

- **En simple:** colchón para imprevistos y preparación de la demostración.
- **Técnico:** corregir incidencias, datos semilla, guion de demo con cliente simulado del robot.
- **Entregable:** demo presentable.

---

## 9. Recuperación de contenido docente (RAG)

1. El docente sube material (`EducationalResource`) asociado a un `Project`/`Topic`.
2. Se extrae el texto disponible (texto plano, PDF, DOCX).
3. Se trocea en fragmentos pequeños.
4. Ante una pregunta, se buscan los fragmentos más relevantes.
5. Los fragmentos se inyectan en el prompt del modelo junto con las instrucciones educativas.
6. Si no hay evidencia suficiente, se responde con la frase obligatoria:

> "No encuentro esa información en el material de tu clase; vamos a consultarlo con tu profesor."

Para el prototipo, la búsqueda textual sobre materiales pequeños es suficiente. La búsqueda
semántica (embeddings) es una mejora posterior, no un requisito de esta entrega.

---

## 10. Riesgos y recortes

| Riesgo | Impacto | Mitigación / recorte |
|---|---|---|
| El hardware no llega a tiempo | No hay robot físico en la demo | Demo con cliente simulado; el contrato ya está listo |
| No hay claves de voz (STT/TTS) | Día 4 no se puede completar | Mantener stubs del Día 3; priorizar resto; elegir proveedor alterno |
| RAG tarda más de lo previsto | Respuestas menos fundamentadas | Búsqueda textual simple; semántica como mejora |
| Latencia del proveedor de voz | Mala experiencia | Mensajes de estado, timeouts, fallback a texto |
| Falta de tiempo general | Funcionalidades a medias | Prioridad: fundación → auth → contrato robot → resto |

**No se hará aunque sobre tiempo:** microservicios, streaming en tiempo real, OAuth social,
refresh tokens complejos.

---

## 11. Criterios de aceptación

- La API arranca sin errores y todos los recursos CRUD funcionan (incluidos los tres que hoy fallan).
- Un alumno puede registrarse, iniciar sesión y recibir un JWT válido.
- Un maestro puede crear contenido; un alumno no puede borrar contenido.
- Una petición sin credenciales a una ruta protegida devuelve `401`.
- Una petición con rol insuficiente devuelve `403`.
- El robot, con su token de dispositivo, solo accede a `/robot/*`.
- `POST /robot/commands` rechaza cualquier acción fuera de la lista blanca.
- `POST /robot/ask` devuelve el contrato acordado (con stubs o con voz real).
- Las respuestas de IA, cuando corresponde, se fundamentan en material del curso o usan la frase de
  contingencia.
- CORS y manejo de errores funcionan de forma centralizada.
- README y `.env.example` explican cómo levantar el proyecto.

---

## 12. Decisiones pendientes

1. **Proveedor de voz (STT/TTS)** y disponibilidad de claves. Bloqueador del Día 4.
   Candidatos: OpenAI, Groq (STT) + ElevenLabs/Google (TTS). Si no hay claves, se mantiene el audio
   mockeado y se prioriza el resto.
2. **Orígenes permitidos en CORS** (dominios del frontend web/móvil/escritorio).
3. **Política de expiración del JWT** (por ejemplo 8 h o 7 días).
