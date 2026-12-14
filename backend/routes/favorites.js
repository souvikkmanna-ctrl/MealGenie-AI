import express from 'express';
import { readDB, writeDB } from '../db.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Get favorites
router.get('/', verifyToken, (req, res) => {
  const db = readDB();
  const favoriteFoodIds = db.favorites_foods[req.user.id] || [];
  const favoriteKitchenIds = db.favorites_kitchens[req.user.id] || [];
  res.json({ success: true, favoriteFoodIds, favoriteKitchenIds });
});

// Toggle Food Favorite
router.post('/food/:foodId', verifyToken, (req, res) => {
  const { foodId } = req.params;
  const db = readDB();
  if (!db.favorites_foods[req.user.id]) {
    db.favorites_foods[req.user.id] = [];
  }

  const list = db.favorites_foods[req.user.id];
  const exists = list.includes(foodId);

  if (exists) {
    db.favorites_foods[req.user.id] = list.filter(id => id !== foodId);
  } else {
    db.favorites_foods[req.user.id].push(foodId);
  }

  writeDB(db);

  res.json({
    success: true,
    isFavorite: !exists,
    favoriteFoodIds: db.favorites_foods[req.user.id]
  });
});

// Toggle Kitchen Favorite
router.post('/kitchen/:kitchenId', verifyToken, (req, res) => {
  const { kitchenId } = req.params;
  const db = readDB();
  if (!db.favorites_kitchens[req.user.id]) {
    db.favorites_kitchens[req.user.id] = [];
  }

  const list = db.favorites_kitchens[req.user.id];
  const exists = list.includes(kitchenId);

  if (exists) {
    db.favorites_kitchens[req.user.id] = list.filter(id => id !== kitchenId);
  } else {
    db.favorites_kitchens[req.user.id].push(kitchenId);
  }

  writeDB(db);

  res.json({
    success: true,
    isFavorite: !exists,
    favoriteKitchenIds: db.favorites_kitchens[req.user.id]
  });
});

export default router;
