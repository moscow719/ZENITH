const { TOKEN_COOKIE_NAME } = require('./authMiddleware');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const AUTH_MUTATION_PATH = /^\/api\/auth\/(?:login|register|logout)(?:\/|$)/;

const hasAuthCookie = (cookieHeader = '') =>
  typeof cookieHeader === 'string' &&
  cookieHeader.split(';').some((part) => part.trim().startsWith(`${TOKEN_COOKIE_NAME}=`));

const getRequestOrigin = (req) => {
  const origin = req.get('origin');
  if (origin) return origin;

  const referer = req.get('referer');
  if (!referer) return '';

  try {
    return new URL(referer).origin;
  } catch {
    return '';
  }
};

const createCsrfProtection = (allowedOrigins) => (req, res, next) => {
  if (SAFE_METHODS.has(req.method)) return next();

  const requestOrigin = getRequestOrigin(req);
  const requiresOrigin =
    hasAuthCookie(req.headers.cookie) ||
    AUTH_MUTATION_PATH.test(req.originalUrl.split('?')[0]);

  if (!requestOrigin) {
    if (!requiresOrigin) return next();
    return res.status(403).json({
      success: false,
      message: 'A valid Origin or Referer header is required.',
    });
  }

  if (!allowedOrigins.has(requestOrigin)) {
    return res.status(403).json({
      success: false,
      message: 'Request origin is not allowed.',
    });
  }

  return next();
};

module.exports = createCsrfProtection;
