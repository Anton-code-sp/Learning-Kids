const express = require("express");
const { createResult, getResults, getResultById, updateResult, deleteResult } = require("../controllers/resultController");
const { submitTest, getMyResults } = require("../controllers/studentResultController");
const { authorize } = require("../middleware/auth");

const router = express.Router();

const canManage = authorize("ADMIN", "TEACHER");

// El alumno entrega y consulta solo lo suyo; el personal administra todos los resultados.
router.post("/submit", authorize("STUDENT"), submitTest);
router.get("/mine", authorize("STUDENT"), getMyResults);
router.post("/", canManage, createResult);
router.get("/", canManage, getResults);
router.get("/:id", canManage, getResultById);
router.put("/:id", canManage, updateResult);
router.delete("/:id", canManage, deleteResult);

module.exports = router;
