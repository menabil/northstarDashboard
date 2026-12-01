const mongoose = require("mongoose");
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 80
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 254
  },
  passwordHash: {
    type: String,
    select: false
  },
  passwordResetHash: {
    type: String,
    select: false,
    index: true,
    sparse: true
  },
  passwordResetExpiresAt: {
    type: Date,
    select: false
  },
  storeName: {
    type: String,
    default: "Northstar Store",
    trim: true,
    maxlength: 100
  },
  storeWebsite: {
    type: String,
    default: "northstar.store",
    trim: true,
    maxlength: 200
  },
  notificationPrefs: {
    orderUpdates: {
      type: Boolean,
      default: true
    },
    weeklySummary: {
      type: Boolean,
      default: true
    },
    productAlerts: {
      type: Boolean,
      default: true
    }
  }
}, {
  timestamps: true
});
const User = mongoose.models.NorthstarUser || mongoose.model("NorthstarUser", userSchema);
module.exports = User;
