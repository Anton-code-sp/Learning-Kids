const express = require("express");
const { createTutor, getTutors, getTutorById, updateTutor, deleteTutor } = require("../controllers/tutorController");
const { authorize } = require("../middleware/auth");

const router = express.Router();

const staff = authorize("ADMIN", "TEACHER");

router.post("/", staff, createTutor);
router.get("/", staff, getTutors);
router.get("/:id", staff, getTutorById);
router.put("/:id", staff, updateTutor);
router.delete("/:id", staff, deleteTutor);

module.exports = router;
