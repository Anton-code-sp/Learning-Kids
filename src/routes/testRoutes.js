const express = require("express");
const { createTest, getTests, getTestById, updateTest, deleteTest } = require("../controllers/testController");
const { authorize, requirePersonOrService } = require("../middleware/auth");

const router = express.Router();

const canWrite = authorize("ADMIN", "TEACHER");

router.post("/", canWrite, createTest);
router.get("/", requirePersonOrService, getTests);
router.get("/:id", requirePersonOrService, getTestById);
router.put("/:id", canWrite, updateTest);
router.delete("/:id", canWrite, deleteTest);

module.exports = router;
