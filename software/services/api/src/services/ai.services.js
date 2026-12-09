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
  Responde breve, en texto sencillo y sin usar tablas ni formato Markdown.
  Nunca pidas datos personales (nombre completo, dirección, teléfono, escuela o contraseñas).
  Si el estudiante dice que está en peligro o se siente muy mal, anímalo a hablar de inmediato con un adulto de confianza.
`;

// Genera una respuesta educativa a partir de la pregunta del estudiante.
const generateAnswer = async (question, history = []) => {
  const model = process.env.OPENROUTER_MODEL || "openrouter/free";

  const response = await getClient().chat.completions.create({
    model,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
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

module.exports = { generateAnswer, SYSTEM_PROMPT };
