import express from 'express';
import jwt from 'jsonwebtoken';
import { readDB, writeDB } from '../db.js';
import { JWT_SECRET } from '../middleware/auth.js';
import { ensurePartnersInDB, getPartnersFromDB } from '../config/deliveryPartners.js';
import {
  buildPartnerEarningsSummary,
  computeOrderEarning,
  filterByPeriod
} from '../services/partnerAnalyticsService.js';
import { broadcastAdminEvent } from '../services/deliveryRealtime.js';

const router = express.Router();

const ADMIN_COOKIE_NAME = 'mealgenie_admin_token';
const getAdminPasscode = () => (process.env.ADMIN_PASSCODE || 'admin123').trim();

const getCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/'
  };
};

const verifyAdmin = (req, res, next) => {
  const token =
    req.cookies?.[ADMIN_COOKIE_NAME] ||
    (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.split(' ')[1] : null);

  if (!token) {
    return res.status(401).json({ success: false, message: 'Admin authentication required.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'mealgenie_admin') {
      return res.status(403).json({ success: false, message: 'Forbidden: Admin access only.' });
    }
    req.admin = decoded;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Admin session expired. Please sign in again.' });
  }
};

// ============================================================
// 1. ADMIN AUTH (HTTP-ONLY COOKIE + BEARER FALLBACK)
// ============================================================
router.post('/login', (req, res) => {
  const { passcode } = req.body || {};
  if (!passcode || passcode.trim() !== getAdminPasscode()) {
    return res.status(401).json({
      success: false,
      message: 'Invalid Admin Passcode.'
    });
  }

  const token = jwt.sign({ role: 'mealgenie_admin', name: 'MealGenie Admin' }, JWT_SECRET, {
    expiresIn: '12h'
  });

  res.cookie(ADMIN_COOKIE_NAME, token, {
    ...getCookieOptions(),
    maxAge: 12 * 60 * 60 * 1000
  });

  return res.json({
    success: true,
    message: 'Admin authenticated successfully.',
    token,
    admin: { name: 'MealGenie Admin', role: 'mealgenie_admin' }
  });
});

router.get('/me', verifyAdmin, (req, res) => {
  res.json({
    success: true,
    admin: { name: req.admin.name, role: req.admin.role }
  });
});

router.post('/logout', (req, res) => {
  res.clearCookie(ADMIN_COOKIE_NAME, getCookieOptions());
  res.json({ success: true, message: 'Admin logged out.' });
});

// ============================================================
// 2. ADMIN OVERVIEW: ALL 5 PARTNERS, LIVE DELIVERIES & REPORTS
// ============================================================
router.get('/overview', verifyAdmin, (req, res) => {
  const { partnerId = 'all', period = 'all' } = req.query;
  const db = readDB();
  const changed = ensurePartnersInDB(db);
  if (changed) writeDB(db);

  const partners = getPartnersFromDB(db);
  const nowMs = Date.now();

  const partnerCards = partners.map(partner => {
    const analytics = buildPartnerEarningsSummary(db.orders, partner, nowMs);
    const activeOrder = db.orders.find(o => o.driver?.id === partner.id && o.stage < 7) || null;
    return {
      ...partner,
      earnings: analytics.summary,
      activeOrderId: activeOrder?.id || null,
      activeOrderStage: activeOrder?.stage || null
    };
  });

  // Active deliveries monitoring (any order not yet stage 7)
  const activeDeliveries = db.orders
    .filter(o => o.stage < 7)
    .map(o => ({
      id: o.id,
      kitchenName: o.kitchenName,
      deliveryAddress: o.deliveryAddress,
      totalAmount: Number(o.totalAmount) || 0,
      paymentMethod: o.paymentMethod,
      status: o.status,
      stage: o.stage,
      etaMinutes: o.etaMinutes,
      assignmentStatus: o.assignmentStatus || (o.driver ? 'assigned' : 'pending_acceptance'),
      driver: o.driver || null,
      driverLocation: o.driverLocation || null,
      otpVerified: !!o.otpVerified,
      placedAt: o.placedAt,
      partnerEarning: computeOrderEarning(o)
    }));

  // Partner-wise delivery history & earnings report filtered by partnerId & period
  const targetPartners = partnerId === 'all' ? partners : partners.filter(p => p.id === partnerId);
  const reportRows = [];

  for (const p of targetPartners) {
    const analytics = buildPartnerEarningsSummary(db.orders, p, nowMs);
    for (const row of analytics.deliveryHistory) {
      const ts = Date.parse(row.deliveredAt || row.placedAt);
      if (filterByPeriod(ts, period, nowMs)) {
        reportRows.push(row);
      }
    }
  }

  reportRows.sort((a, b) => Date.parse(b.deliveredAt || b.placedAt) - Date.parse(a.deliveredAt || a.placedAt));

  const platformTotals = partnerCards.reduce(
    (acc, p) => {
      acc.dailyEarnings += p.earnings.dailyEarnings;
      acc.weeklyEarnings += p.earnings.weeklyEarnings;
      acc.monthlyEarnings += p.earnings.monthlyEarnings;
      acc.totalEarnings += p.earnings.totalEarnings;
      acc.completedDeliveries += p.earnings.completedDeliveries;
      if (p.isActive) acc.activePartners += 1;
      if (p.isActive && p.isOnline) acc.onlinePartners += 1;
      return acc;
    },
    {
      dailyEarnings: 0,
      weeklyEarnings: 0,
      monthlyEarnings: 0,
      totalEarnings: 0,
      completedDeliveries: 0,
      activePartners: 0,
      onlinePartners: 0
    }
  );

  res.json({
    success: true,
    platformTotals,
    partners: partnerCards,
    activeDeliveries,
    reportRows
  });
});

// ============================================================
// 3. ADMIN CONTROL: ACTIVATE / DEACTIVATE PARTNER
// ============================================================
router.patch('/partners/:partnerId/activation', verifyAdmin, (req, res) => {
  const db = readDB();
  ensurePartnersInDB(db);

  const idx = db.partners.findIndex(p => p.id === req.params.partnerId);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Delivery partner not found.' });
  }

  const partner = db.partners[idx];
  const nextActive = typeof req.body?.isActive === 'boolean' ? req.body.isActive : !partner.isActive;
  partner.isActive = nextActive;
  if (!nextActive) {
    partner.isOnline = false;
  }
  partner.lastSeenAt = new Date().toISOString();

  db.partners[idx] = partner;
  writeDB(db);

  broadcastAdminEvent('partner_status_updated', { partner });

  return res.json({
    success: true,
    message: `${partner.name} has been ${nextActive ? 'Activated' : 'Deactivated'}.`,
    partner
  });
});

export default router;
