function createRateLimiter({ limit, windowMs, message }) {
  const counters = new Map();
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of counters) {
      if (bucket.resetAt <= now) counters.delete(key);
    }
  }, Math.min(windowMs, 60_000));
  cleanupTimer.unref?.();

  return function rateLimitByIp(req, res, next) {
    const now = Date.now();
    const ip = req.ip || req.socket?.remoteAddress || "unknown";
    let bucket = counters.get(ip);

    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs };
      counters.set(ip, bucket);
    }

    bucket.count += 1;
    const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    res.set({
      "RateLimit-Limit": String(limit),
      "RateLimit-Remaining": String(Math.max(0, limit - bucket.count)),
      "RateLimit-Reset": String(retryAfter),
      "RateLimit-Policy": `${limit};w=${Math.ceil(windowMs / 1000)}`,
    });

    if (bucket.count > limit) {
      res.set("Retry-After", String(retryAfter));
      return res.status(429).json({ message, retryAfter });
    }

    return next();
  };
}

const authWindow = 15 * 60 * 1000;
const loginLimiter = createRateLimiter({
  limit: 10,
  windowMs: authWindow,
  message: "Too many sign-in attempts. Please wait and try again.",
});
const registrationLimiter = createRateLimiter({
  limit: 10,
  windowMs: authWindow,
  message: "Too many account creation attempts. Please wait and try again.",
});
const passwordLimiter = createRateLimiter({
  limit: 5,
  windowMs: authWindow,
  message: "Too many password changes. Please wait and try again.",
});
const recoveryLimiter = createRateLimiter({
  limit: 5,
  windowMs: authWindow,
  message: "Too many password recovery attempts. Please wait and try again.",
});

module.exports = {
  loginLimiter,
  registrationLimiter,
  passwordLimiter,
  recoveryLimiter,
};
