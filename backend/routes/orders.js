import express from 'express';
import crypto from 'crypto';
import { readDB, writeDB } from '../db.js';
import { verifyToken, JWT_SECRET } from '../middleware/auth.js';
import {
  getPartnersFromDB,
  ensurePartnersInDB
} from '../config/deliveryPartners.js';
import { dispatchSmsOffers } from '../services/smsService.js';
import { broadcastOrderEvent } from '../services/deliveryRealtime.js';
import { computeOrderEarning } from '../services/partnerAnalyticsService.js';
import {
  getUserOrdersFromSupabase,
  syncOrderToSupabase,
  updateOrderStageInSupabase,
  rateOrderInSupabase,
  getDriversFromSupabase
} from '../services/supabaseService.js';

const router = express.Router();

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

const sanitizeOrderForCustomer = (order) => {
  if (!order) return null;
  const { deliveryOtpHash, deliveryOtpSalt, ...safeOrder } = order;
  return safeOrder;
};

const resolveFrontendOrigin = (req) => {
  const originHeader = req.headers.origin;
  if (originHeader) return originHeader;
  const referer = req.headers.referer;
  if (referer) {
    try {
      return new URL(referer).origin;
    } catch {}
  }
  return process.env.FRONTEND_URL || 'http://localhost:5173';
};

// Get all orders for the user
router.get('/', verifyToken, async (req, res) => {
  const db = readDB();
  const userOrders = db.orders.filter(o => o.userId === req.user.id);

  try {
    const supabaseOrders = await getUserOrdersFromSupabase(req.user.id);
    if (supabaseOrders && supabaseOrders.length > 0) {
      const knownIds = new Set(userOrders.map(o => o.id));
      for (const so of supabaseOrders) {
        if (!knownIds.has(so.id)) {
          userOrders.push(so);
        }
      }
    }
  } catch (err) {
    console.warn('[Supabase Orders Fetch Note]:', err.message);
  }

  res.json({ success: true, orders: userOrders.map(sanitizeOrderForCustomer) });
});

// Place new order
router.post('/', verifyToken, async (req, res) => {
  try {
    const {
      items,
      subtotal,
      deliveryFee,
      taxes,
      tipAmount,
      discountAmount,
      totalAmount,
      appliedCoupon,
      paymentMethod,
      deliveryAddress,
      kitchenName,
      kitchenId
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart items cannot be empty.' });
    }

    const db = readDB();
    const seeded = ensurePartnersInDB(db);
    if (seeded) writeDB(db);

    const allPartners = getPartnersFromDB(db);
    const eligiblePartners = allPartners.filter(p => p.isActive && p.isOnline);
    const orderId = `MG-${Math.floor(10000 + Math.random() * 90000)}`;

    // Generate secure 4-digit customer delivery confirmation OTP
    const deliveryOtp = crypto.randomInt(1000, 10000).toString();
    const deliveryOtpSalt = crypto.randomBytes(12).toString('hex');
    const deliveryOtpHash = hashDeliveryOTP(deliveryOtp, deliveryOtpSalt);

    const newOrder = {
      id: orderId,
      userId: req.user.id,
      placedAt: new Date().toISOString(),
      kitchenName: kitchenName || 'Meal Genie Kitchen',
      kitchenId: kitchenId || 'k-spice-lab',
      items,
      subtotal: Number(subtotal) || 0,
      deliveryFee: Number(deliveryFee) || 0,
      taxes: Number(taxes) || 0,
      tipAmount: Number(tipAmount) || 0,
      discountAmount: Number(discountAmount) || 0,
      totalAmount: Number(totalAmount) || 0,
      appliedCoupon: appliedCoupon || null,
      paymentMethod: paymentMethod || 'Instant UPI',
      deliveryAddress: deliveryAddress || 'Selected Address',
      status: 'Awaiting Delivery Partner',
      stage: 1,
      etaMinutes: 24,
      assignmentStatus: 'pending_acceptance',
      driver: null,
      driverLocation: null,
      deliveryOtp,
      deliveryOtpSalt,
      deliveryOtpHash,
      otpVerified: false,
      partnerEarning: null,
      demoSmsLinks: []
    };

    newOrder.partnerEarning = computeOrderEarning(newOrder);

    // Dispatch first-accept-wins SMS links to active & online partners
    const smsDispatches = await dispatchSmsOffers(newOrder, eligiblePartners, resolveFrontendOrigin(req));
    newOrder.demoSmsLinks = smsDispatches.map(d => ({
      partnerId: d.partnerId,
      partnerName: d.partnerName,
      displayPhone: d.displayPhone,
      vehicleNumber: d.vehicleNumber,
      rating: d.rating,
      photo: d.photo,
      acceptUrl: d.acceptUrl,
      smsText: d.smsText,
      mode: d.mode,
      providerStatus: d.providerStatus,
      offerStatus: d.offerStatus
    }));

    // Prepend new order in local DB
    db.orders.unshift(newOrder);

    // Clear user cart on server
    db.carts[req.user.id] = [];

    writeDB(db);

    // Sync order to Supabase tables: orders, order_items, payments
    syncOrderToSupabase(newOrder).catch(err => console.warn('[Supabase Order Sync Note]:', err.message));

    // Broadcast new pending order to Admin Live Monitoring stream
    broadcastOrderEvent(newOrder.id, 'order_created', sanitizeOrderForCustomer(newOrder));

    res.status(201).json({
      success: true,
      message: eligiblePartners.length > 0
        ? `Order placed! Dispatched SMS links to ${eligiblePartners.length} online delivery partner(s).`
        : 'Order placed! Waiting for a delivery partner to come online.',
      order: sanitizeOrderForCustomer(newOrder)
    });
  } catch (err) {
    console.error('Order creation error:', err);
    res.status(500).json({ success: false, message: 'Failed to place order.' });
  }
});

