const mongoose = require('mongoose');
const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');

const buildReviewSummary = async (filter = {}) => {
  const matchStage = { approved: true, ...filter };
  const stats = await Review.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalCount: { $sum: 1 },
        averageRating: { $avg: '$rating' },
      },
    },
  ]);

  if (!stats.length) {
    return {
      averageRating: 0,
      totalCount: 0,
    };
  }

  return {
    averageRating: Number(stats[0].averageRating.toFixed(1)),
    totalCount: stats[0].totalCount,
  };
};

const getReviews = async (req, res, next) => {
  try {
    const query = { approved: true };
    const summaryFilter = {};

    if (req.query.productId) {
      if (!mongoose.Types.ObjectId.isValid(req.query.productId)) {
        return res.status(400).json({
          message: 'INVALID_PRODUCT_ID',
        });
      }
      query.product = req.query.productId;
      summaryFilter.product = new mongoose.Types.ObjectId(req.query.productId);
    }

    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);

    const [reviews, summary] = await Promise.all([
      Review.find(query).sort({ createdAt: -1 }).limit(limit),
      buildReviewSummary(summaryFilter),
    ]);

    return res.status(200).json({
      reviews,
      summary,
    });
  } catch (err) {
    return next(err);
  }
};

const createReview = async (req, res, next) => {
  try {
    const authorName = typeof req.body.authorName === 'string' ? req.body.authorName.trim() : '';
    const comment = typeof req.body.comment === 'string' ? req.body.comment.trim() : '';
    const rawRating = Number(req.body.rating);
    const rawProductId = typeof req.body.productId === 'string' ? req.body.productId.trim() : '';
    const rawProductTitle =
      typeof req.body.productTitle === 'string' ? req.body.productTitle.trim() : '';
    const orderNumber =
      typeof req.body.orderNumber === 'string' ? req.body.orderNumber.trim() : '';

    if (!authorName) {
      return res.status(400).json({ message: 'REVIEW_AUTHOR_REQUIRED' });
    }
    if (authorName.length > 80) {
      return res.status(400).json({ message: 'REVIEW_AUTHOR_TOO_LONG' });
    }
    if (!Number.isInteger(rawRating) || rawRating < 1 || rawRating > 5) {
      return res.status(400).json({ message: 'REVIEW_RATING_INVALID' });
    }
    if (!comment) {
      return res.status(400).json({ message: 'REVIEW_COMMENT_REQUIRED' });
    }
    if (comment.length < 5) {
      return res.status(400).json({ message: 'REVIEW_COMMENT_TOO_SHORT' });
    }
    if (comment.length > 600) {
      return res.status(400).json({ message: 'REVIEW_COMMENT_TOO_LONG' });
    }

    let productDoc = null;
    if (rawProductId) {
      if (!mongoose.Types.ObjectId.isValid(rawProductId)) {
        return res.status(400).json({ message: 'INVALID_PRODUCT_ID' });
      }
      productDoc = await Product.findById(rawProductId).select('_id title');
      if (!productDoc) {
        return res.status(404).json({ message: 'PRODUCT_NOT_FOUND' });
      }
    }

    let verifiedPurchase = false;
    if (orderNumber) {
      const orderQuery = {
        orderNumber,
        status: { $in: ['Delivered', 'Completed', 'Paid'] },
      };
      if (productDoc) {
        orderQuery['items.product'] = productDoc._id;
      }
      const matchingOrder = await Order.findOne(orderQuery).select('_id');
      verifiedPurchase = Boolean(matchingOrder);
    }

    const resolvedProductTitle =
      productDoc?.title || rawProductTitle || 'ATELIER COLLECTION';

    const created = await Review.create({
      product: productDoc ? productDoc._id : null,
      productTitle: resolvedProductTitle.slice(0, 120),
      user: req.user?._id || null,
      verifiedPurchase,
      authorName,
      rating: rawRating,
      comment,
      approved: true,
    });

    const summary = await buildReviewSummary(
      productDoc ? { product: productDoc._id } : {}
    );

    return res.status(201).json({
      review: created,
      summary,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getReviews,
  createReview,
};