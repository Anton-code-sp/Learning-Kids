const express = require("express");
const { createTopic, getTopics, getTopicById, updateTopic, deleteTopic } = require("../controllers/topicController");
const { authorize, requirePersonOrService } = require("../middleware/auth");

const router = express.Router();

const canWrite = authorize("ADMIN", "TEACHER");

router.post("/", canWrite, createTopic);
router.get("/", requirePersonOrService, getTopics);
router.get("/:id", requirePersonOrService, getTopicById);
router.put("/:id", canWrite, updateTopic);
router.delete("/:id", canWrite, deleteTopic);

module.exports = router;
