const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const ShippingZone = require('../models/ShippingZone');
const StoreSettings = require('../models/StoreSettings');
const InventoryLog = require('../models/InventoryLog');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

const ORDER_PAGE_DEFAULT_LIMIT = 20;
const ORDER_PAGE_MAX_LIMIT = 100;

const DEFAULT_SHIPPING_FEE = 15;
const DEFAULT_FREE_SHIPPING_THRESHOLD = 250;
const isMongoObjectId = (value) =>
  typeof value === 'string' && /^[a-f\d]{24}$/i.test(value);

const getOrderProductReference = (item) => {
  const reference = item.product ?? item.productId ?? item._id ?? item.id;
  const rawId = reference && typeof reference === 'object'
    ? reference._id ?? reference.id
    : reference;
  return {
    id: typeof rawId === 'string' ? rawId.trim() : '',
    sku: String(item.sku ?? item.productSku ?? '').trim(),
    slug: String(item.slug ?? item.productSlug ?? '').trim(),
  };
};

const isTransactionUnsupported = (error) =>
  [20, 303].includes(error.code) &&
  /transaction numbers are only allowed|transactions? (?:are|is) not supported/i.test(
    error.message || ''
  );

const rollbackOrderWrites = async ({ order, stockUpdates, couponIncrementedId }) => {
  const failures = [];

  if (order) {
    try {
      await InventoryLog.deleteMany({ order: order._id });
    } catch (error) {
      failures.push(error);
    }

    try {
      await Order.deleteOne({ _id: order._id });
    } catch (error) {
      failures.push(error);
    }
  }

  if (couponIncrementedId) {
    try {
      const result = await Coupon.updateOne(
        { _id: couponIncrementedId, usedCount: { $gt: 0 } },
        { $inc: { usedCount: -1 } }
      );
      if (result.modifiedCount !== 1) {
        throw new Error('Coupon usage rollback did not update a record');
      }
    } catch (error) {
      failures.push(error);
    }
  }

  for (const update of [...stockUpdates].reverse()) {
    try {
      const result = await Product.updateOne(
        { _id: update.product, 'sizes.size': update.size },
        {
          $inc: {
            'sizes.$.stock': update.quantity,
            totalStock: update.quantity,
          },
        }
      );
      if (result.modifiedCount !== 1) {
        throw new Error(`Stock rollback did not update ${update.sku} (${update.size})`);
      }
    } catch (error) {
      failures.push(error);
    }
  }

  return failures;
};

