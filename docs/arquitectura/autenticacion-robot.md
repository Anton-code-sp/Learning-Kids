# Autenticación del robot

**Estado:** vigente
**Ámbito:** Fase 1
**Relacionado:** `10-robot.md`, `contrato-api.md`, `ADR-008`

## 1. Problema

La API actual autentica al robot con `x-device-token` contra una lista en
`ROBOT_DEVICE_TOKENS`. El token identifica un `deviceId`, pero no está atado a
un grupo ni a un proyecto. Si el contexto se toma de la petición, un dispositivo
válido podría consultar material de otro grupo.

## 2. Decisión

Cada robot será un **dispositivo registrado** con identidad propia y contexto
fijo:

```
RobotDevice
  deviceId      identificador público
  name          nombre del robot
  tokenHash     SHA-256 del token
  tokenPrefix   primeros caracteres, para identificar sin revelar
  groupId       grupo al que pertenece
  projectId     proyecto que puede consultar
  active        habilitado / deshabilitado
  lastSeenAt    última petición válida
  rotatedAt     última rotación
  firmwareVersion
  createdAt
```

El token se muestra **una sola vez** al crear o rotar el dispositivo. La base de
datos guarda solo el hash.

## 3. Flujo de provisión

1. El administrador crea el dispositivo con `POST /api/robot-devices`, indicando
   nombre, grupo y proyecto.
2. La API valida que el grupo exista, que el proyecto exista y que el proyecto
   esté asignado a ese grupo.
3. La API devuelve `deviceId` y un token nuevo. El token no se vuelve a mostrar.
4. El técnico graba `deviceId` y token en la memoria NVS del ESP32-S3 por USB.
5. El robot se conecta por HTTPS y se autentica.
6. El administrador puede rotar el token o desactivar el dispositivo.

## 4. Flujo de una petición

1. El robot envía `x-device-token` por HTTPS.
2. El middleware calcula el hash, busca el dispositivo activo y lo carga.
3. Adjunta `req.device = { deviceId, groupId, projectId }`.
4. El endpoint comprueba que el grupo y el proyecto sigan activos y que el
   proyecto esté asignado al grupo.
5. Ejecuta la operación.
6. Registra la petición sin guardar el token.

## 5. Reglas

- El contexto **sale del dispositivo**, no del cuerpo de la petición. Si el
  cliente envía `groupId` o `projectId`, deben coincidir o se responde `403`.
- El robot solo accede a `/api/robot/*`.
- El token no se escribe en URL, logs, repositorio ni mensajes de error.
- El token se compara en tiempo constante.
- El token es de alta entropía: 32 bytes aleatorios con prefijo `lk_robot_`.
- Se usa HTTPS con validación de certificado. No hay fallback a HTTP en
  producción.
- Límite de peticiones por dispositivo.
- Un dispositivo inactivo no autentica.
- Rotar el token invalida el anterior de inmediato.
- El robot no tiene login de alumno. Responde para su grupo y proyecto, en un
  aula supervisada.
- No se guarda audio; solo transcripción, respuesta, fuentes y contingencia.
- El firmware no contiene claves de IA.

## 6. Endpoints de administración

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/api/robot-devices` | Admin |
| POST | `/api/robot-devices` | Admin; devuelve el token una vez |
| PUT | `/api/robot-devices/:id` | Admin; nombre, grupo, proyecto, activo |
| POST | `/api/robot-devices/:id/rotate-token` | Admin; devuelve el token una vez |
| DELETE | `/api/robot-devices/:id` | Admin; desactiva |

## 7. Firmware

- `deviceId` y token se guardan en NVS.
- La provisión se hace por USB con un script o un archivo `secrets.h` ignorado
  por Git.
- Wi-Fi y token no se versionan.
- El firmware valida la acción contra la lista blanca antes de mover motores.
- Si falla TLS, autenticación, red o backend, no hay movimiento.

> **Firmware de banco:** `robot/firmware-bench/` usa un token fijo de desarrollo
> y no implementa la provisión ni la rotación de `RobotDevice`. Sirve para
> probar voz, API e IA antes de la autenticación definitiva.

## 8. Amenazas y mitigaciones

| Amenaza | Mitigación |
|---|---|
| Token robado | Rotación, desactivación, HTTPS, límite por dispositivo |
| Repetición de petición | TLS y límite; HMAC en Fase 2 |
| Fuerza bruta | Token de 256 bits, límite y bloqueo temporal |
| Acceso a otro grupo | Contexto fijado en `RobotDevice` y validación de asignación |
| Token en logs | Redacción y solo hash en base de datos |
| Acceso físico al robot | NVS, desactivación remota, cifrado de flash opcional |
| Extracción de firmware | Token revocable, sin claves de IA |

## 9. Fase 1 y Fase 2

**Fase 1:** token estático de alta entropía + HTTPS + contexto ligado al
dispositivo + rotación + límite.

**Fase 2:** evaluar mTLS, HMAC de petición o tokens de corta duración con
refresco. No son necesarios para el prototipo, pero reducen el impacto de un
token robado.

## 10. Criterios de aceptación

1. Un token válido accede a `/api/robot/*`.
2. Sin token o con token inválido: `401`.
3. Dispositivo inactivo: `401` o `403`.
4. El token de un dispositivo no puede consultar el grupo o proyecto de otro:
   `403`.
5. Rotar el token invalida el anterior y habilita el nuevo.
6. El token no aparece en logs ni en respuestas.
7. `/api/robot/commands` rechaza acciones fuera de la lista blanca.
8. `/api/robot/ask` no acepta un `projectId` distinto al del dispositivo.
9. El límite por dispositivo devuelve `429`.
10. La petición queda registrada para auditoría sin datos personales.

## 11. Pruebas mínimas

- Token válido, inválido, vacío e inactivo.
- Token de un dispositivo contra el contexto de otro.
- Rotación de token.
- Acceso a rutas que no son de robot.
- Intento de cambiar `projectId` en el cuerpo.
- Verificar que el token no aparece en logs.
- Límite de peticiones.
- Acción fuera de la lista blanca.
