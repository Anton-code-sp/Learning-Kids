const fs = require("fs");
const path = require("path");
const express = require("express");

const APPS_DIR = path.resolve(__dirname, "../../../../apps");

// Publica las apps junto a la API: "/" es la PWA y "/consola" la consola web.
// Con un solo origen HTTPS funcionan en cualquier red y sin configurar IPs.
const mountWebApps = (app) => {
  const pwa = path.join(APPS_DIR, "learning-kids/dist");
  const consola = path.join(APPS_DIR, "consola-web");

  if (fs.existsSync(consola)) app.use("/consola", express.static(consola));
  if (fs.existsSync(pwa)) {
    app.use(
      express.static(pwa, {
        setHeaders(res, file) {
          const hashed = /[\\/](_expo|assets)[\\/]/.test(file);
          res.setHeader("Cache-Control", hashed ? "public, max-age=31536000, immutable" : "no-cache");
        }
      })
    );
  }
};

module.exports = mountWebApps;
