import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FoodCard } from '../components/FoodCard';
import {
  Percent,
  Sparkles,
  Copy,
  CheckCircle2,
  Flame,
  Zap,
  Clock,
  Tag
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const Offers = () => {
  const { offers, foods, applyCoupon, showToast, foodDNA } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'First Order', 'Personalized Deals', 'Healthy Deals', 'Weekend Deals', 'Late Night'];

  const filteredOffers = selectedCategory === 'All'
    ? offers
    : offers.filter(o => o.category === selectedCategory);

  const spicyDealFoods = foods.filter(f => f.spiceLevel >= 2).slice(0, 4);

  const handleApply = (code) => {
    applyCoupon(code);
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '30px 20px' }}>
      {/* Title */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(255, 77, 46, 0.15)', color: 'var(--primary)', padding: '6px 16px', borderRadius: 'var(--radius-full)', fontSize: '0.84rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '14px' }}>
          <Percent size={16} /> EXCLUSIVE GENIE DEALS & PROMOS
        </div>
        <h1 style={{ fontSize: 'clamp(2.2rem, 4vw, 3rem)', fontWeight: 900, color: '#fff', marginBottom: '10px' }}>
          Personalized Deals & Feast Coupons
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: '600px', margin: '0 auto' }}>
          Discounts matched directly to your unique Food DNA taste profile and preferred dining times.
        </p>
      </div>

      {/* Categories Filter Tabs */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '36px' }}>
        {categories.map(c => (
          <button
            key={c}
            onClick={() => setSelectedCategory(c)}
            style={{
              background: selectedCategory === c ? 'var(--primary)' : 'rgba(255, 255, 255, 0.05)',
              color: selectedCategory === c ? '#fff' : 'var(--text-muted)',
              border: selectedCategory === c ? '1px solid var(--primary)' : '1px solid var(--border-light)',
              padding: '8px 18px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.88rem',
              fontWeight: 700
            }}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Coupons Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '24px',
          marginBottom: '50px'
        }}
      >
        {filteredOffers.map(offer => (
          <div
            key={offer.id}
            style={{
              background: offer.bgGradient,
              borderRadius: 'var(--radius-xl)',
              padding: '28px',
              color: '#fff',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: '0 12px 30px rgba(0, 0, 0, 0.45)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ background: 'rgba(0, 0, 0, 0.3)', padding: '4px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase' }}>
                  {offer.badge}
                </span>
                <span style={{ fontSize: '0.75rem', opacity: 0.85 }}>{offer.validTill}</span>
              </div>

              <h3 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '6px' }}>{offer.title}</h3>
              <p style={{ fontSize: '0.88rem', opacity: 0.95, lineHeight: 1.5, marginBottom: '24px' }}>
                {offer.subtitle}
              </p>
            </div>

            {/* Bottom Code & Apply Button */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: 'rgba(0, 0, 0, 0.3)',
                backdropFilter: 'blur(8px)',
                borderRadius: 'var(--radius-md)',
                padding: '8px 12px'
              }}
            >
              <div style={{ fontFamily: 'var(--font-code)', fontSize: '1.05rem', fontWeight: 900, letterSpacing: '0.05em' }}>
                {offer.code}
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(offer.code);
                    showToast(`Copied ${offer.code} to clipboard!`, 'info');
                  }}
                  style={{
                    background: 'rgba(255, 255, 255, 0.15)',
                    color: '#fff',
                    padding: '6px 10px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <Copy size={13} /> Copy
                </button>
                <button
                  onClick={() => handleApply(offer.code)}
                  style={{
                    background: '#fff',
                    color: '#000',
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.78rem',
                    fontWeight: 800
                  }}
                >
                  Apply to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Highlighted Deal Row for Spice Lovers */}
      <div style={{ marginTop: '40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
          <Flame size={22} color="#ff4d2e" />
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fff' }}>
            Eligible for SPICY20 (Matched to your {foodDNA.spicy}% Spice DNA)
          </h2>
        </div>

        <div className="food-grid">
          {spicyDealFoods.map(food => (
            <FoodCard key={food.id} food={food} />
          ))}
        </div>
      </div>
    </div>
  );
};
