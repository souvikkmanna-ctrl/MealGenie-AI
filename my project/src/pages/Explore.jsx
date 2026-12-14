import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { FoodCard } from '../components/FoodCard';
import { CUISINES_LIST, CATEGORIES_LIST } from '../data/foodsData';
import {
  Search,
  SlidersHorizontal,
  Sparkles,
  Flame,
  Star,
  Clock,
  X,
  Check,
  ArrowUpDown,
  Filter,
  Mic,
  MicOff
} from 'lucide-react';

import { searchFoodsCatalog, normalizeFoodSearchQuery } from '../services/foodSearchService';

export const Explore = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const initialFilter = searchParams.get('filter') || '';
  const initialCuisine = searchParams.get('cuisine') || (initialFilter && CUISINES_LIST.includes(initialFilter) ? initialFilter : '');
  const initialCategory = searchParams.get('category') || '';
  const initialTag = searchParams.get('tag') || '';
  const initialMaxPrice = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : 600;

  const { foods, openVoiceAssistant } = useApp();

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selectedCuisine, setSelectedCuisine] = useState(
    initialCuisine && CUISINES_LIST.includes(initialCuisine) ? initialCuisine : 'All'
  );
  const [selectedCategory, setSelectedCategory] = useState(
    initialCategory && CATEGORIES_LIST.includes(initialCategory) ? initialCategory : 'All'
  );
  const [selectedTag, setSelectedTag] = useState(initialTag);
  const [dietaryType, setDietaryType] = useState('all'); // all | veg | non-veg
  const [maxPrice, setMaxPrice] = useState(initialMaxPrice);
  const [minRating, setMinRating] = useState(0);
  const [spiceFilter, setSpiceFilter] = useState('all'); // all | 0 | 1 | 2 | 3
  const [sortBy, setSortBy] = useState(initialFilter === 'aimatch' || initialFilter === 'ai-matches' ? 'aimatch' : 'popular'); // popular | aimatch | price-asc | price-desc | rating | delivery
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Sync with searchParams on URL change (e.g. voice assistant navigation)
  useEffect(() => {
    const currentSearch = searchParams.get('search') || '';
    const currentFilter = searchParams.get('filter') || '';
    const currentCuisine = searchParams.get('cuisine') || (currentFilter && CUISINES_LIST.includes(currentFilter) ? currentFilter : '');
    const currentCategory = searchParams.get('category') || '';
    const currentTag = searchParams.get('tag') || '';
    const currentMaxPrice = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : 600;

    setSearchTerm(currentSearch);
    if (currentSearch) {
      // Auto-reset category & cuisine so all matching items show up immediately
      setSelectedCuisine('All');
      setSelectedCategory('All');
      setSelectedTag('');
    } else {
      if (currentCuisine && CUISINES_LIST.includes(currentCuisine)) {
        setSelectedCuisine(currentCuisine);
      } else if (!currentFilter) {
        setSelectedCuisine('All');
      }
      if (currentCategory && CATEGORIES_LIST.includes(currentCategory)) {
        setSelectedCategory(currentCategory);
      } else {
        setSelectedCategory('All');
      }
      setSelectedTag(currentTag);
    }
    if (currentMaxPrice) {
      setMaxPrice(currentMaxPrice);
    }
    if (currentFilter === 'aimatch' || currentFilter === 'ai-matches') {
      setSortBy('aimatch');
    }
    // Scroll directly to top to show items immediately
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [searchParams]);

  // Filter & Sort Logic powered by Swiggy/Zomato style foodSearchService
  const filteredFoods = useMemo(() => {
    return searchFoodsCatalog(foods, searchTerm, {
      cuisine: selectedCuisine,
      category: selectedCategory,
      tag: selectedTag,
      dietaryType,
      maxPrice,
      minRating,
      spiceFilter,
      sortBy
    });
  }, [foods, searchTerm, selectedCuisine, selectedCategory, selectedTag, dietaryType, maxPrice, minRating, spiceFilter, sortBy]);

  const clearAllFilters = () => {
    setSearchTerm('');
    setSelectedCuisine('All');
    setSelectedCategory('All');
    setSelectedTag('');
    setDietaryType('all');
    setMaxPrice(600);
    setMinRating(0);
    setSpiceFilter('all');
    setSortBy('popular');
    setSearchParams({});
  };

  return (
    <div style={{ maxWidth: '1360px', margin: '0 auto', padding: '24px 20px' }}>
      {/* Search Results Alert Strip if searching */}
      {searchTerm && (
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(255, 77, 46, 0.15) 0%, rgba(139, 92, 246, 0.15) 100%)',
            border: '1px solid var(--border-active)',
            borderRadius: 'var(--radius-lg)',
            padding: '12px 20px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={18} color="var(--primary)" />
            <span style={{ fontSize: '1rem', fontWeight: 800, color: '#fff' }}>
              Showing {filteredFoods.length} direct matching dishes for "{searchTerm}"
            </span>
          </div>
          <button
            onClick={clearAllFilters}
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid var(--border-light)',
              color: '#fff',
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.82rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <X size={14} /> Clear Search & View All
          </button>
        </div>
      )}

      {/* Header Banner - only show if not searching */}
      {!searchTerm && (
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fff', marginBottom: '6px' }}>
            Explore 100+ Culinary Dishes
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Real-time filter and search by AI Match, ingredients, spice tolerance, dietary choices, and price.
          </p>
        </div>
      )}

      {/* Main Search & Quick Controls Bar */}
      <div
        style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius-xl)',
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '30px'
        }}
      >
        {/* Search Input */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            background: 'rgba(255, 255, 255, 0.06)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-full)',
            padding: '10px 16px',
            flex: 1,
            minWidth: '280px'
          }}
        >
          <Search size={18} color="var(--text-dim)" style={{ marginRight: '10px' }} />
          <input
            type="text"
            placeholder="Search 'spicy biryani', 'healthy bowl', 'bengali'..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              background: 'transparent',
              color: '#fff',
              fontSize: '0.95rem',
              width: '100%'
            }}
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} style={{ color: 'var(--text-dim)', marginRight: '6px' }}>
              <X size={16} />
            </button>
          )}
          <button
            type="button"
            onClick={() => openVoiceAssistant()}
            style={{
              color: 'var(--primary)',
              background: 'var(--primary-light)',
              border: '1px solid rgba(255, 77, 46, 0.25)',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
              transition: 'all 0.2s'
            }}
            title="Voice Search (Swiggy / Zomato style)"
            aria-label="Voice Search"
          >
            <Mic size={15} />
          </button>
        </div>

        {/* Veg / Non-Veg Quick Switch */}
        <div
          style={{
            display: 'flex',
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-full)',
            padding: '4px'
          }}
        >
          <button
            onClick={() => setDietaryType('all')}
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.84rem',
              fontWeight: 700,
              background: dietaryType === 'all' ? 'rgba(255, 255, 255, 0.15)' : 'transparent',
              color: dietaryType === 'all' ? '#fff' : 'var(--text-dim)'
            }}
          >
            All
          </button>
          <button
            onClick={() => setDietaryType('veg')}
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.84rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: dietaryType === 'veg' ? 'rgba(16, 185, 129, 0.2)' : 'transparent',
              color: dietaryType === 'veg' ? '#10b981' : 'var(--text-dim)'
            }}
          >
            <span className="veg-indicator" style={{ width: '12px', height: '12px' }}>
              <span className="dot" style={{ width: '6px', height: '6px' }} />
            </span>
            Veg
          </button>
          <button
            onClick={() => setDietaryType('non-veg')}
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.84rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: dietaryType === 'non-veg' ? 'rgba(239, 68, 68, 0.2)' : 'transparent',
              color: dietaryType === 'non-veg' ? '#ef4444' : 'var(--text-dim)'
            }}
          >
            <span className="non-veg-indicator" style={{ width: '12px', height: '12px' }}>
              <span className="dot" style={{ width: '6px', height: '6px' }} />
            </span>
            Non-Veg
          </button>
        </div>

        {/* Sort Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ArrowUpDown size={16} color="var(--text-dim)" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              color: '#fff',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-full)',
              padding: '8px 14px',
              fontSize: '0.88rem',
              fontWeight: 600
            }}
          >
            <option value="popular">🔥 Most Popular</option>
            <option value="aimatch">✨ Highest AI Match</option>
            <option value="rating">⭐ Highest Rated (4.8+)</option>
            <option value="price-asc">💵 Price: Low to High</option>
            <option value="price-desc">💎 Price: High to Low</option>
            <option value="delivery">⚡ Fastest Delivery</option>
          </select>
        </div>
      </div>

      {/* Cuisine Horizontal Pills */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
          paddingBottom: '16px',
          marginBottom: '24px',
          scrollbarWidth: 'none'
        }}
      >
        {CUISINES_LIST.map(c => (
          <button
            key={c}
            onClick={() => setSelectedCuisine(c)}
            style={{
              background: selectedCuisine === c ? 'var(--primary)' : 'rgba(255, 255, 255, 0.05)',
              color: selectedCuisine === c ? '#fff' : 'var(--text-muted)',
              border: selectedCuisine === c ? '1px solid var(--primary)' : '1px solid var(--border-light)',
              padding: '8px 18px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.88rem',
              fontWeight: 700,
              whiteSpace: 'nowrap',
              transition: 'var(--transition-bounce)'
            }}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Main Content Layout (Sidebar Filters + Food Grid) */}
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '30px', alignItems: 'flex-start' }} className="explore-layout-grid">
        {/* Left Filter Sidebar */}
        <aside
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-xl)',
            padding: '24px',
            position: 'sticky',
            top: '90px'
          }}
          className="explore-sidebar"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div style={{ fontWeight: 800, fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Filter size={18} color="var(--primary)" /> Filters
            </div>
            <button
              onClick={clearAllFilters}
              style={{ fontSize: '0.78rem', color: 'var(--primary)', fontWeight: 700 }}
            >
              Reset All
            </button>
          </div>

          {/* Category Selector */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '10px', display: 'block' }}>
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(255, 255, 255, 0.06)',
                color: '#fff',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-md)',
                padding: '8px 12px',
                fontSize: '0.85rem'
              }}
            >
              <option value="All">All Categories</option>
              {CATEGORIES_LIST.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Price Range Slider */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700, marginBottom: '8px' }}>
              <span>Max Price</span>
              <span style={{ color: 'var(--primary)' }}>₹{maxPrice}</span>
            </div>
            <input
              type="range"
              min="80"
              max="600"
              step="20"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--primary)' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '4px' }}>
              <span>₹80</span>
              <span>₹600</span>
            </div>
          </div>

          {/* Minimum Rating */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '10px', display: 'block' }}>
              Minimum Rating
            </label>
            <div style={{ display: 'flex', gap: '6px' }}>
              {[0, 4.0, 4.5, 4.8].map(r => (
                <button
                  key={r}
                  onClick={() => setMinRating(r)}
                  style={{
                    flex: 1,
                    padding: '6px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    background: minRating === r ? '#f59e0b' : 'rgba(255, 255, 255, 0.06)',
                    color: minRating === r ? '#000' : 'var(--text-dim)',
                    border: '1px solid var(--border-light)'
                  }}
                >
                  {r === 0 ? 'Any' : `${r}★`}
                </button>
              ))}
            </div>
          </div>

          {/* Spice Level */}
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '10px', display: 'block' }}>
              Spice Level
            </label>
            <div style={{ display: 'flex', gap: '6px' }}>
              {[
                { label: 'All', val: 'all' },
                { label: 'Mild', val: '1' },
                { label: 'Med', val: '2' },
                { label: 'Hot', val: '3' }
              ].map(s => (
                <button
                  key={s.val}
                  onClick={() => setSpiceFilter(s.val)}
                  style={{
                    flex: 1,
                    padding: '6px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    background: spiceFilter === s.val ? '#ff4d2e' : 'rgba(255, 255, 255, 0.06)',
                    color: spiceFilter === s.val ? '#fff' : 'var(--text-dim)',
                    border: '1px solid var(--border-light)'
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Food Grid */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ fontSize: '0.95rem', color: 'var(--text-dim)', fontWeight: 600 }}>
              Showing <strong style={{ color: '#fff' }}>{filteredFoods.length}</strong> matching dishes
            </div>
          </div>

          {filteredFoods.length > 0 ? (
            <div className="food-grid">
              {filteredFoods.map(food => (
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
              <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🍽️</div>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>
                No dishes matched your filters
              </h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '16px', maxWidth: '420px', margin: '0 auto 16px' }}>
                {searchTerm
                  ? `We couldn't find any dishes matching "${searchTerm}". Try one of our popular favorites below:`
                  : 'Try adjusting your price range, dietary selection, or filter criteria.'}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center', marginBottom: '24px' }}>
                {['Chicken Biryani', 'Hyderabadi Biryani', 'Butter Chicken', 'Peppy Paneer Pizza', 'Chicken Momos', 'Veg Burger'].map(item => (
                  <button
                    key={item}
                    onClick={() => setSearchTerm(item)}
                    style={{
                      background: 'rgba(255, 77, 46, 0.12)',
                      border: '1px solid rgba(255, 77, 46, 0.3)',
                      color: 'var(--primary)',
                      padding: '6px 14px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    🔍 {item}
                  </button>
                ))}
              </div>
              <button className="btn-primary" onClick={clearAllFilters}>
                Reset All Filters
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .explore-layout-grid {
            grid-template-columns: 1fr !important;
          }
          .explore-sidebar {
            position: relative !important;
            top: 0 !important;
            margin-bottom: 20px;
          }
        }
      `}</style>
    </div>
  );
};
