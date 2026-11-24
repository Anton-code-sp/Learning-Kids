const multer = require("multer");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(req, file, callback) {
    const isAudio =
      file.mimetype.startsWith("audio/") ||
      file.mimetype === "application/octet-stream";

    if (!isAudio) {
      const error = new Error("El archivo debe ser de audio");
      error.status = 400;
      return callback(error);
    }

    return callback(null, true);
  }
});

// Recibe un único archivo en el campo "audio".
const uploadAudio = upload.single("audio");

module.exports = { uploadAudio };
