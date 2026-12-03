const express = require('express');
const router = express.Router();
const { register, login, logout, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { authLoginLimiter, authRegisterLimiter } = require('../middleware/rateLimiters');

router.post('/register', authRegisterLimiter, register);
router.post('/login', authLoginLimiter, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);

module.exports = router;
