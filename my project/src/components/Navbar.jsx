import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Sparkles,
  MapPin,
  Search,
  Mic,
  MicOff,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  Flame,
  ChevronDown,
  Percent,
  Compass,
  UtensilsCrossed,
  ShieldCheck,
  Dna,
  Clock,
  Swords,
  Camera,
  LogOut
} from 'lucide-react';
import { AIFoodScannerModal } from './AIFoodScannerModal';
import { FoodImage } from './FoodImage';
import { searchFoodsCatalog } from '../services/foodSearchService';

export const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    cart,
    orders,
    favoriteFoodIds,
    favoriteKitchenIds,
    foods,
    selectedLocation,
    setSelectedLocation,
    activeOrder,
    isLoggedIn,
    currentUser,
    logout,
    openLiveCam,
    openVoiceAssistant
  } = useApp();

  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchContainerRef = useRef(null);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalFavoritesCount = favoriteFoodIds.length + favoriteKitchenIds.length;

  const popularLocations = [
    'Koramangala, Bengaluru',
    'Indiranagar, Bengaluru',
    'Park Street, Kolkata',
    'Salt Lake Sector V, Kolkata',
    'Bandra West, Mumbai',
    'Andheri West, Mumbai',
    'Connaught Place, New Delhi',
    'Cyber City, Gurugram',
    'Jubilee Hills, Hyderabad',
    'Koregaon Park, Pune'
  ];

  // Filter live search suggestions using Swiggy/Zomato style search service
  const searchSuggestions = searchQuery.trim()
    ? searchFoodsCatalog(foods, searchQuery).slice(0, 6)
    : [];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchFocused(false);
      navigate(`/customer/explore?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleSelectSuggestion = (foodName) => {
    setSearchQuery(foodName);
    setIsSearchFocused(false);
    navigate(`/customer/explore?search=${encodeURIComponent(foodName)}`);
  };

  // Close search suggestions on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          background: 'rgba(10, 12, 16, 0.88)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: '1px solid var(--border-light)'
        }}
      >
        {/* Active Order Banner Notification if active */}
        {activeOrder && activeOrder.stage < 7 && (
          <div
            onClick={() => navigate('/customer/order-tracking')}
            style={{
              background: 'linear-gradient(90deg, #ff4d2e, #8b5cf6)',
              color: '#fff',
              padding: '6px 16px',
              fontSize: '0.82rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: 'pointer',
              animation: 'fadeIn 0.3s ease'
            }}
          >
            <Clock size={15} />
            <span>
              Active Order #{activeOrder.id}: {activeOrder.status} • Estimated {activeOrder.etaMinutes} mins. Tap to live track!
            </span>
          </div>
        )}

        <div
          style={{
            maxWidth: '1440px',
            margin: '0 auto',
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px'
          }}
        >
          {/* Logo & Brand + Location */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            <Link to="/customer" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #ff4d2e, #8b5cf6)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 3px 12px rgba(255, 77, 46, 0.35)',
                  color: '#fff'
                }}
              >
                <Sparkles size={18} />
              </div>
              <div>
                <span
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: '1.15rem',
                    fontWeight: 900,
                    letterSpacing: '-0.02em',
                    background: 'linear-gradient(135deg, #fff 40%, #ff4d2e 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    lineHeight: 1
                  }}
                >
                  MEAL GENIE
                </span>
                <div style={{ fontSize: '0.6rem', color: 'var(--text-dim)', letterSpacing: '0.06em', textTransform: 'uppercase', fontWeight: 700, marginTop: '-2px' }}>
                  AI Food Companion
                </div>
              </div>
            </Link>

            {/* Location Selector */}
            <button
              onClick={() => setIsLocationModalOpen(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border-light)',
                padding: '4px 9px',
                borderRadius: 'var(--radius-full)',
                color: 'var(--text-main)',
                fontSize: '0.78rem',
                fontWeight: 600
              }}
              title="Change Delivery Location"
            >
              <MapPin size={13} color="var(--primary)" />
              <span style={{ maxWidth: '100px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {selectedLocation}
              </span>
              <ChevronDown size={12} color="var(--text-dim)" />
            </button>
          </div>

          {/* Search Bar with Live Suggestions & Voice Trigger */}
          <div
            ref={searchContainerRef}
            style={{
              flex: 1,
              maxWidth: '280px',
              position: 'relative',
              display: 'none'
            }}
            className="navbar-search-desktop"
          >
            <form
              onSubmit={handleSearchSubmit}
              style={{
                display: 'flex',
                alignItems: 'center',
                background: 'rgba(255, 255, 255, 0.06)',
                border: isSearchFocused ? '1px solid var(--border-active)' : '1px solid var(--border-light)',
                borderRadius: 'var(--radius-full)',
                padding: '4px 10px',
                transition: 'var(--transition-fast)'
              }}
            >
              <Search size={14} color="var(--text-dim)" style={{ marginRight: '6px' }} />
              <input
                type="text"
                placeholder="Search food, kitchens..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                style={{
                  background: 'transparent',
                  color: '#fff',
                  fontSize: '0.80rem',
                  flex: 1,
                  minWidth: 0,
                  border: 'none',
                  outline: 'none'
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  style={{ color: 'var(--text-dim)', marginRight: '4px', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  <X size={13} />
                </button>
              )}
              <button
                type="button"
                onClick={() => openVoiceAssistant()}
                style={{
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '5px',
                  borderRadius: '50%',
                  background: 'var(--primary-light)',
                  border: '1px solid rgba(255, 77, 46, 0.25)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  flexShrink: 0
                }}
                title="Voice Assistant"
                aria-label="Voice Assistant"
              >
                <Mic size={14} />
              </button>
            </form>

            {/* Live Search Autocomplete Popup */}
            {isSearchFocused && searchSuggestions.length > 0 && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  marginTop: '6px',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-lg)',
                  boxShadow: '0 15px 35px rgba(0, 0, 0, 0.7)',
                  overflow: 'hidden',
                  zIndex: 2000
                }}
              >
                <div style={{ padding: '6px 10px', fontSize: '0.70rem', color: 'var(--text-dim)', fontWeight: 700, textTransform: 'uppercase' }}>
                  Suggested Dishes ({searchSuggestions.length})
                </div>
                {searchSuggestions.map(dish => (
                  <div
                    key={dish.id}
                    onClick={() => {
                      navigate(`/customer/explore?search=${encodeURIComponent(dish.name)}`);
                      setIsSearchFocused(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 12px',
                      borderTop: '1px solid var(--border-light)',
                      cursor: 'pointer',
                      transition: 'background 0.15s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <FoodImage
                      food={dish}
                      alt={dish.name}
                      style={{ width: '34px', height: '34px', borderRadius: '6px', objectFit: 'cover', flexShrink: 0 }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#fff' }}>{dish.name}</div>
                      <div style={{ fontSize: '0.70rem', color: 'var(--text-dim)' }}>
                        {dish.category}
                      </div>
                    </div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)' }}>
                      ₹{dish.price}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Navigation Links Desktop - Clean Medium Size */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: '3px', flexShrink: 0 }} className="navbar-links-desktop">
            <NavLink
              to="/customer"
              end
              className={({ isActive }) =>
                `nav-link-btn ${isActive ? 'active' : ''}`
              }
            >
              Home
            </NavLink>

            <NavLink
              to="/customer/explore"
              className={({ isActive }) =>
                `nav-link-btn ${isActive ? 'active' : ''}`
              }
            >
              Explore
            </NavLink>

            <NavLink
              to="/customer/cloud-kitchens"
              className={({ isActive }) =>
                `nav-link-btn ${isActive ? 'active' : ''}`
              }
            >
              Kitchens
            </NavLink>

            <NavLink
              to="/customer/ai-genie"
              style={{
                background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(59, 130, 246, 0.15))',
                border: '1px solid var(--border-ai)',
                color: '#c4b5fd',
                padding: '4px 9px',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.78rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <Sparkles size={13} color="#8b5cf6" /> AI Genie
            </NavLink>

            <NavLink
              to="/customer/food-dna"
              className={({ isActive }) =>
                `nav-link-btn ${isActive ? 'active' : ''}`
              }
            >
              <Dna size={13} /> DNA
            </NavLink>

            <NavLink
              to="/customer/food-battle"
              className={({ isActive }) =>
                `nav-link-btn ${isActive ? 'active' : ''}`
              }
              title="Food Battle Dish Comparison"
            >
              <Swords size={13} /> Battle
            </NavLink>

            <NavLink
              to="/customer/offers"
              className={({ isActive }) =>
                `nav-link-btn ${isActive ? 'active' : ''}`
              }
            >
              <Percent size={13} /> Deals
            </NavLink>

            <NavLink
              to="/customer/kitchen-cam"
              className={({ isActive }) =>
                `nav-link-btn ${isActive ? 'active' : ''}`
              }
              style={{
                color: '#ef4444',
                fontWeight: 800
              }}
              title="Live 360° Kitchen & Chef Cam"
            >
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#ef4444', display: 'inline-block' }} /> 360° Cam
            </NavLink>

            {/* Login / Profile + Quick Logout */}
            {isLoggedIn ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Link
                  to="/customer/profile"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '3px 8px 3px 3px',
                    borderRadius: 'var(--radius-full)',
                    background: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid var(--border-light)',
                    color: '#fff',
                    fontSize: '0.78rem',
                    fontWeight: 700
                  }}
                  title={`Signed in as ${currentUser?.name || 'User'}`}
                >
                  {currentUser?.avatar ? (
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      style={{ width: '22px', height: '22px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '22px',
                        height: '22px',
                        borderRadius: '50%',
                        background: 'var(--primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <User size={12} />
                    </div>
                  )}
                  <span style={{ maxWidth: '80px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {currentUser?.name?.split(' ')[0] || 'Profile'}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    navigate('/customer/login', { replace: true });
                  }}
                  title="Logout"
                  aria-label="Logout"
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: 'rgba(239, 68, 68, 0.14)',
                    border: '1px solid rgba(239, 68, 68, 0.35)',
                    color: '#f87171',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    flexShrink: 0
                  }}
                >
                  <LogOut size={13} />
                </button>
              </div>
            ) : (
              <Link
                to="/customer/login"
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  color: '#fff',
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-full)',
                  fontWeight: 700,
                  fontSize: '0.78rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  border: '1px solid var(--border-light)'
                }}
              >
                <User size={13} />
                <span>Sign In</span>
              </Link>
            )}
          </nav>

          {/* Action Icons - Clean Medium Proportions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>

            {/* Order History Dashboard — right beside Cart (Swiggy/Zomato style) */}
            <Link
              to="/customer/orders"
              style={{
                background: location.pathname.startsWith('/customer/orders')
                  ? 'rgba(16, 185, 129, 0.22)'
                  : 'rgba(255, 255, 255, 0.08)',
                border: location.pathname.startsWith('/customer/orders')
                  ? '1px solid rgba(16, 185, 129, 0.55)'
                  : '1px solid var(--border-light)',
                color: '#fff',
                padding: '5px 11px',
                borderRadius: 'var(--radius-full)',
                fontWeight: 700,
                fontSize: '0.78rem',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                flexShrink: 0,
                whiteSpace: 'nowrap'
              }}
              title="Order History Dashboard"
            >
              <Clock size={14} color={activeOrder && activeOrder.stage < 7 ? '#10b981' : '#f59e0b'} />
              <span>History</span>
              {orders?.length > 0 && (
                <span
                  style={{
                    background: activeOrder && activeOrder.stage < 7 ? '#10b981' : 'rgba(255, 255, 255, 0.14)',
                    color: '#fff',
                    fontSize: '0.66rem',
                    fontWeight: 900,
                    padding: '0 5px',
                    borderRadius: 'var(--radius-full)',
                    lineHeight: '16px'
                  }}
                >
                  {orders.length}
                </span>
              )}
            </Link>

            {/* Cart — always visible */}
            <Link
              to="/customer/cart"
              className="navbar-cart-link"
              style={{
                background: 'linear-gradient(135deg, #ff4d2e, #ff2a00)',
                color: '#fff',
                padding: '5px 12px',
                borderRadius: 'var(--radius-full)',
                fontWeight: 700,
                fontSize: '0.80rem',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                boxShadow: '0 3px 10px rgba(255, 77, 46, 0.35)',
                flexShrink: 0,
                whiteSpace: 'nowrap'
              }}
            >
              <ShoppingBag size={14} />
              <span>Cart</span>
              {totalCartCount > 0 && (
                <span
                  style={{
                    background: '#fff',
                    color: 'var(--primary)',
                    fontSize: '0.68rem',
                    fontWeight: 900,
                    padding: '0 5px',
                    borderRadius: 'var(--radius-full)',
                    lineHeight: '16px'
                  }}
                >
                  {totalCartCount}
                </span>
              )}
            </Link>

            {/* Voice — desktop only */}
            <button
              onClick={() => openVoiceAssistant()}
              className="navbar-desktop-icon"
              style={{
                width: '32px', height: '32px', borderRadius: '50%',
                background: 'var(--primary-light)', color: 'var(--primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '1px solid var(--border-active)', flexShrink: 0
              }}
              title="Voice Food Assistant"
            >
              <Mic size={15} />
            </button>

            {/* AI Camera — desktop only */}
            <button
              onClick={() => setIsCameraOpen(true)}
              className="navbar-desktop-icon"
              style={{
                width: '32px', height: '32px', borderRadius: '50%',
                background: 'rgba(139, 92, 246, 0.18)', color: '#c4b5fd',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '1px solid rgba(139, 92, 246, 0.4)', flexShrink: 0
              }}
              title="AI Food Camera & Hygiene Scanner"
            >
              <Camera size={15} />
            </button>

            {/* 360° Live Cam Quick Launcher */}
            <button
              onClick={() => openLiveCam()}
              className="navbar-desktop-icon"
              style={{
                width: '32px', height: '32px', borderRadius: '50%',
                background: 'rgba(239, 68, 68, 0.18)', color: '#ef4444',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '1px solid rgba(239, 68, 68, 0.4)', flexShrink: 0
              }}
              title="Open Live 360° Kitchen Camera"
            >
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444', display: 'inline-block' }} />
            </button>

            {/* Favorites — desktop only */}
            <Link
              to="/customer/favorites"
              className="navbar-desktop-icon"
              style={{
                width: '32px', height: '32px', borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.06)', color: 'var(--text-main)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                position: 'relative', border: '1px solid var(--border-light)', flexShrink: 0
              }}
              title="Saved Favorites"
            >
              <Heart size={15} />
              {totalFavoritesCount > 0 && (
                <span style={{
                  position: 'absolute', top: '-2px', right: '-2px',
                  background: '#ff3366', color: '#fff', fontSize: '0.58rem',
                  fontWeight: 800, width: '15px', height: '15px', borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  {totalFavoritesCount}
                </span>
              )}
            </Link>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="navbar-mobile-toggle"
              style={{ color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4px' }}
            >
              {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div
            style={{
              background: 'var(--bg-secondary)',
              borderTop: '1px solid var(--border-light)',
              padding: '16px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}
          >
            <form onSubmit={handleSearchSubmit} style={{ marginBottom: '8px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: 'rgba(255, 255, 255, 0.08)',
                  borderRadius: 'var(--radius-full)',
                  padding: '8px 14px'
                }}
              >
                <Search size={16} color="var(--text-dim)" style={{ marginRight: '8px' }} />
                <input
                  type="text"
                  placeholder="Search dishes, kitchens..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ background: 'transparent', color: '#fff', width: '100%', fontSize: '0.9rem' }}
                />
              </div>
            </form>

            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                openVoiceAssistant();
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                background: 'linear-gradient(135deg, rgba(255, 77, 46, 0.2) 0%, rgba(255, 42, 0, 0.1) 100%)',
                border: '1px solid rgba(255, 77, 46, 0.4)',
                color: '#ff7a59',
                fontWeight: 700,
                fontSize: '0.92rem',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff'
                }}
              >
                <Mic size={16} />
              </div>
              <span>🎙️ Voice Food Assistant (Speak to Order)</span>
            </button>

            <Link to="/customer" style={{ padding: '8px 0', fontWeight: 600, color: '#fff' }}>Home</Link>
            <Link to="/customer/explore" style={{ padding: '8px 0', fontWeight: 600, color: '#fff' }}>Explore All Food</Link>
            <Link to="/customer/cloud-kitchens" style={{ padding: '8px 0', fontWeight: 600, color: '#fff' }}>Cloud Kitchens</Link>
            <Link to="/customer/ai-genie" style={{ padding: '8px 0', fontWeight: 700, color: '#c4b5fd' }}>✨ AI Genie Food Advisor</Link>
            <Link to="/customer/food-dna" style={{ padding: '8px 0', fontWeight: 600, color: '#fff' }}>🧬 Food DNA Dashboard</Link>
            <Link to="/customer/food-battle" style={{ padding: '8px 0', fontWeight: 600, color: '#fff' }}>⚔️ Food Battle (Comparison)</Link>
            <Link to="/customer/meal-planner" style={{ padding: '8px 0', fontWeight: 600, color: '#fff' }}>📅 AI Meal Planner</Link>
            <Link to="/customer/group-order" style={{ padding: '8px 0', fontWeight: 600, color: '#fff' }}>👥 Group Order & Split Bill</Link>
            <Link to="/customer/offers" style={{ padding: '8px 0', fontWeight: 600, color: '#fff' }}>🏷️ Deals & Offers</Link>
            <Link to="/customer/orders" style={{ padding: '8px 0', fontWeight: 600, color: '#fff' }}>📦 Order History & Reorder</Link>
            <Link to="/customer/favorites" style={{ padding: '8px 0', fontWeight: 600, color: '#fff' }}>❤️ Saved Favorites</Link>
            <Link to="/customer/profile" style={{ padding: '8px 0', fontWeight: 600, color: '#fff' }}>👤 My Profile</Link>
            {isLoggedIn ? (
              <button
                onClick={async () => {
                  await logout();
                  navigate('/customer/login', { replace: true });
                }}
                style={{
                  padding: '10px 0',
                  fontWeight: 700,
                  color: '#ff4d2e',
                  textAlign: 'left',
                  background: 'none',
                  border: 'none',
                  fontSize: '0.95rem',
                  cursor: 'pointer'
                }}
              >
                🚪 Logout ({currentUser?.name?.split(' ')[0]})
              </button>
            ) : (
              <Link to="/customer/login" style={{ padding: '8px 0', fontWeight: 700, color: 'var(--primary)' }}>
                🔑 Sign In / Register
              </Link>
            )}
          </div>
        )}
      </header>

      {/* Location Selector Modal */}
      {isLocationModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(5, 7, 12, 0.85)',
            backdropFilter: 'blur(12px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
          onClick={() => setIsLocationModalOpen(false)}
        >
          <div
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-lg)',
              padding: '24px',
              maxWidth: '460px',
              width: '100%'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Select Delivery Location</h3>
              <button onClick={() => setIsLocationModalOpen(false)} style={{ color: 'var(--text-dim)' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '320px', overflowY: 'auto' }}>
              {popularLocations.map((loc, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setSelectedLocation(loc);
                    setIsLocationModalOpen(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '12px 16px',
                    background: selectedLocation === loc ? 'rgba(255, 77, 46, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                    border: selectedLocation === loc ? '1px solid var(--border-active)' : '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-md)',
                    color: selectedLocation === loc ? 'var(--primary)' : '#fff',
                    textAlign: 'left',
                    fontWeight: 600,
                    fontSize: '0.9rem'
                  }}
                >
                  <MapPin size={16} />
                  <span>{loc}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* AI Food Camera & Calorie Scanner Modal */}
      <AIFoodScannerModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
      />

      <style>{`
        .nav-link-btn {
          color: var(--text-muted);
          font-size: 0.78rem;
          font-weight: 600;
          padding: 4px 8px;
          border-radius: var(--radius-full);
          transition: var(--transition-fast);
          display: flex;
          align-items: center;
          gap: 3px;
          white-space: nowrap;
        }
        .nav-link-btn:hover {
          color: #fff;
          background: rgba(255, 255, 255, 0.06);
        }
        .nav-link-btn.active {
          color: #fff;
          background: rgba(255, 77, 46, 0.15);
          border: 1px solid rgba(255, 77, 46, 0.3);
        }
        @media (min-width: 1024px) {
          .navbar-search-desktop {
            display: block !important;
          }
        }
        @media (max-width: 1024px) {
          .navbar-links-desktop {
            display: none !important;
          }
        }
        @media (min-width: 1024px) {
          .navbar-mobile-toggle {
            display: none !important;
          }
        }
      `}</style>
    </>
  );
};
