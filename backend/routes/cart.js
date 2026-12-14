import express from 'express';
import { readDB, writeDB } from '../db.js';
import { verifyToken, optionalToken } from '../middleware/auth.js';

const router = express.Router();

// Get cart items
router.get('/', optionalToken, (req, res) => {
  const db = readDB();
  const userId = req.user?.id || 'guest';
  const cart = db.carts[userId] || [];
  res.json({ success: true, cart });
});

// Sync / Update Cart
router.post('/sync', optionalToken, (req, res) => {
  const { cart } = req.body;
  const db = readDB();
  const userId = req.user?.id || 'guest';

  db.carts[userId] = Array.isArray(cart) ? cart : [];
  writeDB(db);

  res.json({ success: true, cart: db.carts[userId] });
});

// Clear cart
router.delete('/', optionalToken, (req, res) => {
  const db = readDB();
  const userId = req.user?.id || 'guest';
  db.carts[userId] = [];
  writeDB(db);
  res.json({ success: true, message: 'Cart cleared', cart: [] });
});

export default router;
