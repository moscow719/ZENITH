const Order = require('../models/Order');
const Product = require('../models/Product');
const InventoryLog = require('../models/InventoryLog');

const ORDER_STATUSES = Order.schema.path('orderStatus').enumValues;

const getDashboard = async (req, res, next) => {
  try {
    const [orders, totalProducts, lowStockCount, lowStockItems, recentOrders] = await Promise.all([
      Order.find().select('total paymentStatus orderStatus').lean(),
      Product.countDocuments({ isActive: true }),
      Product.countDocuments({ isActive: true, totalStock: { $lte: 5 } }),
      Product.find({ isActive: true, totalStock: { $lte: 5 } })
        .select('title name sku totalStock sizes isActive')
        .sort({ totalStock: 1, title: 1 })
        .limit(100)
        .lean(),
      Order.find().sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    const ordersByStatus = Object.fromEntries(ORDER_STATUSES.map((status) => [status, 0]));
    for (const order of orders) {
      if (Object.hasOwn(ordersByStatus, order.orderStatus)) ordersByStatus[order.orderStatus] += 1;
    }

    const totalRevenue = orders.reduce(
      (sum, order) => sum + (order.paymentStatus === 'paid' ? Number(order.total || 0) : 0),
      0
    );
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
      totalOrders: orders.length,
      ordersByStatus,
      totalProducts,
      lowStockCount,
      lowStockItems: lowStock,
      recentOrders: recent,
      // Aliases retained for the current dashboard component.
      revenue: totalRevenue,
      ordersCount: orders.length,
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

module.exports = { getDashboard, getInventoryLogs };
