# Learning Kids — Constitución del Proyecto

## 1. Propósito

Learning Kids es una plataforma educativa orientada a estudiantes de sexto
grado de primaria que permite consultar contenido proporcionado por docentes,
realizar actividades y recibir apoyo académico mediante inteligencia artificial.

La inteligencia artificial funcionará como un mecanismo de apoyo al aprendizaje
y no como sustituto del docente.

---

## 2. Principios fundamentales

### Principio I — Contenido controlado por el docente

Las respuestas de la inteligencia artificial deberán basarse prioritariamente
en el contenido académico proporcionado y autorizado por los docentes.

La IA no deberá considerarse una fuente educativa independiente.

Cuando la información necesaria no se encuentre disponible en el contenido
proporcionado, el sistema deberá indicarlo en lugar de presentar información
como si proviniera del material de clase.

### Principio II — Seguridad de menores

El sistema deberá considerar que sus usuarios principales son estudiantes
menores de edad.

No se deberán almacenar datos personales innecesarios.

La información de los estudiantes deberá estar protegida mediante mecanismos
de autenticación, autorización y control de acceso.

### Principio III — Separación de responsabilidades

El sistema deberá separar claramente las responsabilidades entre:

- Estudiante
- Docente
- Administrador

Cada usuario solamente podrá acceder a las funcionalidades y recursos
correspondientes a su rol.

### Principio IV — Supervisión docente

El docente deberá conservar el control sobre:

- Grupos
- Contenido académico
- Actividades
- Material educativo
- Información utilizada por la IA

La IA no deberá modificar contenido académico proporcionado por el docente
sin autorización.

### Principio V — Simplicidad para el estudiante

La interfaz destinada al estudiante deberá minimizar la complejidad
cognitiva y utilizar lenguaje apropiado para estudiantes de sexto grado.

### Principio VI — Trazabilidad

Las operaciones relevantes deberán poder rastrearse mediante registros del
sistema.

Las interacciones con la IA deberán conservar la información mínima necesaria
para permitir supervisión, análisis y mejora del sistema.

### Principio VII — Arquitectura mantenible

El sistema deberá utilizar una arquitectura modular que permita modificar
individualmente los componentes de:

- Aplicación móvil
- Aplicación/plataforma docente
- API
- Base de datos
- Servicio de inteligencia artificial

### Principio VIII — API como punto de integración

Las aplicaciones cliente no deberán acceder directamente a la base de datos.

Toda operación de negocio deberá realizarse mediante la API.

### Principio IX — Validación

Toda información recibida desde clientes externos deberá validarse antes de
procesarse o almacenarse.

La validación deberá realizarse también en el servidor, aunque exista
validación en el cliente.

### Principio X — Seguridad por defecto

Las funcionalidades deberán diseñarse considerando:

- Autenticación
- Autorización
- Validación de entradas
- Protección de credenciales
- Control de sesiones
- Protección de información personal
- Protección contra inyección
- Control de acceso a recursos

---

# 3. Arquitectura tecnológica

## 3.1 Aplicación del estudiante

Tecnología propuesta:

- React
- TypeScript
- Aplicación web progresiva (PWA)

Responsabilidades:

- Autenticación
- Visualización de contenido
- Consulta de actividades
- Entrega de actividades
- Comunicación con docentes
- Chat académico con IA
- Visualización de retroalimentación

La aplicación deberá ser instalable desde el navegador, funcionar en Android,
iOS y computadora, y no requerir tienda de aplicaciones. No deberá contener
lógica crítica de negocio que pueda ser manipulada desde el cliente.

> **Cambio registrado (2026-12-03).** La versión original proponía React
> Native. Por decisión del proyecto se adopta una PWA; el detalle está en
> `docs/decisiones/ADR-007-pwa-app-estudiante.md`.

---

## 3.2 Plataforma del docente

Tecnología propuesta:

- React
- TypeScript

Responsabilidades:

- Gestión de grupos
- Gestión de estudiantes
- Creación y administración de contenido
- Creación de actividades
- Consulta de interacciones
- Supervisión del uso de IA

---

## 3.3 Backend

Tecnología propuesta:

- Node.js
- TypeScript
- Express.js

La API será responsable de:

- Autenticación
- Autorización
- Reglas de negocio
- Gestión de usuarios
- Gestión de grupos
- Gestión de contenido
- Gestión de actividades
- Gestión de conversaciones
- Integración con el servicio de IA

---

## 3.4 Base de datos

Tecnología propuesta:

- MongoDB
- Mongoose (ODM)

El proyecto utilizará una base de datos documental. El proveedor de
alojamiento se definirá posteriormente, priorizando bajo costo y
herramientas gratuitas o educativas (MongoDB Atlas o una instancia local).

Justificación de la decisión documental:

- Los documentos del dominio (contenido, actividades, conversaciones)
  tienen estructura variable y se benefician de un esquema flexible.
- Las referencias entre entidades se modelan con ObjectId y se validan
  en la API y en el esquema de Mongoose.
- Las operaciones que requieren consistencia entre varios documentos
  (entregas y retroalimentación) se ejecutarán con transacciones.
- Permite consultas de supervisión y trazabilidad (Principio VI) y
  verificación de pertenencia de recursos (Sección 9).
- Tecnología libre, sin costo de licencia, alineada con las
  restricciones del proyecto.

La base de datos almacenará principalmente las siguientes entidades y
sus relaciones:

- Usuarios
- Roles
- Grupos
- Contenido
- Actividades
- Entregas
- Conversaciones
- Retroalimentación
- Configuración del sistema

Las credenciales y secretos de conexión nunca deberán almacenarse
directamente en el código fuente.

