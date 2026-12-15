import express from 'express';
import crypto from 'crypto';
import { readDB, writeDB } from '../db.js';
import { JWT_SECRET } from '../middleware/auth.js';
import {
  issuePartnerJwt,
  setPartnerCookie,
  clearPartnerCookie,
  verifyPartnerToken
} from '../middleware/partnerAuth.js';
import {
  ensurePartnersInDB,
  getPartnersFromDB,
  findPartnerInDB,
  findPartnerByPhone,
  normalizeIndianPhone
} from '../config/deliveryPartners.js';
import {
  createAssignedPartnerToken,
  createOfferToken,
  verifyDeliveryToken,
  sendPartnerLoginOtpSms,
  getSmsProviderStatus
} from '../services/smsService.js';
import {
  broadcastAdminEvent,
  broadcastOrderEvent,
  subscribeAdminStream,
  subscribeOrderStream
} from '../services/deliveryRealtime.js';
import {
  buildPartnerEarningsSummary,
  computeOrderEarning
} from '../services/partnerAnalyticsService.js';
import { syncOrderToSupabase, updateOrderStageInSupabase } from '../services/supabaseService.js';

const router = express.Router();

// Atomic in-memory lock per orderId so simultaneous requests cannot claim the same order
const inFlightAcceptLocks = new Set();
const partnerOtpStore = new Map();

const hashPartnerOtp = (otp, salt) =>
  crypto.createHmac('sha256', JWT_SECRET).update(`partner_login:${otp}:${salt}`).digest('hex');

const STAGE_TITLES = {
  1: 'Order Placed',
  2: 'Partner Assigned',
  3: 'Preparing in Kitchen',
  4: 'Order Packed & Ready',
  5: 'Driver Picked Up',
  6: 'Genie Rider on the Way',
  7: 'Delivered'
};

const hashDeliveryOTP = (otp, salt) =>
  crypto.createHmac('sha256', JWT_SECRET).update(`delivery:${otp}:${salt}`).digest('hex');

const verifyDeliveryOTPHash = (enteredOtp, salt, storedHash) => {
  if (!salt || !storedHash) return false;
  const computed = Buffer.from(hashDeliveryOTP(enteredOtp, salt));
  const stored = Buffer.from(storedHash);
  if (computed.length !== stored.length) return false;
  return crypto.timingSafeEqual(computed, stored);
};

// Build safe order payload for the partner portal (NEVER exposes customer deliveryOtp)
const sanitizeOrderForPartner = (order) => ({
  id: order.id,
  placedAt: order.placedAt,
  kitchenName: order.kitchenName,
  kitchenId: order.kitchenId,
  items: order.items,
  totalAmount: order.totalAmount,
  tipAmount: Number(order.tipAmount) || 0,
  paymentMethod: order.paymentMethod,
  deliveryAddress: order.deliveryAddress,
  status: order.status,
  stage: order.stage,
  etaMinutes: order.etaMinutes,
  assignmentStatus: order.assignmentStatus || 'pending_acceptance',
  driver: order.driver || null,
  driverLocation: order.driverLocation || null,
  otpVerified: !!order.otpVerified,
  partnerEarning: computeOrderEarning(order)
});

const sanitizeOrderForStream = (order) => ({
  id: order.id,
  kitchenName: order.kitchenName,
  deliveryAddress: order.deliveryAddress,
  totalAmount: order.totalAmount,
  status: order.status,
  stage: order.stage,
  etaMinutes: order.etaMinutes,
  assignmentStatus: order.assignmentStatus,
  driver: order.driver,
  driverLocation: order.driverLocation,
  otpVerified: !!order.otpVerified,
  partnerEarning: order.partnerEarning || computeOrderEarning(order),
  demoSmsLinks: order.demoSmsLinks || []
});

