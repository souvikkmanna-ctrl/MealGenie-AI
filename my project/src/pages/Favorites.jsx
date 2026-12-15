import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { FoodCard } from '../components/FoodCard';
import { KitchenCard } from '../components/KitchenCard';
import { Heart, ShoppingBag, UtensilsCrossed, ShieldCheck, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

export const Favorites = () => {
  const {
    foods,
    kitchens,
    favoriteFoodIds,
    favoriteKitchenIds,
    addToCart,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState('foods'); // foods | kitchens

  const favFoods = foods.filter(f => favoriteFoodIds.includes(f.id));
  const favKitchens = kitchens.filter(k => favoriteKitchenIds.includes(k.id));

  const handleAddAllToCart = () => {
    if (favFoods.length === 0) return;
    favFoods.forEach(food => {
      addToCart(food, 1);
    });
    confetti({ particleCount: 70, spread: 60 });
    showToast(`Added ${favFoods.length} favorite dishes to cart!`, 'success');
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '30px 20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '32px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#ff3366', fontWeight: 800, fontSize: '0.82rem', textTransform: 'uppercase', marginBottom: '6px' }}>
            <Heart size={16} fill="#ff3366" /> YOUR SAVED CULINARY SHORTLIST
          </div>
          <h1 style={{ fontSize: '2.4rem', fontWeight: 900, color: '#fff' }}>
            My Favorites
          </h1>
        </div>

        {activeTab === 'foods' && favFoods.length > 0 && (
          <button className="btn-primary" onClick={handleAddAllToCart}>
            <ShoppingBag size={18} /> Add All ({favFoods.length}) to Cart
          </button>
        )}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '30px' }}>
        <button
          onClick={() => setActiveTab('foods')}
          style={{
            padding: '10px 24px',
            borderRadius: 'var(--radius-full)',
            fontWeight: 700,
            fontSize: '0.92rem',
            background: activeTab === 'foods' ? '#ff3366' : 'rgba(255, 255, 255, 0.05)',
            color: activeTab === 'foods' ? '#fff' : 'var(--text-muted)',
            border: activeTab === 'foods' ? '1px solid #ff3366' : '1px solid var(--border-light)'
          }}
        >
          Saved Dishes ({favFoods.length})
        </button>

        <button
          onClick={() => setActiveTab('kitchens')}
          style={{
            padding: '10px 24px',
            borderRadius: 'var(--radius-full)',
            fontWeight: 700,
            fontSize: '0.92rem',
            background: activeTab === 'kitchens' ? '#10b981' : 'rgba(255, 255, 255, 0.05)',
            color: activeTab === 'kitchens' ? '#fff' : 'var(--text-muted)',
            border: activeTab === 'kitchens' ? '1px solid #10b981' : '1px solid var(--border-light)'
          }}
        >
          Saved Cloud Kitchens ({favKitchens.length})
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'foods' ? (
        favFoods.length > 0 ? (
          <div className="food-grid">
            {favFoods.map(food => (
              <FoodCard key={food.id} food={food} />
            ))}
          </div>
        ) : (
          <div
            style={{
              textAlign: 'center',
              padding: '80px 20px',
              background: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--border-light)'
            }}
          >
            <div style={{ fontSize: '3rem', marginBottom: '12px' }}>❤️</div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>
              No favorite dishes saved yet
            </h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px', maxWidth: '400px', margin: '0 auto 24px' }}>
              Tap the heart icon on any dish across Meal Genie to save it here for instant one-click ordering.
            </p>
            <Link to="/customer/explore" className="btn-primary">
              Explore 100+ Dishes <ArrowRight size={16} />
            </Link>
          </div>
        )
      ) : (
        favKitchens.length > 0 ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: '24px'
            }}
          >
            {favKitchens.map(kitchen => (
              <KitchenCard key={kitchen.id} kitchen={kitchen} />
            ))}
          </div>
        ) : (
          <div
            style={{
              textAlign: 'center',
              padding: '80px 20px',
              background: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--border-light)'
            }}
          >
            <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🏢</div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>
              No saved cloud kitchens
            </h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
              Bookmark hygiene-certified virtual kitchens to access their menus anytime.
            </p>
            <Link to="/customer/cloud-kitchens" className="btn-primary">
              View Certified Cloud Kitchens <ArrowRight size={16} />
            </Link>
          </div>
        )
      )}
    </div>
  );
};