const createOrderRecord = async (req, res, session = null) => {
  const stockUpdates = [];
  let couponIncrementedId = null;
  let order = null;
  const attachSession = (query) => (session ? query.session(session) : query);

  try {
    const {
      customer,
      shippingAddress,
      items,
      discountCode,
      paymentMethod = 'cod',
    } = req.body;

    if (!customer || !customer.fullName || !customer.email || !customer.phone) {
      res.status(400);
      throw new Error('Customer fullName, email, and phone are required');
    }

    if (
      !shippingAddress ||
      !shippingAddress.governorate ||
      !shippingAddress.city ||
      !shippingAddress.addressLine
    ) {
      res.status(400);
      throw new Error('Complete shippingAddress is required');
    }

    const normalizedAddress = {
      governorate: String(shippingAddress.governorate).trim(),
      city: String(shippingAddress.city).trim(),
      addressLine: String(shippingAddress.addressLine).trim(),
      notes: String(shippingAddress.notes || '').trim(),
    };
    if (
      !normalizedAddress.governorate ||
      !normalizedAddress.city ||
      !normalizedAddress.addressLine
    ) {
      res.status(400);
      throw new Error('Complete shippingAddress is required');
    }

    if (!Array.isArray(items) || items.length === 0) {
      res.status(400);
      throw new Error('Order items are required');
    }

    let subtotal = 0;
    const verifiedItems = [];
    const productsById = new Map();
    const stockDemands = new Map();

    for (const item of items) {
      if (!item || typeof item !== 'object') {
        res.status(400);
        throw new Error('Each order item must include a valid product reference');
      }

      const productReference = getOrderProductReference(item);
      const hasObjectId = isMongoObjectId(productReference.id);
      const lookupKey = hasObjectId
        ? `id:${productReference.id}`
        : productReference.sku
          ? `sku:${productReference.sku}`
          : productReference.slug
            ? `slug:${productReference.slug}`
            : '';

      if (!lookupKey) {
        res.status(400);
        throw new Error('Each order item must include a valid MongoDB product ID, SKU, or slug');
      }

      let product = productsById.get(lookupKey);
      if (product === undefined) {
        if (hasObjectId) {
          product = await attachSession(Product.findById(productReference.id));
        }
        if (!product && (productReference.sku || productReference.slug)) {
          const alternatives = [];
          if (productReference.sku) alternatives.push({ sku: productReference.sku });
          if (productReference.slug) alternatives.push({ slug: productReference.slug });
          product = await attachSession(Product.findOne({ $or: alternatives }));
        }
        productsById.set(lookupKey, product);
      }

      if (!product || !product.isActive) {
        res.status(404);
        throw new Error('Product not found or inactive');
      }

      const qty = Number(item.quantity ?? 1);
      if (!Number.isInteger(qty) || qty < 1) {
        res.status(400);
        throw new Error('Item quantity must be a positive integer');
      }

      const sizeEntry = product.sizes.find((s) => s.size === item.size);
      if (!sizeEntry) {
        res.status(400);
        throw new Error(`Invalid size for ${product.title} (${item.size})`);
      }

      const stockKey = `${product._id}:${item.size}`;
      const stockDemand = stockDemands.get(stockKey) || {
        product: product._id,
        sku: product.sku,
        size: item.size,
        quantity: 0,
        availableStock: Number(sizeEntry.stock),
      };
      stockDemand.quantity += qty;
      if (stockDemand.quantity > stockDemand.availableStock) {
        res.status(400);
        throw new Error(`Insufficient stock for ${product.title} (${item.size})`);
      }
      stockDemands.set(stockKey, stockDemand);

      const lineTotal = product.price * qty;
      subtotal += lineTotal;

      verifiedItems.push({
        product: product._id,
        title: product.title,
        sku: product.sku,
        size: item.size,
        colorName:
          typeof item.colorName === 'string' ? item.colorName.trim().slice(0, 40) : '',
        price: product.price,
        quantity: qty,
        image: item.image || product.images?.front || '',
      });
    }

    for (const demand of stockDemands.values()) {
      const options = { new: true };
      if (session) options.session = session;
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: demand.product,
          isActive: true,
          sizes: {
            $elemMatch: {
              size: demand.size,
              stock: { $gte: demand.quantity },
            },
          },
        },
        {
          $inc: {
            'sizes.$.stock': -demand.quantity,
            totalStock: -demand.quantity,
          },
        },
        options
      );

      if (!updatedProduct) {
        res.status(400);
        throw new Error(`Insufficient stock for ${demand.sku} (${demand.size})`);
      }

      const updatedSize = updatedProduct.sizes.find(
        (sizeEntry) => sizeEntry.size === demand.size
      );
      if (!updatedSize) {
        throw new Error(`Updated size not found for ${demand.sku} (${demand.size})`);
      }

      stockUpdates.push({
        product: demand.product,
        sku: demand.sku,
        size: demand.size,
        quantity: demand.quantity,
        previousStock: updatedSize.stock + demand.quantity,
        newStock: updatedSize.stock,
      });
    }

    let discountAmount = 0;
    let appliedCode = null;

    if (discountCode) {
      const normalizedCode = String(discountCode).trim().toUpperCase();
      const coupon = await attachSession(
        Coupon.findOne({ code: normalizedCode, isActive: true })
      );

      if (!coupon) {
        res.status(400);
        throw new Error('Invalid or inactive coupon code');
      }

      if (coupon.expiresAt && new Date(coupon.expiresAt) <= new Date()) {
        res.status(400);
        throw new Error('Coupon has expired');
      }

      if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
        res.status(400);
        throw new Error('Coupon usage limit reached');
      }

      if (subtotal < (coupon.minOrderAmount || 0)) {
        res.status(400);
        throw new Error(`Minimum order amount is ${coupon.minOrderAmount}`);
      }

      const couponFilter = { _id: coupon._id };
      if (coupon.usageLimit !== null) {
        couponFilter.usedCount = { $lt: coupon.usageLimit };
      }
      const couponOptions = { new: true };
      if (session) couponOptions.session = session;
      const incrementedCoupon = await Coupon.findOneAndUpdate(
        couponFilter,
        { $inc: { usedCount: 1 } },
        couponOptions
      );
      if (!incrementedCoupon) {
        res.status(400);
        throw new Error('Coupon usage limit reached');
      }

      couponIncrementedId = coupon._id;
      appliedCode = coupon.code;
      if (coupon.discountType === 'percentage') {
        discountAmount = (subtotal * coupon.discountValue) / 100;
        if (coupon.maxDiscountAmount !== null && discountAmount > coupon.maxDiscountAmount) {
          discountAmount = coupon.maxDiscountAmount;
        }
      } else {
        discountAmount = coupon.discountValue;
      }
      discountAmount = Math.min(discountAmount, subtotal);
    }

    const discountedSubtotal = Math.max(0, subtotal - discountAmount);

    let shippingFee = 0;
    const zone = await attachSession(
      ShippingZone.findOne({
        governorate: new RegExp(`^${normalizedAddress.governorate}$`, 'i'),
        isActive: true,
      })
    );
    const storeSettings = await attachSession(StoreSettings.findOne());

    const threshold = zone
      ? zone.freeShippingThreshold
      : storeSettings?.freeShippingThreshold ?? DEFAULT_FREE_SHIPPING_THRESHOLD;
    if (discountedSubtotal < threshold) {
      shippingFee = zone
        ? zone.fee
        : storeSettings?.defaultShippingFee ?? DEFAULT_SHIPPING_FEE;
    }

    const total = Number((discountedSubtotal + shippingFee).toFixed(2));
    const orderNumber = `ATL-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

    const orderData = {
      orderNumber,
      customer: {
        user: req.user ? req.user._id : null,
        fullName: String(customer.fullName).trim(),
        email: String(customer.email).trim(),
        phone: String(customer.phone).trim(),
      },
      shippingAddress: normalizedAddress,
      items: verifiedItems,
      subtotal: Number(subtotal.toFixed(2)),
      discountCode: appliedCode,
      discountAmount: Number(discountAmount.toFixed(2)),
      shippingFee: Number(shippingFee.toFixed(2)),
      total,
      paymentMethod,
    };

    const orderOptions = session ? { session } : undefined;
    [order] = orderOptions
      ? await Order.create([orderData], orderOptions)
      : await Order.create([orderData]);

    const inventoryLogs = stockUpdates.map((update) => ({
      product: update.product,
      sku: update.sku,
      size: update.size,
      type: 'sale',
      quantityChange: -update.quantity,
      previousStock: update.previousStock,
      newStock: update.newStock,
      order: order._id,
      performedBy: req.user ? req.user._id : null,
      note: `Order ${orderNumber}`,
    }));
    if (orderOptions) {
      await InventoryLog.create(inventoryLogs, orderOptions);
    } else {
      await InventoryLog.create(inventoryLogs);
    }

    return order;
  } catch (error) {
    if (!session) {
      const rollbackFailures = await rollbackOrderWrites({
        order,
        stockUpdates,
        couponIncrementedId,
      });
      if (rollbackFailures.length > 0) {
        error.rollbackFailed = true;
        console.error('Order rollback incomplete', rollbackFailures);
      }
    }
    throw error;
  }
};

const createOrder = async (req, res, next) => {
  let session;
  try {
    session = await mongoose.startSession();
    let order;

    try {
      await session.withTransaction(async () => {
        order = await createOrderRecord(req, res, session);
      });
    } catch (error) {
      if (!isTransactionUnsupported(error)) {
        throw error;
      }
      order = await createOrderRecord(req, res);
    }

    res.status(201).json({
      success: true,
      order,
    });
  } catch (error) {
    if (error.rollbackFailed) {
      res.status(500);
    }
    next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

const TRACKING_NOT_FOUND_MESSAGE =
  'Order not found or verification details do not match';

const maskAddress = (addressLine = '') => {
  const normalized = String(addressLine).trim();
  if (!normalized || normalized.length <= 4) return '****';
  return `**** ${normalized.slice(-4)}`;
};

const sendTrackingNotFound = (res) =>
  res.status(404).json({
    success: false,
    message: TRACKING_NOT_FOUND_MESSAGE,
  });

const trackOrder = async (req, res, next) => {
  try {
    const { orderNumber, email, phone } = req.body || {};
    const normalizedOrderNumber =
      typeof orderNumber === 'string' ? orderNumber.trim().toUpperCase() : '';
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const normalizedPhone = typeof phone === 'string' ? phone.replace(/\D/g, '') : '';
    const hasEmail = Boolean(normalizedEmail);
    const hasPhone = Boolean(normalizedPhone);

    if (!normalizedOrderNumber || hasEmail === hasPhone) {
      return sendTrackingNotFound(res);
    }

    const order = await Order.findOne({ orderNumber: normalizedOrderNumber })
      .select(
        'orderNumber customer.email customer.phone orderStatus paymentStatus paymentMethod items.title items.size items.colorName items.price items.quantity items.image subtotal shippingFee discountCode discountAmount total shippingAddress.governorate shippingAddress.city shippingAddress.addressLine createdAt updatedAt -_id'
      )
      .lean();

    const emailMatches =
      hasEmail && normalizedEmail === String(order?.customer?.email || '').trim().toLowerCase();
    const phoneMatches =
      hasPhone && normalizedPhone === String(order?.customer?.phone || '').replace(/\D/g, '');

    if (!order || (!emailMatches && !phoneMatches)) {
      return sendTrackingNotFound(res);
    }

    const safeOrder = {
      orderNumber: order.orderNumber,
      status: order.orderStatus,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      items: (order.items || []).map((item) => ({
        title: item.title,
        size: item.size,
        colorName: item.colorName,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
      })),
      subtotal: order.subtotal,
      shippingFee: order.shippingFee,
      discount: {
        code: order.discountCode,
        amount: order.discountAmount,
      },
      total: order.total,
      shippingGovernorate: order.shippingAddress?.governorate,
      shippingCity: order.shippingAddress?.city,
      shippingAddress: maskAddress(order.shippingAddress?.addressLine),
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };

    res.status(200).json({
      success: true,
      order: safeOrder,
    });
  } catch (error) {
    next(error);
  }
};

const getAllOrders = async (req, res, next) => {
  try {
    const { isPaginated, page, limit, skip } = getPagination(req.query, {
      defaultLimit: ORDER_PAGE_DEFAULT_LIMIT,
      maxLimit: ORDER_PAGE_MAX_LIMIT,
    });

    let query = Order.find().sort({ createdAt: -1 });
    if (isPaginated) query = query.skip(skip).limit(limit);

    const [records, paginatedTotal] = await Promise.all([
      query.lean(),
      isPaginated ? Order.countDocuments() : Promise.resolve(null),
    ]);
    const total = paginatedTotal ?? records.length;
    const orders = records.map((order) => ({
      ...order,
      status: order.orderStatus,
      customerName: order.customer?.fullName || '',
      customerPhone: order.customer?.phone || '',
      shippingZone: order.shippingAddress?.governorate || '',
      totalAmount: order.total,
    }));
    res.status(200).json({
      success: true,
      count: orders.length,
      ...buildPaginationMeta({
        total,
        page,
        limit: isPaginated ? limit : total || ORDER_PAGE_DEFAULT_LIMIT,
      }),
      orders,
    });
  } catch (error) {
    next(error);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }
    res.status(200).json({
      success: true,
      order: {
        ...order.toObject(),
        status: order.orderStatus,
        customerName: order.customer?.fullName || '',
        customerPhone: order.customer?.phone || '',
        shippingZone: order.shippingAddress?.governorate || '',
        totalAmount: order.total,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { paymentStatus } = req.body || {};
    const orderStatus = req.body?.orderStatus ?? req.body?.status;
    const validOrderStatuses = Order.schema.path('orderStatus').enumValues;
    const validPaymentStatuses = Order.schema.path('paymentStatus').enumValues;
    if (orderStatus === undefined && paymentStatus === undefined) {
      res.status(400);
      throw new Error('Provide orderStatus/status or paymentStatus');
    }
    if (orderStatus !== undefined && !validOrderStatuses.includes(orderStatus)) {
      res.status(400);
      throw new Error(`Invalid order status. Allowed values: ${validOrderStatuses.join(', ')}`);
    }
    if (paymentStatus !== undefined && !validPaymentStatuses.includes(paymentStatus)) {
      res.status(400);
      throw new Error(`Invalid payment status. Allowed values: ${validPaymentStatuses.join(', ')}`);
    }
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    if (orderStatus !== undefined) order.orderStatus = orderStatus;
    if (paymentStatus !== undefined) order.paymentStatus = paymentStatus;

    await order.save();

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  trackOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
};