// Shared atomic first-accept-wins helper
const claimOrderForPartner = async (orderId, partnerId) => {
  if (inFlightAcceptLocks.has(orderId)) {
    return {
      status: 409,
      body: {
        success: false,
        alreadyClaimed: true,
        message: 'Another partner is currently claiming this order.'
      }
    };
  }

  inFlightAcceptLocks.add(orderId);
  try {
    const db = readDB();
    const partner = findPartnerInDB(db, partnerId);
    if (!partner) {
      return { status: 404, body: { success: false, message: 'Partner record not found.' } };
    }

    if (!partner.isActive) {
      return {
        status: 403,
        body: {
          success: false,
          deactivated: true,
          message: 'Your delivery partner account has been deactivated by Admin.'
        }
      };
    }

    const idx = db.orders.findIndex(o => o.id === orderId);
    if (idx === -1) {
      return { status: 404, body: { success: false, message: 'Order not found.' } };
    }

    const order = db.orders[idx];

    if (order.driver?.id === partner.id && order.assignmentStatus !== 'pending_acceptance') {
      return {
        status: 200,
        body: {
          success: true,
          message: 'You are already assigned to this order.',
          partner,
          assignmentToken: createAssignedPartnerToken(order.id, partner.id),
          order: sanitizeOrderForPartner(order)
        }
      };
    }

    if (order.assignmentStatus !== 'pending_acceptance' || order.driver) {
      return {
        status: 409,
        body: {
          success: false,
          alreadyClaimed: true,
          claimedByName: order.driver?.name || 'Another partner',
          message: `Too late! ${order.driver?.name || 'Another partner'} already accepted Order #${orderId}.`
        }
      };
    }

    order.driver = {
      id: partner.id,
      name: partner.name,
      phone: partner.phone,
      displayPhone: partner.displayPhone,
      rating: partner.rating,
      vehicleNumber: partner.vehicleNumber,
      photo: partner.photo
    };
    order.assignmentStatus = 'assigned';
    order.acceptedAt = new Date().toISOString();
    order.partnerEarning = computeOrderEarning(order, partner.basePay);

    if ((order.stage || 1) < 2) {
      order.stage = 2;
      order.status = STAGE_TITLES[2];
      order.etaMinutes = 20;
    }

    if (Array.isArray(order.demoSmsLinks)) {
      order.demoSmsLinks = order.demoSmsLinks.map(link => ({
        ...link,
        offerStatus: link.partnerId === partner.id ? 'accepted' : 'expired'
      }));
    }

    partner.lastSeenAt = new Date().toISOString();
    db.orders[idx] = order;
    writeDB(db);

    const assignmentToken = createAssignedPartnerToken(order.id, partner.id);
    broadcastOrderEvent(order.id, 'order_accepted', sanitizeOrderForStream(order));
    syncOrderToSupabase(order).catch(err => console.warn('[Supabase Delivery Accept Note]:', err.message));

    return {
      status: 200,
      body: {
        success: true,
        message: `Order #${order.id} assigned to you (${partner.name})!`,
        partner,
        assignmentToken,
        order: sanitizeOrderForPartner(order)
      }
    };
  } finally {
    inFlightAcceptLocks.delete(orderId);
  }
};

// ============================================================
// 0. DELIVERY PARTNER AUTHENTICATION (PHONE + OTP)
// ============================================================
router.post('/auth/send-otp', async (req, res) => {
  const { phone } = req.body || {};
  const tenDigits = normalizeIndianPhone(phone);
  if (tenDigits.length !== 10) {
    return res.status(400).json({
      success: false,
      message: 'Please enter a valid 10-digit registered partner mobile number.'
    });
  }

  const db = readDB();
  const partner = findPartnerByPhone(db, phone);
  if (!partner) {
    return res.status(404).json({
      success: false,
      message: 'No MealGenie delivery partner is registered with this mobile number.'
    });
  }

  if (!partner.isActive) {
    return res.status(403).json({
      success: false,
      deactivated: true,
      message: 'Your delivery partner account has been deactivated by Admin.'
    });
  }

  const otp = crypto.randomInt(100000, 1000000).toString();
  const salt = crypto.randomBytes(12).toString('hex');
  partnerOtpStore.set(tenDigits, {
    hash: hashPartnerOtp(otp, salt),
    salt,
    partnerId: partner.id,
    expiresAt: Date.now() + 5 * 60 * 1000,
    attempts: 0
  });

  const smsRes = await sendPartnerLoginOtpSms(partner, otp);
  const smsStatus = getSmsProviderStatus();
  const exposeTestOtp = !smsStatus.configured || process.env.ALLOW_TEST_OTP === 'true';

  return res.json({
    success: true,
    message: smsRes.delivered
      ? `OTP sent via SMS to ${partner.displayPhone}`
      : `Demo Mode: OTP generated for ${partner.name} (${partner.displayPhone})`,
    partnerPreview: {
      id: partner.id,
      name: partner.name,
      displayPhone: partner.displayPhone
    },
    ...(exposeTestOtp ? { testOtp: otp } : {})
  });
});

