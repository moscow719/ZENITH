const Coupon = require('../models/Coupon');

const normalizeCouponPayload = (body = {}) => {
  const updates = {};
  if (Object.hasOwn(body, 'code')) updates.code = typeof body.code === 'string' ? body.code.trim().toUpperCase() : body.code;
  if (Object.hasOwn(body, 'discountType')) updates.discountType = body.discountType;
  if (Object.hasOwn(body, 'discountValue')) updates.discountValue = body.discountValue;
  else if (Object.hasOwn(body, 'discountPercent')) updates.discountValue = body.discountPercent;
  for (const field of ['minOrderAmount', 'maxDiscountAmount', 'usageLimit', 'usedCount', 'expiresAt']) {
    if (Object.hasOwn(body, field)) updates[field] = body[field];
  }
  if (Object.hasOwn(body, 'isActive')) updates.isActive = body.isActive;
  else if (Object.hasOwn(body, 'active')) updates.isActive = body.active;
  return updates;
};

const presentCoupon = (coupon) => {
  const value = coupon.toObject ? coupon.toObject() : coupon;
  return {
    ...value,
    discountPercent: value.discountType === 'percentage' ? value.discountValue : undefined,
    active: value.isActive,
  };
};

const getCoupons = async (req, res, next) => {
  try {
    const coupons = (await Coupon.find().sort({ createdAt: -1 }).lean()).map(presentCoupon);
    res.status(200).json({ success: true, count: coupons.length, coupons });
  } catch (error) { next(error); }
};

const createCoupon = async (req, res, next) => {
  try {
    const payload = normalizeCouponPayload(req.body);
    if (payload.discountValue === undefined && payload.discountType === 'percentage') {
      res.status(400);
      throw new Error('discountValue or discountPercent is required');
    }
    payload.discountType = payload.discountType || 'percentage';
    if (payload.discountType === 'percentage' && Number(payload.discountValue) > 100) {
      res.status(400);
      throw new Error('Percentage discount cannot exceed 100');
    }
    const coupon = await Coupon.create(payload);
    res.status(201).json({ success: true, coupon: presentCoupon(coupon) });
  } catch (error) { next(error); }
};

const updateCoupon = async (req, res, next) => {
  try {
    const updates = normalizeCouponPayload(req.body);
    if (Object.keys(updates).length === 0) {
      res.status(400);
      throw new Error('Provide at least one supported coupon field');
    }
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) { res.status(404); throw new Error('Coupon not found'); }
    Object.assign(coupon, updates);
    if (coupon.discountType === 'percentage' && coupon.discountValue > 100) {
      res.status(400);
      throw new Error('Percentage discount cannot exceed 100');
    }
    await coupon.save();
    res.status(200).json({ success: true, coupon: presentCoupon(coupon) });
  } catch (error) { next(error); }
};

const deleteCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) { res.status(404); throw new Error('Coupon not found'); }
    res.status(200).json({ success: true, message: 'Coupon deleted successfully' });
  } catch (error) { next(error); }
};

module.exports = { getCoupons, createCoupon, updateCoupon, deleteCoupon };
