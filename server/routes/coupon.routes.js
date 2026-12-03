const express = require('express');
const { getCoupons, createCoupon, updateCoupon, deleteCoupon } = require('../controllers/couponAdminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();
router.get('/', protect, authorize('admin'), getCoupons);
router.post('/', protect, authorize('admin'), createCoupon);
router.put('/:id', protect, authorize('admin'), updateCoupon);
router.delete('/:id', protect, authorize('admin'), deleteCoupon);

module.exports = router;
