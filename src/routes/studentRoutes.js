const express = require("express");
const { createStudent, getStudents, getStudentById, updateStudent, deleteStudent } = require("../controllers/studentController");
const { authorize } = require("../middleware/auth");

const router = express.Router();

const staff = authorize("ADMIN", "TEACHER");

router.post("/", staff, createStudent);
router.get("/", staff, getStudents);
router.get("/:id", staff, getStudentById);
router.put("/:id", staff, updateStudent);
router.delete("/:id", staff, deleteStudent);

module.exports = router;
