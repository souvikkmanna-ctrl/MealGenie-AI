import express from 'express';
import { readDB, writeDB } from '../db.js';
import { ensureCatalogInDB } from '../config/catalogSeed.js';

const router = express.Router();

// Public catalog for Customer Website (synced with Admin updates)
router.get('/', (req, res) => {
  const db = readDB();
  if (ensureCatalogInDB(db)) {
    writeDB(db);
  }

  res.json({
    success: true,
    kitchens: db.kitchens || [],
    foods: (db.foods || []).filter(f => f.isAvailable !== false)
  });
});

export default router;
