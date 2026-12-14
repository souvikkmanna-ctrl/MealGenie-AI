import { getSupabaseClient, isSupabaseConfigured } from '../supabaseClient.js';
import { readDB, writeDB } from '../db.js';

/**
 * Cached schema columns map to avoid querying schema repeatedly
 * e.g. { users: ['id', 'email', 'name', ...], orders: [...] }
 */
const tableColumnsCache = {};

/**
 * Discovers and caches available columns for a table in Supabase
 * @param {string} tableName
 * @returns {Promise<string[]>}
 */
export const getTableColumns = async (tableName) => {
  if (tableColumnsCache[tableName]) {
    return tableColumnsCache[tableName];
  }

  const client = getSupabaseClient();
  if (!client) return [];

  try {
    const { data, error } = await client.from(tableName).select('*').limit(1);
    if (!error && data && data.length > 0) {
      tableColumnsCache[tableName] = Object.keys(data[0]);
      return tableColumnsCache[tableName];
    }
    return [];
  } catch {
    return [];
  }
};

/**
 * Normalizes an object based on detected table columns (handles snake_case vs camelCase)
 */
const adaptPayload = (payload, existingColumns = []) => {
  if (!existingColumns || existingColumns.length === 0) {
    // If table is empty or columns not yet known, provide both or standard snake_case
    return payload;
  }

  const adapted = {};
  for (const [key, value] of Object.entries(payload)) {
    // 1. Direct match
    if (existingColumns.includes(key)) {
      adapted[key] = value;
      continue;
    }

    // 2. camelCase to snake_case (e.g. userId -> user_id)
    const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
    if (existingColumns.includes(snakeKey)) {
      adapted[snakeKey] = value;
      continue;
    }

    // 3. snake_case to camelCase (e.g. user_id -> userId)
    const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
    if (existingColumns.includes(camelKey)) {
      adapted[camelKey] = value;
      continue;
    }

    // Fallback: include key as-is
    adapted[key] = value;
  }
  return adapted;
};

// ============================================================
// 1. USERS TABLE OPERATIONS
// ============================================================

export const findUserByEmail = async (email) => {
  const normalizedEmail = (email || '').toLowerCase().trim();
  const client = getSupabaseClient();

  if (client) {
    try {
      const { data, error } = await client
        .from('users')
        .select('*')
        .eq('email', normalizedEmail)
        .maybeSingle();

      if (!error && data) {
        return {
          id: data.id,
          name: data.name,
          email: data.email,
          phone: data.phone || '',
          password: data.password || '',
          avatar: data.avatar || '',
          createdAt: data.created_at || data.createdAt || new Date().toISOString()
        };
      }
    } catch (err) {
      console.warn('[Supabase] findUserByEmail fallback to local DB:', err.message);
    }
  }

  // Local DB Fallback
  const db = readDB();
  return db.users.find(u => u.email.toLowerCase() === normalizedEmail) || null;
};

export const findUserById = async (id) => {
  const client = getSupabaseClient();

  if (client) {
    try {
      const { data, error } = await client
        .from('users')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (!error && data) {
        return {
          id: data.id,
          name: data.name,
          email: data.email,
          phone: data.phone || '',
          password: data.password || '',
          avatar: data.avatar || '',
          createdAt: data.created_at || data.createdAt || new Date().toISOString()
        };
      }
    } catch (err) {
      console.warn('[Supabase] findUserById fallback to local DB:', err.message);
    }
  }

  const db = readDB();
  return db.users.find(u => u.id === id) || null;
};

