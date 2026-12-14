import jwt from 'jsonwebtoken';
import { JWT_SECRET } from './auth.js';
import { readDB } from '../db.js';
import { findPartnerInDB } from '../config/deliveryPartners.js';

export const PARTNER_COOKIE_NAME = 'mealgenie_partner_token';

const getPartnerCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/'
  };
};

export const issuePartnerJwt = (partner) =>
  jwt.sign(
    {
      role: 'delivery_partner',
      partnerId: partner.id,
      phone: partner.phone,
      name: partner.name
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

export const setPartnerCookie = (res, token) => {
  res.cookie(PARTNER_COOKIE_NAME, token, {
    ...getPartnerCookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
};

export const clearPartnerCookie = (res) => {
  res.clearCookie(PARTNER_COOKIE_NAME, getPartnerCookieOptions());
};

export const extractPartnerToken = (req) => {
  if (req.cookies && req.cookies[PARTNER_COOKIE_NAME]) {
    return req.cookies[PARTNER_COOKIE_NAME];
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }
  return null;
};

export const verifyPartnerToken = (req, res, next) => {
  const token = extractPartnerToken(req);
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Partner authentication required. Please log in with your registered mobile number.'
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'delivery_partner' || !decoded.partnerId) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Authorized delivery partner session required.'
      });
    }

    const db = readDB();
    const partner = findPartnerInDB(db, decoded.partnerId);
    if (!partner) {
      return res.status(401).json({
        success: false,
        message: 'Authorized delivery partner not found.'
      });
    }

    if (!partner.isActive) {
      return res.status(403).json({
        success: false,
        deactivated: true,
        message: 'Partner account is currently deactivated.'
      });
    }

    req.partner = partner;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Partner session expired. Please verify your OTP again.'
    });
  }
};
