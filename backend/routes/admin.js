import express from 'express';
import jwt from 'jsonwebtoken';
import { readDB, writeDB } from '../db.js';
import { JWT_SECRET } from '../middleware/auth.js';
import { ensurePartnersInDB, getPartnersFromDB, findPartnerInDB } from '../config/deliveryPartners.js';
import { ensureCatalogInDB } from '../config/catalogSeed.js';
import {
  buildPartnerEarningsSummary,
  computeOrderEarning,
  filterByPeriod
} from '../services/partnerAnalyticsService.js';
import { broadcastAdminEvent, broadcastOrderEvent } from '../services/deliveryRealtime.js';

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

// ============================================================
// 4. MANAGE CUSTOMERS
// ============================================================
router.get('/customers', verifyAdmin, (req, res) => {
  const db = readDB();
  const orders = Array.isArray(db.orders) ? db.orders : [];
  const addresses = Array.isArray(db.addresses) ? db.addresses : [];

  const customers = (db.users || []).map(u => {
    const userOrders = orders.filter(o => o.userId === u.id);
    const totalSpent = userOrders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
    const userAddresses = addresses.filter(a => a.userId === u.id);
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone || '',
      avatar: u.avatar || '',
      isSuspended: !!u.isSuspended,
      createdAt: u.createdAt,
      ordersCount: userOrders.length,
      totalSpent,
      addressesCount: userAddresses.length,
      lastOrderAt: userOrders[0]?.placedAt || null
    };
  });

  res.json({ success: true, customers });
});

router.patch('/customers/:userId/status', verifyAdmin, (req, res) => {
  const db = readDB();
  const idx = (db.users || []).findIndex(u => u.id === req.params.userId);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Customer not found.' });
  }

  const user = db.users[idx];
  const nextSuspended = typeof req.body?.isSuspended === 'boolean' ? req.body.isSuspended : !user.isSuspended;
  user.isSuspended = nextSuspended;
  db.users[idx] = user;
  writeDB(db);

  res.json({
    success: true,
    message: `${user.name} has been ${nextSuspended ? 'Suspended' : 'Activated'}.`,
    customer: {
      id: user.id,
      name: user.name,
      email: user.email,
      isSuspended: !!user.isSuspended
    }
  });
});

// ============================================================
// 5. MANAGE RESTAURANTS / CLOUD KITCHENS
// ============================================================
router.get('/kitchens', verifyAdmin, (req, res) => {
  const db = readDB();
  if (ensureCatalogInDB(db)) writeDB(db);
  res.json({ success: true, kitchens: db.kitchens || [] });
});

router.post('/kitchens', verifyAdmin, (req, res) => {
  const db = readDB();
  ensureCatalogInDB(db);

  const { name, tagline, cuisine, cuisines, deliveryTime, priceForTwo, image, openingHours, hygieneScore } = req.body || {};
  if (!name || !name.trim()) {
    return res.status(400).json({ success: false, message: 'Restaurant name is required.' });
  }

  const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const newKitchen = {
    id: `k-${slug}-${Date.now().toString().slice(-4)}`,
    name: name.trim(),
    tagline: tagline?.trim() || 'Freshly Prepared Cloud Kitchen Delights',
    image: image?.trim() || 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
    rating: 4.8,
    reviewsCount: 120,
    cuisine: cuisine?.trim() || 'Multi-Cuisine',
    cuisines: Array.isArray(cuisines) && cuisines.length
      ? cuisines
      : (cuisine ? cuisine.split(',').map(s => s.trim()).filter(Boolean) : ['North Indian']),
    deliveryTime: deliveryTime?.trim() || '25-30 min',
    deliveryTimeMinutes: 28,
    distance: '2.5 km',
    hygieneScore: Number(hygieneScore) || 96,
    isVerified: true,
    priceForTwo: priceForTwo?.trim() || '₹450',
    tags: ['Hygiene Certified', 'Admin Verified'],
    story: tagline?.trim() || 'Partnered cloud kitchen on MealGenie AI.',
    isOpen: true,
    openingHours: openingHours?.trim() || '11:00 AM - 11:30 PM'
  };

  db.kitchens.unshift(newKitchen);
  writeDB(db);

  res.status(201).json({ success: true, message: `Added restaurant "${newKitchen.name}".`, kitchen: newKitchen });
});

