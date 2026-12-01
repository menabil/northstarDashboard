const mongoose = require("mongoose");
const sessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "NorthstarUser",
    required: true,
    index: true
  },
  tokenHash: {
    type: String,
    required: true,
    unique: true
  },
  expiresAt: {
    type: Date,
    required: true,
    index: {
      expires: 0
    }
  }
}, {
  timestamps: true
});
const Session = mongoose.models.NorthstarSession || mongoose.model("NorthstarSession", sessionSchema);
module.exports = Session;
