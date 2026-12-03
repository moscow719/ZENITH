const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
      index: true,
    },
    productTitle: {
      type: String,
      trim: true,
      maxlength: [120, 'REVIEW_PRODUCT_TITLE_TOO_LONG'],
      default: 'ATELIER COLLECTION',
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    verifiedPurchase: {
      type: Boolean,
      default: false,
    },
    authorName: {
      type: String,
      required: [true, 'REVIEW_AUTHOR_REQUIRED'],
      trim: true,
      maxlength: [80, 'REVIEW_AUTHOR_TOO_LONG'],
    },
    rating: {
      type: Number,
      required: [true, 'REVIEW_RATING_REQUIRED'],
      min: [1, 'REVIEW_RATING_MIN'],
      max: [5, 'REVIEW_RATING_MAX'],
      validate: {
        validator: Number.isInteger,
        message: 'REVIEW_RATING_NOT_INTEGER',
      },
    },
    comment: {
      type: String,
      required: [true, 'REVIEW_COMMENT_REQUIRED'],
      trim: true,
      minlength: [5, 'REVIEW_COMMENT_TOO_SHORT'],
      maxlength: [600, 'REVIEW_COMMENT_TOO_LONG'],
    },
    approved: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        delete ret.user;
        return ret;
      },
    },
  }
);

reviewSchema.index({ product: 1, approved: 1, createdAt: -1 });
reviewSchema.index({ approved: 1, createdAt: -1 });

module.exports = mongoose.model('Review', reviewSchema);