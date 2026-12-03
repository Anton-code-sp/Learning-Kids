# Especificación — Robot (pista paralela)

**Estado:** propuesta
**Fase:** 1, no criterio de cierre
**Depende de:** contrato de robot, modelo de datos y contenido
**Relacionado:** `Declaraciones.md` §14, `docs/decisiones/ADR-005-robot-en-paralelo.md`,
`docs/arquitectura/autenticacion-robot.md` y `docs/arquitectura/ia-harness.md`

## 1. Problema

El robot tiene electrónica y mecánica avanzadas, pero no firmware. La Fase 1
académica no debe esperar al robot; el robot debe probar su primer recorrido de
voz contra la API en banco.

Para esa prueba existe `robot/firmware-bench/`: un firmware de banco con token
fijo de desarrollo, sin provisión de `RobotDevice`, que valida Wi-Fi, micrófono,
API, STT, IA y TTS. No es el firmware de producción.

## 2. Alcance

### Incluye

- Proyecto PlatformIO para ESP32-S3.
- Conexión Wi-Fi y HTTPS.
- Captura y reproducción de audio por I2S.
- Pantalla TFT con estados simples.
- Lectura del mando RF y botón de respaldo.
- Sensor de distancia.
- Comandos de la lista blanca.
- Autenticación por dispositivo con contexto fijo de grupo y proyecto.
- Parada por obstáculo, pérdida de conexión o botón.
- Prueba de banco: pregunta oral → respuesta oral.

### No incluye

- Navegación autónoma.
- Cámara.
- Manipulación de objetos.
- Conversación continua.
- Robot en el aula como criterio de cierre.
- Modelo de IA en el dispositivo.
- Batería con autonomía medida.

## 3. Requisitos funcionales

1. El administrador registra el dispositivo en `RobotDevice` con `groupId` y
   `projectId`; el firmware solo guarda `deviceId` y token.
2. Se autentica con `x-device-token` por HTTPS; el contexto sale del dispositivo.
3. Captura audio al pulsar el mando o el botón.
4. Envía el audio a `/api/robot/ask`.
5. Reproduce el audio de respuesta.
6. Muestra en la pantalla los estados: espera, escuchando, procesando,
   respondiendo, error.
7. Ejecuta solo `AVANZAR`, `RETROCEDER`, `GIRAR_IZQUIERDA`,
   `GIRAR_DERECHA`, `SALUDAR`, `DETENER`.
8. Se detiene si el sensor detecta un obstáculo cercano.
9. Se detiene si pierde Wi-Fi o el backend no responde.
10. El botón de parada detiene los motores de inmediato.

## 4. Reglas de seguridad

- La IA nunca escribe GPIO ni envía instrucciones de bajo nivel.
- El firmware valida la acción contra la lista blanca.
- Una respuesta atrasada no ejecuta un movimiento fuera de contexto.
- Los motores no reciben corriente de la lógica.
- El robot no se usa con estudiantes hasta pasar la prueba de banco.
- El token no se comparte, no se guarda en el repositorio y no aparece en logs.
- El contexto del robot sale de `RobotDevice`; no se acepta uno distinto.
- Rotar el token invalida el anterior de inmediato.

## 5. Criterios de aceptación

1. En banco, el robot captura una pregunta y reproduce una respuesta de audio.
2. Una acción fuera de la lista blanca se rechaza.
3. El sensor detiene el robot antes de un obstáculo.
4. La pérdida de Wi-Fi detiene los motores.
5. El botón de parada detiene los motores.
6. La pantalla muestra los cinco estados.
7. El firmware no contiene claves de IA.
8. Un token inválido o un dispositivo inactivo devuelve `401` o `403`.
9. Un `projectId` distinto al del dispositivo devuelve `403`.
10. Rotar el token invalida el anterior.

## 6. Pruebas mínimas

- Prueba unitaria del parser de comandos.
- Prueba de integración contra un mock de `/api/robot/ask`.
- Prueba de banco con audio real.
- Prueba de parada por obstáculo y por pérdida de red.
- Prueba de autenticación: token válido, inválido, inactivo, rotado y contexto
  ajeno.
- Verificar que el token no aparece en logs.

## 7. Riesgos y decisiones abiertas

- El audio I2S puede requerir ajustes de reloj y buffers.
- La pantalla TFT consume pines y tiempo de dibujo; se actualiza por estados, no
  por frames.
- El mando RF tiene rebotes; se filtra por software.
- Pérdida o robo del robot: desactivar el dispositivo y rotar el token.
