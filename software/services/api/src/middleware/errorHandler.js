// Responde 404 en JSON para cualquier ruta no registrada.
const notFound = (req, res) => {
  return res.status(404).json({ message: "Ruta no encontrada" });
};

// Manejo centralizado de errores: normaliza la respuesta en JSON.
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      message: "El cuerpo de la petición no es un JSON válido."
    });
  }

  if (err.type === "entity.too.large") {
    return res.status(413).json({
      message: "El cuerpo de la petición es demasiado grande."
    });
  }

  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
      message: "El archivo es demasiado grande."
    });
  }

  if (err.code === "LIMIT_UNEXPECTED_FILE") {
    return res.status(400).json({
      message: "Campo de archivo no esperado."
    });
  }

  if (
    err.name === "ValidationError" ||
    err.name === "CastError" ||
    err.code === 11000
  ) {
    return res.status(400).json({
      message: "Los datos enviados no son válidos",
      error: err.message
    });
  }

  const status = err.status || err.statusCode || 500;

  if (status >= 500) {
    console.error("Error no controlado:", err);
  }

  return res.status(status).json({
    message: status >= 500 ? "Error interno del servidor" : err.message
  });
};

module.exports = { notFound, errorHandler };
