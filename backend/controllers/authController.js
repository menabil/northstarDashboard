const crypto = require("node:crypto");
const mongoose = require("mongoose");
const {
  User,
  Session
} = require("../models");
const {
  ensureDatabase
} = require("../config/database");
const {
  frontendUrl,
  scrypt,
  authenticatedSession,
  clearSessionCookie,
  createSession,
  escapeHtml,
  passwordMatches,
  publicUser,
  readSessionToken,
  tokenDigest
} = require("../services/authService");
async function requestPasswordReset(req, res, next) {
  try {
    if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) return res.status(503).json({
      message: "Password recovery email is not configured yet. Please contact your workspace administrator."
    });
    await ensureDatabase();
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return res.status(400).json({
      message: "Enter a valid email address."
    });
    const user = await User.findOne({
      email
    });
    if (!user) return res.json({
      message: "If an account matches that email, a password reset link has been sent."
    });
    const resetToken = crypto.randomBytes(32).toString("hex");
    user.passwordResetHash = tokenDigest(resetToken);
    user.passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();
    const resetUrl = new URL(`/reset-password?token=${encodeURIComponent(resetToken)}`, frontendUrl).toString();
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: [email],
        subject: "Reset your Northstar password",
        html: `<p>Hello ${escapeHtml(user.name)},</p><p>Use the secure link below to reset your Northstar password. The link expires in 30 minutes.</p><p><a href="${escapeHtml(resetUrl)}">Reset password</a></p><p>If you did not request this, you can ignore this email.</p>`
      })
    });
    if (!emailResponse.ok) {
      user.passwordResetHash = undefined;
      user.passwordResetExpiresAt = undefined;
      await user.save();
      console.error("Password reset email could not be sent:", await emailResponse.text());
      return res.status(502).json({
        message: "We could not send the reset email right now. Please try again shortly."
      });
    }
    return res.json({
      message: "If an account matches that email, a password reset link has been sent."
    });
  } catch (error) {
    return next(error);
  }
}
async function resetPassword(req, res, next) {
  try {
    await ensureDatabase();
    const token = typeof req.body?.token === "string" ? req.body.token : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!/^[a-f\d]{64}$/i.test(token)) return res.status(400).json({
      message: "This password reset link is invalid or expired. Request a new one."
    });
    if (password.length < 8 || password.length > 128) return res.status(400).json({
      message: "Password must be between 8 and 128 characters."
    });
    const user = await User.findOne({
      passwordResetHash: tokenDigest(token),
      passwordResetExpiresAt: {
        $gt: new Date()
      }
    }).select("+passwordHash +passwordResetHash +passwordResetExpiresAt");
    if (!user) return res.status(400).json({
      message: "This password reset link is invalid or expired. Request a new one."
    });
    const salt = crypto.randomBytes(16).toString("hex");
    const passwordHash = await scrypt(password, salt, 64);
    user.passwordHash = `${salt}:${passwordHash.toString("hex")}`;
    user.passwordResetHash = undefined;
    user.passwordResetExpiresAt = undefined;
    await user.save();
    await Session.deleteMany({
      user: user._id
    });
    return res.json({
      message: "Your password has been reset. Sign in with your new password."
    });
  } catch (error) {
    return next(error);
  }
}
async function register(req, res, next) {
  try {
    await ensureDatabase();
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (name.length < 2 || name.length > 80) return res.status(400).json({
      message: "Enter a name between 2 and 80 characters."
    });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return res.status(400).json({
      message: "Enter a valid email address."
    });
    if (password.length < 8 || password.length > 128) return res.status(400).json({
      message: "Password must be between 8 and 128 characters."
    });
    const salt = crypto.randomBytes(16).toString("hex");
    const derived = await scrypt(password, salt, 64);
    const user = await User.create({
      name,
      email,
      passwordHash: `${salt}:${derived.toString("hex")}`
    });
    await createSession(user, true, res);
    return res.status(201).json({
      user: publicUser(user)
    });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({
      message: "An account with this email already exists."
    });
    return next(error);
  }
}
async function login(req, res, next) {
  try {
    await ensureDatabase();
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    const user = await User.findOne({
      email
    }).select("+passwordHash");
    if (!user || !password) return res.status(401).json({
      message: "Email or password is incorrect."
    });
    if (!(await passwordMatches(password, user.passwordHash))) {
      return res.status(401).json({
        message: "Email or password is incorrect."
      });
    }
    await createSession(user, Boolean(req.body?.remember), res);
    return res.json({
      user: publicUser(user)
    });
  } catch (error) {
    return next(error);
  }
}
async function getCurrentUser(req, res, next) {
  try {
    const token = readSessionToken(req);
    if (!token) return res.status(401).json({
      message: "You are not signed in."
    });
    await ensureDatabase();
    const session = await Session.findOne({
      tokenHash: tokenDigest(token),
      expiresAt: {
        $gt: new Date()
      }
    }).populate("user");
    if (!session?.user) {
      clearSessionCookie(res);
      return res.status(401).json({
        message: "Your session has expired. Please sign in again."
      });
    }
    return res.json({
      user: publicUser(session.user)
    });
  } catch (error) {
    return next(error);
  }
}
async function updateProfile(req, res, next) {
  try {
    const session = await authenticatedSession(req);
    if (!session?.user) return res.status(401).json({
      message: "Please sign in again to update your settings."
    });
    const {
      name,
      email,
      storeName,
      storeWebsite,
      notificationPrefs
    } = req.body || {};
    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 80) return res.status(400).json({
        message: "Name must be between 2 and 80 characters."
      });
      session.user.name = name.trim();
    }
    if (email !== undefined) {
      const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || normalizedEmail.length > 254) return res.status(400).json({
        message: "Enter a valid email address."
      });
      session.user.email = normalizedEmail;
    }
    if (storeName !== undefined) {
      if (typeof storeName !== "string" || storeName.trim().length < 2 || storeName.trim().length > 100) return res.status(400).json({
        message: "Store name must be between 2 and 100 characters."
      });
      session.user.storeName = storeName.trim();
    }
    if (storeWebsite !== undefined) {
      if (typeof storeWebsite !== "string" || storeWebsite.trim().length > 200) return res.status(400).json({
        message: "Store website must be 200 characters or fewer."
      });
      session.user.storeWebsite = storeWebsite.trim();
    }
    if (notificationPrefs !== undefined) {
      const allowed = ["orderUpdates", "weeklySummary", "productAlerts"];
      if (!notificationPrefs || typeof notificationPrefs !== "object" || allowed.some(key => typeof notificationPrefs[key] !== "boolean")) return res.status(400).json({
        message: "Notification preferences are invalid."
      });
      session.user.notificationPrefs = Object.fromEntries(allowed.map(key => [key, notificationPrefs[key]]));
    }
    await session.user.save();
    return res.json({
      user: publicUser(session.user)
    });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({
      message: "That email is already connected to another account."
    });
    return next(error);
  }
}
async function changePassword(req, res, next) {
  try {
    const token = readSessionToken(req);
    const session = await authenticatedSession(req);
    if (!session?.user) return res.status(401).json({
      message: "Please sign in again to change your password."
    });
    const currentPassword = typeof req.body?.currentPassword === "string" ? req.body.currentPassword : "";
    const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";
    if (newPassword.length < 8 || newPassword.length > 128) return res.status(400).json({
      message: "New password must be between 8 and 128 characters."
    });
    const user = await User.findById(session.user._id).select("+passwordHash");
    if (!(await passwordMatches(currentPassword, user.passwordHash))) return res.status(400).json({
      message: "Current password is incorrect."
    });
    const salt = crypto.randomBytes(16).toString("hex");
    const newHash = await scrypt(newPassword, salt, 64);
    user.passwordHash = `${salt}:${newHash.toString("hex")}`;
    await user.save();
    await Session.deleteMany({
      user: user._id,
      tokenHash: {
        $ne: tokenDigest(token)
      }
    });
    return res.json({
      message: "Password updated successfully."
    });
  } catch (error) {
    return next(error);
  }
}
async function logout(req, res, next) {
  try {
    const token = readSessionToken(req);
    if (token && mongoose.connection.readyState === 1) {
      await Session.deleteOne({
        tokenHash: tokenDigest(token)
      });
    }
    clearSessionCookie(res);
    return res.json({
      message: "Signed out successfully."
    });
  } catch (error) {
    return next(error);
  }
}
module.exports = {
  requestPasswordReset,
  resetPassword,
  register,
  login,
  getCurrentUser,
  updateProfile,
  changePassword,
  logout
};
