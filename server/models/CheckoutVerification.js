const mongoose = require('mongoose');

const checkoutVerificationSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 15,
    },
    codeHash: {
      type: String,
      required: true,
      select: false,
    },
    checkoutTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      default: null,
    },
    attempts: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    consumedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

checkoutVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
checkoutVerificationSchema.index(
  { checkoutTokenHash: 1 },
  { unique: true, sparse: true }
);

module.exports = mongoose.model('CheckoutVerification', checkoutVerificationSchema);
