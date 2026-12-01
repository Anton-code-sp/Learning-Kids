const express = require("express");
const { postCommand, getState, askRobot } = require("../controllers/robotController");
const { uploadAudio } = require("../middleware/upload");
const { requireDevice } = require("../middleware/auth");

const router = express.Router();

// Solo dispositivos robot con token válido.
router.use(requireDevice);

router.post("/commands", postCommand);
router.get("/state", getState);
router.post("/ask", uploadAudio, askRobot);

module.exports = router;
