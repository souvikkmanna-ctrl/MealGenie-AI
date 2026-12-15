const DEFAULT_BASE = '/api';
const DIRECT_BACKEND = 'http://localhost:3001/api';

// Token helper
export const getToken = () => {
  try {
    return localStorage.getItem('mealgenie_jwt_token') || '';
  } catch {
    return '';
  }
};

export const setToken = (token) => {
  try {
    if (token) {
      localStorage.setItem('mealgenie_jwt_token', token);
    } else {
      localStorage.removeItem('mealgenie_jwt_token');
    }
  } catch (err) {
    console.error('Error setting token:', err);
  }
};

// Generic fetch wrapper with automatic fallback
async function request(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const configuredBase = import.meta.env.VITE_API_URL || DEFAULT_BASE;
  const primaryUrl = `${configuredBase}${endpoint}`;

  let res;
  let fetchError = null;

  try {
    res = await fetch(primaryUrl, {
      ...options,
      credentials: 'include',
      headers
    });
  } catch (err) {
    fetchError = err;
    // If relative proxy failed or was refused, try direct backend URL
    if (configuredBase === DEFAULT_BASE) {
      try {
        res = await fetch(`${DIRECT_BACKEND}${endpoint}`, {
          ...options,
          credentials: 'include',
          headers
        });
        fetchError = null;
      } catch (directErr) {
        fetchError = directErr;
      }
    }
  }

  // If Vite's reverse proxy returned 502/504 Bad Gateway, try direct backend connection
  if (res && (res.status === 502 || res.status === 504) && configuredBase === DEFAULT_BASE) {
    try {
      const directRes = await fetch(`${DIRECT_BACKEND}${endpoint}`, {
        ...options,
        credentials: 'include',
        headers
      });
      res = directRes;
    } catch {
      // Backend on port 3001 is completely offline
      throw new Error('MealGenie backend is not running on port 3001. Please run "npm run dev" to start both frontend & backend servers.');
    }
  }

  if (fetchError || !res) {
    const errorMsg = 'Cannot connect to the MealGenie backend. Please ensure the server is running on port 3001 (run "npm run dev").';
    console.warn(`[API] Connection failed on ${endpoint}:`, fetchError?.message || errorMsg);
    throw new Error(errorMsg);
  }

  let data;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      data = await res.json();
    } catch {
      data = {};
    }
  } else {
    const text = await res.text();
    try {
      data = JSON.parse(text);
    } catch {
      if (res.status === 502 || res.status === 504) {
        data = { message: 'MealGenie backend is offline (Port 3001). Please run "npm run dev" to launch both servers.' };
      } else {
        data = { message: text || `Server responded with status ${res.status}` };
      }
    }
  }

  if (!res.ok) {
    let errMsg = data?.message;
    if ((res.status === 502 || res.status === 504) && (!errMsg || errMsg.includes('status 502') || errMsg.includes('status 504'))) {
      errMsg = 'MealGenie backend is not running on port 3001. Please start both servers using "npm run dev".';
    }
    throw new Error(errMsg || `Request failed with status ${res.status}`);
  }

  return data;
}

export const api = {
  // Auth
  login: (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  sendOTP: (email) => request('/auth/send-otp', { method: 'POST', body: JSON.stringify({ email }) }),
  verifyOTP: (email, otp) => request('/auth/verify-otp', { method: 'POST', body: JSON.stringify({ email, otp }) }),
  completeSignup: (userData) => request('/auth/complete-signup', { method: 'POST', body: JSON.stringify(userData) }),
  forgotPassword: (email) => request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (payload) => request('/auth/reset-password', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/auth/logout', { method: 'POST' }).catch(() => { }),
  getAuthConfig: () => request('/auth/config-status').catch(() => ({ emailConfigured: false })),
  getMe: () => request('/auth/me'),

  // Profile & Addresses
  getProfile: () => request('/profile'),
  updateProfile: (data) => request('/profile', { method: 'PUT', body: JSON.stringify(data) }),
  addAddress: (address) => request('/profile/addresses', { method: 'POST', body: JSON.stringify(address) }),
  deleteAddress: (id) => request(`/profile/addresses/${id}`, { method: 'DELETE' }),
  updateDNA: (dna) => request('/profile/dna', { method: 'PUT', body: JSON.stringify({ dna }) }),

  // Cart
  getCart: () => request('/cart'),
  syncCart: (cart) => request('/cart/sync', { method: 'POST', body: JSON.stringify({ cart }) }),
  clearCart: () => request('/cart', { method: 'DELETE' }),

  // Favorites
  getFavorites: () => request('/favorites'),
  toggleFavoriteFood: (foodId) => request(`/favorites/food/${foodId}`, { method: 'POST' }),
  toggleFavoriteKitchen: (kitchenId) => request(`/favorites/kitchen/${kitchenId}`, { method: 'POST' }),

  // Orders
  getOrders: () => request('/orders'),
  getOrderById: (id) => request(`/orders/${id}`),
  getActiveOrder: () => request('/orders/active'),
  placeOrder: (orderData) => request('/orders', { method: 'POST', body: JSON.stringify(orderData) }),
  updateOrderStage: (id, stage) => request(`/orders/${id}/stage`, { method: 'PATCH', body: JSON.stringify({ stage }) }),
  verifyDeliveryOtp: (id, otp) => request(`/orders/${id}/verify-delivery-otp`, { method: 'POST', body: JSON.stringify({ otp }) }),
  rateOrder: (id, rating, feedback) => request(`/orders/${id}/rate`, { method: 'POST', body: JSON.stringify({ rating, feedback }) }),

  // Delivery Partner Portal (Token-authenticated)
  getDeliveryOffer: (token) => request(`/delivery/offer/${token}`),
  acceptDeliveryOffer: (token) => request(`/delivery/accept/${token}`, { method: 'POST' }),
  sendDriverLocation: (token, coords) =>
    request(`/delivery/location/${token}`, { method: 'POST', body: JSON.stringify(coords) }),
  updateDeliveryPartnerStatus: (token, payload) =>
    request(`/delivery/status/${token}`, { method: 'POST', body: JSON.stringify(payload) }),

  // AI & Recommendations
  aiChat: (message, mood, preferences) => request('/ai/chat', { method: 'POST', body: JSON.stringify({ message, mood, preferences }) }),

  // Food Reviews & Direct Comments
  getFoodComments: (foodId) => request(`/comments/${foodId}`),
  postFoodComment: (foodId, commentData) => request(`/comments/${foodId}`, { method: 'POST', body: JSON.stringify(commentData) }),

  // Catalog (Kitchens & Foods synced with Admin)
  getCatalog: () => request('/catalog'),

  // Health
  checkHealth: () => request('/health')
};
