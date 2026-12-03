const LOCAL_DEV_API_URL = 'http://localhost:5000/api';
const SAME_ORIGIN_API_URL = '/api';

const isLocalApiUrl = (value) => {
  try {
    const hostname = new URL(value, 'https://api.invalid').hostname
      .toLowerCase()
      .replace(/^\[|\]$/g, '');
    return (
      hostname === 'localhost' ||
      hostname.endsWith('.localhost') ||
      hostname.startsWith('127.') ||
      hostname === '::1' ||
      hostname === '0.0.0.0'
    );
  } catch {
    return false;
  }
};

/**
 * Explicit remote URLs are honored in every mode; loopback URLs are only valid
 * in development so a local .env cannot leak localhost into a production build.
 */
const resolveApiBaseUrl = () => {
  const configuredUrl = String(import.meta.env.VITE_API_URL || '').trim();
  if (import.meta.env.PROD && !configuredUrl) {
    throw new Error('VITE_API_URL must be configured for production');
  }
  if (import.meta.env.PROD && isLocalApiUrl(configuredUrl)) {
    throw new Error('VITE_API_URL must not point to localhost in production');
  }
  if (configuredUrl) {
    return configuredUrl.replace(/\/+$/, '');
  }
  return import.meta.env.DEV ? LOCAL_DEV_API_URL : SAME_ORIGIN_API_URL;
};

export const API_BASE_URL = resolveApiBaseUrl();
