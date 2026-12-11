const mongoose = require('mongoose');

const storeSettingsSchema = new mongoose.Schema(
  {
    storeName: {
      type: String,
      default: 'ATELIER WARDROBE',
      trim: true,
    },
    currency: {
      type: String,
      default: 'EGP',
      trim: true,
    },
    currencySymbol: {
      type: String,
      default: 'EGP',
      trim: true,
    },
    defaultShippingFee: {
      type: Number,
      default: 15,
      min: [0, 'Default shipping fee cannot be negative'],
    },
    freeShippingThreshold: {
      type: Number,
      default: 250,
      min: 0,
    },
    whatsappNumber: {
      type: String,
      default: '',
      trim: true,
    },
    contactEmail: {
      type: String,
      default: '',
      trim: true,
    },
    themePalette: {
      bg: { type: String, default: '#F5F1EA' },
      surface: { type: String, default: '#EDE7DC' },
      ink: { type: String, default: '#141413' },
      muted: { type: String, default: '#6E6A63' },
    },
    maintenanceMode: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StoreSettings', storeSettingsSchema);