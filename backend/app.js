const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const cors = require("cors");
const express = require("express");
const authRoutes = require("./routes/authRoutes");
const catalogRoutes = require("./routes/catalogRoutes");
const { corsOptions } = require("./config/cors");
const errorHandler = require("./middleware/errorHandler");

const app = express();

function parseTrustProxy(value) {
  if (!value || value === "false" || value === "0") return false;
  if (value === "true") return 1;
  if (/^\d+$/.test(value)) return Number(value);
  return value.split(",").map((entry) => entry.trim()).filter(Boolean);
}

app.set("trust proxy", parseTrustProxy(process.env.TRUST_PROXY));
app.use(cors(corsOptions));
app.use(express.json({ limit: "16kb" }));

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api", catalogRoutes);
app.use(errorHandler);

module.exports = app;