router.post('/auth/verify-otp', (req, res) => {
  const { phone, otp } = req.body || {};
  const tenDigits = normalizeIndianPhone(phone);
  const cleanOtp = String(otp || '').trim();

  if (tenDigits.length !== 10 || !/^\d{6}$/.test(cleanOtp)) {
    return res.status(400).json({
      success: false,
      message: 'Enter a valid 10-digit mobile number and 6-digit OTP.'
    });
  }

  const entry = partnerOtpStore.get(tenDigits);
  if (!entry || Date.now() > entry.expiresAt) {
    partnerOtpStore.delete(tenDigits);
    return res.status(401).json({
      success: false,
      message: 'OTP expired or not requested. Please request a new OTP.'
    });
  }

  entry.attempts += 1;
  if (entry.attempts > 5) {
    partnerOtpStore.delete(tenDigits);
    return res.status(429).json({
      success: false,
      message: 'Too many failed attempts. Please request a new OTP.'
    });
  }

  const computed = Buffer.from(hashPartnerOtp(cleanOtp, entry.salt));
  const stored = Buffer.from(entry.hash);
  if (computed.length !== stored.length || !crypto.timingSafeEqual(computed, stored)) {
    return res.status(401).json({
      success: false,
      message: 'Incorrect OTP. Please try again.'
    });
  }

  partnerOtpStore.delete(tenDigits);

  const db = readDB();
  const partner = findPartnerInDB(db, entry.partnerId);
  if (!partner) {
    return res.status(404).json({ success: false, message: 'Delivery partner not found.' });
  }
  if (!partner.isActive) {
    return res.status(403).json({
      success: false,
      deactivated: true,
      message: 'Your delivery partner account has been deactivated by Admin.'
    });
  }

  const token = issuePartnerJwt(partner);
  setPartnerCookie(res, token);

  return res.json({
    success: true,
    message: `Welcome back, ${partner.name}!`,
    token,
    partner
  });
});

router.get('/auth/me', verifyPartnerToken, (req, res) => {
  res.json({
    success: true,
    partner: req.partner
  });
});

router.post('/auth/logout', (req, res) => {
  clearPartnerCookie(res);
  res.json({ success: true, message: 'Partner logged out.' });
});

// ============================================================
// 1. REAL-TIME SSE STREAMS (ADMIN MONITORING & PER-ORDER)
// ============================================================
router.get('/stream/all', (req, res) => {
  subscribeAdminStream(req, res);
});

router.get('/stream/:orderId', (req, res) => {
  subscribeOrderStream(req.params.orderId, req, res);
});

// ============================================================
// 2. PARTNER LIST, DASHBOARD, EARNINGS & ONLINE/OFFLINE
// ============================================================
router.get('/partners', (req, res) => {
  const db = readDB();
  const changed = ensurePartnersInDB(db);
  if (changed) writeDB(db);

  const partners = getPartnersFromDB(db).map(partner => {
    const analytics = buildPartnerEarningsSummary(db.orders, partner);
    return {
      ...partner,
      earningsSummary: analytics.summary
    };
  });

  res.json({ success: true, partners });
});

