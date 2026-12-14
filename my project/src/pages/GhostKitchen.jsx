import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Moon, Star, Zap, Clock, ShoppingBag, Flame, Coffee, ChevronRight, Sparkles } from 'lucide-react';

const GHOST_FOODS = [
  { id: 'g1', name: 'Midnight Maggi', emoji: '🍜', price: 79,  originalPrice: 99,  tag: 'GHOST SPECIAL', desc: 'Masala Maggi with egg & extra butter — comfort in a bowl', time: '15 min', category: 'Snacks', calories: 320, rating: 4.8 },
  { id: 'g2', name: 'Dark Knight Burger', emoji: '🍔', price: 149, originalPrice: 189, tag: 'BESTSELLER', desc: 'Double patty with ghost pepper sauce & crispy onions', time: '20 min', category: 'Burgers', calories: 680, rating: 4.7 },
  { id: 'g3', name: 'Moonlight Biryani', emoji: '🍚', price: 199, originalPrice: 249, tag: 'MIDNIGHT ONLY', desc: 'Slow-cooked aromatic biryani, freshly made after midnight', time: '25 min', category: 'Rice', calories: 720, rating: 4.9 },
  { id: 'g4', name: 'Smoky Nachos', emoji: '🧀', price: 129, originalPrice: 159, tag: 'CRISPY HOT', desc: 'Loaded nachos with jalapeños, salsa & melted cheese', time: '12 min', category: 'Snacks', calories: 450, rating: 4.6 },
  { id: 'g5', name: 'Butter Garlic Naan', emoji: '🫓', price: 59,  originalPrice: 79,  tag: 'HOT OFF TANDOOR', desc: 'Fresh naan with garlic butter, best eaten at 2am', time: '10 min', category: 'Breads', calories: 260, rating: 4.8 },
  { id: 'g6', name: 'Midnight Shake', emoji: '🥛', price: 99,  originalPrice: 129, tag: 'ICE COLD', desc: 'Thick Oreo & chocolate fudge shake — sleep is overrated', time: '8 min', category: 'Drinks', calories: 480, rating: 4.9 },
  { id: 'g7', name: 'Grilled Paneer Tikka', emoji: '🔥', price: 169, originalPrice: 209, tag: 'SIZZLING', desc: 'Smoky chargrilled paneer cubes with mint chutney', time: '18 min', category: 'Starters', calories: 380, rating: 4.7 },
  { id: 'g8', name: 'Ghost Pizza', emoji: '🍕', price: 219, originalPrice: 279, tag: 'GHOST KITCHEN', desc: 'Thin crust pizza with truffle oil, mozzarella & olives', time: '22 min', category: 'Pizza', calories: 620, rating: 4.8 },
];

const CATEGORIES = ['All', 'Snacks', 'Burgers', 'Rice', 'Breads', 'Drinks', 'Starters', 'Pizza'];