router.patch('/kitchens/:kitchenId', verifyAdmin, (req, res) => {
  const db = readDB();
  ensureCatalogInDB(db);
  const idx = db.kitchens.findIndex(k => k.id === req.params.kitchenId);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Restaurant not found.' });
  }

  const allowed = ['name', 'tagline', 'cuisine', 'deliveryTime', 'priceForTwo', 'openingHours', 'image', 'isOpen', 'isVerified', 'hygieneScore'];
  const updated = { ...db.kitchens[idx] };
  for (const key of allowed) {
    if (req.body?.[key] !== undefined) {
      updated[key] = req.body[key];
    }
  }
  db.kitchens[idx] = updated;
  writeDB(db);

  res.json({ success: true, message: `Updated ${updated.name}.`, kitchen: updated });
});

router.delete('/kitchens/:kitchenId', verifyAdmin, (req, res) => {
  const db = readDB();
  ensureCatalogInDB(db);
  const exists = db.kitchens.some(k => k.id === req.params.kitchenId);
  if (!exists) {
    return res.status(404).json({ success: false, message: 'Restaurant not found.' });
  }
  db.kitchens = db.kitchens.filter(k => k.id !== req.params.kitchenId);
  writeDB(db);
  res.json({ success: true, message: 'Restaurant deleted.' });
});

// ============================================================
// 6. MANAGE FOOD ITEMS
// ============================================================
router.get('/foods', verifyAdmin, (req, res) => {
  const db = readDB();
  if (ensureCatalogInDB(db)) writeDB(db);
  res.json({ success: true, foods: db.foods || [] });
});

router.post('/foods', verifyAdmin, (req, res) => {
  const db = readDB();
  ensureCatalogInDB(db);

  const { name, description, price, category, cuisine, kitchenId, isVeg, isBestseller, calories, protein, image } = req.body || {};
  if (!name || !name.trim() || !price) {
    return res.status(400).json({ success: false, message: 'Food name and price are required.' });
  }

  const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const newFood = {
    id: `f-${slug}-${Date.now().toString().slice(-4)}`,
    name: name.trim(),
    description: description?.trim() || 'Freshly prepared chef special dish.',
    price: Number(price),
    rating: 4.8,
    reviewsCount: 50,
    category: category?.trim() || 'Main Course',
    cuisine: cuisine?.trim() || 'North Indian',
    calories: Number(calories) || 420,
    protein: protein?.trim() || '24g',
    prepTime: '20 min',
    deliveryTime: '25 min',
    spiceLevel: 2,
    isVeg: Boolean(isVeg),
    isBestseller: Boolean(isBestseller),
    isAvailable: true,
    aiMatchScore: 95,
    tags: isBestseller ? ['Chef Special', 'Bestseller'] : ['Chef Special'],
    image: image?.trim() || 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=800&q=80',
    kitchenId: kitchenId || db.kitchens?.[0]?.id || 'k-spice-lab',
    ingredients: ['Chef Blend Spices', 'Fresh Herbs']
  };

  db.foods.unshift(newFood);
  writeDB(db);

  res.status(201).json({ success: true, message: `Added food item "${newFood.name}".`, food: newFood });
});

router.patch('/foods/:foodId', verifyAdmin, (req, res) => {
  const db = readDB();
  ensureCatalogInDB(db);
  const idx = db.foods.findIndex(f => f.id === req.params.foodId);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Food item not found.' });
  }

  const allowed = ['name', 'description', 'price', 'category', 'cuisine', 'kitchenId', 'isVeg', 'isBestseller', 'isAvailable', 'image'];
  const updated = { ...db.foods[idx] };
  for (const key of allowed) {
    if (req.body?.[key] !== undefined) {
      updated[key] = key === 'price' ? Number(req.body[key]) : req.body[key];
    }
  }
  db.foods[idx] = updated;
  writeDB(db);

  res.json({ success: true, message: `Updated ${updated.name}.`, food: updated });
});

router.delete('/foods/:foodId', verifyAdmin, (req, res) => {
  const db = readDB();
  ensureCatalogInDB(db);
  const exists = db.foods.some(f => f.id === req.params.foodId);
  if (!exists) {
    return res.status(404).json({ success: false, message: 'Food item not found.' });
  }
  db.foods = db.foods.filter(f => f.id !== req.params.foodId);
  writeDB(db);
  res.json({ success: true, message: 'Food item deleted.' });
});

