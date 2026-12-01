const mongoose = require("mongoose");
const productSchema = new mongoose.Schema({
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
  sku: {
    type: String,
    required: true,
    trim: true,
    uppercase: true,
    maxlength: 40
  },
  category: {
    type: String,
    required: true,
    trim: true,
    maxlength: 80
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
    validate: Number.isInteger
  },
  status: {
    type: String,
    enum: ["Active", "Draft"],
    default: "Active"
  },
  description: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: ""
  }
}, {
  timestamps: true
});
productSchema.index({
  owner: 1,
  sku: 1
}, {
  unique: true
});
const Product = mongoose.models.NorthstarProduct || mongoose.model("NorthstarProduct", productSchema);
module.exports = Product;
