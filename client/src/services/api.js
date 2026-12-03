import { API_BASE_URL } from './apiBaseUrl';

export const apiRequest = async (endpoint, options = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
};

export const storeApi = {
  getProducts: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/products${query ? `?${query}` : ''}`);
  },
  getProductBySlug: (slug) => apiRequest(`/products/${slug}`),
  validateCoupon: (code, subtotal) =>
    apiRequest('/store/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal }),
    }),
  getShippingZones: () => apiRequest('/store/shipping-zones'),
  getSettings: () => apiRequest('/store/settings'),
  requestCheckoutVerification: (payload) =>
    apiRequest('/orders/checkout-verification', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  verifyCheckoutVerification: (payload) =>
    apiRequest('/orders/checkout-verification/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  createOrder: (payload) =>
    apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  trackOrder: (verification) =>
    apiRequest('/orders/track', {
      method: 'POST',
      body: JSON.stringify(verification),
    }),
};