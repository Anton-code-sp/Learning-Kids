// Contenido del ejemplo para presentar la plataforma: una docente de 6° A con su
// proyecto "Cuidemos el agua", el material que subió, sus actividades y las
// entregas de sus alumnos. Todos los nombres son ficticios.

const TEACHER = { name: "Mtra. Laura Méndez", username: "maestra.laura" };
const GROUP = "6° A";

const STUDENTS = [
  ["Sofía Ramírez", "sofia.ramirez"],
  ["Diego Hernández", "diego.hernandez"],
  ["Valentina Cruz", "valentina.cruz"],
  ["Mateo López", "mateo.lopez"],
  ["Camila Torres", "camila.torres"],
  ["Santiago Morales", "santiago.morales"],
  ["Regina Flores", "regina.flores"],
  ["Emiliano Vargas", "emiliano.vargas"]
];

const FIELD = "Saberes y pensamiento científico";

const PROJECT = {
  name: "Cuidemos el agua",
  description: "Proyecto de aula: conocer el ciclo del agua, de dónde llega a nuestra comunidad y cómo cuidarla en casa y en la escuela.",
  grade: "6"
};

const TOPICS = [
  ["El ciclo del agua", "Evaporación, condensación, precipitación y escurrimiento."],
  ["Ahorro de agua en casa", "Acciones sencillas para no desperdiciarla."],
  ["El agua en mi comunidad", "De dónde llega el agua a la escuela y a dónde va después."]
];

// Material que la docente subió. El texto es lo que Louz lee para adaptarlo.
const MATERIAL = [
  {
    slug: "el-viaje-de-una-gota",
    title: "Lectura: El viaje de una gota",
    topic: "El ciclo del agua",
    summary: "Lectura de una página para leer en voz alta y comentar en grupo.",
    body: [
      "Gotita vivía en un lago. Una mañana, el Sol calentó tanto la superficie del agua que Gotita se volvió tan ligera que subió por el aire convertida en vapor. A ese paso se le llama evaporación.",
      "Mientras más alto subía, más frío hacía. El vapor se juntó con otras gotitas muy pequeñas y formaron una nube. Ese cambio de vapor a gotitas de agua se llama condensación.",
      "La nube se fue llenando y las gotas se hicieron pesadas. Entonces cayeron como lluvia sobre un cerro. Cuando el agua cae de las nubes, en forma de lluvia, granizo o nieve, se llama precipitación.",
      "Una parte del agua corrió por el suelo hasta un río y regresó al lago: eso es el escurrimiento. Otra parte se metió en la tierra y llegó a un pozo: eso es la infiltración. Las plantas también toman agua de la tierra y sueltan vapor por sus hojas (transpiración).",
      "Así, el agua de la Tierra es casi la misma desde hace millones de años: no se crea ni se acaba, solo cambia de lugar y de estado. Por eso, si la ensuciamos, el agua limpia disponible para beber se vuelve menos.",
      "Preguntas para comentar: ¿Qué paso del ciclo viste hoy camino a la escuela? ¿Por qué el Sol es tan importante en el ciclo? ¿Qué pasaría si el agua del lago estuviera sucia?"
    ].join("\n\n")
  },
  {
    slug: "diez-formas-de-ahorrar-agua",
    title: "Guía: 10 formas de ahorrar agua en casa",
    topic: "Ahorro de agua en casa",
    summary: "Guía práctica para revisar en clase y llevar a casa.",
    body: [
      "1. Cierra la llave mientras te cepillas los dientes: puedes ahorrar varios litros cada vez.",
      "2. Báñate en 5 minutos o menos y cierra la regadera mientras te enjabonas.",
      "3. Junta en una cubeta el agua fría que sale antes de que llegue la caliente y úsala para regar o limpiar.",
      "4. Avisa a un adulto si ves una llave o un tubo que gotea: una fuga pequeña desperdicia mucha agua al día.",
      "5. Riega las plantas temprano o al anochecer, cuando el Sol no evapora tan rápido el agua.",
      "6. Lava los trastes con la llave cerrada y enjuágalos todos juntos.",
      "7. Barre el patio en lugar de lavarlo con manguera.",
      "8. Reutiliza el agua de lavar verduras para regar.",
      "9. Usa la lavadora con carga completa.",
      "10. No tires basura ni aceite al drenaje: ensucia el agua y es difícil limpiarla.",
      "Reto de la semana: elige dos acciones, practícalas en casa y anota en tu cuaderno cuántas veces lo lograste."
    ].join("\n")
  },
  {
    slug: "de-donde-llega-el-agua",
    title: "Ficha: ¿De dónde llega el agua a mi escuela?",
    topic: "El agua en mi comunidad",
    summary: "Ficha de investigación para trabajar en equipos.",
    body: [
      "El agua que usamos en la escuela no aparece en la llave por arte de magia. En muchas comunidades se extrae de pozos (agua subterránea) o se toma de ríos y presas. Después se limpia en una planta potabilizadora y viaja por tuberías hasta un tinaco o una cisterna.",
      "Cuando el agua se va por el drenaje ya está sucia. Lo ideal es que llegue a una planta de tratamiento, donde se limpia antes de regresarla a un río o usarla para riego.",
      "Investiga en equipo: 1) ¿La escuela tiene tinaco, cisterna o ambos? 2) ¿Cuántas llaves y sanitarios hay? 3) ¿Hay alguna fuga? 4) ¿Quién se encarga de que llegue el agua? Pregunta al personal de la escuela.",
      "Producto: dibujen el camino del agua desde su origen hasta la escuela y de regreso, y propongan una acción para cuidarla en la escuela."
    ].join("\n\n")
  }
];

