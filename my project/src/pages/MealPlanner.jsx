import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { resolveCanonicalFood } from '../data/foodImageRegistry';
import { FoodImage } from '../components/FoodImage';
import {
  Calendar,
  Sparkles,
  ShoppingBag,
  Clock,
  Zap,
  CheckCircle2,
  ChevronRight,
  Flame,
  RotateCw
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const MealPlanner = () => {
  const { foods, addToCart, showToast } = useApp();

  const [selectedDay, setSelectedDay] = useState('Monday');
  const [goal, setGoal] = useState('high-protein'); // high-protein | balanced | weight-loss | gourmet

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  // Curate meals based on day & goal
  const samplePlans = {
    'high-protein': {
      breakfast: resolveCanonicalFood('f-avocado-sourdough-toast', foods) || resolveCanonicalFood('f-hl-avocado-toast', foods),
      lunch: resolveCanonicalFood('f-grilled-chicken-protein-bowl', foods) || resolveCanonicalFood('f-hl-quinoa-protein-bowl', foods),
      snack: resolveCanonicalFood('f-chicken-popcorn', foods) || resolveCanonicalFood('f-am-buffalo-wings', foods),
      dinner: resolveCanonicalFood('f-chicken-tikka', foods) || resolveCanonicalFood('f-ni-tandoori-chicken', foods)
    },
    'balanced': {
      breakfast: resolveCanonicalFood('f-masala-dosa', foods) || resolveCanonicalFood('f-si-ghee-roast-dosa', foods),
      lunch: resolveCanonicalFood('f-rajma-rice', foods) || resolveCanonicalFood('f-ni-dal-tadka', foods),
      snack: resolveCanonicalFood('f-dahi-puri', foods),
      dinner: resolveCanonicalFood('f-paneer-butter-masala', foods) || resolveCanonicalFood('f-ni-paneer-butter-masala', foods)
    },
    'weight-loss': {
      breakfast: resolveCanonicalFood('f-acai-smoothie-bowl', foods) || resolveCanonicalFood('f-hl-acai-bowl', foods),
      lunch: resolveCanonicalFood('f-caesar-chicken-salad', foods) || resolveCanonicalFood('f-hl-grilled-chicken-salad', foods),
      snack: resolveCanonicalFood('f-spiced-buttermilk', foods) || resolveCanonicalFood('f-bev-masala-chaas', foods),
      dinner: resolveCanonicalFood('f-mediterranean-falafel-bowl', foods) || resolveCanonicalFood('f-hl-mediterranean-bowl', foods)
    },
    'gourmet': {
      breakfast: resolveCanonicalFood('f-luchi-alur-dum', foods) || resolveCanonicalFood('f-bg-luchi-alur-dum', foods),
      lunch: resolveCanonicalFood('f-chicken-biryani', foods) || resolveCanonicalFood('f-hyd-chicken-dum-biryani', foods),
      snack: resolveCanonicalFood('f-sizzling-brownie', foods) || resolveCanonicalFood('f-sw-walnut-brownie', foods),
      dinner: resolveCanonicalFood('f-butter-chicken', foods) || resolveCanonicalFood('f-ni-butter-chicken', foods)
    }
  };

  // Safety net: if any slot resolved to null (food not in catalog), use first food of matching category
  const safeSlot = (food, category) => food || foods.find(f => f.category === category) || null;

  const currentPlan = samplePlans[goal];

  const totalCalories =
    (currentPlan.breakfast.calories || 300) +
    (currentPlan.lunch.calories || 450) +
    (currentPlan.snack.calories || 200) +
    (currentPlan.dinner.calories || 450);

  const totalPrice =
    currentPlan.breakfast.price +
    currentPlan.lunch.price +
    currentPlan.snack.price +
    currentPlan.dinner.price;

  const handleAddEntireDay = () => {
    addToCart(currentPlan.breakfast, 1);
    addToCart(currentPlan.lunch, 1);
    addToCart(currentPlan.snack, 1);
    addToCart(currentPlan.dinner, 1);
    confetti({ particleCount: 70, spread: 60 });
    showToast(`Added full ${selectedDay} meal plan (4 dishes) to cart!`, 'success');
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '30px 20px' }}>
      {/* Title */}
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', padding: '6px 16px', borderRadius: 'var(--radius-full)', fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '14px' }}>
          <Calendar size={16} /> AI NUTRITION & SCHEDULE PLANNER
        </div>
        <h1 style={{ fontSize: 'clamp(2.2rem, 4vw, 3rem)', fontWeight: 900, color: '#fff', marginBottom: '10px' }}>
          Your Daily & Weekly AI Meal Blueprint
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: '600px', margin: '0 auto' }}>
          Generate calorie-tracked, macro-balanced daily feasts curated to fit your exact lifestyle goals.
        </p>
      </div>

      {/* Goal Selector */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '30px' }}>
        {[
          { id: 'high-protein', label: '💪 High Protein (120g+)', color: '#8b5cf6' },
          { id: 'balanced', label: '🥗 Balanced & Homestyle', color: '#10b981' },
          { id: 'weight-loss', label: '⚡ Clean & Low Calorie', color: '#3b82f6' },
          { id: 'gourmet', label: '👑 Chef Royal Indulgence', color: '#f59e0b' }
        ].map(g => (
          <button
            key={g.id}
            onClick={() => setGoal(g.id)}
            style={{
              background: goal === g.id ? 'var(--primary)' : 'rgba(255, 255, 255, 0.06)',
              color: goal === g.id ? '#fff' : 'var(--text-muted)',
              border: goal === g.id ? '1px solid var(--primary)' : '1px solid var(--border-light)',
              padding: '10px 20px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.9rem',
              fontWeight: 700,
              transition: 'var(--transition-bounce)'
            }}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* Day Selector Tabs */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', overflowX: 'auto', paddingBottom: '12px', marginBottom: '36px' }}>
        {days.map(d => (
          <button
            key={d}
            onClick={() => setSelectedDay(d)}
            style={{
              background: selectedDay === d ? '#8b5cf6' : 'rgba(255, 255, 255, 0.04)',
              color: selectedDay === d ? '#fff' : 'var(--text-dim)',
              border: selectedDay === d ? '1px solid #8b5cf6' : '1px solid var(--border-light)',
              padding: '8px 18px',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.88rem',
              fontWeight: 700
            }}
          >
            {d}
          </button>
        ))}
      </div>

      {/* Daily Macro Summary Strip */}
      <div
        style={{
          background: 'var(--bg-glass-heavy)',
          border: '1px solid var(--border-ai)',
          borderRadius: 'var(--radius-xl)',
          padding: '24px 32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
          marginBottom: '36px'
        }}
      >
        <div>
          <div style={{ fontSize: '0.85rem', color: '#c4b5fd', fontWeight: 800, textTransform: 'uppercase' }}>
            {selectedDay.toUpperCase()} NUTRITIONAL PROFILE
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#fff', marginTop: '2px' }}>
            {totalCalories} kcal Total Energy • ₹{totalPrice}
          </div>
        </div>

        <button className="btn-ai" onClick={handleAddEntireDay} style={{ padding: '14px 28px', fontSize: '1rem' }}>
          <ShoppingBag size={18} /> Add Entire Day to Cart (4 Items • ₹{totalPrice})
        </button>
      </div>

      {/* 4 Meal Slots: Breakfast, Lunch, Snack, Dinner */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '20px'
        }}
      >
        {[
          { slot: '🍳 BREAKFAST (8:30 AM)', food: currentPlan.breakfast },
          { slot: '🍛 LUNCH (1:00 PM)', food: currentPlan.lunch },
          { slot: '☕ EVENING SNACK (5:00 PM)', food: currentPlan.snack },
          { slot: '🍲 DINNER (8:30 PM)', food: currentPlan.dinner }
        ].map((item, idx) => (
          <div
            key={idx}
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <div style={{ padding: '10px 16px', background: 'rgba(255, 255, 255, 0.05)', borderBottom: '1px solid var(--border-light)', fontSize: '0.78rem', fontWeight: 800, color: 'var(--primary)' }}>
              {item.slot}
            </div>
            <div style={{ height: '160px', width: '100%' }}>
              <FoodImage food={item.food} alt={item.food.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff', marginBottom: '4px' }}>{item.food.name}</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '14px', flex: 1 }}>{item.food.description}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid var(--border-light)' }}>
                <span style={{ fontWeight: 800, fontSize: '1.1rem', color: '#fff' }}>₹{item.food.price}</span>
                <button className="btn-add-cart" onClick={() => addToCart(item.food, 1)}>
                  + Add Item
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
