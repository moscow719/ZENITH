const express = require('express');
const { getCoupons, createCoupon, updateCoupon, deleteCoupon } = require('../controllers/couponAdminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();
router.get('/', protect, authorize('admin', 'staff'), getCoupons);
router.post('/', protect, authorize('admin', 'staff'), createCoupon);
router.put('/:id', protect, authorize('admin', 'staff'), updateCoupon);
router.delete('/:id', protect, authorize('admin'), deleteCoupon);

module.exports = router;
