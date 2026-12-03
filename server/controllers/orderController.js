const mongoose = require('mongoose');
const crypto = require('crypto');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const ShippingZone = require('../models/ShippingZone');
const StoreSettings = require('../models/StoreSettings');
const InventoryLog = require('../models/InventoryLog');
const CheckoutVerification = require('../models/CheckoutVerification');
const {
  assertCheckoutVerificationMailerConfigured,
  sendCheckoutVerificationCode,
} = require('../services/checkoutVerificationMailer');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

const ORDER_PAGE_DEFAULT_LIMIT = 20;
const ORDER_PAGE_MAX_LIMIT = 100;

const DEFAULT_SHIPPING_FEE = 15;
const DEFAULT_FREE_SHIPPING_THRESHOLD = 250;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[\d\s().-]+$/;
const CHECKOUT_CODE_TTL_MS = 10 * 60 * 1000;
const CHECKOUT_CODE_MAX_ATTEMPTS = 5;
const KNOWN_CITY_NAMES = new Set([
  'cairo',
  'القاهرة',
  'giza',
  'الجيزة',
  'alexandria',
  'الإسكندرية',
]);

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizeIdentityText = (value) =>
  value.normalize('NFKC').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const normalizePhone = (value) => value.replace(/\D/g, '');

const hashCheckoutToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

const getCheckoutVerificationSecret = () => {
  const secret = process.env.CHECKOUT_VERIFICATION_SECRET;
  if (typeof secret !== 'string' || Buffer.byteLength(secret, 'utf8') < 32) {
    const error = new Error('Checkout email verification is not configured');
    error.statusCode = 503;
    throw error;
  }
  return secret;
};

const hashCheckoutCode = ({ challengeId, email, phone, code }) =>
  crypto
    .createHmac('sha256', getCheckoutVerificationSecret())
    .update(`${challengeId}:${email}:${phone}:${code}`)
    .digest('hex');

