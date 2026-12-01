const mongoose = require("mongoose");
let connectionPromise;
async function ensureDatabase() {
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGODB_URI) {
    const error = new Error("Database is not configured. Add MONGODB_URI to backend/.env.");
    error.status = 503;
    throw error;
  }
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(process.env.MONGODB_URI).catch(error => {
      connectionPromise = undefined;
      throw error;
    });
  }
  await connectionPromise;
}
module.exports = {
  ensureDatabase
};
