const express = require("express");
const { createResult, getResults, getResultById, updateResult, deleteResult } = require("../controllers/resultController");
const { authorize, requirePerson } = require("../middleware/auth");

const router = express.Router();

const canManage = authorize("ADMIN", "TEACHER");

// Solo personas pueden registrar un resultado; solo el personal lo consulta y edita.
router.post("/", requirePerson, createResult);
router.get("/", canManage, getResults);
router.get("/:id", canManage, getResultById);
router.put("/:id", canManage, updateResult);
router.delete("/:id", canManage, deleteResult);

module.exports = router;
