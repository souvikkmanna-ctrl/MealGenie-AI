import React, { useState, useEffect } from 'react';
import { getSafeFoodImageUrl, getNeutralFoodPlaceholder } from '../data/foodImageRegistry';

/**
 * FoodImage — Production-safe food image component
 *
 * Features:
 * - Validates food image via foodImageRegistry before rendering
 * - Keyed on food.id to prevent React state retention from previous items
 * - No salad bowl fallback for non-salads — uses neutral branded SVG placeholder
 * - Smooth lazy loading with fade-in
 * - Deterministic: same food ID always gets the same image, never a random one
 */
export const FoodImage = ({ food, className = '', style = {}, onClick, alt }) => {
  const [imgSrc, setImgSrc] = useState(null);
  const [hasError, setHasError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!food) {
      setImgSrc(getNeutralFoodPlaceholder());
      return;
    }
    const safeUrl = getSafeFoodImageUrl(food);
    setImgSrc(safeUrl);
    if (safeUrl && safeUrl.startsWith('data:image')) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [food?.id, food?.image]);

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      setImgSrc(getNeutralFoodPlaceholder(food));
      setLoaded(true);
    }
  };

  const handleLoad = () => setLoaded(true);

  if (!food || !imgSrc) {
    return (
      <div
        className={`food-image-placeholder ${className}`}
        style={{
          background: 'linear-gradient(135deg, #1a1b2e 0%, #16213e 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          aspectRatio: '4/3',
          borderRadius: 'inherit',
          ...style
        }}
      >
        <span style={{ fontSize: '2.5rem' }}>🍽️</span>
      </div>
    );
  }

  return (
    <img
      key={food?.id || 'food-img'}
      src={imgSrc}
      alt={alt || food?.name || 'Food item'}
      className={className}
      style={{
        opacity: loaded ? 1 : 0,
        transition: 'opacity 0.3s ease',
        ...style
      }}
      loading="lazy"
      onLoad={handleLoad}
      onError={handleError}
      onClick={onClick}
    />
  );
};

export default FoodImage;
