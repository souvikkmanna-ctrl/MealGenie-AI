import jwt from 'jsonwebtoken';
import { readDB } from '../db.js';
import User from '../models/User.js';
import { isMongoConnected } from '../config/mongo.js';

export const JWT_SECRET = process.env.JWT_SECRET || 'mealgenie-super-secret-jwt-key-2026';
export const AUTH_COOKIE_NAME = 'mealgenie_token';

/**
 * Extracts JWT from HTTP-only cookie first, falling back to Authorization Bearer header.
 */
const extractToken = (req) => {
  if (req.cookies && req.cookies[AUTH_COOKIE_NAME]) {
    return req.cookies[AUTH_COOKIE_NAME];
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }
  return null;
};

const resolveUserFromDecoded = async (decoded) => {
  if (!decoded?.userId) return null;

  if (isMongoConnected()) {
    try {
      const mongoUser = await User.findOne({ id: decoded.userId }).lean();
      if (mongoUser) {
        return {
          id: mongoUser.id,
          name: mongoUser.name,
          email: mongoUser.email,
          phone: mongoUser.phone || '',
          avatar: mongoUser.avatar || ''
        };
      }
    } catch {
      // Fall back to local JSON store if Mongo lookup fails
    }
  }

  const db = readDB();
  const user = db.users.find(u => u.id === decoded.userId);
  if (!user) return null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    avatar: user.avatar
  };
};

export const verifyToken = async (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required. Please login.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await resolveUserFromDecoded(decoded);

    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found or session invalid.' });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Session expired or invalid token.' });
  }
};

// Optional auth for endpoints that work for both guest and logged in users
export const optionalToken = async (req, res, next) => {
  const token = extractToken(req);
  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await resolveUserFromDecoded(decoded);
      if (user) {
        req.user = user;
      }
    } catch {
      // Ignore invalid optional token
    }
  }
  next();
};
