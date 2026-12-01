# Especificación — Contenido del proyecto

**Estado:** propuesta
**Fase:** 1
**Depende de:** proyectos NEM, grupos y contrato
**Relacionado:** `docs/producto/alcance-fase-1.md` §4.4

## 1. Problema

El docente necesita publicar material de su proyecto y el alumno debe ver solo
lo que corresponde a su grupo. La IA necesita texto extraído para fundamentar
sus respuestas.

## 2. Usuarios y permisos

- **Docente:** crea temas y material en sus proyectos; publica.
- **Alumno:** lee material publicado de proyectos asignados a su grupo.
- **Admin:** ve todo; sin interfaz web.

## 3. Alcance

### Incluye

- Temas ordenados dentro del proyecto.
- Material de tipo `TEXT` y `PDF`.
- Estado `DRAFT` / `PUBLISHED`.
- Extracción de texto de PDF para RAG.
- Descarga autenticada del PDF.
- Validación de tipo, tamaño y nombre.

### No incluye

- DOCX, PPTX, imágenes y video.
- PDF escaneado sin texto seleccionable.
- Texto enriquecido.
- Versiones.
- Etiquetas.
- Búsqueda avanzada.

## 4. Requisitos funcionales

1. `POST /projects/:id/topics` crea un tema con orden.
2. `GET /projects/:id/topics` lista temas del proyecto para autor y alumnos
   asignados.
3. `POST /projects/:id/resources` crea material de texto o sube un PDF.
4. `PUT /resources/:id` edita título, descripción, tema o estado.
5. `POST /resources/:id/publish` publica; `POST /resources/:id/unpublish`
   vuelve a borrador.
6. `GET /resources/:id/file` descarga el PDF con token y pertenencia.
7. Al subir un PDF, el servidor extrae el texto y lo guarda en
   `extractedText`.

## 5. Reglas y validaciones

- `title` obligatorio, 3–150 caracteres.
- `TEXT` exige `content` no vacío.
- `PDF` exige archivo; máximo 10 MB; MIME `application/pdf`.
- Nombre de archivo saneado; nunca se usa la ruta del cliente.
- El archivo se guarda con nombre aleatorio fuera del árbol público.
- La descarga exige autenticación y pertenencia; no hay URL pública.
- Un alumno no ve material en `DRAFT`.
- Un alumno no ve material de un proyecto no asignado.
- Si el PDF no tiene texto extraíble, se rechaza con un mensaje claro.
- El texto extraído se limpia y se trocea para RAG.

## 6. Criterios de aceptación

1. El docente crea un tema y un material de texto, lo publica y lo ve el alumno
   del grupo.
2. El docente sube un PDF con texto, se extrae y el alumno lo descarga.
3. Un PDF escaneado se rechaza con mensaje.
4. Un archivo de más de 10 MB se rechaza.
5. Un alumno de otro grupo no ve ni descarga el material.
6. Un alumno no ve material en borrador.
7. La IA recupera fragmentos del material publicado.

## 7. Pruebas mínimas

- Crear texto válido e inválido.
- Subir PDF válido, PDF escaneado, archivo no PDF y archivo grande.
- Descargar como alumno del grupo, alumno ajeno y sin token.
- Verificar que el archivo no es accesible por URL estática.
- Verificar extracción y fragmentación.

## 8. Riesgos y decisiones abiertas

- ¿Se permite `LINK` en Fase 1? Recomendación: no; solo texto y PDF.
- ¿Dónde se almacenan los archivos? Fase 1: disco local del API, con ruta
  configurable.
- ¿Qué pasa si la extracción falla? Se rechaza el PDF y se pide uno con texto.
