# Especificación — Proyectos NEM

**Estado:** propuesta
**Fase:** 1
**Depende de:** modelo de datos y contrato
**Relacionado:** `docs/producto/alcance-fase-1.md` §4.2

## 1. Problema

El docente necesita diseñar un proyecto de la Nueva Escuela Mexicana y
reutilizarlo en uno o varios grupos, sin duplicar contenido.

## 2. Usuarios y permisos

- **Docente:** crea, edita, publica, archiva y asigna sus propios proyectos.
- **Alumno:** ve proyectos publicados y asignados a sus grupos.
- **Admin:** ve todos; en Fase 1 sin interfaz web.

## 3. Alcance

### Incluye

- Crear y editar proyecto.
- Campos: nombre, descripción, grado, campo formativo, eje articulador
  opcional, estado.
- Estados: `DRAFT`, `PUBLISHED`, `ARCHIVED`.
- Asignar un proyecto a uno o varios grupos del docente.
- Quitar una asignación.
- Listar proyectos del docente y proyectos del alumno.

### No incluye

- Proyectos con varios campos formativos.
- Ejes articuladores como entidad.
- Codiseño entre docentes.
- Versionado.
- Plantillas.

## 4. Requisitos funcionales

1. `POST /projects` crea un proyecto en `DRAFT` con el docente autenticado como
   autor.
2. `PUT /projects/:id` solo lo puede hacer el autor.
3. `POST /projects/:id/publish` exige al menos un tema y una actividad
   publicada; cambia a `PUBLISHED`.
4. `POST /projects/:id/archive` cambia a `ARCHIVED`; deja de ser visible para
   alumnos.
5. `POST /projects/:id/assignments` recibe `groupId`; valida que el grupo sea
   del docente y que el proyecto sea suyo.
6. `DELETE /projects/:id/assignments/:groupId` desactiva la asignación.
7. `GET /projects` devuelve:
   - al docente: sus proyectos;
   - al alumno: proyectos `PUBLISHED` asignados a sus grupos;
   - al admin: todos.
8. `GET /projects/:id` aplica la misma regla de acceso.

## 5. Reglas y validaciones

- `name` obligatorio, 3–120 caracteres.
- `grade` obligatorio; en Fase 1 "6".
- `educationalFieldId` debe existir y estar activo.
- `axis` opcional, máximo 120 caracteres.
- Un proyecto no puede asignarse dos veces al mismo grupo.
- Un docente no puede asignar un proyecto a un grupo ajeno.
- Un alumno no ve proyectos en `DRAFT` ni `ARCHIVED`.

## 6. Criterios de aceptación

1. El docente crea un proyecto y queda en `DRAFT`.
2. El docente agrega un tema y una actividad, publica y asigna al grupo 6.º A.
3. El alumno de 6.º A ve el proyecto.
4. El alumno de 6.º B no lo ve.
5. Otro docente no puede editarlo ni asignarlo.
6. Al archivar, el alumno deja de verlo.
7. La API devuelve `403` o `404` según corresponda, nunca el recurso ajeno.

## 7. Pruebas mínimas

- Crear proyecto válido e inválido.
- Publicar sin temas o sin actividad (error) y con ambos (éxito).
- Asignar a grupo propio y a grupo ajeno.
- Listar como docente, alumno del grupo, alumno de otro grupo y admin.
- Archivar y comprobar que desaparece para el alumno.

## 8. Riesgos y decisiones abiertas

- ¿Un proyecto puede tener más de un campo formativo? Fase 1: uno.
- ¿El docente puede compartir un proyecto con otro docente? Fase 2.
