# Roles y permisos

## Matriz de acceso

| Recurso / acción | ADMIN | TEACHER | STUDENT |
|---|---|---|---|
| Usuarios | CRUD | Su perfil | Su perfil |
| Campos formativos | CRUD | Leer | Leer |
| Grupos | CRUD | Sus grupos (CRUD) | Sus grupos (leer) |
| Membresías | CRUD | Sus grupos (CRUD) | Su membresía (leer) |
| Proyectos | Leer | Sus proyectos (CRUD) | Asignados y publicados (leer) |
| Asignaciones | Leer | Sus proyectos a sus grupos | Las de sus grupos (leer) |
| Temas | Leer | Sus proyectos (CRUD) | Asignados (leer) |
| Material | Leer | Sus proyectos (CRUD) | Publicado y asignado (leer) |
| Actividades | Leer | Sus proyectos (CRUD) | Publicadas y asignadas (leer) |
| Preguntas | Leer | Sus actividades (CRUD) | Sin respuestas correctas antes de entregar |
| Entregas | Leer | Las de sus grupos | Las propias |
| Retroalimentación | Leer | Las de sus grupos (CRUD) | La propia (leer) |
| Conversaciones IA | Leer | Las de sus grupos (leer) | Las propias |
| Mensajes directos | Leer | Sus hilos | Sus hilos |
| Dispositivos robot | CRUD | — | — |
| Comandos de robot | Leer | — | — |

## Invariantes de acceso

1. El registro público solo crea alumnos. Los docentes los crea un administrador
   o la semilla; el registro nunca acepta `TEACHER` ni `ADMIN`.
2. Estar autenticado no da acceso a un recurso. Hay que comprobar rol y
   pertenencia.
3. Un estudiante solo ve un proyecto si:
   - el proyecto está `PUBLISHED`;
   - existe una `ProjectAssignment` activa a un grupo;
   - el estudiante tiene una `Membership` activa en ese grupo.
4. Un docente solo ve y modifica:
   - grupos donde `group.teacherId` es su id;
   - proyectos donde `project.teacherId` es su id;
   - entregas y conversaciones de sus grupos.
5. Un docente solo puede asignar sus proyectos a sus grupos.
6. Un estudiante no ve las respuestas correctas antes de entregar.
7. Un estudiante no ve entregas, retroalimentación ni conversaciones de otros.
8. Un administrador lee todo, pero en Fase 1 solo escribe usuarios, campos
   formativos, grupos y membresías. No crea proyectos ni califica, y no tiene
   interfaz web.
9. El robot solo accede a `/api/robot/*` y a un contexto de grupo/proyecto
   autorizado para su token.
10. El contexto del robot sale de `RobotDevice`; no se acepta un `projectId` o
    `groupId` distinto al del dispositivo.

## Respuestas de error

| Situación | Código |
|---|---|
| Sin credenciales | `401` |
| Credencial inválida o expirada | `401` |
| Rol insuficiente | `403` |
| Recurso de otro grupo u otro docente | `403` o `404` según el caso |
| Recurso inexistente | `404` |
| Datos inválidos | `400` |
| Conflicto de unicidad | `409` |
