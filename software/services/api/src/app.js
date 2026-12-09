const path = require("path");
const express = require("express");
const morgan = require("morgan");
const corsMiddleware = require("./config/cors");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const { authenticate } = require("./middleware/auth");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const studentRoutes = require("./routes/studentRoutes");
const tutorRoutes = require("./routes/tutorRoutes");
const educationalFieldRoutes = require("./routes/educationalFieldRoutes");
const projectRoutes = require("./routes/projectRoutes");
const topicRoutes = require("./routes/topicRoutes");
const educationalResourceRoutes = require("./routes/educationalResourceRoutes");
const testRoutes = require("./routes/testRoutes");
const questionRoutes = require("./routes/questionRoutes");
const resultRoutes = require("./routes/resultRoutes");
const chatRoutes = require("./routes/chatRoutes");
const chatMessageRoutes = require("./routes/chatMessageRoutes");
const robotRoutes = require("./routes/robotRoutes");
const mountWebApps = require("./config/webApps");

const app = express();

app.use(corsMiddleware);
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  return res.status(200).json({ message: "API LearningKids disponible" });
});

app.use("/api/auth", authRoutes);

// Rutas protegidas: requieren credencial válida (JWT, API key o token de robot).
const protectedPrefixes = [
  "/api/users",
  "/api/students",
  "/api/tutors",
  "/api/educational-fields",
  "/api/projects",
  "/api/topics",
  "/api/educational-resources",
  "/api/tests",
  "/api/questions",
  "/api/results",
  "/api/chats",
  "/api/chat-messages",
  "/api/robot"
];
app.use(protectedPrefixes, authenticate);

app.use("/api/users", userRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/tutors", tutorRoutes);
app.use("/api/educational-fields", educationalFieldRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/topics", topicRoutes);
app.use("/api/educational-resources", educationalResourceRoutes);
app.use("/api/tests", testRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/results", resultRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/chat-messages", chatMessageRoutes);
app.use("/api/robot", robotRoutes);

// Vistas EJS (renderizado en el servidor). Copia del diseño de la consola;
// el original estático sigue en /consola.
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.get("/consola/diseno", (req, res) => {
  return res.render("diseno", {
    titulo: "Learning Kids | Consola",
    anio: new Date().getFullYear(),
    puntos: [
      { icono: "bi-shield-check", texto: "Acceso seguro para tu equipo" },
      { icono: "bi-collection", texto: "Todo el contenido educativo en un solo lugar" },
      { icono: "bi-graph-up-arrow", texto: "Seguimiento claro del aprendizaje" }
    ]
  });
});

mountWebApps(app);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