// Actividades. Cada pregunta: [texto, tipo, opciones, respuesta correcta].
const ACTIVITIES = [
  {
    name: "¿Qué sé del agua?",
    description: "Elige la respuesta correcta.",
    topic: "El ciclo del agua",
    questions: [
      ["¿Cómo se llama el paso del agua de líquido a vapor?", "MULTIPLE_CHOICE", ["Evaporación", "Condensación", "Precipitación"], "Evaporación"],
      ["La lluvia es una forma de precipitación.", "TRUE_FALSE", ["Verdadero", "Falso"], "Verdadero"],
      ["¿Qué acción ayuda a ahorrar agua?", "MULTIPLE_CHOICE", ["Dejar la llave abierta", "Cerrar la llave al cepillarse", "Lavar el patio con manguera"], "Cerrar la llave al cepillarse"]
    ]
  },
  {
    name: "Detectives del agua en casa",
    description: "Responde y cuéntanos qué hiciste en casa.",
    topic: "Ahorro de agua en casa",
    questions: [
      ["¿Cuándo conviene regar las plantas?", "MULTIPLE_CHOICE", ["Al mediodía", "Temprano o al anochecer", "Cuando hace más calor"], "Temprano o al anochecer"],
      ["Una llave que gotea no desperdicia agua.", "TRUE_FALSE", ["Verdadero", "Falso"], "Falso"],
      ["¿Qué dos acciones elegiste para ahorrar agua en casa y cómo te fue?", "OPEN", [], null]
    ]
  },
  {
    // Nadie la ha entregado: sirve para mostrar en vivo cómo entrega un alumno.
    name: "El camino del agua en mi escuela",
    description: "Usa la ficha de investigación de tu equipo.",
    topic: "El agua en mi comunidad",
    questions: [
      ["¿Dónde se limpia el agua antes de llegar a las casas y escuelas?", "MULTIPLE_CHOICE", ["En una planta potabilizadora", "En el tinaco", "En el drenaje"], "En una planta potabilizadora"],
      ["El agua que se va por el drenaje ya está limpia.", "TRUE_FALSE", ["Verdadero", "Falso"], "Falso"],
      ["Propón una acción para cuidar el agua en tu escuela.", "OPEN", [], null]
    ]
  }
];

