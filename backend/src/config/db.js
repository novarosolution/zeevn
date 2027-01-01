const mongoose = require("mongoose");

/**
 * Atlas/local can already have a database with different casing (e.g. `Zeevan` vs `zeevan`).
 * Writes to the wrong segment trigger: "db already exists with different case".
 */
function normalizeMongoUri(uri) {
  if (!uri || typeof uri !== "string") return uri;
  let normalized = uri;
  normalized = normalized.replace(/(mongodb(?:\+srv)?:\/\/[^/]+\/)zeevan(?=\/|$|\?)/i, "$1Zeevan");
  if (process.env.MONGO_DB_NAME) {
    normalized = normalized.replace(/(mongodb(?:\+srv)?:\/\/[^/]+\/)[^/?]+/, `$1${process.env.MONGO_DB_NAME}`);
  }
  return normalized;
}

async function connectDB() {
  if (process.env.RENDER && !process.env.MONGO_URI?.trim()) {
    throw new Error("MONGO_URI is required on Render.");
  }
  const rawUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/zeevan";
  const mongoUri = normalizeMongoUri(rawUri);
  if (mongoUri !== rawUri) {
    console.warn("MongoDB database name normalized.");
  }

  let lastErr;
  for (let i = 1; i <= 8; i += 1) {
    try {
      await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 8000,
        socketTimeoutMS: 45000,
        heartbeatFrequencyMS: 10000,
      });
      mongoose.connection.on("disconnected", () => {
        console.error("MongoDB disconnected — waiting to reconnect (API stays up).");
      });
      mongoose.connection.on("reconnected", () => {
        console.log("MongoDB reconnected.");
      });
      mongoose.connection.on("error", (err) => {
        console.error("MongoDB error:", err.name, err.code);
      });
      console.log("MongoDB connected.");
      return;
    } catch (error) {
      lastErr = error;
      console.error(`MongoDB connection error (try ${i}/8):`, error.name, error.code);
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  console.error("MongoDB failed to connect:", lastErr?.name, lastErr?.code);
  process.exit(1);
}

module.exports = connectDB;
