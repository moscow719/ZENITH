const Coupon = require('../models/Coupon');
const ShippingZone = require('../models/ShippingZone');
const StoreSettings = require('../models/StoreSettings');

const PUBLIC_SETTINGS_FIELDS = [
  'storeName',
  'currency',
  'currencySymbol',
  'defaultShippingFee',
  'freeShippingThreshold',
  'whatsappNumber',
  'contactEmail',
  'themePalette',
  'maintenanceMode',
].join(' ');

const UPDATABLE_SETTINGS_FIELDS = [
  'storeName',
  'currency',
  'currencySymbol',
  'defaultShippingFee',
  'freeShippingThreshold',
  'whatsappNumber',
  'contactEmail',
  'themePalette',
  'maintenanceMode',
];

const validateCoupon = async (req, res, next) => {
  try {
    const { code, subtotal = 0 } = req.body || {};
    if (typeof code !== 'string' || !code.trim()) {
      res.status(400);
      throw new Error('Coupon code is required');
    }

    const normalized = code.trim().toUpperCase();
    const numericSubtotal = Number(subtotal);
    if (!Number.isFinite(numericSubtotal) || numericSubtotal < 0) {
      res.status(400);
      throw new Error('Subtotal must be a non-negative number');
    }

    const coupon = await Coupon.findOne({ code: normalized, isActive: true })
      .select('code discountType discountValue maxDiscountAmount minOrderAmount expiresAt usageLimit usedCount')
      .lean();

    if (!coupon) {
      res.status(404);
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

    if (numericSubtotal < (coupon.minOrderAmount || 0)) {
      res.status(400);
      throw new Error(`Minimum order amount is ${coupon.minOrderAmount}`);
    }

    let discountAmount =
      coupon.discountType === 'percentage'
        ? (numericSubtotal * coupon.discountValue) / 100
        : coupon.discountValue;

    if (coupon.maxDiscountAmount !== null && discountAmount > coupon.maxDiscountAmount) {
      discountAmount = coupon.maxDiscountAmount;
    }

    discountAmount = Math.min(discountAmount, numericSubtotal);

    res.status(200).json({
      success: true,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountAmount: Number(discountAmount.toFixed(2)),
    });
  } catch (error) {
    next(error);
  }
};

const getShippingZones = async (req, res, next) => {
  try {
    const zones = await ShippingZone.find({ isActive: true })
      .select('governorate governorateAr fee estimatedDaysMin estimatedDaysMax freeShippingThreshold')
      .sort({ governorate: 1 })
      .lean();
    res.status(200).json({
      success: true,
      zones,
    });
  } catch (error) {
    next(error);
  }
};

const getStoreSettings = async (req, res, next) => {
  try {
    const storedSettings = await StoreSettings.findOne()
      .select(PUBLIC_SETTINGS_FIELDS)
      .lean();
    const defaultSettings = new StoreSettings().toObject();
    const settings = {
      ...defaultSettings,
      ...(storedSettings || {}),
      themePalette: {
        ...defaultSettings.themePalette,
        ...(storedSettings?.themePalette || {}),
      },
    };
    delete settings._id;
    delete settings.__v;
    res.status(200).json({
      success: true,
      settings,
    });
  } catch (error) {
    next(error);
  }
};

const updateStoreSettings = async (req, res, next) => {
  try {
    const updates = {};
    for (const field of UPDATABLE_SETTINGS_FIELDS) {
      if (Object.prototype.hasOwnProperty.call(req.body || {}, field)) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      res.status(400);
      throw new Error('Provide at least one supported store setting');
    }

    const settings = await StoreSettings.findOneAndUpdate(
      {},
      { $set: updates },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    )
      .select(PUBLIC_SETTINGS_FIELDS)
      .lean();

    res.status(200).json({ success: true, settings });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  validateCoupon,
  getShippingZones,
  getStoreSettings,
  updateStoreSettings,
};