export const syncUserToSupabase = async (userData) => {
  const client = getSupabaseClient();
  if (!client) return false;

  try {
    const columns = await getTableColumns('users');
    const payload = adaptPayload({
      id: userData.id,
      name: userData.name,
      email: (userData.email || '').toLowerCase().trim(),
      phone: userData.phone || '',
      password: userData.password || '',
      avatar: userData.avatar || '',
      created_at: userData.createdAt || new Date().toISOString()
    }, columns);

    const { error } = await client
      .from('users')
      .upsert(payload, { onConflict: 'email' });

    if (error) {
      console.warn('[Supabase] syncUser error:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn('[Supabase] syncUser exception:', err.message);
    return false;
  }
};

// ============================================================
// 2. FOOD_ITEMS TABLE OPERATIONS
// ============================================================

export const getFoodItemsFromSupabase = async () => {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const { data, error } = await client.from('food_items').select('*');
    if (error) {
      console.warn('[Supabase] getFoodItems error:', error.message);
      return null;
    }
    return data;
  } catch (err) {
    console.warn('[Supabase] getFoodItems exception:', err.message);
    return null;
  }
};

// ============================================================
// 3. DRIVERS TABLE OPERATIONS
// ============================================================

export const getDriversFromSupabase = async () => {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const { data, error } = await client.from('drivers').select('*');
    if (error || !data || data.length === 0) {
      return null;
    }
    return data.map(d => ({
      id: d.id,
      name: d.name,
      phone: d.phone,
      displayPhone: d.display_phone || d.displayPhone || d.phone,
      rating: Number(d.rating) || 5.0,
      vehicleNumber: d.vehicle_number || d.vehicleNumber || 'EV Bike',
      photo: d.photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
    }));
  } catch (err) {
    console.warn('[Supabase] getDrivers exception:', err.message);
    return null;
  }
};

// ============================================================
// 4. ORDERS & ORDER_ITEMS TABLE OPERATIONS
// ============================================================

export const getUserOrdersFromSupabase = async (userId) => {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    // 1. Fetch orders
    const { data: orders, error: ordersError } = await client
      .from('orders')
      .select('*')
      .eq('user_id', userId)
      .order('placed_at', { ascending: false });

    if (ordersError || !orders) {
      return null;
    }

    // 2. Fetch associated order_items
    const orderIds = orders.map(o => o.id);
    let itemsByOrder = {};

    if (orderIds.length > 0) {
      const { data: items } = await client
        .from('order_items')
        .select('*')
        .in('order_id', orderIds);

      if (items) {
        itemsByOrder = items.reduce((acc, item) => {
          const oid = item.order_id || item.orderId;
          if (!acc[oid]) acc[oid] = [];
          acc[oid].push({
            food: {
              id: item.food_id || item.foodId,
              name: item.name || item.food_name || 'Delicious Dish',
              price: Number(item.price) || 0
            },
            quantity: Number(item.quantity) || 1,
            customizations: item.customizations || {}
          });
          return acc;
        }, {});
      }
    }

    return orders.map(o => ({
      id: o.id,
      userId: o.user_id || o.userId,
      placedAt: o.placed_at || o.placedAt,
      kitchenName: o.kitchen_name || o.kitchenName || 'MealGenie Kitchen',
      kitchenId: o.kitchen_id || o.kitchenId || 'k-spice-lab',
      items: itemsByOrder[o.id] || o.items || [],
      subtotal: Number(o.subtotal) || 0,
      deliveryFee: Number(o.delivery_fee || o.deliveryFee) || 0,
      taxes: Number(o.taxes) || 0,
      tipAmount: Number(o.tip_amount || o.tipAmount) || 0,
      discountAmount: Number(o.discount_amount || o.discountAmount) || 0,
      totalAmount: Number(o.total_amount || o.totalAmount) || 0,
      appliedCoupon: o.applied_coupon || o.appliedCoupon || null,
      paymentMethod: o.payment_method || o.paymentMethod || 'Instant UPI',
      deliveryAddress: o.delivery_address || o.deliveryAddress || '',
      status: o.status || 'Order Placed',
      stage: Number(o.stage) || 1,
      etaMinutes: Number(o.eta_minutes || o.etaMinutes) || 24,
      driver: o.driver || null,
      ratingGiven: o.rating_given || o.ratingGiven || null,
      feedback: o.feedback || null
    }));
  } catch (err) {
    console.warn('[Supabase] getUserOrders exception:', err.message);
    return null;
  }
};

