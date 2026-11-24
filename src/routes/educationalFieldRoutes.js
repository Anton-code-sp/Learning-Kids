const express = require("express");
const { createEducationalField, getEducationalFields, getEducationalFieldById, updateEducationalField, deleteEducationalField } = require("../controllers/educationalFieldController");
const { authorize, requirePersonOrService } = require("../middleware/auth");

const router = express.Router();

const canWrite = authorize("ADMIN", "TEACHER");

router.post("/", canWrite, createEducationalField);
router.get("/", requirePersonOrService, getEducationalFields);
router.get("/:id", requirePersonOrService, getEducationalFieldById);
router.put("/:id", canWrite, updateEducationalField);
router.delete("/:id", canWrite, deleteEducationalField);

module.exports = router;
