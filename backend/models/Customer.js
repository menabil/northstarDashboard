const mongoose = require("mongoose");
const customerSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "NorthstarUser",
    required: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    maxlength: 254
  },
  phone: {
    type: String,
    trim: true,
    maxlength: 40,
    default: ""
  },
  city: {
    type: String,
    trim: true,
    maxlength: 100,
    default: ""
  },
  notes: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: ""
  },
  orders: {
    type: Number,
    min: 0,
    default: 0,
    validate: Number.isInteger
  },
  totalSpent: {
    type: Number,
    min: 0,
    default: 0
  }
}, {
  timestamps: true
});
customerSchema.index({
  owner: 1,
  email: 1
}, {
  unique: true
});
const Customer = mongoose.models.NorthstarCustomer || mongoose.model("NorthstarCustomer", customerSchema);
module.exports = Customer;