> **Cambio registrado (2026-12-01).** La versión original de esta
> sección proponía PostgreSQL. Por decisión del proyecto se adopta
> MongoDB; el detalle y las consecuencias están en
> `docs/decisiones/ADR-001-base-de-datos.md`.

---

## 3.5 Inteligencia artificial

La IA deberá consumirse mediante una API externa.

Tecnología inicial propuesta:

- API de OpenAI

La integración deberá realizarse exclusivamente desde el backend.

La aplicación móvil y la aplicación docente nunca deberán contener
directamente las claves de API del proveedor de IA.

---

# 4. Reglas de inteligencia artificial

La IA deberá cumplir las siguientes reglas:

1. Priorizar el contenido proporcionado por el docente.
2. Utilizar lenguaje apropiado para sexto grado.
3. Evitar respuestas que sustituyan la explicación del docente.
4. No proporcionar contenido inapropiado para menores.
5. Indicar cuando una respuesta no pueda determinarse con el material disponible.
6. Evitar presentar información inventada como un hecho.
7. No revelar información privada de otros estudiantes.
8. No permitir que un estudiante consulte información restringida de otro grupo.
9. Registrar las interacciones necesarias para supervisión.
10. Mantener separado el contenido académico de las instrucciones del usuario.

---

# 5. Autenticación y autorización

El sistema deberá utilizar autenticación basada en credenciales seguras.

Se deberán implementar:

- Hash seguro de contraseñas
- Tokens de acceso
- Renovación de sesión
- Control de roles
- Middleware de autorización
- Recuperación segura de contraseña

Roles iniciales:

### Estudiante

Puede:

- Consultar contenido autorizado
- Realizar actividades
- Consultar retroalimentación
- Utilizar el chat académico
- Comunicarse con su docente

### Docente

Puede:

- Crear grupos
- Administrar estudiantes de sus grupos
- Crear contenido
- Crear actividades
- Revisar entregas
- Supervisar interacciones académicas

### Administrador

Puede:

- Gestionar usuarios
- Gestionar docentes
- Gestionar grupos
- Supervisar el funcionamiento general

---

# 6. Protección de datos

El sistema deberá aplicar el principio de mínima recopilación de datos.

No deberán almacenarse datos personales que no sean necesarios para el
funcionamiento del sistema.

Los datos sensibles deberán contar con mecanismos adecuados de protección.

El sistema deberá contemplar las obligaciones aplicables a plataformas
utilizadas por menores de edad.

---

# 7. Reglas de desarrollo

Todo código deberá:

- Utilizar TypeScript en frontend y backend.
- Mantener separación entre presentación, lógica de negocio y acceso a datos.
- Utilizar variables de entorno para secretos.
- Evitar credenciales dentro del repositorio.
- Utilizar control de versiones mediante Git.
- Utilizar ramas para nuevas funcionalidades.
- Implementar validación de entradas.
- Manejar errores de manera controlada.
- Mantener documentación de endpoints.
- Implementar pruebas para funcionalidades críticas.

---

# 8. API

La API deberá utilizar una estructura REST.

Ejemplo:

GET    /api/groups
POST   /api/groups
GET    /api/groups/:id
PUT    /api/groups/:id
DELETE /api/groups/:id

Los endpoints deberán:

- Validar autenticación cuando corresponda.
- Validar autorización.
- Validar parámetros.
- Validar cuerpo de las solicitudes.
- Utilizar códigos HTTP apropiados.
- Evitar devolver información innecesaria.

---

# 9. Control de acceso

El acceso a los recursos deberá comprobar:

1. Identidad del usuario.
2. Rol del usuario.
3. Propiedad o pertenencia al recurso.

Ejemplo:

Un estudiante no podrá consultar únicamente porque esté autenticado:

/api/groups/123

También deberá comprobarse que el estudiante pertenece al grupo 123.

---

# 10. Manejo del contenido académico

El contenido proporcionado por los docentes deberá mantener una relación
con:

- Docente
- Grupo
- Asignatura
- Tema
- Actividad

Estas relaciones se modelarán mediante referencias (ObjectId) y
validación en la API y en los esquemas de Mongoose. Las operaciones que
afecten varias entidades a la vez se ejecutarán con transacciones para
mantener la integridad de las asociaciones.

La IA solamente deberá utilizar contenido al que el estudiante tenga acceso.

---

# 11. Reglas para las especificaciones

Cada nueva funcionalidad deberá generar:

1. Especificación
2. Plan técnico
3. Lista de tareas
4. Implementación
5. Pruebas

Ninguna funcionalidad deberá implementarse únicamente a partir de una
descripción informal.

---

# 12. Criterios de aceptación

Una funcionalidad será considerada terminada cuando:

- Cumpla la especificación.
- Cumpla las reglas de seguridad.
- Cumpla las reglas de autorización.
- Tenga validaciones.
- Maneje errores.
- Tenga pruebas correspondientes.
- No rompa funcionalidades existentes.

---

# 13. Restricciones

El proyecto se desarrolla como proyecto académico.

Las decisiones tecnológicas deberán priorizar:

1. Bajo costo.
2. Facilidad de desarrollo.
3. Mantenibilidad.
4. Seguridad.
5. Escalabilidad razonable.
6. Disponibilidad de herramientas gratuitas o educativas.

---

# 14. MVP

El MVP deberá priorizar:

1. Autenticación.
2. Gestión de grupos.
3. Gestión de contenido docente.
4. Actividades.
5. Consulta del contenido por estudiantes.
6. Chat académico basado en contenido docente.
7. Retroalimentación.
8. Comunicación básica estudiante-docente.

El robot inteligente deberá considerarse una funcionalidad independiente
hasta validar la viabilidad técnica del núcleo de software.