const normalizeVerificationContact = (req, res) => {
  const { email, phone } = req.body || {};
  if (typeof email !== 'string' || typeof phone !== 'string') {
    res.status(400);
    throw new Error('A valid email address and phone number are required');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedPhone = normalizePhone(phone);
  if (
    normalizedEmail.length > 254 ||
    !EMAIL_REGEX.test(normalizedEmail) ||
    !PHONE_REGEX.test(phone.trim()) ||
    normalizedPhone.length < 7 ||
    normalizedPhone.length > 15
  ) {
    res.status(400);
    throw new Error('A valid email address and phone number are required');
  }

  return { email: normalizedEmail, phone: normalizedPhone };
};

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
      checkoutToken,
    } = req.body || {};

    if (
      !customer ||
      typeof customer !== 'object' ||
      Array.isArray(customer) ||
      typeof customer.fullName !== 'string' ||
      typeof customer.email !== 'string' ||
      typeof customer.phone !== 'string'
    ) {
      res.status(400);
      throw new Error('Customer fullName, email, and phone are required');
    }

    const normalizedCustomer = {
      user: req.user ? req.user._id : null,
      fullName: customer.fullName.trim(),
      email: customer.email.trim().toLowerCase(),
      phone: customer.phone.trim(),
    };
    const phoneDigits = normalizedCustomer.phone.replace(/\D/g, '');

    if (
      !normalizedCustomer.fullName ||
      normalizedCustomer.fullName.length > 120 ||
      normalizedCustomer.email.length > 254 ||
      normalizedCustomer.phone.length > 30
    ) {
      res.status(400);
      throw new Error('Customer name, email, or phone is invalid or too long');
    }

    if (
      !/\p{L}/u.test(normalizedCustomer.fullName) ||
      KNOWN_CITY_NAMES.has(normalizeIdentityText(normalizedCustomer.fullName))
    ) {
      res.status(400);
      throw new Error('Please provide a valid full name');
    }

    if (!EMAIL_REGEX.test(normalizedCustomer.email)) {
      res.status(400);
      throw new Error('Please provide a valid email address');
    }

    if (
      !PHONE_REGEX.test(normalizedCustomer.phone) ||
      phoneDigits.length < 7 ||
      phoneDigits.length > 15
    ) {
      res.status(400);
      throw new Error('Please provide a valid phone number');
    }

    if (typeof checkoutToken !== 'string' || !/^[a-f\d]{64}$/i.test(checkoutToken)) {
      res.status(403);
      throw new Error('Verify your email before placing the order');
    }

    if (!Order.schema.path('paymentMethod').enumValues.includes(paymentMethod)) {
      res.status(400);
      throw new Error('Invalid payment method');
    }

    if (
      discountCode !== undefined &&
      discountCode !== null &&
      (typeof discountCode !== 'string' || discountCode.trim().length > 40)
    ) {
      res.status(400);
      throw new Error('Discount code is invalid');
    }

    if (
      !shippingAddress ||
      typeof shippingAddress !== 'object' ||
      Array.isArray(shippingAddress) ||
      typeof shippingAddress.governorate !== 'string' ||
      typeof shippingAddress.city !== 'string' ||
      typeof shippingAddress.addressLine !== 'string' ||
      (shippingAddress.notes !== undefined && typeof shippingAddress.notes !== 'string')
    ) {
      res.status(400);
      throw new Error('Complete shippingAddress is required');
    }

    const normalizedAddress = {
      governorate: shippingAddress.governorate.trim(),
      city: shippingAddress.city.trim(),
      addressLine: shippingAddress.addressLine.trim(),
      notes: (shippingAddress.notes || '').trim(),
    };
    if (
      !normalizedAddress.governorate ||
      !normalizedAddress.city ||
      !normalizedAddress.addressLine ||
      normalizedAddress.governorate.length > 60 ||
      normalizedAddress.city.length > 80 ||
      normalizedAddress.addressLine.length > 250 ||
      normalizedAddress.notes.length > 400
    ) {
      res.status(400);
      throw new Error('Complete shippingAddress is required');
    }

    if (
      normalizeIdentityText(normalizedCustomer.fullName) ===
      normalizeIdentityText(normalizedAddress.city)
    ) {
      res.status(400);
      throw new Error('Please provide your full name, not a city name');
    }

    const checkoutTokenHash = hashCheckoutToken(checkoutToken);
    const previousVerification = await attachSession(
      CheckoutVerification.findOne({
        checkoutTokenHash,
        email: normalizedCustomer.email,
        phone: normalizePhone(normalizedCustomer.phone),
        verifiedAt: { $ne: null },
        consumedAt: { $ne: null },
        expiresAt: { $gt: new Date() },
        order: { $ne: null },
      })
    );
    if (previousVerification?.order) {
      const previousOrder = await attachSession(Order.findById(previousVerification.order));
      if (previousOrder) return previousOrder;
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

      const qty = item.quantity === undefined ? 1 : item.quantity;
      if (typeof qty !== 'number' || !Number.isSafeInteger(qty) || qty < 1) {
        res.status(400);
        throw new Error('Item quantity must be a positive integer');
      }

      if (typeof item.size !== 'string' || !item.size.trim() || item.size.length > 12) {
        res.status(400);
        throw new Error('Each order item must include a valid size');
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

      if (item.colorName !== undefined && typeof item.colorName !== 'string') {
        res.status(400);
        throw new Error('Item colorName must be a string');
      }
      const colorName = item.colorName?.trim() || '';
      if (colorName.length > 40) {
        res.status(400);
        throw new Error('Item colorName is too long');
      }

      const lineTotal = product.price * qty;
      subtotal += lineTotal;

      verifiedItems.push({
        product: product._id,
        title: product.title,
        sku: product.sku,
        size: item.size,
        colorName,
        price: product.price,
        quantity: qty,
        image: item.image || product.images?.front || '',
      });
    }

    const verification = await CheckoutVerification.findOneAndUpdate(
      {
        checkoutTokenHash,
        email: normalizedCustomer.email,
        phone: normalizePhone(normalizedCustomer.phone),
        verifiedAt: { $ne: null },
        consumedAt: null,
        expiresAt: { $gt: new Date() },
      },
      { $set: { consumedAt: new Date() } },
      { new: true, session }
    );
    if (!verification) {
      res.status(403);
      throw new Error('Verify your email before placing the order');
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
        governorate: new RegExp(`^${escapeRegex(normalizedAddress.governorate)}$`, 'i'),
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
      customer: normalizedCustomer,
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

    const linkedVerification = await CheckoutVerification.updateOne(
      { _id: verification._id, order: null },
      { $set: { order: order._id } },
      session ? { session } : undefined
    );
    if (linkedVerification.modifiedCount !== 1) {
      throw new Error('Checkout verification could not be linked to the order');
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

const requestCheckoutVerification = async (req, res, next) => {
  try {
    const contact = normalizeVerificationContact(req, res);
    getCheckoutVerificationSecret();
    assertCheckoutVerificationMailerConfigured();

    const challengeId = new mongoose.Types.ObjectId();
    const code = crypto.randomInt(100000, 1000000).toString();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + CHECKOUT_CODE_TTL_MS);

    await CheckoutVerification.updateMany(
      { email: contact.email, phone: contact.phone, consumedAt: null },
      { $set: { consumedAt: now } }
    );
    await CheckoutVerification.create({
      _id: challengeId,
      ...contact,
      codeHash: hashCheckoutCode({ challengeId, ...contact, code }),
      expiresAt,
    });

    try {
      await sendCheckoutVerificationCode(contact.email, code);
    } catch (error) {
      await CheckoutVerification.deleteOne({ _id: challengeId });
      console.error('Checkout verification email delivery failed', error);
      const unavailable = new Error('Checkout email verification is temporarily unavailable');
      unavailable.statusCode = 503;
      throw unavailable;
    }

    res.status(200).json({
      success: true,
      challengeId: challengeId.toString(),
      expiresInSeconds: CHECKOUT_CODE_TTL_MS / 1000,
    });
  } catch (error) {
    next(error);
  }
};

const verifyCheckoutVerification = async (req, res, next) => {
  try {
    const contact = normalizeVerificationContact(req, res);
    const { challengeId, code } = req.body || {};
    if (
      typeof challengeId !== 'string' ||
      !/^[a-f\d]{24}$/i.test(challengeId) ||
      typeof code !== 'string' ||
      !/^\d{6}$/.test(code)
    ) {
      res.status(400);
      throw new Error('Enter the six-digit verification code');
    }

    const now = new Date();
    const checkoutToken = crypto.randomBytes(32).toString('hex');
    const codeHash = hashCheckoutCode({
      challengeId,
      ...contact,
      code,
    });
    const verification = await CheckoutVerification.findOneAndUpdate(
      {
        _id: challengeId,
        ...contact,
        codeHash,
        attempts: { $lt: CHECKOUT_CODE_MAX_ATTEMPTS },
        verifiedAt: null,
        consumedAt: null,
        expiresAt: { $gt: now },
      },
      {
        $set: {
          verifiedAt: now,
          checkoutTokenHash: hashCheckoutToken(checkoutToken),
        },
      },
      { new: true }
    );

    if (!verification) {
      await CheckoutVerification.updateOne(
        {
          _id: challengeId,
          ...contact,
          attempts: { $lt: CHECKOUT_CODE_MAX_ATTEMPTS },
          verifiedAt: null,
          consumedAt: null,
          expiresAt: { $gt: now },
        },
        { $inc: { attempts: 1 } }
      );
      res.status(400);
      throw new Error('Verification code is invalid, expired, or already used');
    }

    res.status(200).json({ success: true, checkoutToken });
  } catch (error) {
    next(error);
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
      if (isTransactionUnsupported(error)) {
        const unavailable = new Error(
          'Checkout is temporarily unavailable because transactional storage is required'
        );
        unavailable.statusCode = 503;
        throw unavailable;
      }
      throw error;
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
    const { page, limit, skip } = getPagination(req.query, {
      defaultLimit: ORDER_PAGE_DEFAULT_LIMIT,
      maxLimit: ORDER_PAGE_MAX_LIMIT,
    });

    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const status = typeof req.query.status === 'string' ? req.query.status.trim().toLowerCase() : '';
    if (search.length > 100) {
      res.status(400);
      throw new Error('Search must be 100 characters or fewer');
    }
    if (status && !Order.schema.path('orderStatus').enumValues.includes(status)) {
      res.status(400);
      throw new Error('Invalid order status');
    }

    const filter = {};
    if (search) {
      const matcher = new RegExp(escapeRegex(search), 'i');
      filter.$or = [
        { orderNumber: matcher },
        { 'customer.fullName': matcher },
      ];
    }
    if (status) filter.orderStatus = status;

    const query = Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit);

    const [records, total] = await Promise.all([
      query.lean(),
      Order.countDocuments(filter),
    ]);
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
      count: total,
      ...buildPaginationMeta({
        total,
        page,
        limit,
      }),
      pages: Math.max(1, Math.ceil(total / limit)),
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
  requestCheckoutVerification,
  verifyCheckoutVerification,
  trackOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
};