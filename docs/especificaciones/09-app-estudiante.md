# Especificación — App estudiante (PWA)

**Estado:** propuesta
**Fase:** 1
**Depende de:** contrato, grupos, contenido, actividades, chat y mensajería
**Relacionado:** `Declaraciones.md` §3.1, Principio V y
`docs/decisiones/ADR-007-pwa-app-estudiante.md`

## 1. Problema

El alumno necesita consultar el material, entregar actividades, ver su
retroalimentación y preguntar a la IA desde un teléfono, con lenguaje y
navegación simples, sin instalar una app de tienda ni depender de una
computadora.

## 2. Usuarios y permisos

- **Alumno:** todas las pantallas de sus grupos y proyectos.
- **Docente:** no usa esta app.
- **Admin:** no usa esta app.

## 3. Alcance

### Incluye

- PWA instalable desde el navegador.
- Manifest, iconos y service worker para el shell.
- Funcionamiento en Android, iOS y navegador de escritorio.
- Registro e inicio de sesión.
- Unirse a un grupo con código.
- Lista de proyectos asignados.
- Detalle del proyecto: temas y material.
- Lectura de texto y visualización de PDF en el navegador.
- Actividad: responder y entregar.
- Resultado y retroalimentación.
- Chat con IA.
- Mensajería con el docente.
- Manejo de errores de red.

### No incluye

- Funcionamiento offline del contenido o de las entregas.
- Notificaciones push.
- Voz.
- Adjuntos.
- Acceso a cámara, Bluetooth, NFC o sensores.
- Publicación en Google Play o App Store.
- Gamificación.
- Perfil social.

## 4. Pantallas y flujos

1. **Instalación:** el navegador ofrece instalar la PWA; en iOS se agrega a la
   pantalla de inicio desde Safari.
2. **Login / registro:** usuario y contraseña.
3. **Unirse a grupo:** código; error claro si no existe.
4. **Inicio:** proyectos asignados; estado vacío si no hay.
5. **Proyecto:** temas ordenados; material.
6. **Material:** texto o PDF; descarga autenticada.
7. **Actividad:** preguntas; enviar; confirmación.
8. **Resultado:** puntaje; pregunta abierta pendiente; retroalimentación.
9. **Chat:** conversación del proyecto; fuentes; contingencia.
10. **Mensajes:** hilo con el docente.

## 5. Reglas

- La app no contiene lógica crítica ni claves.
- Consume solo el contrato OpenAPI.
- Solo muestra proyectos de sus grupos.
- No muestra respuestas correctas antes de entregar.
- No muestra entregas ni conversaciones de otros alumnos.
- Lenguaje de sexto grado; frases cortas; sin tecnicismos.
- Maneja error de red sin bloquear la app.
- No recopila datos personales innecesarios.
- La autenticación usa cookies `httpOnly` o un mecanismo equivalente; no se
  guardan credenciales en texto plano.
- El service worker no cachea respuestas privadas de la API.
- La app debe seguir funcionando en el navegador aunque no se instale.

## 6. Criterios de aceptación

1. La PWA tiene manifest válido, iconos y service worker; Lighthouse la marca
   como instalable.
2. Se instala en Android y se abre desde la pantalla de inicio.
3. En iOS se agrega a la pantalla de inicio desde Safari y abre correctamente.
4. El alumno se registra, se une con el código y ve su proyecto.
5. Lee el material y abre el PDF.
6. Responde la actividad y ve su puntaje.
7. Ve la retroalimentación del docente.
8. Pregunta a la IA y ve la respuesta con fuentes o contingencia.
9. Envía un mensaje al docente y ve la respuesta.
10. No ve proyectos de otro grupo.
11. No ve respuestas correctas antes de entregar.
12. Si pierde la red, ve un mensaje claro y puede reintentar.

## 7. Pruebas mínimas

- Lighthouse: instalable, manifest, service worker.
- Prueba manual en Android Chrome y iOS Safari.
- Prueba de integración contra la API.
- Caso negativo: alumno de otro grupo.
- Caso de error de red.
- Verificar que el service worker no cachea respuestas privadas.

## 8. Riesgos y decisiones abiertas

- En iOS la instalación es manual; se necesitan instrucciones visuales.
- El service worker puede servir una versión vieja; se define estrategia de
  actualización.
- El visor de PDF depende del navegador; se prueba en Android e iOS.
- El tamaño del bundle afecta teléfonos de gama baja; se mide.
- ¿Se usa `vite-plugin-pwa` o Workbox directo? Se decide en el plan técnico.
- ¿La app del docente comparte componentes con la del alumno? Se busca que sí,
  sin acoplar la lógica.
