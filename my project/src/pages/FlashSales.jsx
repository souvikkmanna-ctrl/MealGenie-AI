import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Zap, Clock, ShoppingBag, Flame, Trophy, Star, Bell, BellOff, ChevronRight, Timer } from 'lucide-react';

const FLASH_DEALS = [
  { id: 'f1', name: 'Butter Chicken + Naan', emoji: '🍛', originalPrice: 349, flashPrice: 149, discount: 57, endsIn: 60, stock: 8, category: 'North Indian', seller: 'Royal Dhabha', rating: 4.9 },
  { id: 'f2', name: 'Margherita Pizza (12")', emoji: '🍕', originalPrice: 299, flashPrice: 99, discount: 67, endsIn: 120, stock: 5, category: 'Pizza', seller: 'PizzaCraft', rating: 4.7 },
  { id: 'f3', name: 'Crispy Fried Chicken x6', emoji: '🍗', originalPrice: 249, flashPrice: 119, discount: 52, endsIn: 180, stock: 12, category: 'Chicken', seller: 'Grill Nation', rating: 4.8 },
  { id: 'f4', name: 'Mutton Biryani (Full)', emoji: '🍚', originalPrice: 449, flashPrice: 199, discount: 56, endsIn: 90, stock: 3, category: 'Biryani', seller: 'Biryani Express', rating: 5.0 },
  { id: 'f5', name: 'Paneer Tikka Masala', emoji: '🟧', originalPrice: 279, flashPrice: 129, discount: 54, endsIn: 240, stock: 15, category: 'Veg', seller: 'VegHeaven', rating: 4.6 },
  { id: 'f6', name: 'Oreo Shake + Fries Combo', emoji: '🥤', originalPrice: 199, flashPrice: 79, discount: 60, endsIn: 45, stock: 6, category: 'Combo', seller: 'ShakeShack MG', rating: 4.8 },
];

const useCountdown = (seconds) => {
  const [timeLeft, setTimeLeft] = useState(seconds);
  useEffect(() => {
    if (timeLeft <= 0) return;
    const t = setInterval(() => setTimeLeft(p => p - 1), 1000);
    return () => clearInterval(t);
  }, []);
  const m = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const s = String(timeLeft % 60).padStart(2, '0');
  return { m, s, timeLeft, pct: (timeLeft / seconds) * 100 };
};

