const DEFAULT_BASE = '/api';
const DIRECT_BACKEND = 'http://localhost:3001/api';
const PARTNER_TOKEN_KEY = 'mealgenie_partner_jwt';

export const getPartnerToken = () => {
  try {
    return localStorage.getItem(PARTNER_TOKEN_KEY) || '';
  } catch {
    return '';
  }
};

export const setPartnerToken = (token) => {
  try {
    if (token) {
      localStorage.setItem(PARTNER_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(PARTNER_TOKEN_KEY);
    }
  } catch (err) {
    console.error('Error setting partner token:', err);
  }
};

async function partnerRequest(endpoint, options = {}) {
  const token = getPartnerToken();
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

export const deliveryApi = {
  // Delivery Partner Auth
  sendPartnerOtp: (phone) =>
    partnerRequest('/delivery/auth/send-otp', { method: 'POST', body: JSON.stringify({ phone }) }),
  verifyPartnerOtp: (phone, otp) =>
    partnerRequest('/delivery/auth/verify-otp', { method: 'POST', body: JSON.stringify({ phone, otp }) }),
  getPartnerMe: () => partnerRequest('/delivery/auth/me'),
  logoutPartner: () => partnerRequest('/delivery/auth/logout', { method: 'POST' }).catch(() => {}),

  // Partner Operations & Dashboard
  getPartners: () => partnerRequest('/delivery/partners'),
  getPartnerDashboard: (partnerId) => partnerRequest(`/delivery/partner/${partnerId}/dashboard`),
  togglePartnerOnline: (partnerId, isOnline) =>
    partnerRequest(`/delivery/partner/${partnerId}/online`, {
      method: 'PATCH',
      body: JSON.stringify({ isOnline })
    }),
  claimOpenOrder: (partnerId, orderId) =>
    partnerRequest(`/delivery/partner/${partnerId}/claim/${orderId}`, { method: 'POST' }),
  rejectOpenOrder: (partnerId, orderId) =>
    partnerRequest(`/delivery/partner/${partnerId}/reject/${orderId}`, { method: 'POST' }),

  // Tokenized SMS Offer & Active Delivery Operations
  getOffer: (token) => partnerRequest(`/delivery/offer/${token}`),
  acceptOffer: (token) => partnerRequest(`/delivery/accept/${token}`, { method: 'POST' }),
  rejectOffer: (token) => partnerRequest(`/delivery/reject/${token}`, { method: 'POST' }),
  sendLocation: (token, coords) =>
    partnerRequest(`/delivery/location/${token}`, { method: 'POST', body: JSON.stringify(coords) }),
  updateStatus: (token, payload) =>
    partnerRequest(`/delivery/status/${token}`, { method: 'POST', body: JSON.stringify(payload) })
};
