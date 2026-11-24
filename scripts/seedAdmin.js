require("dotenv").config();

const mongoose = require("mongoose");
const connectDatabase = require("../src/config/database");
const User = require("../src/models/User");

// Crea el administrador inicial a partir de ADMIN_USERNAME y ADMIN_PASSWORD.
const run = async () => {
  await connectDatabase();

  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    throw new Error("Configura ADMIN_USERNAME y ADMIN_PASSWORD en el entorno");
  }

  const existing = await User.findOne({ username });

  if (existing) {
    console.log(`El administrador "${username}" ya existe`);
  } else {
    await User.create({ name: "Administrador", username, password, role: "ADMIN" });
    console.log(`Administrador "${username}" creado`);
  }

  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error("No se pudo crear el administrador:", error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
