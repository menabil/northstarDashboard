const {
  Customer,
  Order,
  Product
} = require("../models");
const {
  authenticatedSession,
  publicUser
} = require("../services/authService");
function publicOrder(order) {
  return {
    id: `ORD-${order._id.toString().slice(-6).toUpperCase()}`,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    productName: order.productName,
    amount: order.amount,
    status: order.status,
    createdAt: order.createdAt
  };
}
async function getDashboard(req, res, next) {
  try {
    const session = await authenticatedSession(req);
    if (!session?.user) return res.status(401).json({
      message: "Please sign in to view your dashboard."
    });
    const days = [7, 30, 90, 180].includes(Number(req.query.days)) ? Number(req.query.days) : 30;
    const now = new Date();
    const rangeStart = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    const previousStart = new Date(rangeStart.getTime() - days * 24 * 60 * 60 * 1000);
    const owner = session.user._id;
    const bucketMs = days * 24 * 60 * 60 * 1000 / 7;
    const [currentOrderCount, previousOrderCount, currentRevenueRows, previousRevenueRows, currentCustomers, previousCustomers, seriesRows, recentOrders, productRows, lowStockProducts, recentCustomers] = await Promise.all([Order.countDocuments({
      owner,
      createdAt: {
        $gte: rangeStart,
        $lt: now
      }
    }), Order.countDocuments({
      owner,
      createdAt: {
        $gte: previousStart,
        $lt: rangeStart
      }
    }), Order.aggregate([{
      $match: {
        owner,
        status: "Paid",
        createdAt: {
          $gte: rangeStart,
          $lt: now
        }
      }
    }, {
      $group: {
        _id: null,
        revenue: {
          $sum: "$amount"
        },
        paidOrders: {
          $sum: 1
        }
      }
    }]), Order.aggregate([{
      $match: {
        owner,
        status: "Paid",
        createdAt: {
          $gte: previousStart,
          $lt: rangeStart
        }
      }
    }, {
      $group: {
        _id: null,
        revenue: {
          $sum: "$amount"
        },
        paidOrders: {
          $sum: 1
        }
      }
    }]), Customer.countDocuments({
      owner,
      createdAt: {
        $gte: rangeStart,
        $lt: now
      }
    }), Customer.countDocuments({
      owner,
      createdAt: {
        $gte: previousStart,
        $lt: rangeStart
      }
    }), Order.aggregate([{
      $match: {
        owner,
        status: "Paid",
        createdAt: {
          $gte: rangeStart,
          $lt: now
        }
      }
    }, {
      $group: {
        _id: {
          $floor: {
            $divide: [{
              $subtract: ["$createdAt", rangeStart]
            }, bucketMs]
          }
        },
        revenue: {
          $sum: "$amount"
        }
      }
    }]), Order.find({
      owner,
      createdAt: {
        $gte: rangeStart,
        $lt: now
      }
    }).sort({
      createdAt: -1
    }).limit(1000).lean(), Product.aggregate([{
      $match: {
        owner
      }
    }, {
      $group: {
        _id: null,
        total: {
          $sum: 1
        },
        active: {
          $sum: {
            $cond: [{
              $and: [{
                $eq: ["$status", "Active"]
              }, {
                $gt: ["$stock", 0]
              }]
            }, 1, 0]
          }
        },
        drafts: {
          $sum: {
            $cond: [{
              $and: [{
                $eq: ["$status", "Draft"]
              }, {
                $gt: ["$stock", 0]
              }]
            }, 1, 0]
          }
        },
        outOfStock: {
          $sum: {
            $cond: [{
              $eq: ["$stock", 0]
            }, 1, 0]
          }
        }
      }
    }]), Product.find({
      owner,
      stock: {
        $lte: 15
      }
    }).sort({
      stock: 1,
      updatedAt: -1
    }).limit(4).select("name stock updatedAt").lean(), Customer.find({
      owner,
      createdAt: {
        $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
        $lt: now
      }
    }).sort({
      createdAt: -1
    }).limit(4).select("name createdAt").lean()]);
    const currentRevenue = currentRevenueRows[0] || {
      revenue: 0,
      paidOrders: 0
    };
    const previousRevenue = previousRevenueRows[0] || {
      revenue: 0,
      paidOrders: 0
    };
    const change = (current, previous) => previous === 0 ? current === 0 ? 0 : null : Number(((current - previous) / previous * 100).toFixed(1));
    const inventory = productRows[0] || {
      total: 0,
      active: 0,
      drafts: 0,
      outOfStock: 0
    };
    const seriesByIndex = new Map(seriesRows.map(item => [Number(item._id), item.revenue]));
    const dateLabel = new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric"
    });
    const revenueSeries = Array.from({
      length: 7
    }, (_, index) => ({
      label: dateLabel.format(new Date(rangeStart.getTime() + bucketMs * (index + 0.5))),
      value: seriesByIndex.get(index) || 0
    }));
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const notifications = [...recentOrders.slice(0, 5).filter(order => order.createdAt >= sevenDaysAgo).map(order => ({
      id: `order-${order._id}`,
      title: `Order ${order.status.toLowerCase()}`,
      detail: `${order.customerName} · ${publicOrder(order).id}`,
      createdAt: order.createdAt
    })), ...lowStockProducts.map(product => ({
      id: `stock-${product._id}`,
      title: product.stock === 0 ? "Product out of stock" : "Inventory running low",
      detail: `${product.name} · ${product.stock} ${product.stock === 1 ? "unit" : "units"} left`,
      createdAt: product.updatedAt
    })), ...recentCustomers.map(customer => ({
      id: `customer-${customer._id}`,
      title: "New customer added",
      detail: customer.name,
      createdAt: customer.createdAt
    }))].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 8);
    return res.json({
      user: publicUser(session.user),
      rangeDays: days,
      stats: {
        revenue: currentRevenue.revenue,
        orders: currentOrderCount,
        newCustomers: currentCustomers,
        averageOrderValue: currentRevenue.paidOrders ? currentRevenue.revenue / currentRevenue.paidOrders : 0,
        revenueChange: change(currentRevenue.revenue, previousRevenue.revenue),
        ordersChange: change(currentOrderCount, previousOrderCount),
        customersChange: change(currentCustomers, previousCustomers),
        averageOrderValueChange: change(currentRevenue.paidOrders ? currentRevenue.revenue / currentRevenue.paidOrders : 0, previousRevenue.paidOrders ? previousRevenue.revenue / previousRevenue.paidOrders : 0)
      },
      revenueSeries,
      inventory,
      orders: recentOrders.map(publicOrder),
      notifications
    });
  } catch (error) {
    return next(error);
  }
}
async function createOrder(req, res, next) {
  try {
    const session = await authenticatedSession(req);
    if (!session?.user) return res.status(401).json({
      message: "Please sign in to record an order."
    });
    const body = req.body || {};
    const customerName = typeof body.customerName === "string" ? body.customerName.trim() : "";
    const customerEmail = typeof body.customerEmail === "string" ? body.customerEmail.trim().toLowerCase() : "";
    const productName = typeof body.productName === "string" ? body.productName.trim() : "";
    const amount = Number(body.amount);
    const status = body.status || "Paid";
    if (customerName.length < 2 || customerName.length > 120) return res.status(400).json({
      message: "Enter a customer name between 2 and 120 characters."
    });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail) || customerEmail.length > 254) return res.status(400).json({
      message: "Enter a valid customer email address."
    });
    if (!productName || productName.length > 120) return res.status(400).json({
      message: "Enter a product name up to 120 characters."
    });
    if (!Number.isFinite(amount) || amount < 0 || amount > 1_000_000_000) return res.status(400).json({
      message: "Amount must be between 0 and 1,000,000,000."
    });
    if (!["Paid", "Pending", "Cancelled"].includes(status)) return res.status(400).json({
      message: "Choose Paid, Pending or Cancelled status."
    });
    const order = await Order.create({
      owner: session.user._id,
      customerName,
      customerEmail,
      productName,
      amount,
      status
    });
    try {
      const customer = await Customer.findOne({
        owner: session.user._id,
        email: customerEmail
      });
      if (customer) {
        customer.name = customerName;
        customer.orders += status === "Cancelled" ? 0 : 1;
        customer.totalSpent += status === "Paid" ? amount : 0;
        await customer.save();
      } else {
        await Customer.create({
          owner: session.user._id,
          name: customerName,
          email: customerEmail,
          orders: status === "Cancelled" ? 0 : 1,
          totalSpent: status === "Paid" ? amount : 0
        });
      }
    } catch (error) {
      await Order.deleteOne({
        _id: order._id,
        owner: session.user._id
      });
      throw error;
    }
    return res.status(201).json({
      order: publicOrder(order)
    });
  } catch (error) {
    return next(error);
  }
}
module.exports = {
  getDashboard,
  createOrder
};
