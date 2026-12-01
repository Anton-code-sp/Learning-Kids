# Especificación — Mensajería básica

**Estado:** propuesta
**Fase:** 1
**Depende de:** grupos y contrato
**Relacionado:** `docs/producto/alcance-fase-1.md` §4.8

## 1. Problema

La constitución incluye la comunicación básica estudiante-docente. No es el
corazón académico, pero completa la relación del aula.

## 2. Usuarios y permisos

- **Alumno:** abre un hilo con el docente de su grupo y escribe.
- **Docente:** ve los hilos de sus grupos y responde.
- **Admin:** lee todo; sin interfaz web.

## 3. Alcance

### Incluye

- Hilo 1:1 entre alumno y docente.
- Mensajes de texto.
- Historial.
- Bandeja del docente por grupo.

### No incluye

- Chat grupal.
- Adjuntos.
- Notificaciones.
- Estado de leído.
- Moderación automática.
- Búsqueda.

## 4. Requisitos funcionales

1. `POST /threads` crea o devuelve el hilo entre el alumno y el docente de su
   grupo.
2. `GET /threads` lista los hilos del alumno o del docente.
3. `GET /threads/:id/messages` devuelve el historial a los participantes.
4. `POST /threads/:id/messages` envía un mensaje de texto.

## 5. Reglas y validaciones

- `content` obligatorio, 1–2000 caracteres.
- Solo los dos participantes leen y escriben.
- El alumno solo puede abrir hilo con el docente de un grupo al que pertenece.
- El docente solo ve hilos de sus grupos.
- Sin adjuntos en Fase 1.
- Sin notificaciones: el mensaje se ve al entrar.
- Un hilo por alumno, docente y grupo.

## 6. Criterios de aceptación

1. El alumno abre el hilo con su docente y envía un mensaje.
2. El docente lo ve en su bandeja y responde.
3. El alumno ve la respuesta al entrar.
4. Otro alumno no ve el hilo.
5. Otro docente no ve el hilo.
6. Un mensaje vacío devuelve `400`.

## 7. Pruebas mínimas

- Crear hilo como alumno del grupo y como alumno ajeno.
- Leer como participante y como ajeno.
- Enviar mensaje válido, vacío y demasiado largo.
- Verificar que no se aceptan adjuntos.

## 8. Riesgos y decisiones abiertas

- Es la primera pieza que se posterga si el núcleo académico se atrasa.
- ¿El docente puede iniciar el hilo? Fase 1: sí, con un alumno de su grupo.
