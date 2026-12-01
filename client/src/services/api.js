const API_BASE_URL =
  import.meta?.env?.VITE_API_URL || 'http://localhost:5000/api';

const getToken = () => {
  try {
    return localStorage.getItem('atelier_token');
  } catch {
    return null;
  }
};

export const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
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
