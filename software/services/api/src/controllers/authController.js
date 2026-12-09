const { safeEqual } = require("../config/credentials");
const User = require("../models/User");
const authService = require("../services/auth.services");

const REGISTER_ROLES = ["STUDENT", "TEACHER"];

const handleAuthError = (res, error, action) => {
  if (error.code === 11000) {
    return res.status(400).json({ message: "El nombre de usuario ya existe" });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      message: "Los datos enviados no son válidos",
      error: error.message
    });
  }

  if (error.status === 401) {
    return res.status(401).json({ message: "Credenciales incorrectas" });
  }

  if (error.status === 503) {
    return res.status(503).json({ message: error.message });
  }

  console.error("Error de autenticación:", error.message);
  return res.status(500).json({ message: "Error al " + action + " la cuenta" });
};

const register = async (req, res) => {
  try {
    const { name, username, password, role = "STUDENT", email, teacherCode } = req.body;

    if (!name || !username || !password) {
      return res.status(400).json({
        message: "Nombre, usuario y contraseña son obligatorios"
      });
    }

    if (!REGISTER_ROLES.includes(role)) {
      return res.status(400).json({
        message: "Rol no permitido en el registro"
      });
    }

    // Con la app pública, solo quien tenga el código de la escuela puede ser docente.
    const requiredCode = process.env.TEACHER_REGISTRATION_CODE;
    if (role === "TEACHER" && (requiredCode || process.env.NODE_ENV === "production")) {
      if (!requiredCode || !safeEqual(teacherCode || "", requiredCode)) {
        return res.status(403).json({ message: "El código de docente no es correcto" });
      }
    }

    const { user, token } = await authService.register({
      name,
      username,
      password,
      role,
      email
    });

    return res.status(201).json({
      message: "Cuenta creada correctamente",
      data: { user, token }
    });
  } catch (error) {
    return handleAuthError(res, error, "crear");
  }
};

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (typeof username !== "string" || typeof password !== "string" || !username || !password) {
      return res.status(400).json({
        message: "Usuario y contraseña son obligatorios"
      });
    }

    const { user, token } = await authService.login(username, password);

    return res.status(200).json({
      message: "Sesión iniciada correctamente",
      data: { user, token }
    });
  } catch (error) {
    return handleAuthError(res, error, "iniciar sesión en");
  }
};

const me = async (req, res) => {
  try {
    const user = await User.findById(req.auth.userId);

    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    return res.status(200).json({
      message: "Perfil obtenido correctamente",
      data: user
    });
  } catch (error) {
    return handleAuthError(res, error, "obtener");
  }
};

module.exports = { register, login, me };
