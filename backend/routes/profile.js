import express from 'express';
import { readDB, writeDB } from '../db.js';
import { verifyToken } from '../middleware/auth.js';
import { syncUserToSupabase } from '../services/supabaseService.js';
import User from '../models/User.js';
import { isMongoConnected } from '../config/mongo.js';

const router = express.Router();

// Get profile
router.get('/', verifyToken, (req, res) => {
  const db = readDB();
  const user = db.users.find(u => u.id === req.user.id);
  const addresses = db.addresses.filter(a => a.userId === req.user.id);
  const dna = db.foodDNA[req.user.id] || null;

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  res.json({
    success: true,
    profile: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
      addresses,
      foodDNA: dna
    }
  });
});

// Update personal details
router.put('/', verifyToken, async (req, res) => {
  const { name, phone, email } = req.body;
  const db = readDB();
  const userIndex = db.users.findIndex(u => u.id === req.user.id);

  if (userIndex === -1) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  if (name) db.users[userIndex].name = name.trim();
  if (phone) db.users[userIndex].phone = phone.trim();
  if (email) db.users[userIndex].email = email.trim().toLowerCase();

  writeDB(db);

  if (isMongoConnected()) {
    try {
      await User.findOneAndUpdate(
        { id: req.user.id },
        {
          $set: {
            name: db.users[userIndex].name,
            phone: db.users[userIndex].phone,
            email: db.users[userIndex].email
          }
        }
      );
    } catch (err) {
      console.warn('[MongoDB Profile Sync Note]:', err.message);
    }
  }

  // Sync updated profile to Supabase
  syncUserToSupabase(db.users[userIndex]).catch(err => console.warn('[Supabase Profile Sync Note]:', err.message));

  res.json({
    success: true,
    message: 'Profile updated successfully!',
    user: {
      id: db.users[userIndex].id,
      name: db.users[userIndex].name,
      email: db.users[userIndex].email,
      phone: db.users[userIndex].phone,
      avatar: db.users[userIndex].avatar
    }
  });
});

// Add new address
router.post('/addresses', verifyToken, (req, res) => {
  const { tag, addressLine, isDefault } = req.body;
  if (!tag || !addressLine) {
    return res.status(400).json({ success: false, message: 'Tag and addressLine are required.' });
  }

  const db = readDB();
  if (isDefault) {
    db.addresses.forEach(a => {
      if (a.userId === req.user.id) a.isDefault = false;
    });
  }

  const newAddress = {
    id: `addr-${Date.now()}`,
    userId: req.user.id,
    tag: tag.trim(),
    addressLine: addressLine.trim(),
    isDefault: !!isDefault
  };

  db.addresses.push(newAddress);
  writeDB(db);

  res.status(201).json({
    success: true,
    message: 'Address added!',
    addresses: db.addresses.filter(a => a.userId === req.user.id)
  });
});

// Delete address
router.delete('/addresses/:id', verifyToken, (req, res) => {
  const { id } = req.params;
  const db = readDB();

  const userAddresses = db.addresses.filter(a => a.userId === req.user.id);
  if (userAddresses.length <= 1) {
    return res.status(400).json({ success: false, message: 'Cannot delete the only saved address.' });
  }

  db.addresses = db.addresses.filter(a => !(a.id === id && a.userId === req.user.id));
  writeDB(db);

  res.json({
    success: true,
    message: 'Address deleted.',
    addresses: db.addresses.filter(a => a.userId === req.user.id)
  });
});

// Update Food DNA
router.put('/dna', verifyToken, (req, res) => {
  const { dna } = req.body;
  if (!dna) {
    return res.status(400).json({ success: false, message: 'DNA data required.' });
  }

  const db = readDB();
  db.foodDNA[req.user.id] = {
    ...db.foodDNA[req.user.id],
    ...dna
  };

  writeDB(db);

  res.json({
    success: true,
    message: 'Food DNA profile updated!',
    foodDNA: db.foodDNA[req.user.id]
  });
});

export default router;
