const express = require("express");
const { createQuestion, getQuestions, getQuestionById, updateQuestion, deleteQuestion } = require("../controllers/questionController");
const { authorize, requirePersonOrService } = require("../middleware/auth");

const router = express.Router();

const canWrite = authorize("ADMIN", "TEACHER");

router.post("/", canWrite, createQuestion);
router.get("/", requirePersonOrService, getQuestions);
router.get("/:id", requirePersonOrService, getQuestionById);
router.put("/:id", canWrite, updateQuestion);
router.delete("/:id", canWrite, deleteQuestion);

module.exports = router;