router.get('/partner/:partnerId/dashboard', (req, res) => {
  const db = readDB();
  const changed = ensurePartnersInDB(db);
  if (changed) writeDB(db);

  const partner = findPartnerInDB(db, req.params.partnerId);
  if (!partner) {
    return res.status(404).json({ success: false, message: 'Delivery partner not found.' });
  }

  const analytics = buildPartnerEarningsSummary(db.orders, partner);

  // Active assigned order for this partner
  const activeAssigned = db.orders.find(
    o => o.driver?.id === partner.id && o.stage < 7
  );

  // Open pending orders (only visible if partner is Active AND Online, and not rejected by this partner)
  const openOrders = partner.isActive && partner.isOnline
    ? db.orders
        .filter(
          o =>
            o.assignmentStatus === 'pending_acceptance' &&
            !o.driver &&
            o.stage < 7 &&
            !(Array.isArray(o.rejectedByPartnerIds) && o.rejectedByPartnerIds.includes(partner.id))
        )
        .map(o => ({
          ...sanitizeOrderForPartner(o),
          offerToken: createOfferToken(o.id, partner.id)
        }))
    : [];

  return res.json({
    success: true,
    partner,
    activeOrder: activeAssigned ? sanitizeOrderForPartner(activeAssigned) : null,
    assignmentToken: activeAssigned ? createAssignedPartnerToken(activeAssigned.id, partner.id) : null,
    openOrders,
    earnings: analytics.summary,
    deliveryHistory: analytics.deliveryHistory
  });
});

router.patch('/partner/:partnerId/online', (req, res) => {
  const db = readDB();
  ensurePartnersInDB(db);

  const idx = db.partners.findIndex(p => p.id === req.params.partnerId);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Partner not found.' });
  }

  const partner = db.partners[idx];
  if (!partner.isActive) {
    return res.status(403).json({
      success: false,
      deactivated: true,
      message: 'Cannot go online because your account is deactivated by Admin.'
    });
  }

  const nextOnline = typeof req.body?.isOnline === 'boolean' ? req.body.isOnline : !partner.isOnline;
  partner.isOnline = nextOnline;
  partner.lastSeenAt = new Date().toISOString();
  db.partners[idx] = partner;
  writeDB(db);

  broadcastAdminEvent('partner_status_updated', { partner });

  return res.json({
    success: true,
    message: `${partner.name} is now ${nextOnline ? 'Online' : 'Offline'}.`,
    partner
  });
});

router.post('/partner/:partnerId/claim/:orderId', async (req, res) => {
  const result = await claimOrderForPartner(req.params.orderId, req.params.partnerId);
  return res.status(result.status).json(result.body);
});

// Reject / decline a delivery request for a specific partner
const rejectOrderForPartner = (orderId, partnerId) => {
  const db = readDB();
  const partner = findPartnerInDB(db, partnerId);
  if (!partner) {
    return { status: 404, body: { success: false, message: 'Delivery partner not found.' } };
  }

  const idx = db.orders.findIndex(o => o.id === orderId);
  if (idx === -1) {
    return { status: 404, body: { success: false, message: 'Order not found.' } };
  }

  const order = db.orders[idx];
  if (order.driver?.id === partner.id) {
    return {
      status: 400,
      body: { success: false, message: 'Order is already assigned to you.' }
    };
  }

  if (!Array.isArray(order.rejectedByPartnerIds)) {
    order.rejectedByPartnerIds = [];
  }
  if (!order.rejectedByPartnerIds.includes(partner.id)) {
    order.rejectedByPartnerIds.push(partner.id);
  }

  if (Array.isArray(order.demoSmsLinks)) {
    order.demoSmsLinks = order.demoSmsLinks.map(link =>
      link.partnerId === partner.id ? { ...link, offerStatus: 'rejected' } : link
    );
  }

  db.orders[idx] = order;
  writeDB(db);
  broadcastOrderEvent(order.id, 'offer_rejected', sanitizeOrderForStream(order));

  return {
    status: 200,
    body: {
      success: true,
      message: `Order #${order.id} declined. It remains open for other online partners.`
    }
  };
};

