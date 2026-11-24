const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  username: { type: String, required: true, unique: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, required: true, enum: ["ADMIN", "TEACHER", "STUDENT"] },
  email: { type: String },
  registrationDate: { type: Date, default: Date.now },
  active: { type: Boolean, default: true }
});

// Hashea la contraseña al crear un usuario.
userSchema.pre("save", async function hashPassword() {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Hashea la contraseña si se actualiza mediante findOneAndUpdate.
userSchema.pre("findOneAndUpdate", async function hashUpdatedPassword() {
  const update = this.getUpdate() || {};
  const target = update.$set || update;

  if (typeof target.password === "string") {
    target.password = await bcrypt.hash(target.password, 10);
  }
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

// Nunca expone la contraseña en las respuestas JSON.
userSchema.set("toJSON", {
  transform(doc, ret) {
    delete ret.password;
    return ret;
  }
});

module.exports = mongoose.model("User", userSchema);
