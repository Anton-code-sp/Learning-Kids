const jwt = require("jsonwebtoken");
const User = require("../models/User");

const getSecret = () => {
  if (!process.env.JWT_SECRET) {
    const error = new Error("JWT_SECRET no está configurado.");
    error.status = 503;
    throw error;
  }

  return process.env.JWT_SECRET;
};

const signToken = (user) =>
  jwt.sign(
    { sub: user._id.toString(), role: user.role, type: "user" },
    getSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
  );

const register = async (data) => {
  const user = await User.create(data);
  return { user: user.toJSON(), token: signToken(user) };
};

const invalidCredentials = () => {
  const error = new Error("Credenciales incorrectas");
  error.status = 401;
  return error;
};

const login = async (username, password) => {
  const user = await User.findOne({ username }).select("+password");

  if (!user) throw invalidCredentials();

  const matches = await user.comparePassword(password);

  if (!matches) throw invalidCredentials();

  return { user: user.toJSON(), token: signToken(user) };
};

const verifyToken = (token) => jwt.verify(token, getSecret());

module.exports = { register, login, verifyToken, signToken };
