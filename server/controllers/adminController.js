const Order = require('../models/Order');
const Product = require('../models/Product');
const InventoryLog = require('../models/InventoryLog');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

const ORDER_STATUSES = Order.schema.path('orderStatus').enumValues;
const ACTIONABLE_ORDER_STATUSES = ['pending', 'confirmed', 'processing'];

const sumOrderTotalWhenPayment = (paymentStatus) => ({
  $sum: {
    $cond: [
      {
        $and: [
          { $eq: ['$paymentStatus', paymentStatus] },
          { $ne: ['$orderStatus', 'cancelled'] },
        ],
      },
      { $ifNull: ['$total', 0] },
      0,
    ],
  },
});

// One grouped pass per order status; only a handful of rows reach Node.
const ORDER_METRICS_PIPELINE = [
  {
    $group: {
      _id: '$orderStatus',
      count: { $sum: 1 },
      paidRevenue: sumOrderTotalWhenPayment('paid'),
      pendingRevenue: sumOrderTotalWhenPayment('pending'),
    },
  },
];

const toCurrencyNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

const roundCurrency = (value) => Math.round(toCurrencyNumber(value) * 100) / 100;

const summarizeOrderMetrics = (statusGroups) => {
  const ordersByStatus = Object.fromEntries(ORDER_STATUSES.map((status) => [status, 0]));
  let totalOrders = 0;
  let totalRevenue = 0;
  let pendingRevenue = 0;
  let actionableOrdersCount = 0;

  for (const group of statusGroups) {
    const count = toCurrencyNumber(group.count);
    totalOrders += count;
    totalRevenue += toCurrencyNumber(group.paidRevenue);
    pendingRevenue += toCurrencyNumber(group.pendingRevenue);
    if (Object.hasOwn(ordersByStatus, group._id)) ordersByStatus[group._id] = count;
    if (ACTIONABLE_ORDER_STATUSES.includes(group._id)) actionableOrdersCount += count;
  }

  return {
    ordersByStatus,
    totalOrders,
    totalRevenue: roundCurrency(totalRevenue),
    pendingRevenue: roundCurrency(pendingRevenue),
    actionableOrdersCount,
  };
};

const getDashboard = async (req, res, next) => {
  try {
    const [statusGroups, totalProducts, lowStockCount, lowStockItems, recentOrders] = await Promise.all([
      Order.aggregate(ORDER_METRICS_PIPELINE),
      Product.countDocuments({ isActive: true }),
      Product.countDocuments({ isActive: true, totalStock: { $lte: 5 } }),
      Product.find({ isActive: true, totalStock: { $lte: 5 } })
        .select('title name sku totalStock sizes isActive')
        .sort({ totalStock: 1, title: 1 })
        .limit(100)
        .lean(),
      Order.find().sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    const {
      ordersByStatus,
      totalOrders,
      totalRevenue,
      pendingRevenue,
      actionableOrdersCount,
    } = summarizeOrderMetrics(statusGroups);
    const lowStock = lowStockItems.map((product) => ({
      ...product,
      name: product.title,
      stock: product.totalStock,
    }));
    const recent = recentOrders.map((order) => ({
      ...order,
      status: order.orderStatus,
      customerName: order.customer?.fullName || '',
      customerPhone: order.customer?.phone || '',
      totalAmount: order.total,
    }));

    res.status(200).json({
      success: true,
      totalRevenue,
      pendingRevenue,
      actionableOrdersCount,
      totalOrders,
      ordersByStatus,
      totalProducts,
      lowStockCount,
      lowStockItems: lowStock,
      recentOrders: recent,
      // Aliases retained for the current dashboard component.
      revenue: totalRevenue,
      ordersCount: totalOrders,
      productsCount: totalProducts,
    });
  } catch (error) {
    next(error);
  }
};

const getInventoryLogs = async (req, res, next) => {
  try {
    const parsedLimit = Number.parseInt(req.query.limit, 10);
    const limit = Number.isInteger(parsedLimit) ? Math.min(Math.max(parsedLimit, 1), 200) : 100;
    const logs = await InventoryLog.find()
      .populate('product', 'title sku')
      .populate('performedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    const formattedLogs = logs.map((log) => ({
      ...log,
      productName: log.product?.title || log.sku || 'Deleted product',
      productId: log.product?._id || log.product,
      change: log.quantityChange,
      reason: log.note || log.type,
    }));
    res.status(200).json({ success: true, count: formattedLogs.length, logs: formattedLogs });
  } catch (error) {
    next(error);
  }
};

const getCustomers = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query, {
      defaultLimit: 25,
      maxLimit: 100,
    });
    const [result] = await Order.aggregate([
      {
        $group: {
          _id: {
            name: { $ifNull: ['$customer.fullName', 'Guest Customer'] },
            phone: { $ifNull: ['$customer.phone', '-'] },
          },
          ordersCount: { $sum: 1 },
          totalSpent: { $sum: { $ifNull: ['$total', 0] } },
          lastOrderAt: { $max: '$createdAt' },
        },
      },
      { $sort: { lastOrderAt: -1, '_id.name': 1 } },
      {
        $facet: {
          metadata: [{ $count: 'total' }],
          customers: [{ $skip: skip }, { $limit: limit }],
        },
      },
    ]);

    const total = result?.metadata?.[0]?.total || 0;
    const customers = (result?.customers || []).map((customer) => ({
      id: `${customer._id.name}__${customer._id.phone}`,
      name: customer._id.name,
      phone: customer._id.phone,
      ordersCount: customer.ordersCount,
      totalSpent: roundCurrency(customer.totalSpent),
      lastOrderAt: customer.lastOrderAt,
    }));

    res.status(200).json({
      success: true,
      count: customers.length,
      ...buildPaginationMeta({ total, page, limit }),
      customers,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboard, getInventoryLogs, getCustomers };
