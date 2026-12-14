import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../middleware/auth.js';

export const createOfferToken = (orderId, partnerId) =>
  jwt.sign({ purpose: 'delivery_offer', orderId, partnerId }, JWT_SECRET, { expiresIn: '30m' });

export const createAssignedPartnerToken = (orderId, partnerId) =>
  jwt.sign({ purpose: 'delivery_assigned', orderId, partnerId }, JWT_SECRET, { expiresIn: '4h' });

export const verifyDeliveryToken = (token) => jwt.verify(token, JWT_SECRET);

const isTwilioConfigured = () => {
  const sid = (process.env.TWILIO_ACCOUNT_SID || '').trim();
  const auth = (process.env.TWILIO_AUTH_TOKEN || '').trim();
  const from = (process.env.TWILIO_PHONE_NUMBER || '').trim();
  return Boolean(sid && auth && from && !sid.includes('your_'));
};

const isFast2SmsConfigured = () => {
  const key = (process.env.FAST2SMS_API_KEY || '').trim();
  return Boolean(key && !key.includes('your_'));
};

export const getSmsProviderStatus = () => {
  if (isTwilioConfigured()) return { configured: true, provider: 'twilio' };
  if (isFast2SmsConfigured()) return { configured: true, provider: 'fast2sms' };
  return { configured: false, provider: 'demo' };
};

const sendSmsMessage = async (phone, messageText) => {
  if (isTwilioConfigured()) {
    try {
      const sid = process.env.TWILIO_ACCOUNT_SID.trim();
      const authToken = process.env.TWILIO_AUTH_TOKEN.trim();
      const fromPhone = process.env.TWILIO_PHONE_NUMBER.trim();
      const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`;

      const bodyParams = new URLSearchParams({
        To: phone,
        From: fromPhone,
        Body: messageText
      });

      const basicAuth = Buffer.from(`${sid}:${authToken}`).toString('base64');
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${basicAuth}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: bodyParams.toString()
      });

      if (response.ok) {
        return { delivered: true, mode: 'twilio', providerStatus: 'sent' };
      }
      return { delivered: false, mode: 'demo_fallback', providerStatus: `twilio_error_${response.status}` };
    } catch (err) {
      console.warn('[SMS Twilio Fallback]:', err.message);
      return { delivered: false, mode: 'demo_fallback', providerStatus: 'twilio_network_error' };
    }
  }

  if (isFast2SmsConfigured()) {
    try {
      const apiKey = process.env.FAST2SMS_API_KEY.trim();
      const tenDigits = String(phone).replace(/\D/g, '').slice(-10);
      const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
        method: 'POST',
        headers: {
          authorization: apiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          route: 'q',
          message: messageText,
          language: 'english',
          flash: 0,
          numbers: tenDigits
        })
      });

      if (response.ok) {
        return { delivered: true, mode: 'fast2sms', providerStatus: 'sent' };
      }
      return { delivered: false, mode: 'demo_fallback', providerStatus: `fast2sms_error_${response.status}` };
    } catch (err) {
      console.warn('[SMS Fast2SMS Fallback]:', err.message);
      return { delivered: false, mode: 'demo_fallback', providerStatus: 'fast2sms_network_error' };
    }
  }

  return { delivered: false, mode: 'demo', providerStatus: 'local_demo_mode' };
};

/**
 * Sends a 6-digit login OTP to an authorized MealGenie delivery partner.
 * Never claims real SMS delivery when running in local demo mode.
 */
export const sendPartnerLoginOtpSms = async (partner, otp) => {
  const messageText = `MealGenie Partner Login OTP: ${otp}. Valid for 5 minutes. Do not share with anyone.`;
  const result = await sendSmsMessage(partner.phone, messageText);
  if (!result.delivered) {
    console.log(`📱 [PARTNER OTP - LOCAL DEMO MODE] ${partner.name} (${partner.displayPhone}): OTP = ${otp}`);
  } else {
    console.log(`📱 [PARTNER OTP - ${result.mode.toUpperCase()}] Sent to ${partner.name} (${partner.displayPhone})`);
  }
  return result;
};

/**
 * Dispatches order offer notifications & tokenized links on the unified port (:5173/delivery/accept/:token).
 */
export const dispatchSmsOffers = async (order, partners, frontendBaseUrl) => {
  const baseUrl = (
    frontendBaseUrl ||
    process.env.FRONTEND_URL ||
    'http://localhost:5173'
  ).replace(/\/+$/, '');

  const dispatches = [];

  for (const partner of partners) {
    const token = createOfferToken(order.id, partner.id);
    const acceptUrl = `${baseUrl}/delivery/accept/${token}`;
    const smsText =
      `MealGenie Order #${order.id} from ${order.kitchenName} ` +
      `(₹${order.totalAmount}). First Accept Wins! Open: ${acceptUrl}`;

    const smsRes = await sendSmsMessage(partner.phone, smsText);
    console.log(`📱 [ORDER OFFER - ${smsRes.mode.toUpperCase()}] To ${partner.name} (${partner.phone}): ${acceptUrl}`);

    dispatches.push({
      partnerId: partner.id,
      partnerName: partner.name,
      phone: partner.phone,
      displayPhone: partner.displayPhone || partner.phone,
      vehicleNumber: partner.vehicleNumber,
      rating: partner.rating,
      photo: partner.photo,
      token,
      acceptUrl,
      smsText,
      mode: smsRes.mode,
      providerStatus: smsRes.providerStatus,
      offerStatus: 'pending',
      sentAt: new Date().toISOString()
    });
  }

  return dispatches;
};
