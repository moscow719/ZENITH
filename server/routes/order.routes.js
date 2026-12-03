const express = require('express');
const router = express.Router();
const {
  createOrder,
  requestCheckoutVerification,
  verifyCheckoutVerification,
  trackOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  createOrderLimiter,
  orderTrackingLimiter,
  checkoutVerificationRequestLimiter,
  checkoutVerificationCodeLimiter,
} = require('../middleware/rateLimiters');

router.post(
  '/checkout-verification',
  checkoutVerificationRequestLimiter,
  requestCheckoutVerification
);
router.post(
  '/checkout-verification/verify',
  checkoutVerificationCodeLimiter,
  verifyCheckoutVerification
);
router.post('/', createOrderLimiter, createOrder);
router.post('/track', orderTrackingLimiter, trackOrder);
router.get('/', protect, authorize('admin'), getAllOrders);
router.get('/:id', protect, authorize('admin'), getOrderById);
router.patch('/:id/status', protect, authorize('admin'), updateOrderStatus);

module.exports = router;
