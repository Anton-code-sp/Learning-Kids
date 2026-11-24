const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongod;

// Levanta un MongoDB en memoria y conecta Mongoose a él para las pruebas.
const startTestDb = async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
};

const stopTestDb = async () => {
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
    mongod = null;
  }
};

// Vacía todas las colecciones entre pruebas para mantenerlas independientes.
const clearTestDb = async () => {
  const { collections } = mongoose.connection;
  for (const name of Object.keys(collections)) {
    await collections[name].deleteMany({});
  }
};

module.exports = { startTestDb, stopTestDb, clearTestDb };