const FlashDealCard = ({ deal, onAdd }) => {
  const { m, s, timeLeft, pct } = useCountdown(deal.endsIn);
  const [added, setAdded] = useState(false);
  const isUrgent = timeLeft < 30;
  const isSoldOut = timeLeft <= 0;

  const handleAdd = () => {
    if (isSoldOut || added) return;
    onAdd(deal);
    setAdded(true);
    setTimeout(() => setAdded(false), 3000);
  };

  return (
    <div style={{
      background: isSoldOut
        ? 'rgba(30,30,40,0.6)'
        : 'linear-gradient(135deg, rgba(16,14,30,0.9) 0%, rgba(20,10,15,0.95) 100%)',
      border: isSoldOut
        ? '1px solid rgba(71,85,105,0.3)'
        : isUrgent
          ? '1px solid rgba(239,68,68,0.6)'
          : '1px solid rgba(245,158,11,0.3)',
      borderRadius: '20px', overflow: 'hidden', position: 'relative',
      boxShadow: isUrgent && !isSoldOut ? '0 0 20px rgba(239,68,68,0.2)' : 'none',
      transition: 'all 0.3s', opacity: isSoldOut ? 0.55 : 1,
    }}>
      {/* URGENT pulse border */}
      {isUrgent && !isSoldOut && (
        <div style={{ position: 'absolute', inset: 0, borderRadius: '20px', border: '2px solid rgba(239,68,68,0.5)', animation: 'urgentPulse 0.8s ease-in-out infinite', pointerEvents: 'none' }} />
      )}

      {/* Discount badge */}
      <div style={{
        position: 'absolute', top: 12, right: 12, zIndex: 2,
        background: isSoldOut ? 'rgba(71,85,105,0.8)' : 'linear-gradient(135deg, #ef4444, #dc2626)',
        color: '#fff', fontSize: 11, fontWeight: 900,
        padding: '4px 10px', borderRadius: '9999px', letterSpacing: 0.5,
      }}>
        {isSoldOut ? 'SOLD OUT' : `-${deal.discount}% OFF`}
      </div>

      {/* Emoji */}
      <div style={{
        height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 64, background: 'rgba(255,255,255,0.02)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}>
        {deal.emoji}
      </div>

      <div style={{ padding: '14px 16px 16px' }}>
        <div style={{ fontSize: 10, color: '#f59e0b', fontWeight: 700, letterSpacing: 1, marginBottom: 4 }}>
          ⚡ {deal.seller} · ⭐ {deal.rating}
        </div>
        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 15, fontWeight: 800, color: '#fff', marginBottom: 8, lineHeight: 1.3 }}>
          {deal.name}
        </h3>

        {/* Price */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 10 }}>
          <span style={{ fontSize: 22, fontWeight: 900, color: '#f59e0b' }}>₹{deal.flashPrice}</span>
          <span style={{ fontSize: 13, color: 'rgba(148,163,184,0.4)', textDecoration: 'line-through' }}>₹{deal.originalPrice}</span>
          <span style={{ fontSize: 11, color: '#10b981', fontWeight: 700 }}>Save ₹{deal.originalPrice - deal.flashPrice}</span>
        </div>

        {/* Countdown timer */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10,
          background: isUrgent ? 'rgba(239,68,68,0.12)' : 'rgba(245,158,11,0.08)',
          border: '1px solid ' + (isUrgent ? 'rgba(239,68,68,0.3)' : 'rgba(245,158,11,0.2)'),
          borderRadius: '10px', padding: '6px 10px',
        }}>
          <Timer size={13} style={{ color: isUrgent ? '#ef4444' : '#f59e0b' }} />
          <span style={{ fontFamily: 'monospace', fontSize: 15, fontWeight: 900, color: isUrgent ? '#ef4444' : '#f59e0b', letterSpacing: 2 }}>
            {isSoldOut ? 'EXPIRED' : `${m}:${s}`}
          </span>
          <span style={{ fontSize: 10, color: 'rgba(148,163,184,0.6)' }}>· {deal.stock} left</span>
        </div>

        {/* Progress bar */}
        <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '9999px', height: 4, marginBottom: 12, overflow: 'hidden' }}>
          <div style={{
            height: '100%', borderRadius: '9999px',
            background: isUrgent ? 'linear-gradient(90deg, #ef4444, #dc2626)' : 'linear-gradient(90deg, #f59e0b, #ff8c00)',
            width: pct + '%', transition: 'width 1s linear',
          }} />
        </div>

        {/* Add button */}
        <button onClick={handleAdd} disabled={isSoldOut} style={{
          width: '100%', padding: '10px',
          background: isSoldOut ? 'rgba(71,85,105,0.3)' : added ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #f59e0b, #ff8c00)',
          border: 'none', borderRadius: '12px', cursor: isSoldOut ? 'not-allowed' : 'pointer',
          color: '#fff', fontSize: 13, fontWeight: 800,
          boxShadow: !isSoldOut && !added ? '0 4px 16px rgba(245,158,11,0.35)' : 'none',
          transition: 'all 0.3s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        }}>
          {isSoldOut ? '😔 Expired' : added ? '✅ Added to Cart!' : <><ShoppingBag size={14} /> Grab This Deal</>}
        </button>
      </div>
    </div>
  );
};

