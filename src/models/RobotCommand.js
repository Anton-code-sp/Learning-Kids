const mongoose = require("mongoose");
const { ROBOT_ACTIONS } = require("../constants/robot");

const robotCommandSchema = new mongoose.Schema({
  deviceId: { type: String, required: true },
  action: { type: String, required: true, enum: ROBOT_ACTIONS },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("RobotCommand", robotCommandSchema);
