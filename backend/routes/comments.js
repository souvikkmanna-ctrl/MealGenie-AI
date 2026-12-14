import express from 'express';
import { readDB, writeDB } from '../db.js';
import { optionalToken } from '../middleware/auth.js';

const router = express.Router();

// Initial sample reviews if db does not have them
const getDefaultReviews = () => ({
  'f-butter-chicken': [
    {
      id: 'rev-1',
      userName: 'Tanvi Roy',
      userAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80',
      rating: 5,
      comment: 'The velvety makhani gravy is absolutely heavenly! Smoky tandoori chicken cooked to perfection.',
      date: '2 hours ago',
      likes: 14,
      chefReply: 'Thank you Tanvi! We slow-simmer our gravy for 6 hours with cashews & churned butter 👨‍🍳'
    },
    {
      id: 'rev-2',
      userName: 'Rahul Malhotra',
      userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
      rating: 5,
      comment: 'Ordered with garlic naan, spice level was exactly medium as requested. 10/10.',
      date: 'Yesterday',
      likes: 8,
      chefReply: null
    }
  ],
  'f-chicken-biryani': [
    {
      id: 'rev-3',
      userName: 'Ananya Guha',
      userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
      rating: 5,
      comment: 'The saffron aroma hits you the moment you open the earthen seal! Long grain basmati is so fluffy.',
      date: '3 hours ago',
      likes: 21,
      chefReply: 'Glad you loved the dum sealing technique Ananya! ✨'
    }
  ]
});

// Get comments / reviews for a specific food item
router.get('/:foodId', (req, res) => {
  const { foodId } = req.params;
  const db = readDB();
  if (!db.food_comments) {
    db.food_comments = getDefaultReviews();
    writeDB(db);
  }

  const list = db.food_comments[foodId] || [
    {
      id: `rev-default-${Date.now()}`,
      userName: 'Priya Sharma',
      userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80',
      rating: 5,
      comment: 'Incredible taste and authentic flavor balance! Delivered piping hot in thermal insulation.',
      date: 'Just now',
      likes: 5,
      chefReply: 'Thank you for your love! We freshly handcraft every order. 👨‍🍳'
    }
  ];

  res.json({ success: true, comments: list });
});

// Post a new comment / review or direct message
router.post('/:foodId', optionalToken, (req, res) => {
  const { foodId } = req.params;
  const { rating, comment, userName } = req.body;

  if (!comment || !comment.trim()) {
    return res.status(400).json({ success: false, message: 'Review comment text cannot be empty.' });
  }

  const db = readDB();
  if (!db.food_comments) {
    db.food_comments = getDefaultReviews();
  }
  if (!db.food_comments[foodId]) {
    db.food_comments[foodId] = [];
  }

  const name = req.user?.name || userName || 'Guest Feaster';
  const avatar = req.user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`;

  // Automatic smart Chef reply generator
  let chefReply = null;
  const lower = comment.toLowerCase();
  if (lower.includes('spicy') || lower.includes('chili')) {
    chefReply = "Thank you for the note! We adjust our Kashmiri chili ratios according to your taste profile 🌶️ — Chef Team";
  } else if (lower.includes('portion') || lower.includes('quantity')) {
    chefReply = "We take pride in generous portions crafted with premium ingredients! Enjoy your meal 👨‍🍳 — Chef Team";
  } else if (rating >= 4) {
    chefReply = "Thank you so much for the love! Our cloud kitchen kitchen brigade is thrilled to serve you. ✨ — Master Chef";
  } else {
    chefReply = "We appreciate your feedback and are constantly refining our recipes for your culinary satisfaction! 👨‍🍳 — Kitchen Support";
  }

  const newComment = {
    id: `rev-${Date.now()}`,
    userId: req.user?.id || null,
    userName: name,
    userAvatar: avatar,
    rating: Number(rating) || 5,
    comment: comment.trim(),
    date: 'Just now',
    likes: 1,
    chefReply
  };

  db.food_comments[foodId].unshift(newComment);
  writeDB(db);

  res.status(201).json({
    success: true,
    message: 'Review posted successfully!',
    comment: newComment,
    comments: db.food_comments[foodId]
  });
});

export default router;
