const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
const additionalFrontendUrls = (process.env.FRONTEND_URLS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

function normalizeOrigin(value) {
  try {
    return new URL(value).origin;
  } catch {
    throw new Error(`Invalid frontend origin in FRONTEND_URL(S): ${value}`);
  }
}

const allowedOrigins = new Set([frontendUrl, ...additionalFrontendUrls].map(normalizeOrigin));

const corsOptions = {
  credentials: true,
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    let normalizedOrigin;
    try {
      normalizedOrigin = new URL(origin).origin;
    } catch {
      normalizedOrigin = null;
    }
    if (normalizedOrigin && allowedOrigins.has(normalizedOrigin)) return callback(null, true);
    const error = new Error("Request origin is not allowed.");
    error.status = 403;
    return callback(error);
  },
};

module.exports = { corsOptions, allowedOrigins };
