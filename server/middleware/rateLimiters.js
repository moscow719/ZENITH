const { rateLimit } = require('express-rate-limit');
const path = require('path');

let warnedMissingSharedStore = false;

const configuredStoreFactory = (() => {
  const moduleName = process.env.RATE_LIMIT_STORE_MODULE;
  if (!moduleName) return null;

  const resolvedModule = path.isAbsolute(moduleName)
    ? moduleName
    : moduleName.startsWith('.')
      ? path.resolve(process.cwd(), moduleName)
      : require.resolve(moduleName, { paths: [process.cwd()] });
  const adapter = require(resolvedModule);
  if (typeof adapter.createStore !== 'function') {
    throw new TypeError(
      'RATE_LIMIT_STORE_MODULE must export a synchronous createStore({ windowMs, limit }) function'
    );
  }
  return adapter.createStore;
})();

const isLoopbackAddress = (ip = '') =>
  ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(ip.toLowerCase());

const resolveRateLimitStore = (options = {}) => {
  if (options.store) return options.store;
  const createStore = options.createStore || configuredStoreFactory;
  if (typeof createStore === 'function') {
    const builtStore = createStore({
      windowMs: options.windowMs,
      limit: options.limit,
    });
    if (builtStore) return builtStore;
    throw new Error('The configured rate-limit store factory did not return a store');
  }

  if (process.env.NODE_ENV === 'production' && !warnedMissingSharedStore) {
    warnedMissingSharedStore = true;
    console.warn(
      '[rateLimiters] Using default in-memory store. Provide a shared store (e.g., Redis/Upstash) for multi-instance or serverless deployments.'
    );
  }

  return undefined;
};

const createRateLimiter = ({
  windowMs,
  limit,
  message,
  skipSuccessfulRequests = false,
  store,
  createStore,
}) => {
  const resolvedStore = resolveRateLimitStore({ store, createStore, windowMs, limit });

  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skipSuccessfulRequests,
    ...(resolvedStore ? { store: resolvedStore } : {}),
    skip: (req) =>
      process.env.NODE_ENV !== 'production' && isLoopbackAddress(req.ip),
    handler: (req, res) =>
      res.status(429).json({ success: false, message }),
  });
};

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

const checkoutVerificationRequestLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: 'Too many verification code requests. Please try again later.',
});

const checkoutVerificationCodeLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  message: 'Too many verification attempts. Please try again later.',
});

const couponValidationLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: 'Too many coupon checks. Please try again later.',
});

module.exports = {
  createRateLimiter,
  authLoginLimiter,
  authRegisterLimiter,
  createOrderLimiter,
  orderTrackingLimiter,
  checkoutVerificationRequestLimiter,
  checkoutVerificationCodeLimiter,
  couponValidationLimiter,
};