const { rateLimit } = require('express-rate-limit');

const isLoopbackAddress = (ip = '') =>
  ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(ip.toLowerCase());

const createRateLimiter = ({ windowMs, limit, message, skipSuccessfulRequests = false }) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skipSuccessfulRequests,
    skip: (req) =>
      process.env.NODE_ENV !== 'production' && isLoopbackAddress(req.ip),
    handler: (req, res) =>
      res.status(429).json({ success: false, message }),
  });

const authLoginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: 'Too many login attempts. Please try again later.',
});

const authRegisterLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  message: 'Too many registration attempts. Please try again later.',
});

const createOrderLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 60,
  message: 'Too many order attempts. Please try again later.',
});

const orderTrackingLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  message: 'Too many tracking requests. Please try again later.',
});

const couponValidationLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: 'Too many coupon checks. Please try again later.',
});

module.exports = {
  authLoginLimiter,
  authRegisterLimiter,
  createOrderLimiter,
  orderTrackingLimiter,
  couponValidationLimiter,
};
