/**
 * Computes per-delivery earnings, daily/weekly/monthly totals,
 * and partner-wise delivery history reports from persisted orders.
 */

export const computeOrderEarning = (order, partnerBasePay = 45) => {
  if (order?.partnerEarning && typeof order.partnerEarning.totalEarning === 'number') {
    return order.partnerEarning;
  }

  const basePay = Number(partnerBasePay) || 45;
  const orderValue = Number(order?.totalAmount) || 0;
  const distanceBonus = Math.max(15, Math.round(orderValue * 0.06));
  const tipAmount = Number(order?.tipAmount) || 0;
  const totalEarning = basePay + distanceBonus + tipAmount;

  return {
    basePay,
    distanceBonus,
    tipAmount,
    totalEarning
  };
};

const isOrderForPartner = (order, partner) => {
  if (!order?.driver || !partner) return false;
  if (order.driver.id && order.driver.id === partner.id) return true;
  return (order.driver.name || '').toLowerCase() === (partner.name || '').toLowerCase();
};

const getOrderTimestampMs = (order) => {
  const ts = order.deliveredAt || order.placedAt;
  const parsed = ts ? Date.parse(ts) : NaN;
  return Number.isNaN(parsed) ? 0 : parsed;
};

export const filterByPeriod = (timestampMs, period, nowMs = Date.now()) => {
  if (!period || period === 'all') return true;
  if (!timestampMs) return false;

  const now = new Date(nowMs);
  if (period === 'daily') {
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    return timestampMs >= startOfDay;
  }
  if (period === 'weekly') {
    const weekAgo = nowMs - 7 * 24 * 60 * 60 * 1000;
    return timestampMs >= weekAgo;
  }
  if (period === 'monthly') {
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    return timestampMs >= startOfMonth;
  }
  return true;
};

export const buildPartnerEarningsSummary = (orders = [], partner, nowMs = Date.now()) => {
  const partnerOrders = orders.filter(o => isOrderForPartner(o, partner));
  const completedOrders = partnerOrders.filter(o => o.stage >= 7);
  const activeOrders = partnerOrders.filter(o => o.stage < 7);

  let dailyEarnings = 0;
  let weeklyEarnings = 0;
  let monthlyEarnings = 0;
  let totalEarnings = 0;
  let dailyCount = 0;
  let weeklyCount = 0;
  let monthlyCount = 0;

  const deliveryHistory = partnerOrders
    .sort((a, b) => getOrderTimestampMs(b) - getOrderTimestampMs(a))
    .map(order => {
      const earning = computeOrderEarning(order, partner.basePay);
      const isCompleted = order.stage >= 7;
      const tsMs = getOrderTimestampMs(order);

      if (isCompleted) {
        totalEarnings += earning.totalEarning;
        if (filterByPeriod(tsMs, 'daily', nowMs)) {
          dailyEarnings += earning.totalEarning;
          dailyCount += 1;
        }
        if (filterByPeriod(tsMs, 'weekly', nowMs)) {
          weeklyEarnings += earning.totalEarning;
          weeklyCount += 1;
        }
        if (filterByPeriod(tsMs, 'monthly', nowMs)) {
          monthlyEarnings += earning.totalEarning;
          monthlyCount += 1;
        }
      }

      return {
        orderId: order.id,
        partnerId: partner.id,
        partnerName: partner.name,
        kitchenName: order.kitchenName,
        deliveryAddress: order.deliveryAddress,
        orderTotal: Number(order.totalAmount) || 0,
        paymentMethod: order.paymentMethod || 'Instant UPI',
        status: order.status,
        stage: order.stage,
        otpVerified: !!order.otpVerified,
        placedAt: order.placedAt,
        deliveredAt: order.deliveredAt || null,
        ...earning
      };
    });

  return {
    summary: {
      perDeliveryAvg: completedOrders.length > 0 ? Math.round(totalEarnings / completedOrders.length) : (partner.basePay || 45) + 20,
      dailyEarnings,
      weeklyEarnings,
      monthlyEarnings,
      totalEarnings,
      dailyDeliveries: dailyCount,
      weeklyDeliveries: weeklyCount,
      monthlyDeliveries: monthlyCount,
      completedDeliveries: completedOrders.length,
      activeDeliveries: activeOrders.length
    },
    deliveryHistory
  };
};
