const express = require("express");
const { postCommand, getState } = require("../controllers/robotController");
const { requireDevice } = require("../middleware/auth");

const router = express.Router();

// Solo dispositivos robot con token válido.
router.use(requireDevice);

router.post("/commands", postCommand);
router.get("/state", getState);

module.exports = router;
