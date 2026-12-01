const mongoose = require('mongoose');

const shippingZoneSchema = new mongoose.Schema(
  {
    governorate: {
      type: String,
      required: [true, 'Governorate name is required'],
      trim: true,
      unique: true,
    },
    governorateAr: {
      type: String,
      trim: true,
    },
    fee: {
      type: Number,
      required: [true, 'Shipping fee is required'],
      min: [0, 'Shipping fee cannot be negative'],
      default: 0,
    },
    estimatedDaysMin: {
      type: Number,
      default: 2,
      min: 1,
    },
    estimatedDaysMax: {
      type: Number,
      default: 4,
      min: 1,
    },
    freeShippingThreshold: {
      type: Number,
      default: 250,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ShippingZone', shippingZoneSchema);