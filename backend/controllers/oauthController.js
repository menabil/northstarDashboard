const crypto = require("node:crypto");
const {
  User
} = require("../models");
const {
  ensureDatabase
} = require("../config/database");
const {
  frontendUrl,
  clearOAuthStateCookie,
  createSession,
  googleCallbackUrl,
  readOAuthState,
  redirectToLogin,
  safeRedirectPath,
  setOAuthStateCookie
} = require("../services/authService");
function startGoogleSignIn(req, res) {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) return redirectToLogin(res, "google-not-configured", req.query.redirectTo);
  const state = crypto.randomBytes(32).toString("hex");
  const redirectTo = safeRedirectPath(req.query.redirectTo);
  setOAuthStateCookie(res, state, redirectTo);
  const authorizationUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authorizationUrl.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: googleCallbackUrl(),
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account"
  }).toString();
  return res.redirect(302, authorizationUrl.toString());
}
async function completeGoogleSignIn(req, res) {
  const savedState = readOAuthState(req);
  clearOAuthStateCookie(res);
  if (req.query.error) return redirectToLogin(res, "google-cancelled", savedState?.redirectTo);
  if (!savedState?.state || typeof req.query.state !== "string" || savedState.state !== req.query.state || typeof req.query.code !== "string") return redirectToLogin(res, "google-state-invalid", savedState?.redirectTo);
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) return redirectToLogin(res, "google-not-configured", savedState?.redirectTo);
  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: new URLSearchParams({
        code: req.query.code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: googleCallbackUrl(),
        grant_type: "authorization_code"
      })
    });
    if (!tokenResponse.ok) return redirectToLogin(res, "google-sign-in-failed", savedState.redirectTo);
    const tokenData = await tokenResponse.json();
    const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`
      }
    });
    if (!profileResponse.ok) return redirectToLogin(res, "google-sign-in-failed", savedState.redirectTo);
    const profile = await profileResponse.json();
    const email = typeof profile.email === "string" ? profile.email.trim().toLowerCase() : "";
    if (!profile.sub || profile.email_verified !== true || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return redirectToLogin(res, "google-email-unverified", savedState.redirectTo);
    await ensureDatabase();
    let user = await User.findOne({
      googleId: profile.sub
    }).select("+googleId");
    if (!user) user = await User.findOne({
      email
    }).select("+googleId");
    if (user && user.googleId && user.googleId !== profile.sub) return redirectToLogin(res, "google-account-conflict", savedState.redirectTo);
    if (!user) user = new User({
      name: typeof profile.name === "string" && profile.name.trim() ? profile.name.trim().slice(0, 80) : email.split("@")[0],
      email,
      googleId: profile.sub
    });else if (!user.googleId) user.googleId = profile.sub;
    await user.save();
    await createSession(user, true, res);
    const destination = new URL(safeRedirectPath(savedState.redirectTo), frontendUrl);
    return res.redirect(303, destination.toString());
  } catch (error) {
    console.error("Google sign-in failed:", error.message);
    return redirectToLogin(res, "google-sign-in-failed", savedState.redirectTo);
  }
}
module.exports = {
  startGoogleSignIn,
  completeGoogleSignIn
};
