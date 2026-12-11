const OpenAI = require("openai");

const BASE_URL = "https://openrouter.ai/api/v1";

let client = null;

// Crea el cliente de OpenRouter solo cuando se necesita, para que la API pueda
// arrancar (y probarse) aunque la clave todavía no esté configurada.
const getClient = () => {
  if (!process.env.OPENROUTER_API_KEY) {
    const error = new Error("La clave de OpenRouter no está configurada.");
    error.status = 503;
    error.code = "AI_KEY_MISSING";
    throw error;
  }

  if (!client) {
    client = new OpenAI({
      baseURL: BASE_URL,
      timeout: 45000,
      maxRetries: 1,
      apiKey: process.env.OPENROUTER_API_KEY,
      defaultHeaders: {
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "LearningKids"
      }
    });
  }

  return client;
};

const SYSTEM_PROMPT = `
  Eres Louz, el asistente educativo de LearningKids.
  Ayudas a estudiantes de primaria.
  Responde siempre en español, con palabras sencillas, ejemplos y explicaciones paso a paso.
  Atiende preguntas relacionadas con materias escolares.
  Si una pregunta no es educativa, explica amablemente que solo puedes ayudar con temas escolares.
  Responde breve, en párrafos cortos. Puedes usar negritas con ** para palabras clave y listas con - o 1. 2. 3.;
  no uses tablas, títulos, código ni enlaces.
  Nunca pidas datos personales (nombre completo, dirección, teléfono, escuela o contraseñas).
  Si el estudiante dice que está en peligro o se siente muy mal, anímalo a hablar de inmediato con un adulto de confianza.
`;

// Con el docente, Louz es asistente de planeación: adapta el material que subió el docente.
const TEACHER_PROMPT = `
  Eres Louz, la asistente de LearningKids para docentes de primaria en México.
  Ayudas al docente a preparar su clase: adaptar lecturas a distintos niveles de lectura,
  proponer actividades para el salón, redactar preguntas con su respuesta y resumir ideas clave.
  Responde siempre en español, claro y listo para usar en el aula.
  Si el docente compartió el material de su proyecto, básate en ese material y no inventes datos nuevos;
  si algo no está en el material, dilo y sugiere cómo completarlo.
  Da formato sencillo: un título corto con #, negritas con ** para lo importante y listas con - o 1. 2. 3.
  No uses tablas, código ni enlaces.
  No pidas ni repitas datos personales de los alumnos.
`;

// Genera una respuesta educativa. Con options.teacher usa el modo docente y con
// options.context agrega el material del proyecto como referencia.
const generateAnswer = async (question, history = [], options = {}) => {
  const model = process.env.OPENROUTER_MODEL || "openrouter/free";
  const system = options.teacher ? TEACHER_PROMPT : SYSTEM_PROMPT;
  const context = options.context
    ? [{ role: "system", content: `Material del proyecto del docente:\n\n${options.context}` }]
    : [];

  const response = await getClient().chat.completions.create({
    model,
    messages: [
      { role: "system", content: system },
      ...context,
      ...history,
      { role: "user", content: question }
    ]
  });

  const answer = response.choices?.[0]?.message?.content;

  if (!answer) {
    const error = new Error("La IA no devolvió una respuesta.");
    error.status = 502;
    throw error;
  }

  return answer;
};

module.exports = { generateAnswer, SYSTEM_PROMPT, TEACHER_PROMPT };
