# Especificación — App estudiante (móvil)

**Estado:** propuesta
**Fase:** 1
**Depende de:** contrato, grupos, contenido, actividades, chat y mensajería
**Relacionado:** `Declaraciones.md` §3.1 y Principio V

## 1. Problema

El alumno necesita consultar el material, entregar actividades, ver su
retroalimentación y preguntar a la IA desde un teléfono, con lenguaje y
navegación simples.

## 2. Usuarios y permisos

- **Alumno:** todas las pantallas de sus grupos y proyectos.
- **Docente:** no usa esta app.
- **Admin:** no usa esta app.

## 3. Alcance

### Incluye

- Registro e inicio de sesión.
- Unirse a un grupo con código.
- Lista de proyectos asignados.
- Detalle del proyecto: temas y material.
- Lectura de texto y visualización de PDF.
- Actividad: responder y entregar.
- Resultado y retroalimentación.
- Chat con IA.
- Mensajería con el docente.

### No incluye

- Modo offline.
- Notificaciones push.
- Voz.
- Adjuntos.
- Descarga de PDF para compartir.
- Perfil social.
- Gamificación.

## 4. Pantallas y flujos

1. **Login / registro:** usuario y contraseña.
2. **Unirse a grupo:** código; error claro si no existe.
3. **Inicio:** proyectos asignados; estado vacío si no hay.
4. **Proyecto:** temas ordenados; material.
5. **Material:** texto o PDF; descarga autenticada.
6. **Actividad:** preguntas; enviar; confirmación.
7. **Resultado:** puntaje; pregunta abierta pendiente; retroalimentación.
8. **Chat:** conversación del proyecto; fuentes; contingencia.
9. **Mensajes:** hilo con el docente.

## 5. Reglas

- La app no contiene lógica crítica ni claves.
- Solo muestra proyectos de sus grupos.
- No muestra respuestas correctas antes de entregar.
- No muestra entregas ni conversaciones de otros alumnos.
- Lenguaje de sexto grado; frases cortas; sin tecnicismos.
- Maneja error de red sin bloquear la app.
- No recopila datos personales innecesarios.

## 6. Criterios de aceptación

1. El alumno se registra, se une con el código y ve su proyecto.
2. Lee el material y descarga el PDF.
3. Responde la actividad y ve su puntaje.
4. Ve la retroalimentación del docente.
5. Pregunta a la IA y ve la respuesta con fuentes o contingencia.
6. Envía un mensaje al docente y ve la respuesta.
7. No ve proyectos de otro grupo.
8. No ve respuestas correctas antes de entregar.

## 7. Pruebas mínimas

- Prueba de integración contra la API.
- Prueba manual en un dispositivo o emulador.
- Caso negativo: alumno de otro grupo.
- Caso de error de red.

## 8. Riesgos y decisiones abiertas

- ¿La app móvil se prueba en Android, iOS o ambos? Fase 1: Android; iOS si hay
  equipo.
- ¿El PDF se abre dentro de la app o en el navegador? Fase 1: dentro de la app
  con visor nativo.
