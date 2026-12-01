const express = require("express");
const { createUser, getUsers, getUserById, updateUser, deleteUser } = require("../controllers/userController");
const { authorize } = require("../middleware/auth");

const router = express.Router();

const onlyAdmin = authorize("ADMIN");

router.post("/", onlyAdmin, createUser);
router.get("/", onlyAdmin, getUsers);
router.get("/:id", onlyAdmin, getUserById);
router.put("/:id", onlyAdmin, updateUser);
router.delete("/:id", onlyAdmin, deleteUser);

module.exports = router;
