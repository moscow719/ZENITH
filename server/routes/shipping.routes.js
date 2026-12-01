const express = require('express');
const { getShippingZonesAdmin, createShippingZone, updateShippingZone, deleteShippingZone } = require('../controllers/shippingAdminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect, authorize('admin', 'staff'));
router.get('/', getShippingZonesAdmin);
router.post('/', createShippingZone);
router.put('/:id', updateShippingZone);
router.delete('/:id', authorize('admin'), deleteShippingZone);

module.exports = router;
