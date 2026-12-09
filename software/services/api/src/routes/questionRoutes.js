const express = require("express");
const { createQuestion, getQuestions, getQuestionById, updateQuestion, deleteQuestion } = require("../controllers/questionController");
const { authorize, requirePersonOrService } = require("../middleware/auth");

const router = express.Router();

const canWrite = authorize("ADMIN", "TEACHER");

// Los alumnos reciben las preguntas sin la respuesta correcta.
const hideAnswers = (req, res, next) => {
  if (req.auth.type === "user" && req.auth.role !== "STUDENT") return next();
  const send = res.json.bind(res);
  const strip = (doc) => {
    const { correctAnswer, ...rest } = doc.toJSON();
    return rest;
  };
  res.json = (body) => {
    if (!body?.data) return send(body);
    const { data } = body;
    return send({ ...body, data: Array.isArray(data) ? data.map(strip) : strip(data) });
  };
  return next();
};

router.post("/", canWrite, createQuestion);
router.get("/", requirePersonOrService, hideAnswers, getQuestions);
router.get("/:id", requirePersonOrService, hideAnswers, getQuestionById);
router.put("/:id", canWrite, updateQuestion);
router.delete("/:id", canWrite, deleteQuestion);

module.exports = router;
