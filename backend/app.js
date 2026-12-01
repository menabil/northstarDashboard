const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const cors = require("cors");
const express = require("express");
const authRoutes = require("./routes/authRoutes");
const catalogRoutes = require("./routes/catalogRoutes");
const { corsOptions, allowedOrigins } = require("./config/cors");
const errorHandler = require("./middleware/errorHandler");

const app = express();

function parseTrustProxy(value) {
  if (!value || value === "false" || value === "0") return false;
  if (value === "true") return 1;
  if (/^\d+$/.test(value)) return Number(value);
  return value.split(",").map((entry) => entry.trim()).filter(Boolean);
}

// Cookie-authenticated requests must originate from an allowed frontend. This
// blocks cross-site state changes even if a browser skips the CORS preflight.
function requireAllowedOrigin(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const origin = req.get("origin");
  if (!origin) return next();
  let normalizedOrigin;
  try {
    normalizedOrigin = new URL(origin).origin;
  } catch {
    normalizedOrigin = null;
  }
  if (normalizedOrigin && allowedOrigins.has(normalizedOrigin)) return next();
  return res.status(403).json({ message: "Request origin is not allowed." });
}

app.set("trust proxy", parseTrustProxy(process.env.TRUST_PROXY));
app.use(cors(corsOptions));
app.use(requireAllowedOrigin);
app.use(express.json({ limit: "16kb" }));

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api", catalogRoutes);
app.use(errorHandler);

module.exports = app;
