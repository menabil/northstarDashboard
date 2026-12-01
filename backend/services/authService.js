const crypto = require("node:crypto");
const {
  promisify
} = require("node:util");
const {
  Session
} = require("../models");
const {
  ensureDatabase
} = require("../config/database");
const scrypt = promisify(crypto.scrypt);
const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
const cookieName = "northstar_session";
const secureCookie = process.env.SESSION_COOKIE_SECURE === "true" || process.env.NODE_ENV === "production";
const cookieSameSite = process.env.SESSION_COOKIE_SAME_SITE || (secureCookie ? "None" : "Lax");
function readSessionToken(req) {
  const cookieHeader = req.headers.cookie || "";
  const entry = cookieHeader.split(";").map(part => part.trim()).find(part => part.startsWith(`${cookieName}=`));
  return entry ? decodeURIComponent(entry.slice(cookieName.length + 1)) : "";
}
function tokenDigest(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
function setSessionCookie(res, token, maxAgeSeconds) {
  const secure = secureCookie ? "; Secure" : "";
  res.append("Set-Cookie", `${cookieName}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=${cookieSameSite}; Max-Age=${maxAgeSeconds}${secure}`);
}
function clearSessionCookie(res) {
  const secure = secureCookie ? "; Secure" : "";
  res.append("Set-Cookie", `${cookieName}=; HttpOnly; Path=/; SameSite=${cookieSameSite}; Max-Age=0${secure}`);
}
function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[character]);
}
function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    storeName: user.storeName || "Northstar Store",
    storeWebsite: user.storeWebsite || "northstar.store",
    notificationPrefs: user.notificationPrefs || {
      orderUpdates: true,
      weeklySummary: true,
      productAlerts: true
    }
  };
}
async function passwordMatches(password, encodedHash) {
  const [salt, savedHash] = (encodedHash || "").split(":");
  if (!salt || !/^[a-f\d]{128}$/i.test(savedHash || "")) return false;
  const expected = Buffer.from(savedHash, "hex");
  const actual = await scrypt(password, salt, expected.length);
  return crypto.timingSafeEqual(expected, actual);
}
async function authenticatedSession(req) {
  const token = readSessionToken(req);
  if (!token) return null;
  await ensureDatabase();
  return Session.findOne({
    tokenHash: tokenDigest(token),
    expiresAt: {
      $gt: new Date()
    }
  }).populate("user");
}
async function createSession(user, rememberMe, res) {
  const token = crypto.randomBytes(32).toString("hex");
  const maxAgeSeconds = rememberMe ? 30 * 24 * 60 * 60 : 24 * 60 * 60;
  const expiresAt = new Date(Date.now() + maxAgeSeconds * 1000);
  await Session.create({
    user: user._id,
    tokenHash: tokenDigest(token),
    expiresAt
  });
  setSessionCookie(res, token, maxAgeSeconds);
}
module.exports = {
  frontendUrl,
  readSessionToken,
  tokenDigest,
  setSessionCookie,
  clearSessionCookie,
  escapeHtml,
  publicUser,
  passwordMatches,
  authenticatedSession,
  createSession,
  scrypt
};
