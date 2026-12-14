import express from 'express';
import { optionalToken } from '../middleware/auth.js';

const router = express.Router();

// AI Genie Chat & Recommendations Assistant
router.post('/chat', optionalToken, (req, res) => {
  const { message, mood, preferences } = req.body;
  const lowerMsg = (message || '').toLowerCase();

  let reply = "I'm Meal Genie AI! I can find you anything from spicy biryanis, low-carb keto bowls, to rich desserts. Tell me your mood or craving!";
  let suggestions = ['f-chicken-biryani', 'f-butter-chicken', 'f-truffle-burger'];

  if (lowerMsg.includes('spicy') || lowerMsg.includes('hot') || mood === 'spicy') {
    reply = "Craving the heat? 🔥 I recommend our fiery Dum Pukht Chicken Biryani or Kolkata Kosha Mangsho infused with Kashmiri chili and slow-roasted spices.";
    suggestions = ['f-chicken-biryani', 'f-kosha-mangsho', 'f-peri-fries'];
  } else if (lowerMsg.includes('healthy') || lowerMsg.includes('diet') || lowerMsg.includes('gym') || lowerMsg.includes('protein')) {
    reply = "Keeping it clean & nutrient dense! 🥗 Try our Mediterranean Quinoa & Grilled Chicken Bowl with high bioavailability protein and cold-pressed olive drizzle.";
    suggestions = ['f-quinoa-bowl', 'f-paneer-tikka', 'f-avocado-toast'];
  } else if (lowerMsg.includes('sweet') || lowerMsg.includes('dessert') || lowerMsg.includes('cake') || lowerMsg.includes('chocolate')) {
    reply = "Sweet tooth activated! 🍫 How about our Belgian Molten Dark Chocolate Lava Cake or artisanal Earthen Pot Mishti Doi?";
    suggestions = ['f-choco-lava', 'f-mishti-doi', 'f-mango-lassi'];
  } else if (lowerMsg.includes('comfort') || lowerMsg.includes('rain') || lowerMsg.includes('tired')) {
    reply = "Here is some pure culinary comfort for the soul. 🍲 Butter Chicken with garlic naan or steaming Dim Sum will perk you right up!";
    suggestions = ['f-butter-chicken', 'f-dimsum', 'f-pasta-alfredo'];
  } else if (lowerMsg.includes('party') || lowerMsg.includes('friends') || lowerMsg.includes('group')) {
    reply = "Feast mode unlocked! 🍕 Check out our Loaded Truffle Smash Burger combo and Artisanal Margherita Pizza with craft dips.";
    suggestions = ['f-smash-chicken-burger', 'f-artisan-pizza', 'f-garlic-bread'];
  }

  res.json({
    success: true,
    reply,
    suggestedFoodIds: suggestions,
    confidenceScore: 0.96,
    model: 'MealGenie-Culinary-LLM-v2'
  });
});

export default router;