// ============================================================
// 7. MANAGE ORDERS (ALL CUSTOMERS + STAGE + ASSIGN PARTNER)
// ============================================================
const ADMIN_STAGE_TITLES = {
  1: 'Order Placed',
  2: 'Partner Assigned',
  3: 'Preparing in Kitchen',
  4: 'Order Packed & Ready',
  5: 'Driver Picked Up',
  6: 'Genie Rider on the Way',
  7: 'Delivered'
};

router.get('/orders', verifyAdmin, (req, res) => {
  const db = readDB();
  const usersById = new Map((db.users || []).map(u => [u.id, u]));
  const orders = (db.orders || []).map(o => {
    const customer = usersById.get(o.userId);
    const { deliveryOtpHash, deliveryOtpSalt, ...safe } = o;
    return {
      ...safe,
      customerName: customer?.name || 'Guest Customer',
      customerEmail: customer?.email || '',
      customerPhone: customer?.phone || ''
    };
  });

  orders.sort((a, b) => Date.parse(b.placedAt || 0) - Date.parse(a.placedAt || 0));
  res.json({ success: true, orders });
});

router.patch('/orders/:orderId/stage', verifyAdmin, (req, res) => {
  const db = readDB();
  const idx = (db.orders || []).findIndex(o => o.id === req.params.orderId);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  const stage = Number(req.body?.stage);
  if (!stage || stage < 1 || stage > 7) {
    return res.status(400).json({ success: false, message: 'Stage must be between 1 and 7.' });
  }

  const order = db.orders[idx];
  order.stage = stage;
  order.status = ADMIN_STAGE_TITLES[stage];
  order.etaMinutes = stage >= 7 ? 0 : Math.max(0, 24 - (stage - 1) * 4);
  if (stage === 7) {
    order.assignmentStatus = 'delivered';
    order.deliveredAt = order.deliveredAt || new Date().toISOString();
  } else if (stage >= 5 && order.driver) {
    order.assignmentStatus = 'picked_up';
  }

  db.orders[idx] = order;
  writeDB(db);
  broadcastOrderEvent(order.id, stage === 7 ? 'order_delivered' : 'status_updated', order);

  res.json({ success: true, message: `Order #${order.id} updated to ${order.status}.`, order });
});

router.patch('/orders/:orderId/assign', verifyAdmin, (req, res) => {
  const db = readDB();
  ensurePartnersInDB(db);
  const idx = (db.orders || []).findIndex(o => o.id === req.params.orderId);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  const partner = findPartnerInDB(db, req.body?.partnerId);
  if (!partner) {
    return res.status(404).json({ success: false, message: 'Delivery partner not found.' });
  }

  const order = db.orders[idx];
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
    order.status = ADMIN_STAGE_TITLES[2];
    order.etaMinutes = 20;
  }

  db.orders[idx] = order;
  writeDB(db);
  broadcastOrderEvent(order.id, 'order_accepted', order);

  res.json({ success: true, message: `Assigned Order #${order.id} to ${partner.name}.`, order });
});

// ============================================================
// 8. MONITOR PAYMENTS & SALES ANALYTICS
// ============================================================
router.get('/payments', verifyAdmin, (req, res) => {
  const db = readDB();
  const usersById = new Map((db.users || []).map(u => [u.id, u]));
  const orders = db.orders || [];

  const payments = orders
    .map(o => {
      const customer = usersById.get(o.userId);
      const method = o.paymentMethod || 'Instant UPI';
      const isCod = method.toLowerCase().includes('cash') || method.toLowerCase().includes('cod');
      const status = isCod && o.stage < 7 ? 'Pending COD' : 'Settled';
      return {
        transactionId: `TXN-${o.id}`,
        orderId: o.id,
        customerName: customer?.name || 'Guest Customer',
        customerEmail: customer?.email || '',
        kitchenName: o.kitchenName,
        paymentMethod: method,
        subtotal: Number(o.subtotal) || 0,
        taxes: Number(o.taxes) || 0,
        deliveryFee: Number(o.deliveryFee) || 0,
        tipAmount: Number(o.tipAmount) || 0,
        discountAmount: Number(o.discountAmount) || 0,
        amount: Number(o.totalAmount) || 0,
        status,
        placedAt: o.placedAt
      };
    })
    .sort((a, b) => Date.parse(b.placedAt || 0) - Date.parse(a.placedAt || 0));

  const totals = payments.reduce(
    (acc, p) => {
      acc.grossRevenue += p.amount;
      acc.totalDiscounts += p.discountAmount;
      acc.totalTaxes += p.taxes;
      acc.totalTips += p.tipAmount;
      if (p.status === 'Settled') acc.settledAmount += p.amount;
      else acc.pendingCodAmount += p.amount;
      return acc;
    },
    { grossRevenue: 0, settledAmount: 0, pendingCodAmount: 0, totalDiscounts: 0, totalTaxes: 0, totalTips: 0 }
  );

  res.json({ success: true, totals, payments });
});

