const express = require("express");
const { createProject, getProjects, getProjectById, updateProject, deleteProject } = require("../controllers/projectController");
const { authorize, requirePersonOrService } = require("../middleware/auth");

const router = express.Router();

const canWrite = authorize("ADMIN", "TEACHER");

router.post("/", canWrite, createProject);
router.get("/", requirePersonOrService, getProjects);
router.get("/:id", requirePersonOrService, getProjectById);
router.put("/:id", canWrite, updateProject);
router.delete("/:id", canWrite, deleteProject);

module.exports = router;
