// Real-time Server-Sent Events (SSE) broadcaster for Customer Tracking & Delivery Partner App
const orderSubscribers = new Map();
const PARTNER_STREAM_KEY = '__PARTNER_ALL__';
const ADMIN_STREAM_KEY = '__ADMIN_ALL__';

export const subscribeOrderStream = (orderId, req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  if (!orderSubscribers.has(orderId)) {
    orderSubscribers.set(orderId, new Set());
  }
  const clients = orderSubscribers.get(orderId);
  clients.add(res);

  res.write(`event: connected\ndata: ${JSON.stringify({ stream: orderId, timestamp: new Date().toISOString() })}\n\n`);

  const heartbeat = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      clearInterval(heartbeat);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    clients.delete(res);
    if (clients.size === 0) {
      orderSubscribers.delete(orderId);
    }
  });
};

export const subscribePartnerStream = (req, res) => subscribeOrderStream(PARTNER_STREAM_KEY, req, res);
export const subscribeAdminStream = (req, res) => subscribeOrderStream(ADMIN_STREAM_KEY, req, res);

export const broadcastOrderEvent = (orderId, eventName, payload) => {
  const message = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;

  for (const key of [orderId, PARTNER_STREAM_KEY, ADMIN_STREAM_KEY]) {
    if (!key) continue;
    const clients = orderSubscribers.get(key);
    if (!clients || clients.size === 0) continue;

    for (const res of clients) {
      try {
        res.write(message);
      } catch {
        clients.delete(res);
      }
    }
  }
};

export const broadcastAdminEvent = (eventName, payload) => {
  const message = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const key of [PARTNER_STREAM_KEY, ADMIN_STREAM_KEY]) {
    const clients = orderSubscribers.get(key);
    if (!clients || clients.size === 0) continue;

    for (const res of clients) {
      try {
        res.write(message);
      } catch {
        clients.delete(res);
      }
    }
  }
};
