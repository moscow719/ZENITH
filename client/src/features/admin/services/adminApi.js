import { API_BASE_URL as BASE_URL } from "../../../services/apiBaseUrl";

export const ADMIN_SESSION_INVALID_EVENT = "atelier:admin-session-invalid";

const clearSession = () => {
  try {
    localStorage.removeItem("aw_admin_token");
  } catch {
    // Storage may be unavailable in restricted browser contexts.
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(ADMIN_SESSION_INVALID_EVENT));
  }
};

const getToken = () => {
  try {
    return localStorage.getItem("aw_admin_token") || "";
  } catch {
    return "";
  }
};

const request = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) clearSession();
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
};

const withQuery = (endpoint, params = {}) => {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== "")
  ).toString();
  if (!query) return endpoint;
  return `${endpoint}${endpoint.includes("?") ? "&" : "?"}${query}`;
};

export const adminApi = {
  clearSession,
  login: (credentials) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),
  getMe: () => request("/auth/me"),

  getDashboardStats: () => request("/admin/dashboard"),

  // Optional { page, limit } enables server-side pagination; omit for the full list.
  getProducts: (params) => request(withQuery("/products?includeInactive=true", params)),
  adjustProductStock: (id, payload) =>
    request(`/products/${id}/stock`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  createProduct: (payload) =>
    request("/products", { method: "POST", body: JSON.stringify(payload) }),
  updateProduct: (id, payload) =>
    request(`/products/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteProduct: (id) => request(`/products/${id}`, { method: "DELETE" }),

  getCategories: () => request("/categories"),
  createCategory: (payload) =>
    request("/categories", { method: "POST", body: JSON.stringify(payload) }),
  updateCategory: (id, payload) =>
    request(`/categories/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteCategory: (id) => request(`/categories/${id}`, { method: "DELETE" }),

  getOrders: (params) => request(withQuery("/orders", params)),
  getOrderById: (id) => request(`/orders/${id}`),
  updateOrderStatus: (id, status) =>
    request(`/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ orderStatus: status }),
    }),

  getShippingZones: () => request("/shipping"),
  createShippingZone: (payload) =>
    request("/shipping", { method: "POST", body: JSON.stringify(payload) }),
  updateShippingZone: (id, payload) =>
    request(`/shipping/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteShippingZone: (id) => request(`/shipping/${id}`, { method: "DELETE" }),

  getCoupons: () => request("/coupons"),
  createCoupon: (payload) =>
    request("/coupons", { method: "POST", body: JSON.stringify(payload) }),
  updateCoupon: (id, payload) =>
    request(`/coupons/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteCoupon: (id) => request(`/coupons/${id}`, { method: "DELETE" }),

  getInventoryLogs: () => request("/admin/inventory-logs"),

  getSettings: () => request("/store/settings"),
  updateSettings: (payload) =>
    request("/store/settings", { method: "PUT", body: JSON.stringify(payload) }),
};
