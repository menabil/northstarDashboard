const express = require("express");
const controller = require("../controllers/authController");
const {
  loginLimiter,
  registrationLimiter,
  passwordLimiter,
  recoveryLimiter
} = require("../middleware/authRateLimit");
const router = express.Router();
router.post("/forgot-password", recoveryLimiter, controller.requestPasswordReset);
router.post("/reset-password", recoveryLimiter, controller.resetPassword);
router.post("/register", registrationLimiter, controller.register);
router.post("/login", loginLimiter, controller.login);
router.get("/me", controller.getCurrentUser);
router.patch("/profile", controller.updateProfile);
router.post("/password", passwordLimiter, controller.changePassword);
router.post("/logout", controller.logout);
module.exports = router;