// Get active order (stage < 7)
router.get('/active', verifyToken, (req, res) => {
  const db = readDB();
  const activeOrder = db.orders.find(o => o.userId === req.user.id && o.stage < 7);
  res.json({ success: true, activeOrder: sanitizeOrderForCustomer(activeOrder) || null });
});

// Get single order with live partner, GPS location & delivery OTP
router.get('/:id', verifyToken, (req, res) => {
  const db = readDB();
  const order = db.orders.find(o => o.id === req.params.id && o.userId === req.user.id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }
  res.json({ success: true, order: sanitizeOrderForCustomer(order) });
});

// Verify delivery OTP directly for an order
router.post('/:id/verify-delivery-otp', verifyToken, (req, res) => {
  const { otp } = req.body;
  const db = readDB();
  const orderIndex = db.orders.findIndex(o => o.id === req.params.id && o.userId === req.user.id);
  if (orderIndex === -1) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  const order = db.orders[orderIndex];
  const cleanOtp = (otp || '').toString().trim();
  if (!/^\d{4}$/.test(cleanOtp)) {
    return res.status(400).json({ success: false, message: 'Enter a valid 4-digit OTP.' });
  }

  if (!order.deliveryOtpSalt || !order.deliveryOtpHash) {
    return res.status(400).json({ success: false, message: 'This order does not use delivery OTP verification.' });
  }

  const computed = Buffer.from(hashDeliveryOTP(cleanOtp, order.deliveryOtpSalt));
  const stored = Buffer.from(order.deliveryOtpHash);
  if (computed.length !== stored.length || !crypto.timingSafeEqual(computed, stored)) {
    return res.status(401).json({ success: false, message: 'Incorrect Delivery OTP.' });
  }

  order.otpVerified = true;
  order.assignmentStatus = 'delivered';
  order.stage = 7;
  order.status = STAGE_TITLES[7];
  order.etaMinutes = 0;
  order.deliveredAt = new Date().toISOString();

  db.orders[orderIndex] = order;
  writeDB(db);

  broadcastOrderEvent(order.id, 'order_delivered', sanitizeOrderForCustomer(order));
  updateOrderStageInSupabase(order.id, 7, order.status, 0).catch(() => {});

  return res.json({
    success: true,
    message: 'Delivery OTP verified! Order marked Delivered.',
    order: sanitizeOrderForCustomer(order)
  });
});

// Update order stage (live tracking simulation advance)
router.patch('/:id/stage', verifyToken, (req, res) => {
  const { id } = req.params;
  const { stage } = req.body;
  const db = readDB();

  const orderIndex = db.orders.findIndex(o => o.id === id && o.userId === req.user.id);
  if (orderIndex === -1) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  const newStage = Math.min(7, Math.max(1, Number(stage)));
  const newStatus = STAGE_TITLES[newStage] || 'Processing';
  const newEta = Math.max(0, 24 - (newStage - 1) * 4);

  db.orders[orderIndex].stage = newStage;
  db.orders[orderIndex].status = newStatus;
  db.orders[orderIndex].etaMinutes = newEta;

  writeDB(db);

  broadcastOrderEvent(id, 'status_updated', sanitizeOrderForCustomer(db.orders[orderIndex]));

  // Sync stage to Supabase
  updateOrderStageInSupabase(id, newStage, newStatus, newEta).catch(err => console.warn('[Supabase Stage Update Note]:', err.message));

  res.json({
    success: true,
    order: sanitizeOrderForCustomer(db.orders[orderIndex])
  });
});

// Rate order
router.post('/:id/rate', verifyToken, (req, res) => {
  const { id } = req.params;
  const { rating, feedback } = req.body;
  const db = readDB();

  const orderIndex = db.orders.findIndex(o => o.id === id && o.userId === req.user.id);
  if (orderIndex === -1) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  const numRating = Number(rating) || 5;
  db.orders[orderIndex].ratingGiven = numRating;
  if (feedback) {
    db.orders[orderIndex].feedback = feedback;
  }

  writeDB(db);

  // Sync rating to Supabase
  rateOrderInSupabase(id, numRating, feedback).catch(err => console.warn('[Supabase Rate Order Note]:', err.message));

  res.json({
    success: true,
    message: 'Thank you for your rating!',
    order: db.orders[orderIndex]
  });
});

export default router;
