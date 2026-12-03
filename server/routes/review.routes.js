const express = require('express');
const rateLimit = require('express-rate-limit');
const { getReviews, createReview } = require('../controllers/reviewController');

const router = express.Router();

const createReviewLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'REVIEW_RATE_LIMIT_EXCEEDED' },
});

router.get('/', getReviews);
router.post('/', createReviewLimiter, createReview);

module.exports = router;