const API_BASE = '/api';

const getAdminToken = () => {
  try {
    return localStorage.getItem('mealgenie_admin_jwt') || '';
  } catch {
    return '';
  }
};

export const setAdminToken = (token) => {
  try {
    if (token) localStorage.setItem('mealgenie_admin_jwt', token);
    else localStorage.removeItem('mealgenie_admin_jwt');
  } catch {}
};

async function request(endpoint, options = {}) {
  const adminToken = getAdminToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(adminToken && endpoint.startsWith('/admin') ? { Authorization: `Bearer ${adminToken}` } : {}),
    ...options.headers
  };

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || `Request failed (${res.status})`);
  }
  return data;
}

export const deliveryApi = {
  // Partner endpoints
  getPartners: () => request('/delivery/partners'),
  getPartnerDashboard: (partnerId) => request(`/delivery/partner/${partnerId}/dashboard`),
  togglePartnerOnline: (partnerId, isOnline) =>
    request(`/delivery/partner/${partnerId}/online`, {
      method: 'PATCH',
      body: JSON.stringify({ isOnline })
    }),
  claimOpenOrder: (partnerId, orderId) =>
    request(`/delivery/partner/${partnerId}/claim/${orderId}`, { method: 'POST' }),

  // Tokenized SMS Offer & Active Delivery endpoints
  getOffer: (token) => request(`/delivery/offer/${token}`),
  acceptOffer: (token) => request(`/delivery/accept/${token}`, { method: 'POST' }),
  sendLocation: (token, coords) =>
    request(`/delivery/location/${token}`, { method: 'POST', body: JSON.stringify(coords) }),
  updateStatus: (token, payload) =>
    request(`/delivery/status/${token}`, { method: 'POST', body: JSON.stringify(payload) }),

  // Admin endpoints
  adminLogin: (passcode) =>
    request('/admin/login', { method: 'POST', body: JSON.stringify({ passcode }) }),
  adminMe: () => request('/admin/me'),
  adminLogout: () => request('/admin/logout', { method: 'POST' }),
  getAdminOverview: (partnerId = 'all', period = 'all') =>
    request(`/admin/overview?partnerId=${encodeURIComponent(partnerId)}&period=${encodeURIComponent(period)}`),
  togglePartnerActivation: (partnerId, isActive) =>
    request(`/admin/partners/${partnerId}/activation`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive })
    })
};
