# Glosario

## Términos de la Nueva Escuela Mexicana

- **Campo formativo:** organización curricular de la NEM. En el sistema es
  `EducationalField`. Los cuatro campos son Lenguajes; Saberes y Pensamiento
  Científico; Ética, Naturaleza y Sociedades; De lo Humano y lo Comunitario.
- **Proyecto:** unidad pedagógica que integra contenido, actividades y
  evaluación. En el sistema es `Project`.
- **Contenido / PDA:** tema o proceso de desarrollo de aprendizaje dentro del
  proyecto. En el sistema es `Topic`.
- **Eje articulador:** tema transversal del proyecto (inclusión, pensamiento
  crítico, interculturalidad, igualdad de género, vida saludable, lectura y
  escritura, artes). En Fase 1 es un campo opcional de texto.
- **Fase:** etapa educativa de la NEM. 6.º de primaria corresponde a Fase 5. No
  se almacena: se deriva del grado.
- **Evaluación formativa:** retroalimentación para mejorar el aprendizaje, no
  solo una calificación. En el sistema es `Feedback`.

## Términos del producto

- **Grupo:** aula o conjunto de estudiantes que comparten acceso. En el sistema
  es `Group`.
- **Membresía:** relación entre un estudiante y un grupo. En el sistema es
  `Membership`.
- **Asignación:** relación entre un proyecto y un grupo. En el sistema es
  `ProjectAssignment`.
- **Entrega:** respuesta de un estudiante a una actividad. En el sistema es
  `Submission`.
- **Retroalimentación:** comentario del docente sobre una entrega. En el sistema
  es `Feedback`.
- **Actividad:** conjunto de preguntas o tarea de un proyecto. En el sistema es
  `Activity`.
- **Material:** recurso del proyecto (texto, PDF). En el sistema es
  `EducationalResource`.
- **Conversación:** hilo de chat entre un estudiante y la IA. En el sistema es
  `Conversation`.
- **Mensaje:** intervención dentro de una conversación o hilo. En el sistema es
  `Message`.
- **Hilo directo:** conversación 1:1 entre estudiante y docente. En el sistema
  es `Thread`.
- **Contingencia:** respuesta obligatoria cuando la IA no encuentra evidencia en
  el material del docente.
- **Fuente:** material y tema que la IA usó para responder.
- **RAG:** recuperación de fragmentos del material antes de generar la respuesta.
- **Contrato:** especificación OpenAPI que define las rutas, tipos y errores.
- **PWA:** aplicación web progresiva, instalable desde el navegador y sin tienda
  de aplicaciones. En Fase 1 es la app del estudiante.

## Roles

- **ADMIN:** gestiona usuarios, docentes y grupos; supervisa el sistema. En
  Fase 1 no tiene interfaz web.
- **TEACHER:** diseña proyectos, administra sus grupos, califica y supervisa.
- **STUDENT:** consulta contenido, entrega actividades, recibe retroalimentación,
  usa el chat y mensajería.
- **Dispositivo robot:** identidad máquina con token; solo accede a
  `/api/robot/*`.
- **Servicio:** identidad máquina con API key; integraciones sistema a sistema.
