const express = require('express');
const router = express.Router();
const {
  validateCoupon,
  getShippingZones,
  getStoreSettings,
  updateStoreSettings,
} = require('../controllers/storeController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { couponValidationLimiter } = require('../middleware/rateLimiters');

router.post('/coupons/validate', couponValidationLimiter, validateCoupon);
router.get('/shipping-zones', getShippingZones);
router.get('/settings', getStoreSettings);
router.put('/settings', protect, authorize('admin'), updateStoreSettings);

module.exports = router;
