const mongoose = require("mongoose");

// Fail fast when MongoDB Atlas is unreachable instead of hanging the request.
const CONNECTION_OPTIONS = {
  serverSelectionTimeoutMS: 10000
};

let connectionPromise;

async function ensureDatabase() {
  if (mongoose.connection.readyState === 1) return;

  if (!process.env.MONGODB_URI) {
    const error = new Error("Database is not configured. Add MONGODB_URI to backend/.env.");
    error.status = 503;
    throw error;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(process.env.MONGODB_URI, CONNECTION_OPTIONS)
      .then(() => {
        console.log("MongoDB connected");
      })
      .catch((error) => {
        connectionPromise = undefined;
        throw error;
      });
  }

  return connectionPromise;
}

async function disconnectDatabase() {
  connectionPromise = undefined;
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
}

module.exports = {
  ensureDatabase,
  disconnectDatabase
};
