import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Star, ShieldCheck, Clock, MapPin, Heart, ChevronRight, Sparkles, Camera } from 'lucide-react';

export const KitchenCard = ({ kitchen }) => {
  const navigate = useNavigate();
  const { isKitchenFavorite, toggleFavoriteKitchen, foods } = useApp();

  if (!kitchen) return null;

  const isFav = isKitchenFavorite(kitchen.id);
  const kitchenFoods = foods.filter(f => f.kitchenId === kitchen.id);

  return (
    <div
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-light)',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        transition: 'var(--transition-normal)',
        cursor: 'pointer',
        position: 'relative'
      }}
      onClick={() => navigate(`/customer/kitchen/${kitchen.id}`)}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-6px)';
        e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.4)';
        e.currentTarget.style.boxShadow = '0 16px 36px rgba(0, 0, 0, 0.5), 0 0 20px rgba(16, 185, 129, 0.15)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.borderColor = 'var(--border-light)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Kitchen Image Banner */}
      <div style={{ position: 'relative', width: '100%', height: '180px', overflow: 'hidden', background: '#1a202c' }}>
        <img
          src={kitchen.image}
          alt={kitchen.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }}
          loading="lazy"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80';
          }}
        />

        {/* Favorite Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFavoriteKitchen(kitchen.id);
          }}
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: 'rgba(15, 20, 30, 0.75)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: isFav ? '#ff3366' : '#fff',
            zIndex: 2
          }}
        >
          <Heart size={18} fill={isFav ? '#ff3366' : 'none'} />
        </button>

        {/* Hygiene & Trust Badge */}
        <div
          style={{
            position: 'absolute',
            bottom: '12px',
            left: '12px',
            background: 'rgba(10, 15, 25, 0.85)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(16, 185, 129, 0.4)',
            color: '#10b981',
            padding: '4px 10px',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.75rem',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: '5px'
          }}
        >
          <ShieldCheck size={14} color="#10b981" />
          <span>Hygiene: {kitchen.hygieneScore}/100</span>
        </div>

        {/* Verified Kitchen Tag & Live 360 Badge */}
        <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', gap: '6px' }}>
          {kitchen.isVerified && (
            <div
              style={{
                background: 'linear-gradient(135deg, #10b981, #059669)',
                color: '#fff',
                padding: '3px 8px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.7rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.03em'
              }}
            >
              ✓ Verified
            </div>
          )}

          <div
            onClick={(e) => {
              e.stopPropagation();
              navigate('/customer/kitchen-cam');
            }}
            style={{
              background: 'rgba(239, 68, 68, 0.92)',
              color: '#fff',
              padding: '3px 8px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.7rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(239, 68, 68, 0.5)'
            }}
            title="Watch Live 360° Kitchen & Chef Cam"
          >
            <Camera size={11} /> 🔴 360° CAM
          </div>
        </div>
      </div>

      {/* Body Content */}
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)' }}>
            {kitchen.name}
          </h3>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              background: 'rgba(245, 158, 11, 0.15)',
              color: '#f59e0b',
              padding: '3px 8px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.8rem',
              fontWeight: 700
            }}
          >
            <Star size={12} fill="#f59e0b" />
            <span>{kitchen.rating}</span>
          </div>
        </div>

        <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
          {kitchen.tagline}
        </p>

        {/* Cuisines Tags */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '14px' }}>
          {kitchen.cuisines?.slice(0, 3).map((c, i) => (
            <span
              key={i}
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                color: 'var(--text-dim)',
                padding: '2px 8px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.75rem'
              }}
            >
              {c}
            </span>
          ))}
        </div>

        {/* Story Snippet */}
        <p
          style={{
            fontSize: '0.8rem',
            color: 'var(--text-dim)',
            lineHeight: 1.4,
            marginBottom: '14px',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            flex: 1
          }}
        >
          {kitchen.story}
        </p>

        {/* Bottom Bar: Distance, Time, Menu Count & Action */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '12px',
            borderTop: '1px solid var(--border-light)',
            fontSize: '0.8rem',
            color: 'var(--text-muted)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              <Clock size={13} color="var(--primary)" /> {kitchen.deliveryTime}
            </span>
            <span>•</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              <MapPin size={13} /> {kitchen.distance}
            </span>
          </div>

          <span
            style={{
              color: 'var(--primary)',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '2px'
            }}
          >
            View Menu ({kitchenFoods.length}) <ChevronRight size={14} />
          </span>
        </div>
      </div>
    </div>
  );
};
