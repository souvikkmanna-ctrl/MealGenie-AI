import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Heart, Star, Flame, Clock, Plus, Minus, Sparkles, Eye } from 'lucide-react';
import { FoodDetailModal } from './FoodDetailModal';
import { FoodImage } from './FoodImage';

export const FoodCard = ({ food, showExplanation = false, explanationText = '' }) => {
  const {
    addToCart,
    getItemQuantity,
    updateQuantity,
    isFoodFavorite,
    toggleFavoriteFood
  } = useApp();

  const [isDetailOpen, setIsDetailOpen] = useState(false);

  if (!food) return null;

  const currentQty = getItemQuantity(food.id);
  const isFav = isFoodFavorite(food.id);

  const renderSpiceMeter = (level) => {
    if (!level || level === 0) return null;
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '2px', color: '#ff4d2e' }} title={`Spice Level: ${level}/3`}>
        {Array.from({ length: level }).map((_, i) => (
          <Flame key={i} size={13} fill="#ff4d2e" />
        ))}
      </div>
    );
  };

  return (
    <>
      <div className="food-card">
        {/* Top Image Container */}
        <div className="food-card-img-container">
          <FoodImage
            food={food}
            className="food-card-img"
            onClick={() => setIsDetailOpen(true)}
            style={{ cursor: 'pointer' }}
          />

          {/* Favorite Toggle Button */}
          <button
            className={`fav-btn-overlay ${isFav ? 'active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              toggleFavoriteFood(food.id);
            }}
            aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart size={18} fill={isFav ? '#ff3366' : 'none'} />
          </button>

          {/* Bestseller Badge */}
          {food.isBestseller && (
            <div className="badge-bestseller">
              ★ Bestseller
            </div>
          )}

          {/* AI Match Badge */}
          <div className="badge-ai-match" title={food.matchReason || 'Taste Profile Match'}>
            <Sparkles size={12} />
            <span>{food.calculatedMatchScore || food.aiMatchScore || 92}% Match</span>
          </div>
        </div>

        {/* Card Body */}
        <div className="food-card-body">
          <div className="food-title-row" onClick={() => setIsDetailOpen(true)} style={{ cursor: 'pointer' }}>
            <h3 className="food-title">{food.name}</h3>
            <span className={food.isVeg ? 'veg-indicator' : 'non-veg-indicator'} title={food.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}>
              <span className="dot" />
            </span>
          </div>

          <p className="food-desc" onClick={() => setIsDetailOpen(true)} style={{ cursor: 'pointer' }}>
            {food.description}
          </p>

          {/* AI Explanation Banner if passed */}
          {showExplanation && (
            <div
              style={{
                background: 'rgba(139, 92, 246, 0.12)',
                border: '1px solid rgba(139, 92, 246, 0.3)',
                borderRadius: 'var(--radius-sm)',
                padding: '6px 10px',
                fontSize: '0.78rem',
                color: '#c4b5fd',
                marginBottom: '10px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Sparkles size={13} style={{ flexShrink: 0 }} />
              <span>{explanationText || `Recommended because it matches your high ${food.cuisine} taste affinity.`}</span>
            </div>
          )}

          {/* Meta Info: Rating, Time, Spice, Calories */}
          <div className="food-meta-row">
            <div className="food-meta-item" style={{ color: '#f59e0b', fontWeight: 600 }}>
              <Star size={13} fill="#f59e0b" />
              <span>{food.rating}</span>
            </div>
            <span>•</span>
            <div className="food-meta-item">
              <Clock size={13} />
              <span>{food.deliveryTime || '22 min'}</span>
            </div>
            <span>•</span>
            <div className="food-meta-item">
              <span>{food.calories} cal</span>
            </div>
            {food.spiceLevel > 0 && (
              <>
                <span>•</span>
                {renderSpiceMeter(food.spiceLevel)}
              </>
            )}
          </div>

          {/* Bottom Row: Price & Quantity Controls */}
          <div className="food-price-action-row">
            <div className="food-price">₹{food.price}</div>

            {currentQty > 0 ? (
              <div className="qty-counter">
                <button
                  className="qty-btn"
                  onClick={() => updateQuantity(food.id, -1)}
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span style={{ minWidth: '18px', textAlign: 'center' }}>{currentQty}</span>
                <button
                  className="qty-btn"
                  onClick={() => updateQuantity(food.id, 1)}
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>
            ) : (
              <button
                className="btn-add-cart"
                onClick={() => addToCart(food, 1)}
                aria-label={`Add ${food.name} to cart`}
              >
                <Plus size={15} /> ADD
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {isDetailOpen && (
        <FoodDetailModal food={food} onClose={() => setIsDetailOpen(false)} />
      )}
    </>
  );
};