router.post('/partner/:partnerId/reject/:orderId', (req, res) => {
  const result = rejectOrderForPartner(req.params.orderId, req.params.partnerId);
  return res.status(result.status).json(result.body);
});

router.post('/reject/:token', (req, res) => {
  let decoded;
  try {
    decoded = verifyDeliveryToken(req.params.token);
  } catch {
    return res.status(401).json({
      success: false,
      expired: true,
      message: 'Offer link is invalid or expired.'
    });
  }

  if (!decoded?.orderId || !decoded?.partnerId) {
    return res.status(400).json({ success: false, message: 'Invalid delivery offer token.' });
  }

  const result = rejectOrderForPartner(decoded.orderId, decoded.partnerId);
  return res.status(result.status).json(result.body);
});

// ============================================================
// 3. TOKENIZED SMS OFFER INSPECT & FIRST-ACCEPT-WINS
// ============================================================
router.get('/offer/:token', (req, res) => {
  try {
    const decoded = verifyDeliveryToken(req.params.token);
    if (!decoded?.orderId || !decoded?.partnerId) {
      return res.status(400).json({ success: false, message: 'Invalid delivery offer link.' });
    }

    const db = readDB();
    const partner = findPartnerInDB(db, decoded.partnerId);
    if (!partner) {
      return res.status(404).json({ success: false, message: 'Delivery partner not found.' });
    }

    const order = db.orders.find(o => o.id === decoded.orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found or expired.' });
    }

    const isPending = order.assignmentStatus === 'pending_acceptance' && !order.driver;
    const isClaimedByMe = order.driver?.id === partner.id;
    const isClaimedByOther = !isPending && !isClaimedByMe;

    return res.json({
      success: true,
      partner,
      canAccept: isPending && partner.isActive,
      isClaimedByMe,
      isClaimedByOther,
      claimedByName: order.driver?.name || null,
      assignmentToken: isClaimedByMe ? createAssignedPartnerToken(order.id, partner.id) : null,
      order: sanitizeOrderForPartner(order)
    });
  } catch {
    return res.status(401).json({
      success: false,
      expired: true,
      message: 'This delivery offer link is invalid or has expired.'
    });
  }
});

router.post('/accept/:token', async (req, res) => {
  let decoded;
  try {
    decoded = verifyDeliveryToken(req.params.token);
  } catch {
    return res.status(401).json({
      success: false,
      expired: true,
      message: 'Offer link is invalid or expired.'
    });
  }

  if (decoded.purpose !== 'delivery_offer' || !decoded.orderId || !decoded.partnerId) {
    return res.status(400).json({ success: false, message: 'Invalid delivery offer token.' });
  }

  const result = await claimOrderForPartner(decoded.orderId, decoded.partnerId);
  return res.status(result.status).json(result.body);
});

// ============================================================
// 4. REAL-TIME PARTNER GPS LOCATION UPDATE
// ============================================================
router.post('/location/:token', (req, res) => {
  let decoded;
  try {
    decoded = verifyDeliveryToken(req.params.token);
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired partner token.' });
  }

  const { lat, lng, accuracy, speed, heading, routeProgress } = req.body;
  const numLat = Number(lat);
  const numLng = Number(lng);

  if (Number.isNaN(numLat) || Number.isNaN(numLng)) {
    return res.status(400).json({ success: false, message: 'Valid lat and lng coordinates are required.' });
  }

  const db = readDB();
  const partner = findPartnerInDB(db, decoded.partnerId);
  if (partner && !partner.isActive) {
    return res.status(403).json({
      success: false,
      message: 'Account deactivated by Admin.'
    });
  }

  const idx = db.orders.findIndex(o => o.id === decoded.orderId);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  const order = db.orders[idx];
  if (!order.driver || order.driver.id !== decoded.partnerId) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: Only the assigned delivery partner can stream GPS for this order.'
    });
  }

  const locationPayload = {
    lat: Number(numLat.toFixed(6)),
    lng: Number(numLng.toFixed(6)),
    accuracy: accuracy !== undefined ? Number(accuracy) : null,
    speed: speed !== undefined ? Math.max(0, Math.round(Number(speed))) : 32,
    heading: heading !== undefined ? Number(heading) : 0,
    routeProgress: routeProgress !== undefined ? Math.min(100, Math.max(0, Number(routeProgress))) : null,
    updatedAt: new Date().toISOString()
  };

  order.driverLocation = locationPayload;
  db.orders[idx] = order;

  if (partner) {
    partner.currentLocation = locationPayload;
    partner.lastSeenAt = locationPayload.updatedAt;
  }

  writeDB(db);

  broadcastOrderEvent(order.id, 'location_updated', sanitizeOrderForStream(order));

  return res.json({
    success: true,
    driverLocation: locationPayload
  });
});

