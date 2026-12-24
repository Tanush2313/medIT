/**
 * MedIT API Service Layer
 * -----------------------
 * Connects to the Node.js + Express + MongoDB/DiskDB + Multer + Razorpay + Socket.IO backend.
 * Falls back gracefully to localStorage if the backend server is offline.
 */

const STORAGE_KEYS = {
  PRODUCTS: 'medit_products_v2',
  ORDERS: 'medit_orders_v2',
  PHARMACIES: 'medit_pharmacies_v1',
  PARTNERS: 'medit_partners_v1',
  CUSTOMERS: 'medit_customers_v1',
  CART: 'medit_cart_v2',
  CUSTOMER_AUTH: 'medit_customer_auth_v2',
  AUTH_TOKEN: 'medit_auth_token_v1',
  PARTNER_AUTH: 'medit_partner_auth_v1',
  LOCATION: 'medit_location_v1',
};

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function getAuthToken() {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
    } else {
      window.localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    }
  } catch {
    // Ignore storage errors
  }
}

async function request(path, options = {}) {
  const token = getAuthToken();
  let resp;
  try {
    resp = await fetch(`${API_BASE}${path}`, {
      headers: {
        ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new Error('Cannot reach MedIT backend server. Start the app with "npm run dev".');
  }

  const text = await resp.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {};
  }

  if (!resp.ok) {
    if (!data.error && resp.status >= 500) {
      throw new Error('MedIT backend API is unreachable. Please restart with "npm run dev".');
    }
    throw new Error(data.error || `Request failed (${resp.status})`);
  }
  return data;
}

export const api = {
  bootstrap: () => request('/bootstrap'),
  createProduct: (payload) =>
    request('/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id, updates) =>
    request(`/products/${id}`, { method: 'PATCH', body: JSON.stringify(updates) }),
  restockProduct: (id, units = 25) =>
    request(`/products/${id}/restock`, { method: 'POST', body: JSON.stringify({ units }) }),
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),

  uploadPrescription: (file) => {
    const formData = new FormData();
    formData.append('prescription', file);
    return request('/prescriptions/upload', { method: 'POST', body: formData });
  },

  createOrder: (payload) =>
    request('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  updateOrderStatus: (id, status) =>
    request(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  verifyPrescription: (id, decision, notes) =>
    request(`/orders/${id}/verify-rx`, {
      method: 'PATCH',
      body: JSON.stringify({ decision, notes }),
    }),
  assignPartner: (id, partnerId) =>
    request(`/orders/${id}/assign-partner`, {
      method: 'PATCH',
      body: JSON.stringify({ partnerId }),
    }),

  createRazorpayOrder: (amount) =>
    request('/payments/razorpay/order', {
      method: 'POST',
      body: JSON.stringify({ amount }),
    }),
  verifyRazorpayPayment: (payload) =>
    request('/payments/razorpay/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  togglePharmacy: (id) => request(`/pharmacies/${id}/toggle`, { method: 'PATCH' }),
  updatePartnerStatus: (id, status) =>
    request(`/partners/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  resetAdminData: () => request('/admin/reset', { method: 'POST' }),

  // Customer Auth & OTP
  sendOtp: (payload) =>
    request('/auth/otp/send', { method: 'POST', body: JSON.stringify(payload) }),
  verifyOtp: (payload) =>
    request('/auth/otp/verify', { method: 'POST', body: JSON.stringify(payload) }),
  registerCustomer: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  loginCustomer: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  loginWithOtp: (payload) =>
    request('/auth/login-otp', { method: 'POST', body: JSON.stringify(payload) }),
  verifyContact: (payload) =>
    request('/auth/verify-contact', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request('/auth/me'),
  updateProfile: (updates) =>
    request('/auth/profile', { method: 'PATCH', body: JSON.stringify(updates) }),
  saveAddresses: (addresses) =>
    request('/auth/addresses', { method: 'PUT', body: JSON.stringify({ addresses }) }),
  resetPassword: (payload) =>
    request('/auth/reset-password', { method: 'POST', body: JSON.stringify(payload) }),
};

export function loadRazorpayCheckoutScript() {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export { STORAGE_KEYS };
