const express = require('express');
const { getDashboard, getInventoryLogs } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect, authorize('admin', 'staff'));
router.get('/dashboard', getDashboard);
router.get('/inventory-logs', getInventoryLogs);

module.exports = router;
