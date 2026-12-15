import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { FoodCard } from '../components/FoodCard';
import {
  Star,
  ShieldCheck,
  Clock,
  MapPin,
  Heart,
  Search,
  CheckCircle2,
  ChevronLeft,
  Info,
  Calendar,
  Sparkles
} from 'lucide-react';

export const KitchenDetail = () => {
  const { id } = useParams();
  const { kitchens, foods, isKitchenFavorite, toggleFavoriteKitchen } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showHygieneModal, setShowHygieneModal] = useState(false);

  const kitchen = kitchens.find(k => k.id === id) || kitchens[0];
  const isFav = isKitchenFavorite(kitchen.id);

  const kitchenFoods = useMemo(() => {
    return foods.filter(f => f.kitchenId === kitchen.id || (!f.kitchenId && kitchen.id === 'k-spice-lab'));
  }, [foods, kitchen]);

  // Extract unique categories in this kitchen
  const categories = useMemo(() => {
    const cats = Array.from(new Set(kitchenFoods.map(f => f.category)));
    return ['All', ...cats];
  }, [kitchenFoods]);

  const filteredFoods = useMemo(() => {
    return kitchenFoods.filter(f => {
      const matchesSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCat = selectedCategory === 'All' || f.category === selectedCategory;
      return matchesSearch && matchesCat;
    });
  }, [kitchenFoods, searchQuery, selectedCategory]);

  if (!kitchen) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 20px' }}>
        <h2>Kitchen not found</h2>
        <Link to="/customer/cloud-kitchens" className="btn-primary" style={{ marginTop: '20px' }}>
          Back to Cloud Kitchens
        </Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1360px', margin: '0 auto', padding: '20px' }}>
      {/* Back Button */}
      <Link
        to="/customer/cloud-kitchens"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          color: 'var(--text-muted)',
          fontSize: '0.88rem',
          fontWeight: 600,
          marginBottom: '20px'
        }}
      >
        <ChevronLeft size={18} /> Back to Cloud Kitchens Hub
      </Link>

      {/* Kitchen Hero Banner */}
      <div
        style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
          marginBottom: '36px',
          position: 'relative'
        }}
      >
        {/* Cover Image */}
        <div style={{ position: 'relative', height: '280px', width: '100%' }}>
          <img
            src={kitchen.image}
            alt={kitchen.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to top, var(--bg-secondary) 15%, rgba(10, 12, 16, 0.4) 100%)'
            }}
          />

          <button
            onClick={() => toggleFavoriteKitchen(kitchen.id)}
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              background: 'rgba(15, 20, 30, 0.8)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isFav ? '#ff3366' : '#fff',
              zIndex: 3
            }}
          >
            <Heart size={20} fill={isFav ? '#ff3366' : 'none'} />
          </button>
        </div>

        {/* Kitchen Info Overlap Card */}
        <div style={{ padding: '0 32px 32px', marginTop: '-40px', position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px', marginBottom: '16px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                <h1 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', fontWeight: 900, color: '#fff' }}>
                  {kitchen.name}
                </h1>
                {kitchen.isVerified && (
                  <span
                    style={{
                      background: 'rgba(16, 185, 129, 0.2)',
                      border: '1px solid rgba(16, 185, 129, 0.4)',
                      color: '#10b981',
                      padding: '4px 10px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.78rem',
                      fontWeight: 800
                    }}
                  >
                    ✓ Verified
                  </span>
                )}
              </div>
              <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)' }}>
                {kitchen.tagline}
              </p>
            </div>

            {/* Trust & Hygiene Pill button */}
            <button
              onClick={() => setShowHygieneModal(!showHygieneModal)}
              style={{
                background: 'rgba(16, 185, 129, 0.15)',
                border: '1px solid rgba(16, 185, 129, 0.4)',
                borderRadius: 'var(--radius-lg)',
                padding: '12px 20px',
                color: '#10b981',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                textAlign: 'left'
              }}
            >
              <ShieldCheck size={28} />
              <div>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.04em' }}>
                  HYGIENE SCORE
                </div>
                <div style={{ fontSize: '1.3rem', fontWeight: 900 }}>
                  {kitchen.hygieneScore}/100 <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)' }}>(View Audit)</span>
                </div>
              </div>
            </button>
          </div>

          {/* Quick Metrics */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '20px',
              padding: '16px 20px',
              background: 'rgba(255, 255, 255, 0.04)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-light)',
              marginBottom: '20px',
              fontSize: '0.9rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f59e0b', fontWeight: 700 }}>
              <Star size={16} fill="#f59e0b" /> {kitchen.rating} ({kitchen.reviewsCount} reviews)
            </div>
            <span>•</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-main)' }}>
              <Clock size={16} color="var(--primary)" /> {kitchen.deliveryTime} delivery
            </div>
            <span>•</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-main)' }}>
              <MapPin size={16} /> {kitchen.distance} away
            </div>
            <span>•</span>
            <div style={{ color: 'var(--text-dim)' }}>
              {kitchen.priceForTwo} for two
            </div>
          </div>

          {/* Kitchen Story */}
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.6, maxWidth: '850px' }}>
            {kitchen.story}
          </p>
        </div>
      </div>

      {/* Hygiene Audit Details (Collapsible or Open) */}
      {showHygieneModal && kitchen.hygieneBreakdown && (
        <div
          style={{
            background: 'rgba(16, 185, 129, 0.08)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: 'var(--radius-xl)',
            padding: '24px',
            marginBottom: '36px',
            animation: 'fadeIn 0.2s ease'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#10b981', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={20} /> Verified Hygiene & Safety Breakdown
            </h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
              {kitchen.hygieneBreakdown.lastAudited}
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px'
            }}
          >
            <div style={{ background: 'rgba(0, 0, 0, 0.3)', padding: '14px', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Kitchen Cleanliness</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', marginTop: '2px' }}>
                {kitchen.hygieneBreakdown.cleanliness}
              </div>
            </div>
            <div style={{ background: 'rgba(0, 0, 0, 0.3)', padding: '14px', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Food Handling & Temps</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', marginTop: '2px' }}>
                {kitchen.hygieneBreakdown.foodHandling}
              </div>
            </div>
            <div style={{ background: 'rgba(0, 0, 0, 0.3)', padding: '14px', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Sanitized Packaging</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', marginTop: '2px' }}>
                {kitchen.hygieneBreakdown.packaging}
              </div>
            </div>
            <div style={{ background: 'rgba(0, 0, 0, 0.3)', padding: '14px', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Staff Daily Health Checks</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#10b981', marginTop: '2px' }}>
                {kitchen.hygieneBreakdown.staffHealth} Pass
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Menu Search & Category Tabs */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '28px'
        }}
      >
        {/* Category Pills */}
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px' }}>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                background: selectedCategory === cat ? 'var(--primary)' : 'rgba(255, 255, 255, 0.05)',
                color: selectedCategory === cat ? '#fff' : 'var(--text-muted)',
                border: selectedCategory === cat ? '1px solid var(--primary)' : '1px solid var(--border-light)',
                padding: '8px 18px',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.88rem',
                fontWeight: 700,
                whiteSpace: 'nowrap'
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search within Menu */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-full)',
            padding: '8px 16px',
            maxWidth: '300px',
            width: '100%'
          }}
        >
          <Search size={16} color="var(--text-dim)" style={{ marginRight: '8px' }} />
          <input
            type="text"
            placeholder="Search kitchen menu..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ background: 'transparent', color: '#fff', fontSize: '0.88rem', width: '100%' }}
          />
        </div>
      </div>

      {/* Menu Dishes Grid */}
      <div className="food-grid">
        {filteredFoods.map(food => (
          <FoodCard key={food.id} food={food} />
        ))}
      </div>
    </div>
  );
};
