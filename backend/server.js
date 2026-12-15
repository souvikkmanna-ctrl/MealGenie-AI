import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.js';
import profileRoutes from './routes/profile.js';
import cartRoutes from './routes/cart.js';
import favoritesRoutes from './routes/favorites.js';
import ordersRoutes from './routes/orders.js';
import deliveryRoutes from './routes/delivery.js';
import adminRoutes from './routes/admin.js';
import aiRoutes from './routes/ai.js';
import commentsRoutes from './routes/comments.js';
import catalogRoutes from './routes/catalog.js';
import { readDB, writeDB } from './db.js';
import { ensurePartnersInDB } from './config/deliveryPartners.js';
import { ensureCatalogInDB } from './config/catalogSeed.js';
import { verifyEmailConnection } from './services/emailService.js';
import { testSupabaseConnection } from './supabaseClient.js';
import { connectMongoDB, isMongoConnected } from './config/mongo.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(cookieParser());
app.use(express.json());

// Request logger
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.originalUrl} ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/favorites', favoritesRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/delivery', deliveryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/comments', commentsRoutes);
app.use('/api/catalog', catalogRoutes);

// Health check endpoint
app.get('/api/health', async (req, res) => {
  const db = readDB();
  const supabaseStatus = await testSupabaseConnection();
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    usersCount: db.users.length,
    ordersCount: db.orders.length,
    mongodb: {
      connected: isMongoConnected()
    },
    supabase: {
      connected: supabaseStatus.connected,
      configured: supabaseStatus.configured,
      message: supabaseStatus.message,
      tables: supabaseStatus.tables || []
    },
    version: '1.0.0'
  });
});

// Diagnostic Supabase status endpoint (Safe: no secret keys displayed)
app.get('/api/supabase/status', async (req, res) => {
  const status = await testSupabaseConnection();
  res.json({
    success: status.connected,
    ...status
  });
});

// 404 Handler
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, message: 'API Endpoint not found' });
});

app.listen(PORT, async () => {
  const db = readDB();
  let dbChanged = ensurePartnersInDB(db);
  if (ensureCatalogInDB(db)) dbChanged = true;
  if (dbChanged) writeDB(db);
  console.log(`🚀 MealGenie AI REST Backend is running live at http://localhost:${PORT}`);
  console.log(`✨ Health Check available at http://localhost:${PORT}/api/health`);
  await connectMongoDB();
  await verifyEmailConnection();
  const supabaseResult = await testSupabaseConnection();
  if (supabaseResult.connected) {
    console.log(`⚡ Supabase: Connected successfully! Detected tables: [${(supabaseResult.tables || []).join(', ')}]`);
  } else if (!supabaseResult.configured) {
    console.log(`ℹ️  Supabase: Ready for configuration in backend/.env (SUPABASE_URL, SUPABASE_SECRET_KEY). Running local fallback.`);
  } else {
    console.log(`⚠️  Supabase: ${supabaseResult.message}. Running local fallback.`);
  }
});