export const GhostKitchen = () => {
  const { addToCart, showToast } = useApp();
  const [activeCategory, setActiveCategory] = useState('All');
  const [timeNow, setTimeNow] = useState(new Date());
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    const timer = setInterval(() => setTimeNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const ps = Array.from({ length: 25 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      opacity: Math.random() * 0.6 + 0.2,
      duration: Math.random() * 4 + 3,
      delay: Math.random() * 4,
    }));
    setParticles(ps);
  }, []);

  const hours = timeNow.getHours();
  const isActuallyLateNight = hours >= 22 || hours < 5;
  const formattedTime = timeNow.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });

  const filtered = activeCategory === 'All' ? GHOST_FOODS : GHOST_FOODS.filter(f => f.category === activeCategory);

  const handleAdd = (food) => {
    addToCart({
      id: food.id, name: food.name, price: food.price, emoji: food.emoji, quantity: 1,
    });
    showToast(food.emoji + ' ' + food.name + ' added to cart!', 'success');
  };

  return (
    <div style={{
      minHeight: '100vh', paddingTop: '80px',
      background: 'linear-gradient(180deg, #010208 0%, #040812 30%, #080310 60%, #020108 100%)',
      position: 'relative', overflow: 'hidden',
    }}>

      {/* Floating stars */}
      {particles.map(p => (
        <div key={p.id} style={{
          position: 'fixed', left: p.x + '%', top: p.y + '%',
          width: p.size + 'px', height: p.size + 'px',
          borderRadius: '50%', background: '#fff',
          opacity: p.opacity, pointerEvents: 'none', zIndex: 0,
          animation: 'twinkle ' + p.duration + 's ease-in-out ' + p.delay + 's infinite alternate',
        }} />
      ))}

      {/* Nebula glows */}
      <div style={{ position: 'fixed', top: '-10%', left: '-5%', width: '40vw', height: '40vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'fixed', bottom: '-10%', right: '-5%', width: '45vw', height: '45vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(30,10,60,0.3) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />

      <div style={{ position: 'relative', zIndex: 1 }}>

        {/* HERO */}
        <div style={{
          textAlign: 'center', padding: '60px 20px 40px',
          borderBottom: '1px solid rgba(139,92,246,0.15)',
          background: 'linear-gradient(180deg, rgba(10,5,30,0.9) 0%, transparent 100%)',
        }}>

          {/* Live clock */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 10,
            background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.3)',
            borderRadius: '9999px', padding: '8px 20px', marginBottom: 28,
          }}>
            <Clock size={15} style={{ color: '#a78bfa' }} />
            <span style={{ fontFamily: 'monospace', fontSize: 16, color: '#c4b5fd', fontWeight: 700, letterSpacing: 1 }}>{formattedTime}</span>
            <span style={{
              display: 'inline-block', width: 8, height: 8, borderRadius: '50%',
              background: isActuallyLateNight ? '#10b981' : '#f59e0b',
              boxShadow: '0 0 8px ' + (isActuallyLateNight ? '#10b981' : '#f59e0b'),
              animation: 'pulse 1.5s ease-in-out infinite',
            }} />
            <span style={{ fontSize: 12, color: isActuallyLateNight ? '#10b981' : '#f59e0b', fontWeight: 600 }}>
              {isActuallyLateNight ? 'GHOST MODE ACTIVE' : 'PREVIEW MODE'}
            </span>
          </div>

          {/* Moon icon */}
          <div style={{
            fontSize: 64, marginBottom: 16,
            filter: 'drop-shadow(0 0 30px rgba(167,139,250,0.6))',
            animation: 'moonFloat 4s ease-in-out infinite',
          }}>🌙</div>

          <h1 style={{
            fontFamily: 'var(--font-heading)', fontWeight: 900,
            fontSize: 'clamp(30px, 7vw, 64px)', lineHeight: 1.1, marginBottom: 16,
            background: 'linear-gradient(135deg, #c4b5fd 0%, #a78bfa 40%, #7c3aed 70%, #4c1d95 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            textShadow: 'none',
          }}>
            Ghost Kitchen
          </h1>
          <p style={{
            color: 'rgba(196,181,253,0.6)', fontSize: 'clamp(14px, 2vw, 18px)',
            maxWidth: 480, margin: '0 auto 12px', lineHeight: 1.7,
          }}>
            The city sleeps. Your cravings don't. 👻<br />
            <span style={{ fontSize: '0.85em', color: 'rgba(148,163,184,0.6)' }}>Midnight-exclusive kitchen — open 10 PM to 5 AM</span>
          </p>

          {/* Stats bar */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 24,
            background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.15)',
            borderRadius: '16px', padding: '12px 24px', marginTop: 24,
          }}>
            {[
              { icon: '🕐', label: '10 PM – 5 AM', sub: 'Open Hours' },
              { icon: '⚡', label: '< 25 min', sub: 'Avg Delivery' },
              { icon: '🤫', label: 'Exclusive Menu', sub: 'Not on Swiggy' },
            ].map((s, i) => (
              <div key={i} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 20 }}>{s.icon}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#c4b5fd' }}>{s.label}</div>
                <div style={{ fontSize: 10, color: 'rgba(148,163,184,0.6)' }}>{s.sub}</div>
              </div>
            ))}
          </div>
        </div>

        {/* CATEGORY TABS */}
        <div style={{ padding: '24px 20px 0', maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 12, scrollbarWidth: 'none' }}>
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setActiveCategory(cat)} style={{
                padding: '8px 18px', borderRadius: '9999px', border: 'none',
                background: activeCategory === cat ? 'linear-gradient(135deg, #7c3aed, #4c1d95)' : 'rgba(139,92,246,0.08)',
                border: '1px solid ' + (activeCategory === cat ? 'rgba(139,92,246,0.5)' : 'rgba(139,92,246,0.15)'),
                color: activeCategory === cat ? '#fff' : 'rgba(196,181,253,0.7)',
                fontSize: 13, fontWeight: 600, cursor: 'pointer',
                boxShadow: activeCategory === cat ? '0 4px 16px rgba(124,58,237,0.4)' : 'none',
                transition: 'all 0.2s', whiteSpace: 'nowrap', flexShrink: 0,
              }}>
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* FOOD GRID */}
        <div style={{ maxWidth: 1000, margin: '0 auto', padding: '20px 20px 80px' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 20,
          }}>
            {filtered.map(food => (
              <div key={food.id} style={{
                background: 'linear-gradient(135deg, rgba(20,10,50,0.8) 0%, rgba(8,4,20,0.9) 100%)',
                border: '1px solid rgba(139,92,246,0.18)',
                borderRadius: '20px', overflow: 'hidden',
                transition: 'all 0.3s cubic-bezier(0.16,1,0.3,1)',
                backdropFilter: 'blur(12px)',
                position: 'relative',
              }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateY(-6px)';
                  e.currentTarget.style.borderColor = 'rgba(139,92,246,0.45)';
                  e.currentTarget.style.boxShadow = '0 20px 50px rgba(124,58,237,0.25)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.borderColor = 'rgba(139,92,246,0.18)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                {/* Tag */}
                <div style={{
                  position: 'absolute', top: 12, left: 12, zIndex: 2,
                  background: 'rgba(124,58,237,0.85)', color: '#e9d5ff',
                  fontSize: 9, fontWeight: 800, padding: '3px 10px',
                  borderRadius: '9999px', letterSpacing: 1, backdropFilter: 'blur(8px)',
                }}>
                  {food.tag}
                </div>

                {/* Emoji area */}
                <div style={{
                  height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 72, background: 'linear-gradient(135deg, rgba(124,58,237,0.08), rgba(76,29,149,0.12))',
                  borderBottom: '1px solid rgba(139,92,246,0.1)',
                }}>
                  {food.emoji}
                </div>

                <div style={{ padding: '16px 18px 18px' }}>
                  <h3 style={{
                    fontFamily: 'var(--font-heading)', fontWeight: 800,
                    fontSize: 17, color: '#e9d5ff', marginBottom: 6,
                  }}>{food.name}</h3>
                  <p style={{ fontSize: 12, color: 'rgba(148,163,184,0.7)', lineHeight: 1.5, marginBottom: 14 }}>
                    {food.desc}
                  </p>

                  {/* Meta */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                    <span style={{ fontSize: 11, color: 'rgba(167,139,250,0.8)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={11} /> {food.time}
                    </span>
                    <span style={{ fontSize: 11, color: 'rgba(167,139,250,0.8)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      ⭐ {food.rating}
                    </span>
                    <span style={{ fontSize: 11, color: 'rgba(167,139,250,0.8)' }}>
                      🔥 {food.calories} cal
                    </span>
                  </div>

                  {/* Price & Add */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <span style={{ fontSize: 20, fontWeight: 900, color: '#c4b5fd' }}>₹{food.price}</span>
                      <span style={{ fontSize: 13, color: 'rgba(148,163,184,0.4)', textDecoration: 'line-through', marginLeft: 8 }}>₹{food.originalPrice}</span>
                      <div style={{ fontSize: 11, color: '#10b981', fontWeight: 700 }}>
                        Save ₹{food.originalPrice - food.price}
                      </div>
                    </div>
                    <button onClick={() => handleAdd(food)} style={{
                      background: 'linear-gradient(135deg, #7c3aed, #6d28d9)',
                      border: 'none', borderRadius: '12px',
                      color: '#fff', padding: '10px 18px',
                      fontSize: 13, fontWeight: 700, cursor: 'pointer',
                      boxShadow: '0 4px 16px rgba(124,58,237,0.4)',
                      transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 6,
                    }}
                      onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
                      onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                    >
                      <ShoppingBag size={14} /> Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{'@keyframes twinkle { from { opacity: 0.1; transform: scale(0.8); } to { opacity: 0.8; transform: scale(1.2); } } @keyframes moonFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } } @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }'}</style>
    </div>
  );
};
