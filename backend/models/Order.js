const mongoose = require("mongoose");
const orderSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "NorthstarUser",
    required: true,
    index: true
  },
  customerName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120
  },
  customerEmail: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    maxlength: 254
  },
  productName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ["Paid", "Pending", "Cancelled"],
    default: "Paid"
  }
}, {
  timestamps: true
});
orderSchema.index({
  owner: 1,
  createdAt: -1
});
const Order = mongoose.models.NorthstarOrder || mongoose.model("NorthstarOrder", orderSchema);
module.exports = Order;
