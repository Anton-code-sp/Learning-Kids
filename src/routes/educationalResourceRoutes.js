const express = require("express");
const { createEducationalResource, getEducationalResources, getEducationalResourceById, updateEducationalResource, deleteEducationalResource } = require("../controllers/educationalResourceController");
const { authorize, requirePersonOrService } = require("../middleware/auth");

const router = express.Router();

const canWrite = authorize("ADMIN", "TEACHER");

router.post("/", canWrite, createEducationalResource);
router.get("/", requirePersonOrService, getEducationalResources);
router.get("/:id", requirePersonOrService, getEducationalResourceById);
router.put("/:id", canWrite, updateEducationalResource);
router.delete("/:id", canWrite, deleteEducationalResource);

module.exports = router;
