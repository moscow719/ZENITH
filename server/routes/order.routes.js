const express = require('express');
const router = express.Router();
const {
  createOrder,
  trackOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { createOrderLimiter, orderTrackingLimiter } = require('../middleware/rateLimiters');

router.post('/', createOrderLimiter, createOrder);
router.post('/track', orderTrackingLimiter, trackOrder);
router.get('/', protect, authorize('admin', 'staff'), getAllOrders);
router.get('/:id', protect, authorize('admin', 'staff'), getOrderById);
router.patch('/:id/status', protect, authorize('admin', 'staff'), updateOrderStatus);

module.exports = router;