export const syncOrderToSupabase = async (orderData) => {
  const client = getSupabaseClient();
  if (!client) return false;

  try {
    // 1. Insert into 'orders' table
    const orderCols = await getTableColumns('orders');
    const orderPayload = adaptPayload({
      id: orderData.id,
      user_id: orderData.userId,
      kitchen_name: orderData.kitchenName,
      kitchen_id: orderData.kitchenId,
      subtotal: orderData.subtotal,
      delivery_fee: orderData.deliveryFee,
      taxes: orderData.taxes,
      tip_amount: orderData.tipAmount,
      discount_amount: orderData.discountAmount,
      total_amount: orderData.totalAmount,
      applied_coupon: orderData.appliedCoupon,
      payment_method: orderData.paymentMethod,
      delivery_address: orderData.deliveryAddress,
      status: orderData.status,
      stage: orderData.stage,
      eta_minutes: orderData.etaMinutes,
      assignment_status: orderData.assignmentStatus || 'pending_acceptance',
      placed_at: orderData.placedAt,
      driver: orderData.driver,
      driver_location: orderData.driverLocation || null,
      otp_verified: !!orderData.otpVerified
    }, orderCols);

    const { error: orderError } = await client
      .from('orders')
      .upsert(orderPayload, { onConflict: 'id' });

    if (orderError) {
      console.warn('[Supabase] syncOrder error:', orderError.message);
      return false;
    }

    // 2. Insert into 'order_items' table
    if (Array.isArray(orderData.items) && orderData.items.length > 0) {
      const itemCols = await getTableColumns('order_items');
      const itemsPayload = orderData.items.map(item => adaptPayload({
        order_id: orderData.id,
        food_id: item.food?.id || item.id || 'item',
        name: item.food?.name || item.name || 'Food Item',
        price: item.food?.price || item.price || 0,
        quantity: item.quantity || 1,
        customizations: item.customizations || {}
      }, itemCols));

      const { error: itemsError } = await client
        .from('order_items')
        .insert(itemsPayload);

      if (itemsError) {
        console.warn('[Supabase] syncOrderItems error:', itemsError.message);
      }
    }

    // 3. Insert into 'payments' table
    const paymentCols = await getTableColumns('payments');
    const paymentPayload = adaptPayload({
      order_id: orderData.id,
      user_id: orderData.userId,
      amount: orderData.totalAmount,
      payment_method: orderData.paymentMethod || 'Instant UPI',
      status: 'completed',
      created_at: orderData.placedAt || new Date().toISOString()
    }, paymentCols);

    const { error: paymentError } = await client
      .from('payments')
      .insert([paymentPayload]);

    if (paymentError) {
      console.warn('[Supabase] syncPayment error:', paymentError.message);
    }

    return true;
  } catch (err) {
    console.warn('[Supabase] syncOrder exception:', err.message);
    return false;
  }
};

export const updateOrderStageInSupabase = async (orderId, newStage, statusText, etaMinutes) => {
  const client = getSupabaseClient();
  if (!client) return false;

  try {
    const orderCols = await getTableColumns('orders');
    const payload = adaptPayload({
      stage: newStage,
      status: statusText,
      eta_minutes: etaMinutes
    }, orderCols);

    const { error } = await client
      .from('orders')
      .update(payload)
      .eq('id', orderId);

    return !error;
  } catch (err) {
    console.warn('[Supabase] updateOrderStage error:', err.message);
    return false;
  }
};

export const rateOrderInSupabase = async (orderId, rating, feedback) => {
  const client = getSupabaseClient();
  if (!client) return false;

  try {
    const orderCols = await getTableColumns('orders');
    const payload = adaptPayload({
      rating_given: rating,
      feedback: feedback || null
    }, orderCols);

    const { error } = await client
      .from('orders')
      .update(payload)
      .eq('id', orderId);

    return !error;
  } catch (err) {
    console.warn('[Supabase] rateOrder error:', err.message);
    return false;
  }
};
