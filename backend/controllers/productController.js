const mongoose = require("mongoose");
const {
  Product
} = require("../models");
const {
  authenticatedSession
} = require("../services/authService");
const {
  validateProductPayload
} = require("../services/validation");
async function listProducts(req, res, next) {
  try {
    const session = await authenticatedSession(req);
    if (!session?.user) return res.status(401).json({
      message: "Please sign in to view products."
    });
    const items = await Product.find({
      owner: session.user._id
    }).sort({
      updatedAt: -1
    }).limit(500).lean();
    return res.json({
      products: items.map(({
        _id,
        name,
        sku,
        category,
        price,
        stock,
        status,
        description,
        createdAt,
        updatedAt
      }) => ({
        id: _id.toString(),
        name,
        sku,
        category,
        price,
        stock,
        status,
        description,
        createdAt,
        updatedAt
      }))
    });
  } catch (error) {
    return next(error);
  }
}
async function createProduct(req, res, next) {
  try {
    const session = await authenticatedSession(req);
    if (!session?.user) return res.status(401).json({
      message: "Please sign in to add products."
    });
    const {
      values,
      error
    } = validateProductPayload(req.body || {});
    if (error) return res.status(400).json({
      message: error
    });
    const product = await Product.create({
      ...values,
      status: values.status || "Active",
      owner: session.user._id
    });
    return res.status(201).json({
      product: {
        id: product._id.toString(),
        name: product.name,
        sku: product.sku,
        category: product.category,
        price: product.price,
        stock: product.stock,
        status: product.status,
        description: product.description,
        createdAt: product.createdAt,
        updatedAt: product.updatedAt
      }
    });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({
      message: "This SKU is already used in your product catalog."
    });
    return next(error);
  }
}
async function updateProduct(req, res, next) {
  try {
    const session = await authenticatedSession(req);
    if (!session?.user) return res.status(401).json({
      message: "Please sign in to update products."
    });
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({
      message: "Product not found."
    });
    const {
      values,
      error
    } = validateProductPayload(req.body || {}, true);
    if (error) return res.status(400).json({
      message: error
    });
    if (!Object.keys(values).length) return res.status(400).json({
      message: "Add at least one product field to update."
    });
    const product = await Product.findOneAndUpdate({
      _id: req.params.id,
      owner: session.user._id
    }, {
      $set: values
    }, {
      new: true,
      runValidators: true
    });
    if (!product) return res.status(404).json({
      message: "Product not found."
    });
    return res.json({
      product: {
        id: product._id.toString(),
        name: product.name,
        sku: product.sku,
        category: product.category,
        price: product.price,
        stock: product.stock,
        status: product.status,
        description: product.description,
        createdAt: product.createdAt,
        updatedAt: product.updatedAt
      }
    });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({
      message: "This SKU is already used in your product catalog."
    });
    return next(error);
  }
}
async function deleteProduct(req, res, next) {
  try {
    const session = await authenticatedSession(req);
    if (!session?.user) return res.status(401).json({
      message: "Please sign in to delete products."
    });
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({
      message: "Product not found."
    });
    const product = await Product.findOneAndDelete({
      _id: req.params.id,
      owner: session.user._id
    });
    if (!product) return res.status(404).json({
      message: "Product not found."
    });
    return res.json({
      message: "Product deleted successfully."
    });
  } catch (error) {
    return next(error);
  }
}
module.exports = {
  listProducts,
  createProduct,
  updateProduct,
  deleteProduct
};
