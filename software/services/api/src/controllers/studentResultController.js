const mongoose = require("mongoose");
const Project = require("../models/Project");
const Question = require("../models/Question");
const Result = require("../models/Result");
const Student = require("../models/Student");
const Test = require("../models/Test");

const normalize = (value) => String(value ?? "").trim().toLowerCase();

// El alumno entrega sus respuestas; la calificación se calcula aquí, no en el celular.
const submitTest = async (req, res, next) => {
  try {
    const { testId, answers } = req.body;
    if (typeof testId !== "string" || !mongoose.isValidObjectId(testId) || !Array.isArray(answers)) {
      return res.status(400).json({ message: "La entrega no es válida" });
    }

    const test = await Test.findById(testId);
    if (!test) return res.status(404).json({ message: "Actividad no encontrada" });

    const questions = await Question.find({ testId });
    const given = new Map(answers.map((item) => [String(item?.questionId), item?.answer]));
    if (!questions.length || questions.some((q) => !normalize(given.get(String(q._id))))) {
      return res.status(400).json({ message: "Responde todas las preguntas antes de entregar." });
    }

    let score = 0;
    let max = 0;
    let pendingReview = false;
    const graded = questions.map((q) => {
      const answer = String(given.get(String(q._id))).slice(0, 2000);
      // Las preguntas abiertas las revisa el docente: no bajan la calificación automática.
      if (q.type === "OPEN" || !q.correctAnswer) {
        pendingReview = true;
        return { questionId: q._id, answer, correct: false };
      }
      const correct = normalize(answer) === normalize(q.correctAnswer);
      max += q.points;
      if (correct) score += q.points;
      return { questionId: q._id, answer, correct };
    });

    let student = await Student.findOne({ userId: req.auth.userId });
    if (!student) {
      const project = await Project.findById(test.projectId);
      student = await Student.create({ userId: req.auth.userId, grade: project?.grade || "6" });
    }

    const attempt = (await Result.countDocuments({ studentId: student._id, testId })) + 1;
    const grade = max ? Math.round((score / max) * 100) / 10 : 0;
    const result = await Result.create({ studentId: student._id, testId, grade, attempt, answers: graded });
    await result.populate("testId");

    return res.status(201).json({
      message: "Entrega guardada",
      data: result,
      pendingReview,
      autoGraded: max > 0
    });
  } catch (error) {
    return next(error);
  }
};

const getMyResults = async (req, res, next) => {
  try {
    const ids = await Student.find({ userId: req.auth.userId }).distinct("_id");
    const data = await Result.find({ studentId: { $in: ids } }).sort({ date: -1 }).populate("testId");
    return res.status(200).json({ message: "Resultados obtenidos correctamente", data });
  } catch (error) {
    return next(error);
  }
};

module.exports = { submitTest, getMyResults };
