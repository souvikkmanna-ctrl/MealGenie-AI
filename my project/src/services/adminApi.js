const DEFAULT_BASE = '/api';
const DIRECT_BACKEND = 'http://localhost:3001/api';
const ADMIN_TOKEN_KEY = 'mealgenie_admin_jwt';

export const getAdminToken = () => {
  try {
    return localStorage.getItem(ADMIN_TOKEN_KEY) || '';
  } catch {
    return '';
  }
};

export const setAdminToken = (token) => {
  try {
    if (token) {
      localStorage.setItem(ADMIN_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
    }
  } catch (err) {
    console.error('Error setting admin token:', err);
  }
};

async function adminRequest(endpoint, options = {}) {
  const token = getAdminToken();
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
    res = await fetch(primaryUrl, { ...options, credentials: 'include', headers });
  } catch (err) {
    fetchError = err;
    if (configuredBase === DEFAULT_BASE) {
      try {
        res = await fetch(`${DIRECT_BACKEND}${endpoint}`, { ...options, credentials: 'include', headers });
        fetchError = null;
      } catch (directErr) {
        fetchError = directErr;
      }
    }
  }

  if (res && (res.status === 502 || res.status === 504) && configuredBase === DEFAULT_BASE) {
    try {
      res = await fetch(`${DIRECT_BACKEND}${endpoint}`, { ...options, credentials: 'include', headers });
    } catch {
      throw new Error('MealGenie backend is not running on port 3001.');
    }
  }

  if (fetchError || !res) {
    throw new Error('Cannot connect to MealGenie backend on port 3001.');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || `Request failed (${res.status})`);
  }
  return data;
}

export const adminApi = {
  // Admin Auth
  login: (passcode) =>
    adminRequest('/admin/login', { method: 'POST', body: JSON.stringify({ passcode }) }),
  getMe: () => adminRequest('/admin/me'),
  logout: () => adminRequest('/admin/logout', { method: 'POST' }).catch(() => {}),

  // Delivery Partners & Live Monitoring
  getOverview: (partnerId = 'all', period = 'all') =>
    adminRequest(`/admin/overview?partnerId=${encodeURIComponent(partnerId)}&period=${encodeURIComponent(period)}`),
  togglePartnerActivation: (partnerId, isActive) =>
    adminRequest(`/admin/partners/${partnerId}/activation`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive })
    }),

  // Customers
  getCustomers: () => adminRequest('/admin/customers'),
  toggleCustomerStatus: (userId, isSuspended) =>
    adminRequest(`/admin/customers/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isSuspended })
    }),

  // Restaurants / Kitchens
  getKitchens: () => adminRequest('/admin/kitchens'),
  createKitchen: (payload) =>
    adminRequest('/admin/kitchens', { method: 'POST', body: JSON.stringify(payload) }),
  updateKitchen: (kitchenId, payload) =>
    adminRequest(`/admin/kitchens/${kitchenId}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteKitchen: (kitchenId) =>
    adminRequest(`/admin/kitchens/${kitchenId}`, { method: 'DELETE' }),

  // Food Items
  getFoods: () => adminRequest('/admin/foods'),
  createFood: (payload) =>
    adminRequest('/admin/foods', { method: 'POST', body: JSON.stringify(payload) }),
  updateFood: (foodId, payload) =>
    adminRequest(`/admin/foods/${foodId}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteFood: (foodId) =>
    adminRequest(`/admin/foods/${foodId}`, { method: 'DELETE' }),

  // Orders
  getOrders: () => adminRequest('/admin/orders'),
  updateOrderStage: (orderId, stage) =>
    adminRequest(`/admin/orders/${orderId}/stage`, { method: 'PATCH', body: JSON.stringify({ stage }) }),
  assignOrderPartner: (orderId, partnerId) =>
    adminRequest(`/admin/orders/${orderId}/assign`, { method: 'PATCH', body: JSON.stringify({ partnerId }) }),

  // Payments & Analytics
  getPayments: () => adminRequest('/admin/payments'),
  getAnalytics: () => adminRequest('/admin/analytics')
};
