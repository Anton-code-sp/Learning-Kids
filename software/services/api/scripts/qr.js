const path = require("path");
const QRCode = require("qrcode");

// Uso: npm run qr -- https://tu-app.onrender.com
const url = process.argv[2];
if (!/^https:\/\//.test(url || "")) {
  console.error("Escribe la dirección pública con https. Ejemplo: npm run qr -- https://tu-app.onrender.com");
  process.exit(1);
}
const output = path.resolve(__dirname, "../../../../entregables/qr-learning-kids.png");
QRCode.toFile(output, url, { width: 1000, margin: 4, errorCorrectionLevel: "M" })
  .then(() => console.log("QR guardado en " + output))
  .catch((error) => { console.error(error.message); process.exit(1); });
