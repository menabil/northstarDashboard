const mongoose = require("mongoose");
const {
  Customer
} = require("../models");
const {
  authenticatedSession
} = require("../services/authService");
const {
  validateCustomerPayload
} = require("../services/validation");
function publicCustomer(customer) {
  return {
    id: customer._id.toString(),
    name: customer.name,
    email: customer.email,
    phone: customer.phone || "",
    city: customer.city || "",
    notes: customer.notes || "",
    orders: customer.orders || 0,
    totalSpent: customer.totalSpent || 0,
    createdAt: customer.createdAt,
    updatedAt: customer.updatedAt
  };
}
async function listCustomers(req, res, next) {
  try {
    const session = await authenticatedSession(req);
    if (!session?.user) return res.status(401).json({
      message: "Please sign in to view customers."
    });
    const records = await Customer.find({
      owner: session.user._id
    }).sort({
      createdAt: -1
    }).limit(1000);
    return res.json({
      customers: records.map(publicCustomer)
    });
  } catch (error) {
    return next(error);
  }
}
async function createCustomer(req, res, next) {
  try {
    const session = await authenticatedSession(req);
    if (!session?.user) return res.status(401).json({
      message: "Please sign in to add customers."
    });
    const {
      values,
      error
    } = validateCustomerPayload(req.body || {});
    if (error) return res.status(400).json({
      message: error
    });
    const customer = await Customer.create({
      ...values,
      owner: session.user._id
    });
    return res.status(201).json({
      customer: publicCustomer(customer)
    });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({
      message: "A customer with this email already exists."
    });
    return next(error);
  }
}
async function updateCustomer(req, res, next) {
  try {
    const session = await authenticatedSession(req);
    if (!session?.user) return res.status(401).json({
      message: "Please sign in to update customers."
    });
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({
      message: "Customer not found."
    });
    const {
      values,
      error
    } = validateCustomerPayload(req.body || {}, true);
    if (error) return res.status(400).json({
      message: error
    });
    if (!Object.keys(values).length) return res.status(400).json({
      message: "Add at least one customer field to update."
    });
    const customer = await Customer.findOneAndUpdate({
      _id: req.params.id,
      owner: session.user._id
    }, {
      $set: values
    }, {
      new: true,
      runValidators: true
    });
    if (!customer) return res.status(404).json({
      message: "Customer not found."
    });
    return res.json({
      customer: publicCustomer(customer)
    });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({
      message: "That email is already assigned to another customer."
    });
    return next(error);
  }
}
async function deleteCustomer(req, res, next) {
  try {
    const session = await authenticatedSession(req);
    if (!session?.user) return res.status(401).json({
      message: "Please sign in to delete customers."
    });
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({
      message: "Customer not found."
    });
    const customer = await Customer.findOneAndDelete({
      _id: req.params.id,
      owner: session.user._id
    });
    if (!customer) return res.status(404).json({
      message: "Customer not found."
    });
    return res.json({
      message: "Customer deleted successfully."
    });
  } catch (error) {
    return next(error);
  }
}
module.exports = {
  listCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer
};
