import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { readDB, writeDB } from '../db.js';
import { JWT_SECRET, AUTH_COOKIE_NAME, verifyToken } from '../middleware/auth.js';
import { sendOtpEmail, isEmailConfigured } from '../services/emailService.js';
import { findUserByEmail, syncUserToSupabase } from '../services/supabaseService.js';
import User from '../models/User.js';
import { isMongoConnected } from '../config/mongo.js';

const router = express.Router();

// ============================================================
// IN-MEMORY SECURE OTP STORE & RATE LIMITING
// ============================================================
// Structure of otpStore entry:
// {
//   hash: string,             // HMAC-SHA256(otp + salt)
//   salt: string,             // Random hex salt
//   expiresAt: number,        // Expiration timestamp (5 mins)
//   createdAt: number,
//   lastSentAt: number,       // Timestamp of last send (for 60s cooldown)
//   attempts: number,         // Failed attempt counter (max 5)
//   used: boolean,            // Invalidation flag
//   requestHistory: number[]  // Timestamps of recent requests (for abuse protection)
// }
const otpStore = new Map();
const resetOtpStore = new Map();
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  phone: user.phone || '',
  avatar: user.avatar || ''
});

const getCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/'
  };
};

const setAuthCookie = (res, token) => {
  res.cookie(AUTH_COOKIE_NAME, token, {
    ...getCookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
};

const clearAuthCookie = (res) => {
  res.clearCookie(AUTH_COOKIE_NAME, getCookieOptions());
};

const issueJwtToken = (user) => {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

const findUserAcrossStores = async (normalizedEmail) => {
  const db = readDB();
  let user = null;

  if (isMongoConnected()) {
    try {
      const mongoUser = await User.findOne({ email: normalizedEmail }).lean();
      if (mongoUser) {
        user = {
          id: mongoUser.id,
          name: mongoUser.name,
          email: mongoUser.email,
          phone: mongoUser.phone || '',
          password: mongoUser.password || '',
          avatar: mongoUser.avatar || '',
          createdAt: mongoUser.createdAt
        };
      }
    } catch (err) {
      console.warn('[MongoDB] Lookup warning:', err.message);
    }
  }

  if (!user) {
    user = db.users.find(u => u.email.toLowerCase() === normalizedEmail) || null;
  }

  if (!user) {
    try {
      const supabaseUser = await findUserByEmail(normalizedEmail);
      if (supabaseUser) {
        user = supabaseUser;
      }
    } catch (e) {
      console.warn('[Supabase Check User Note]:', e.message);
    }
  }

  // Keep local JSON store hydrated for auxiliary profile/orders/cart data
  if (user && !db.users.some(u => u.id === user.id || u.email.toLowerCase() === normalizedEmail)) {
    db.users.push(user);
    writeDB(db);
  }

  return user;
};

const initializeUserLocalDefaults = (db, newUser, defaultAddressLine) => {
  if (!db.users.some(u => u.id === newUser.id)) {
    db.users.push(newUser);
  }
  if (!db.addresses.some(a => a.userId === newUser.id)) {
    db.addresses.push({
      id: `addr-${Date.now()}`,
      userId: newUser.id,
      tag: 'Home',
      addressLine: defaultAddressLine,
      isDefault: true
    });
  }
  if (!db.foodDNA[newUser.id]) {
    db.foodDNA[newUser.id] = {
      score: 88,
      spicy: 75,
      sweet: 60,
      healthy: 80,
      indianAffinity: 90,
      chineseAffinity: 70,
      dessertAffinity: 65,
      proteinFocus: 75,
      budgetPref: 'mid',
      exploredCuisines: ['North Indian', 'Chinese', 'Healthy']
    };
  }
  db.favorites_foods[newUser.id] = db.favorites_foods[newUser.id] || [];
  db.favorites_kitchens[newUser.id] = db.favorites_kitchens[newUser.id] || [];
  db.carts[newUser.id] = db.carts[newUser.id] || [];
  writeDB(db);
};

const syncUserToMongo = async (userRecord) => {
  if (!isMongoConnected()) return;
  try {
    await User.findOneAndUpdate(
      { email: userRecord.email.toLowerCase().trim() },
      {
        $set: {
          id: userRecord.id,
          name: userRecord.name,
          email: userRecord.email.toLowerCase().trim(),
          phone: userRecord.phone || '',
          password: userRecord.password || '',
          avatar: userRecord.avatar || ''
        }
      },
      { upsert: true, new: true }
    );
  } catch (err) {
    console.warn('[MongoDB Sync User Note]:', err.message);
  }
};

// Helper to hash an OTP with a unique salt
const hashOTP = (otp, salt) => {
  return crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${otp}:${salt}`)
    .digest('hex');
};

// Safe timing comparison for hashes
const verifyOTPHash = (enteredOtp, salt, storedHash) => {
  const computedHash = hashOTP(enteredOtp, salt);
  const computedBuffer = Buffer.from(computedHash);
  const storedBuffer = Buffer.from(storedHash);

  if (computedBuffer.length !== storedBuffer.length) {
    return false;
  }
  return crypto.timingSafeEqual(computedBuffer, storedBuffer);
};

// Periodic cleanup of expired entries (every 10 minutes)
setInterval(() => {
  const now = Date.now();
  for (const store of [otpStore, resetOtpStore]) {
    for (const [email, record] of store.entries()) {
      if (now > record.expiresAt + 600000) {
        store.delete(email);
      }
    }
  }
}, 10 * 60 * 1000);

// ============================================================
// CHECK CONFIGURATION STATUS (Public diagnostic, no secrets exposed)
// ============================================================
router.get('/config-status', (req, res) => {
  res.json({
    success: true,
    emailConfigured: isEmailConfigured(),
    allowTestOtp: process.env.ALLOW_TEST_OTP === 'true',
    cooldownSeconds: 60,
    expiryMinutes: 5
  });
});

// ============================================================
// 1. SEND OTP
// ============================================================
router.post('/send-otp', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'A valid email address is required.'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Standard RFC-compliant email validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.'
      });
    }

    const now = Date.now();
    const existingRecord = otpStore.get(normalizedEmail);

    // 1. Check 60-second resend cooldown
    if (existingRecord && !existingRecord.used) {
      const timeSinceLastSend = now - existingRecord.lastSentAt;
      if (timeSinceLastSend < 60 * 1000) {
        const remainingSeconds = Math.ceil((60 * 1000 - timeSinceLastSend) / 1000);
        return res.status(429).json({
          success: false,
          message: `Please wait ${remainingSeconds}s before requesting a new code.`,
          retryAfter: remainingSeconds
        });
      }
    }

    // 2. Check rate limit: Max 5 requests in 15 minutes window
    const recentRequests = (existingRecord?.requestHistory || []).filter(
      timestamp => now - timestamp < 15 * 60 * 1000
    );

    if (recentRequests.length >= 5) {
      return res.status(429).json({
        success: false,
        message: 'Too many verification requests. Please try again after 15 minutes.'
      });
    }

    // 3. Generate cryptographically secure 6-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    // 4. Generate random salt and hash the OTP
    const salt = crypto.randomBytes(16).toString('hex');
    const otpHash = hashOTP(otp, salt);

    // 5. Store hashed OTP with 5-minute expiry
    recentRequests.push(now);
    otpStore.set(normalizedEmail, {
      hash: otpHash,
      salt,
      expiresAt: now + 5 * 60 * 1000,
      createdAt: now,
      lastSentAt: now,
      attempts: 0,
      used: false,
      requestHistory: recentRequests
    });

    // 6. Send the real OTP email
    const emailResult = await sendOtpEmail(normalizedEmail, otp);

    return res.json({
      success: true,
      message: emailResult?.mocked
        ? `Verification code generated: ${otp}`
        : 'A 6-digit verification code has been sent to your email inbox.',
      cooldownSeconds: 60,
      expiresMinutes: 5,
      ...(process.env.ALLOW_TEST_OTP === 'true' ? { testOtp: otp } : {})
    });

  } catch (err) {
    console.error('Send OTP error:', err.message);

    // Differentiate configuration errors vs connection/smtp errors
    const isConfigError = err.message.includes('not configured');
    return res.status(isConfigError ? 503 : 500).json({
      success: false,
      message: err.message || 'Failed to send OTP. Please check your network or try again.'
    });
  }
});

// ============================================================
// 2. VERIFY OTP
// ============================================================
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and 6-digit verification code are required.'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const enteredOTP = otp.toString().trim();

    if (!/^\d{6}$/.test(enteredOTP)) {
      return res.status(400).json({
        success: false,
        message: 'Verification code must be exactly 6 digits.'
      });
    }

    const storedRecord = otpStore.get(normalizedEmail);

    // Check if record exists or was already used
    if (!storedRecord || storedRecord.used) {
      return res.status(400).json({
        success: false,
        message: 'No active verification code found for this email. Please request a new code.'
      });
    }

    // Check expiration (5 minutes)
    if (Date.now() > storedRecord.expiresAt) {
      otpStore.delete(normalizedEmail);
      return res.status(400).json({
        success: false,
        message: 'Verification code has expired. Please request a new code.'
      });
    }

    // Check attempts limit (max 5 failed attempts)
    if (storedRecord.attempts >= 5) {
      otpStore.delete(normalizedEmail);
      return res.status(429).json({
        success: false,
        message: 'Too many incorrect attempts. This code has been invalidated. Please request a new one.'
      });
    }

    // Verify hash with timing safe comparison
    const isMatch = verifyOTPHash(enteredOTP, storedRecord.salt, storedRecord.hash);

    if (!isMatch) {
      storedRecord.attempts += 1;
      const remainingAttempts = 5 - storedRecord.attempts;

      if (remainingAttempts <= 0) {
        otpStore.delete(normalizedEmail);
        return res.status(429).json({
          success: false,
          message: 'Too many incorrect attempts. This code has been invalidated.'
        });
      }

      return res.status(401).json({
        success: false,
        message: `Invalid verification code. ${remainingAttempts} attempt${remainingAttempts === 1 ? '' : 's'} remaining.`
      });
    }

    // Mark as used and remove from store immediately to prevent reuse
    storedRecord.used = true;
    otpStore.delete(normalizedEmail);

    const db = readDB();

    // Check if user already exists (MongoDB + local DB + Supabase)
    const existingUser = await findUserAcrossStores(normalizedEmail);

    // ========================================================
    // CASE A: EXISTING USER -> AUTOMATIC LOGIN
    // ========================================================
    if (existingUser) {
      let updated = false;
      if (storedRecord.phone && !existingUser.phone) {
        existingUser.phone = storedRecord.phone;
        updated = true;
      }
      if (storedRecord.name && !existingUser.name) {
        existingUser.name = storedRecord.name;
        updated = true;
      }
      if (updated) {
        const idx = db.users.findIndex(u => u.id === existingUser.id);
        if (idx !== -1) {
          db.users[idx] = existingUser;
          writeDB(db);
        }
        await syncUserToMongo(existingUser);
        syncUserToSupabase(existingUser).catch(err => console.warn('[Supabase Sync User Note]:', err.message));
      }

      const token = issueJwtToken(existingUser);
      setAuthCookie(res, token);

      return res.json({
        success: true,
        isNewUser: false,
        message: 'Welcome back to MealGenie!',
        token,
        user: sanitizeUser(existingUser)
      });
    }

    // ========================================================
    // CASE B: NEW USER -> GENERATE SIGNUP TOKEN FOR REGISTRATION
    // ========================================================
    const signupToken = jwt.sign(
      {
        email: normalizedEmail,
        purpose: 'mealgenie_otp_verified'
      },
      JWT_SECRET,
      { expiresIn: '15m' }
    );

    return res.json({
      success: true,
      isNewUser: true,
      message: 'Email verified successfully! Please complete your profile to continue.',
      signupToken,
      email: normalizedEmail
    });

  } catch (err) {
    console.error('Verify OTP error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error during OTP verification.'
    });
  }
});

// ============================================================
// 3. COMPLETE SIGNUP FOR NEW USERS (AFTER OTP VERIFICATION)
// ============================================================
router.post('/complete-signup', async (req, res) => {
  try {
    const { name, signupToken, phone } = req.body;

    if (!signupToken) {
      return res.status(400).json({
        success: false,
        message: 'Signup verification token is missing. Please verify your email first.'
      });
    }

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid full name (at least 2 characters).'
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(signupToken, JWT_SECRET);
    } catch (e) {
      return res.status(401).json({
        success: false,
        message: 'Verification session has expired. Please verify your email again.'
      });
    }

    if (decoded.purpose !== 'mealgenie_otp_verified' || !decoded.email) {
      return res.status(400).json({
        success: false,
        message: 'Invalid signup verification token.'
      });
    }

    const verifiedEmail = decoded.email.toLowerCase().trim();
    const db = readDB();

    // Prevent duplicate account creation across stores
    const alreadyExists = await findUserAcrossStores(verifiedEmail);
    if (alreadyExists) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists. Please log in directly.'
      });
    }

    const userId = `usr-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const trimmedName = name.trim();

    const newUser = {
      id: userId,
      name: trimmedName,
      email: verifiedEmail,
      phone: phone ? phone.trim() : '',
      password: '', // OTP-first user
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(trimmedName)}`,
      createdAt: new Date().toISOString()
    };

    initializeUserLocalDefaults(db, newUser, 'Select or add delivery location');

    // Sync newly created user to MongoDB & Supabase
    await syncUserToMongo(newUser);
    syncUserToSupabase(newUser).catch(err => console.warn('[Supabase Sync User Note]:', err.message));

    const token = issueJwtToken(newUser);
    setAuthCookie(res, token);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully! Welcome to MealGenie.',
      token,
      user: sanitizeUser(newUser)
    });

  } catch (err) {
    console.error('Complete signup error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error during account creation.'
    });
  }
});

// ============================================================
// 4. PASSWORD REGISTRATION (MONGODB + JSON FALLBACK + SUPABASE + HTTP-ONLY COOKIE)
// ============================================================
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, confirmPassword } = req.body;

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Full name must be at least 2 characters.'
      });
    }

    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.toLowerCase().trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.'
      });
    }

    const db = readDB();
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await findUserAcrossStores(normalizedEmail);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists. Please sign in instead.'
      });
    }

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);

    const userId = `usr-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const trimmedName = name.trim();

    const newUser = {
      id: userId,
      name: trimmedName,
      email: normalizedEmail,
      phone: phone ? phone.trim() : '',
      password: passwordHash,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(trimmedName)}`,
      createdAt: new Date().toISOString()
    };

    initializeUserLocalDefaults(db, newUser, 'Flat 101, Green View Heights, Indiranagar, Bengaluru, 560038');

    // Store in MongoDB (if connected) & sync to Supabase
    await syncUserToMongo(newUser);
    syncUserToSupabase(newUser).catch(err => console.warn('[Supabase Sync User Note]:', err.message));

    const token = issueJwtToken(newUser);
    setAuthCookie(res, token);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully! Welcome to MealGenie.',
      token,
      user: sanitizeUser(newUser)
    });

  } catch (err) {
    console.error('Registration error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error during registration.'
    });
  }
});

// ============================================================
// 5. PASSWORD LOGIN (MONGODB + JSON FALLBACK + SUPABASE + HTTP-ONLY COOKIE)
// ============================================================
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.'
      });
    }

    const user = await findUserAcrossStores(normalizedEmail);

    if (!user || !user.password) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const isMatch = bcrypt.compareSync(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const token = issueJwtToken(user);
    setAuthCookie(res, token);

    return res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token,
      user: sanitizeUser(user)
    });

  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error during login.'
    });
  }
});

// ============================================================
// 5B. FORGOT PASSWORD & RESET PASSWORD
// ============================================================
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const normalizedEmail = (email || '').toLowerCase().trim();

    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid registered email address.'
      });
    }

    const user = await findUserAcrossStores(normalizedEmail);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email address.'
      });
    }

    const now = Date.now();
    const existing = resetOtpStore.get(normalizedEmail);
    if (existing && !existing.used && now - existing.lastSentAt < 60 * 1000) {
      const retryAfter = Math.ceil((60 * 1000 - (now - existing.lastSentAt)) / 1000);
      return res.status(429).json({
        success: false,
        message: `Please wait ${retryAfter}s before requesting another reset code.`,
        retryAfter
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const salt = crypto.randomBytes(16).toString('hex');
    const otpHash = hashOTP(otp, salt);

    resetOtpStore.set(normalizedEmail, {
      hash: otpHash,
      salt,
      expiresAt: now + 10 * 60 * 1000,
      lastSentAt: now,
      attempts: 0,
      used: false
    });

    const emailResult = await sendOtpEmail(normalizedEmail, otp);

    return res.json({
      success: true,
      message: emailResult?.mocked
        ? `Password reset code generated: ${otp}`
        : 'A 6-digit password reset code has been sent to your email.',
      ...(process.env.ALLOW_TEST_OTP === 'true' ? { testOtp: otp } : {})
    });
  } catch (err) {
    console.error('Forgot password error:', err.message);
    return res.status(500).json({
      success: false,
      message: err.message || 'Could not send password reset code.'
    });
  }
});

router.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword, confirmPassword } = req.body;
    const normalizedEmail = (email || '').toLowerCase().trim();
    const enteredOTP = (otp || '').toString().trim();

    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ success: false, message: 'Valid email is required.' });
    }
    if (!/^\d{6}$/.test(enteredOTP)) {
      return res.status(400).json({ success: false, message: 'Reset code must be 6 digits.' });
    }
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
    }
    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match.' });
    }

    const record = resetOtpStore.get(normalizedEmail);
    if (!record || record.used) {
      return res.status(400).json({ success: false, message: 'No active reset code found. Request a new one.' });
    }
    if (Date.now() > record.expiresAt) {
      resetOtpStore.delete(normalizedEmail);
      return res.status(400).json({ success: false, message: 'Reset code expired. Request a new one.' });
    }
    if (record.attempts >= 5) {
      resetOtpStore.delete(normalizedEmail);
      return res.status(429).json({ success: false, message: 'Too many failed attempts. Request a new reset code.' });
    }

    if (!verifyOTPHash(enteredOTP, record.salt, record.hash)) {
      record.attempts += 1;
      return res.status(401).json({
        success: false,
        message: `Invalid reset code. ${5 - record.attempts} attempts remaining.`
      });
    }

    resetOtpStore.delete(normalizedEmail);

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(newPassword, salt);

    const db = readDB();
    const idx = db.users.findIndex(u => u.email.toLowerCase() === normalizedEmail);
    let updatedUser = null;

    if (idx !== -1) {
      db.users[idx].password = passwordHash;
      writeDB(db);
      updatedUser = db.users[idx];
    } else {
      updatedUser = await findUserAcrossStores(normalizedEmail);
      if (updatedUser) {
        updatedUser.password = passwordHash;
        db.users.push(updatedUser);
        writeDB(db);
      }
    }

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: 'User account not found.' });
    }

    await syncUserToMongo(updatedUser);
    syncUserToSupabase(updatedUser).catch(err => console.warn('[Supabase Password Reset Note]:', err.message));

    return res.json({
      success: true,
      message: 'Password updated successfully! You can now sign in with your new password.'
    });
  } catch (err) {
    console.error('Reset password error:', err);
    return res.status(500).json({ success: false, message: 'Server error while resetting password.' });
  }
});

// ============================================================
// 6. GET CURRENT USER PROFILE & SESSION
// ============================================================
router.get('/me', verifyToken, (req, res) => {
  try {
    const db = readDB();

    const addresses = db.addresses.filter(
      a => a.userId === req.user.id
    );

    const dna = db.foodDNA[req.user.id] || {
      score: 85,
      spicy: 75,
      sweet: 60,
      healthy: 80,
      indianAffinity: 90,
      chineseAffinity: 70,
      dessertAffinity: 65,
      proteinFocus: 75,
      budgetPref: 'mid',
      exploredCuisines: ['North Indian', 'Chinese']
    };

    return res.json({
      success: true,
      user: req.user,
      addresses,
      foodDNA: dna
    });

  } catch (err) {
    console.error('Profile error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error while loading profile.'
    });
  }
});

// ============================================================
// 7. LOGOUT (CLEARS HTTP-ONLY AUTH COOKIE)
// ============================================================
router.post('/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({
    success: true,
    message: 'Logged out successfully.'
  });
});

export default router;