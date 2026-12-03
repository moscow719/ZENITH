const express = require('express');
const { getDashboard, getInventoryLogs, getCustomers } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect, authorize('admin'));
router.get('/dashboard', getDashboard);
router.get('/inventory-logs', getInventoryLogs);
router.get('/customers', getCustomers);

module.exports = router;
