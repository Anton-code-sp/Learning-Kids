# Especificación — Grupos y pertenencia

**Estado:** propuesta
**Fase:** 1
**Depende de:** proyectos NEM y contrato
**Relacionado:** `docs/producto/roles-y-permisos.md`

## 1. Problema

La constitución exige que el docente controle sus grupos y que un alumno no
pueda ver recursos de otro grupo. Hoy el grupo es solo un texto en el alumno y
no existe verificación de pertenencia.

## 2. Usuarios y permisos

- **Docente:** crea y administra sus grupos; genera el código de unión.
- **Alumno:** se une con el código; ve su grupo y sus proyectos.
- **Admin:** ve y administra todos los grupos; en Fase 1 sin interfaz web.

## 3. Alcance

### Incluye

- Crear, editar y archivar grupos.
- Código de unión único y regenerable.
- Agregar y quitar alumnos.
- Unirse con código.
- Membresía activa/inactiva.
- Aislamiento por grupo.

### No incluye

- Co-docentes.
- Multi-escuela.
- Invitaciones por correo.
- Grupos de trabajo dentro del aula.
- Cambio masivo de alumnos.

## 4. Requisitos funcionales

1. `POST /groups` crea un grupo con `teacherId` del docente autenticado y un
   `joinCode` único. Si lo crea un admin, debe indicar el `teacherId` de un
   docente activo.
2. `GET /groups` devuelve los grupos del docente; el alumno ve los suyos.
3. `POST /groups/join` recibe `joinCode`; crea una `Membership` activa para el
   alumno autenticado.
4. `POST /groups/:id/members` agrega un alumno por `userId` o `username`.
5. `DELETE /groups/:id/members/:userId` desactiva la membresía.
6. `GET /groups/:id/members` lista alumnos del grupo; solo el docente del grupo.
7. `POST /groups/:id/rotate-code` regenera el código; solo el docente.

## 5. Reglas y validaciones

- `name` obligatorio, 2–60 caracteres.
- `grade` obligatorio.
- `joinCode` de 6 a 8 caracteres alfanuméricos, único y no adivinable.
- Un alumno no puede tener dos membresías activas en el mismo grupo.
- Un docente no puede ver ni modificar grupos ajenos.
- Un alumno no puede agregar ni quitar miembros.
- Al desactivar una membresía, el alumno deja de ver los proyectos del grupo.
- El código no se muestra a alumnos que no son miembros.

## 6. Criterios de aceptación

1. El docente crea el grupo 6.º A y obtiene un código.
2. El alumno se une y ve el grupo.
3. El mismo alumno intenta unirse de nuevo: `409`.
4. Un alumno con código inválido: `404`.
5. El docente de otro grupo no ve los miembros de 6.º A.
6. El alumno de 6.º A no ve el contenido de 6.º B.
7. Al quitar al alumno, deja de ver el contenido.

## 7. Pruebas mínimas

- Crear grupo y validar código único.
- Unirse con código válido, inválido, repetido y grupo inactivo.
- Listar miembros como docente propio y ajeno.
- Quitar miembro y comprobar pérdida de acceso.
- Regenerar código e invalidar el anterior.

## 8. Riesgos y decisiones abiertas

- ¿Un alumno puede estar en varios grupos? El modelo lo permite; la interfaz
  muestra todos. Confirmar si se restringe a uno.
- ¿El código caduca? Fase 1: no; se regenera manualmente.