router.get('/analytics', verifyAdmin, (req, res) => {
  const db = readDB();
  ensurePartnersInDB(db);
  ensureCatalogInDB(db);

  const orders = db.orders || [];
  const nowMs = Date.now();

  let totalRevenue = 0;
  let dailyRevenue = 0;
  let weeklyRevenue = 0;
  let monthlyRevenue = 0;
  let completedOrders = 0;
  let activeOrders = 0;

  const kitchenStats = new Map();
  const dishStats = new Map();
  const cuisineStats = new Map();
  const paymentBreakdown = new Map();

  for (const order of orders) {
    const amount = Number(order.totalAmount) || 0;
    const ts = Date.parse(order.placedAt || 0);
    totalRevenue += amount;
    if (filterByPeriod(ts, 'daily', nowMs)) dailyRevenue += amount;
    if (filterByPeriod(ts, 'weekly', nowMs)) weeklyRevenue += amount;
    if (filterByPeriod(ts, 'monthly', nowMs)) monthlyRevenue += amount;

    if ((order.stage || 1) >= 7) completedOrders += 1;
    else activeOrders += 1;

    // Kitchen leaderboard
    const kName = order.kitchenName || 'MealGenie Kitchen';
    const kEntry = kitchenStats.get(kName) || { name: kName, orders: 0, revenue: 0 };
    kEntry.orders += 1;
    kEntry.revenue += amount;
    kitchenStats.set(kName, kEntry);

    // Payment methods
    const pm = order.paymentMethod || 'Instant UPI';
    const pmKey = pm.includes('(') ? pm.split('(')[0].trim() : pm;
    const pmEntry = paymentBreakdown.get(pmKey) || { method: pmKey, count: 0, amount: 0 };
    pmEntry.count += 1;
    pmEntry.amount += amount;
    paymentBreakdown.set(pmKey, pmEntry);

    // Dish & cuisine breakdown
    for (const item of order.items || []) {
      const food = item.food || {};
      const qty = Number(item.quantity) || 1;
      const lineRev = (Number(food.price) || 0) * qty;
      const dName = food.name || 'Dish';
      const dEntry = dishStats.get(dName) || { name: dName, cuisine: food.cuisine || 'Specialty', quantity: 0, revenue: 0 };
      dEntry.quantity += qty;
      dEntry.revenue += lineRev;
      dishStats.set(dName, dEntry);

      const cName = food.cuisine || 'Specialty';
      const cEntry = cuisineStats.get(cName) || { cuisine: cName, orders: 0, revenue: 0 };
      cEntry.orders += qty;
      cEntry.revenue += lineRev;
      cuisineStats.set(cName, cEntry);
    }
  }

  res.json({
    success: true,
    kpis: {
      totalRevenue,
      dailyRevenue,
      weeklyRevenue,
      monthlyRevenue,
      totalOrders: orders.length,
      completedOrders,
      activeOrders,
      avgOrderValue: orders.length ? Math.round(totalRevenue / orders.length) : 0,
      customersCount: (db.users || []).length,
      kitchensCount: (db.kitchens || []).length,
      foodsCount: (db.foods || []).length,
      partnersCount: (db.partners || []).length
    },
    topKitchens: Array.from(kitchenStats.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 6),
    topDishes: Array.from(dishStats.values()).sort((a, b) => b.quantity - a.quantity).slice(0, 8),
    cuisineBreakdown: Array.from(cuisineStats.values()).sort((a, b) => b.revenue - a.revenue),
    paymentBreakdown: Array.from(paymentBreakdown.values()).sort((a, b) => b.amount - a.amount)
  });
});

export default router;