// ============================================================
// 5. PARTNER STATUS ADVANCE & CUSTOMER OTP DELIVERY VERIFICATION
// ============================================================
router.post('/status/:token', async (req, res) => {
  let decoded;
  try {
    decoded = verifyDeliveryToken(req.params.token);
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired partner token.' });
  }

  const { stage, otp } = req.body;
  const targetStage = Number(stage);
  if (!targetStage || targetStage < 2 || targetStage > 7) {
    return res.status(400).json({ success: false, message: 'Stage must be between 2 and 7.' });
  }

  const db = readDB();
  const partner = findPartnerInDB(db, decoded.partnerId);
  if (partner && !partner.isActive) {
    return res.status(403).json({
      success: false,
      message: 'Account deactivated by Admin.'
    });
  }

  const idx = db.orders.findIndex(o => o.id === decoded.orderId);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  const order = db.orders[idx];
  if (!order.driver || order.driver.id !== decoded.partnerId) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: You are not the assigned delivery partner for this order.'
    });
  }

  if (targetStage === 7) {
    const cleanOtp = (otp || '').toString().trim();
    if (!/^\d{4}$/.test(cleanOtp)) {
      return res.status(400).json({
        success: false,
        requiresOtp: true,
        message: 'Please enter the 4-digit Delivery OTP provided by the customer.'
      });
    }

    const valid = verifyDeliveryOTPHash(cleanOtp, order.deliveryOtpSalt, order.deliveryOtpHash);
    if (!valid) {
      return res.status(401).json({
        success: false,
        requiresOtp: true,
        message: 'Incorrect Delivery OTP. Ask the customer to check their MealGenie tracking page.'
      });
    }

    order.otpVerified = true;
    order.assignmentStatus = 'delivered';
    order.deliveredAt = new Date().toISOString();
    order.partnerEarning = computeOrderEarning(order, partner?.basePay);
    if (order.driverLocation) {
      order.driverLocation.routeProgress = 100;
      order.driverLocation.speed = 0;
      order.driverLocation.updatedAt = new Date().toISOString();
    }
  } else if (targetStage >= 5) {
    order.assignmentStatus = 'picked_up';
  }

  order.stage = targetStage;
  order.status = STAGE_TITLES[targetStage] || 'In Progress';
  order.etaMinutes = Math.max(0, 24 - (targetStage - 1) * 4);

  db.orders[idx] = order;
  writeDB(db);

  const eventName = targetStage === 7 ? 'order_delivered' : 'status_updated';
  broadcastOrderEvent(order.id, eventName, sanitizeOrderForStream(order));

  updateOrderStageInSupabase(order.id, order.stage, order.status, order.etaMinutes).catch(err =>
    console.warn('[Supabase Partner Status Note]:', err.message)
  );

  return res.json({
    success: true,
    message: targetStage === 7 ? 'OTP verified! Order marked as Delivered.' : `Order updated to ${order.status}.`,
    order: sanitizeOrderForPartner(order)
  });
});

export default router;