// Entregas de los alumnos: usuario, actividad, respuestas (en orden) y hace cuántos días.
// Las abiertas quedan por revisar, como cuando el alumno entrega desde la app.
const SUBMISSIONS = [
  ["sofia.ramirez", 0, ["Evaporación", "Verdadero", "Cerrar la llave al cepillarse"], 4],
  ["diego.hernandez", 0, ["Condensación", "Verdadero", "Cerrar la llave al cepillarse"], 4],
  ["valentina.cruz", 0, ["Evaporación", "Verdadero", "Cerrar la llave al cepillarse"], 3],
  ["mateo.lopez", 0, ["Evaporación", "Falso", "Lavar el patio con manguera"], 3],
  ["camila.torres", 0, ["Evaporación", "Verdadero", "Cerrar la llave al cepillarse"], 3],
  ["santiago.morales", 0, ["Precipitación", "Verdadero", "Cerrar la llave al cepillarse"], 2],
  ["regina.flores", 0, ["Evaporación", "Verdadero", "Dejar la llave abierta"], 2],
  ["sofia.ramirez", 1, ["Temprano o al anochecer", "Falso", "Elegí cerrar la llave al cepillarme y bañarme en 5 minutos. Mi hermano me tomó el tiempo y lo logré 4 días."], 1],
  ["valentina.cruz", 1, ["Temprano o al anochecer", "Falso", "Junté el agua fría de la regadera en una cubeta y con ella regamos las plantas. También barrimos el patio."], 1],
  ["diego.hernandez", 1, ["Al mediodía", "Falso", "Le avisé a mi papá de una fuga en el baño y la arregló. También cerré la llave al lavar trastes."], 0],
  ["camila.torres", 1, ["Temprano o al anochecer", "Verdadero", "Lavamos la ropa con carga completa y reutilizamos el agua de las verduras."], 0]
];

// Entregas que la docente ya revisó: sus preguntas abiertas cuentan como correctas.
const REVIEWED = [["sofia.ramirez", 1]];

// Conversaciones de ejemplo con Louz, para que el historial no esté vacío.
// [usuario, ¿atada al proyecto?, hace cuántos días, [[quién, texto], ...]]
const CONVERSATIONS = [
  ["sofia.ramirez", false, 2, [
    ["user", "¿Por qué las nubes no se caen?"],
    ["assistant", "¡Buena pregunta! Las nubes están hechas de **gotitas de agua muy pequeñitas**, tan ligeras que el aire que sube las sostiene.\n\nCuando muchas gotitas se juntan y se hacen **pesadas**, el aire ya no puede sostenerlas y caen como lluvia. A eso le llamamos **precipitación**."],
    ["user", "¿Y entonces la lluvia regresa a la nube?"],
    ["assistant", "¡Sí, pero dando una vuelta! Así es el ciclo del agua:\n\n1. El Sol calienta el agua y sube como vapor (**evaporación**).\n2. El vapor se enfría y forma nubes (**condensación**).\n3. El agua cae como lluvia (**precipitación**).\n4. Corre por ríos o se mete en la tierra, y el ciclo vuelve a empezar.\n\nEl agua de la Tierra es casi la misma desde hace millones de años: solo cambia de lugar."]
  ]],
  ["maestra.laura", true, 1, [
    ["user", "Propón una actividad de 15 minutos para el salón sobre «Cuidemos el agua»"],
    ["assistant", "# Actividad: El viaje de Gotita en el salón\n\n**Duración:** 15 minutos\n**Material:** la lectura *El viaje de una gota* y 4 letreros\n\n1. **(3 min)** Pega en cada esquina un letrero: Evaporación, Condensación, Precipitación y Escurrimiento.\n2. **(5 min)** Lee en voz alta la lectura. Cuando se nombre un paso, los alumnos caminan a la esquina correcta.\n3. **(5 min)** En parejas, cada quien explica a su compañero un paso con sus palabras.\n4. **(2 min)** Cierre: ¿qué paso del ciclo vieron hoy camino a la escuela?\n\n**Para alumnos que leen con dificultad:** que sigan la lectura con los dibujos de los letreros."]
  ]]
];

// Alumna de muestra para presentar la vista del alumno.
const SHOWCASE_STUDENT = "sofia.ramirez";

module.exports = { CONVERSATIONS, REVIEWED, SHOWCASE_STUDENT, TEACHER, GROUP, STUDENTS, FIELD, PROJECT, TOPICS, MATERIAL, ACTIVITIES, SUBMISSIONS };
