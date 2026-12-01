const ShippingZone = require('../models/ShippingZone');

const getShippingZonesAdmin = async (req, res, next) => {
  try {
    const zones = await ShippingZone.find().sort({ governorate: 1 }).lean();
    res.status(200).json({ success: true, count: zones.length, zones, shippingZones: zones });
  } catch (error) { next(error); }
};

const createShippingZone = async (req, res, next) => {
  try {
    const { governorate, governorateAr, fee, estimatedDaysMin, estimatedDaysMax, freeShippingThreshold, isActive } = req.body || {};
    if (typeof governorate !== 'string' || !governorate.trim()) {
      res.status(400);
      throw new Error('Governorate is required');
    }
    const zone = await ShippingZone.create({ governorate: governorate.trim(), governorateAr, fee, estimatedDaysMin, estimatedDaysMax, freeShippingThreshold, isActive });
    res.status(201).json({ success: true, zone });
  } catch (error) { next(error); }
};

const updateShippingZone = async (req, res, next) => {
  try {
    const updates = {};
    for (const field of ['governorate', 'governorateAr', 'fee', 'estimatedDaysMin', 'estimatedDaysMax', 'freeShippingThreshold', 'isActive']) {
      if (Object.hasOwn(req.body || {}, field)) updates[field] = req.body[field];
    }
    if (Object.keys(updates).length === 0) {
      res.status(400);
      throw new Error('Provide at least one supported shipping zone field');
    }
    const zone = await ShippingZone.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!zone) { res.status(404); throw new Error('Shipping zone not found'); }
    res.status(200).json({ success: true, zone });
  } catch (error) { next(error); }
};

const deleteShippingZone = async (req, res, next) => {
  try {
    const zone = await ShippingZone.findByIdAndDelete(req.params.id);
    if (!zone) { res.status(404); throw new Error('Shipping zone not found'); }
    res.status(200).json({ success: true, message: 'Shipping zone deleted successfully' });
  } catch (error) { next(error); }
};

module.exports = { getShippingZonesAdmin, createShippingZone, updateShippingZone, deleteShippingZone };