export const FlashSales = () => {
  const { addToCart, showToast } = useApp();
  const [notified, setNotified] = useState(false);
  const [nextDrop, setNextDrop] = useState(600);

  useEffect(() => {
    const t = setInterval(() => setNextDrop(p => Math.max(0, p - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  const nm = String(Math.floor(nextDrop / 60)).padStart(2, '0');
  const ns = String(nextDrop % 60).padStart(2, '0');

  const handleAdd = (deal) => {
    addToCart({ id: deal.id, name: deal.name, price: deal.flashPrice, emoji: deal.emoji, quantity: 1 });
    showToast('⚡ Flash deal added! You saved ₹' + (deal.originalPrice - deal.flashPrice) + '!', 'success');
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', paddingTop: '80px' }}>

      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, #1a0a00 0%, #0d1117 50%, #1a0a00 100%)',
        padding: '40px 20px', textAlign: 'center',
        borderBottom: '1px solid rgba(245,158,11,0.2)',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Background lightning */}
        <div style={{ position: 'absolute', inset: 0, opacity: 0.04, fontSize: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>⚡</div>

        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)',
          borderRadius: '9999px', padding: '6px 18px',
          marginBottom: 16, fontSize: 12, color: '#f87171', fontWeight: 800, letterSpacing: 1,
          animation: 'urgentPulse 1.5s ease-in-out infinite',
        }}>
          🔴 LIVE NOW — LIMITED TIME DEALS
        </div>

        <h1 style={{
          fontFamily: 'var(--font-heading)', fontSize: 'clamp(32px, 7vw, 60px)',
          fontWeight: 900, lineHeight: 1, marginBottom: 12,
          background: 'linear-gradient(135deg, #fbbf24, #f59e0b, #ef4444)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>⚡ Flash Sales</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 16, maxWidth: 440, margin: '0 auto 24px' }}>
          Blink-and-miss deals. Prices drop for 60 seconds. Grab before they're gone!
        </p>

        {/* Next drop countdown */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 14,
          background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)',
          borderRadius: '16px', padding: '14px 28px',
        }}>
          <div>
            <div style={{ fontSize: 10, color: 'rgba(148,163,184,0.6)', fontWeight: 600, letterSpacing: 1, marginBottom: 2 }}>NEXT DROP IN</div>
            <div style={{ fontFamily: 'monospace', fontSize: 28, fontWeight: 900, color: '#f59e0b', letterSpacing: 3 }}>{nm}:{ns}</div>
          </div>
          <div style={{ width: 1, height: 40, background: 'rgba(255,255,255,0.1)' }} />
          <button onClick={() => { setNotified(!notified); }} style={{
            background: notified ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.15)',
            border: '1px solid ' + (notified ? 'rgba(16,185,129,0.4)' : 'rgba(245,158,11,0.3)'),
            borderRadius: '12px', padding: '8px 16px', cursor: 'pointer',
            color: notified ? '#10b981' : '#f59e0b', fontSize: 13, fontWeight: 700,
            display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.3s',
          }}>
            {notified ? <><BellOff size={14} /> Notified!</> : <><Bell size={14} /> Notify Me</>}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{
        display: 'flex', justifyContent: 'center', gap: 0,
        background: 'rgba(245,158,11,0.04)', borderBottom: '1px solid rgba(245,158,11,0.1)',
      }}>
        {[
          { n: '6', label: 'Active Deals' },
          { n: '₹2,800+', label: 'Saved Today' },
          { n: '1,240', label: 'Items Grabbed' },
          { n: '52–67%', label: 'Avg Discount' },
        ].map((s, i) => (
          <div key={i} style={{ flex: 1, textAlign: 'center', padding: '16px 8px', borderRight: i < 3 ? '1px solid rgba(245,158,11,0.1)' : 'none' }}>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: 20, fontWeight: 900, color: '#f59e0b' }}>{s.n}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Deals Grid */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 20px 80px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
          <Flame size={20} style={{ color: '#ef4444' }} />
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 20, fontWeight: 800, color: 'var(--text-main)' }}>
            Deals Ending Soon
          </h2>
          <div style={{
            marginLeft: 'auto', fontSize: 12, color: '#ef4444', fontWeight: 700,
            display: 'flex', alignItems: 'center', gap: 5,
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
            borderRadius: '9999px', padding: '4px 12px',
          }}>
            <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: '#ef4444', animation: 'urgentPulse 1s ease-in-out infinite' }} />
            LIVE
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 20 }}>
          {FLASH_DEALS.map(deal => (
            <FlashDealCard key={deal.id} deal={deal} onAdd={handleAdd} />
          ))}
        </div>
      </div>

      <style>{'@keyframes urgentPulse { 0%,100% { opacity:1; box-shadow: 0 0 0 0 rgba(239,68,68,0.4); } 50% { opacity:0.75; box-shadow: 0 0 0 6px rgba(239,68,68,0); } }'}</style>
    </div>
  );
};
