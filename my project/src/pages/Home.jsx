import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { FOODS_DATA, CUISINES_LIST } from '../data/foodsData';
import { KITCHENS_DATA } from '../data/kitchensData';
import { OFFERS_DATA } from '../data/offersData';
import { FoodCard } from '../components/FoodCard';
import { KitchenCard } from '../components/KitchenCard';
import {
  Sparkles,
  Search,
  Compass,
  Flame,
  Clock,
  ArrowRight,
  TrendingUp,
  Smile,
  Zap,
  Coffee,
  Heart,
  Dna,
  Swords,
  ShieldCheck,
  Tag,
  Dices,
  ChefHat,
  Moon,
  Award,
  ChevronRight,
  Camera,
  Eye,
  Mic,
  MicOff,
  Wand2
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const Home = () => {
  const navigate = useNavigate();
  const { currentUser, foodDNA, applyCoupon, showToast, openLiveCam, openVoiceAssistant, foods: ctxFoods, kitchens: ctxKitchens } = useApp();
  const activeFoods = ctxFoods?.length ? ctxFoods : FOODS_DATA;
  const activeKitchens = ctxKitchens?.length ? ctxKitchens : KITCHENS_DATA;

  const [aiPrompt, setAiPrompt] = useState('');
  const [selectedMood, setSelectedMood] = useState('Happy');
  const [selectedBudget, setSelectedBudget] = useState(null);
  const [isSpinning, setIsSpinning] = useState(false);

  const moods = [
    { name: 'Happy', emoji: '😄', tag: 'Chef Special', desc: 'Indulgent, celebratory delights' },
    { name: 'Relaxed', emoji: '😌', tag: 'Comfort Food', desc: 'Warm dal makhani, khichdi & rice' },
    { name: 'Energetic', emoji: '⚡', tag: 'High Protein', desc: 'Lean grills & nutrient power bowls' },
    { name: 'Tired', emoji: '🥱', tag: 'Quick Lunch', desc: 'Fast, hassle-free comfort meals' },
    { name: 'Craving', emoji: '😋', tag: 'Street Legend', desc: 'Spicy chaats, rolls & street food' },
    { name: 'Fitness', emoji: '🥗', tag: 'Zero Refined Sugar', desc: 'Macro-counted fresh green bowls' }
  ];

  const budgetBuckets = [
    { label: 'Under ₹150', max: 150, icon: '⚡' },
    { label: 'Under ₹250', max: 250, icon: '🍔' },
    { label: 'Under ₹400', max: 400, icon: '🍛' },
    { label: 'Royal Feast ₹500+', max: 9999, icon: '👑' }
  ];

  const cuisineCards = [
    { name: 'North Indian', icon: '🍛', image: 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=400&q=80' },
    { name: 'Bengali', icon: '🐟', image: 'https://images.unsplash.com/photo-1545247181-516773cae754?auto=format&fit=crop&w=400&q=80' },
    { name: 'Chinese', icon: '🥢', image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=400&q=80' },
    { name: 'Fast Food', icon: '🍔', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80' },
    { name: 'Healthy', icon: '🥗', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80' },
    { name: 'South Indian', icon: '🥞', image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=400&q=80' },
    { name: 'Desserts', icon: '🍰', image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=400&q=80' },
    { name: 'Street Food', icon: '🌯', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400&q=80' }
  ];

  const handleAiSearch = (e) => {
    e.preventDefault();
    if (aiPrompt.trim()) {
      navigate(`/customer/explore?search=${encodeURIComponent(aiPrompt.trim())}`);
    } else {
      navigate('/customer/ai-genie');
    }
  };

  const handleSurpriseMe = () => {
    setIsSpinning(true);
    const randomIndex = Math.floor(Math.random() * activeFoods.length);
    const surpriseDish = activeFoods[randomIndex];

    setTimeout(() => {
      setIsSpinning(false);
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      showToast(`✨ Genie Selected: ${surpriseDish.name}!`, 'success', 3500);
      navigate(`/customer/explore?search=${encodeURIComponent(surpriseDish.name)}`);
    }, 600);
  };

  // Curated Food Categories
  const aiMatches = activeFoods.filter(f => f.aiMatchScore >= 95).slice(0, 8);
  const trendingFoods = activeFoods.filter(f => f.isBestseller).slice(0, 8);
  const bengaliSpecials = activeFoods.filter(f => f.cuisine === 'Bengali').slice(0, 8);
  const chefSpecials = activeFoods.filter(f => f.tags?.includes('Chef Special') || f.tags?.includes('Chef Signature') || f.price >= 349).slice(0, 8);
  const highProteinFoods = activeFoods.filter(f => parseInt(f.protein) >= 28).slice(0, 8);
  const pocketFriendly = activeFoods.filter(f => f.price <= 199).slice(0, 8);
  const midnightCravings = activeFoods.filter(f => f.cuisine === 'Fast Food' || f.category === 'Burgers' || f.category === 'Pizza' || f.category === 'Rolls & Wraps').slice(0, 8);
  const asianWokStation = activeFoods.filter(f => f.cuisine === 'Chinese' || f.cuisine === 'Pan-Asian' || f.category === 'Dimsum & Momos').slice(0, 8);
  const sweetTreats = activeFoods.filter(f => f.cuisine === 'Desserts' || f.category === 'Desserts' || f.category === 'Beverages & Shakes').slice(0, 8);

  const moodDishes = activeFoods.filter(f => {
    const currentMoodObj = moods.find(m => m.name === selectedMood);
    return f.tags?.some(tag => tag.toLowerCase().includes(currentMoodObj?.tag.toLowerCase() || 'popular')) || f.rating >= 4.8;
  }).slice(0, 8);

  return (
    <div style={{ paddingBottom: '60px' }}>
      {/* 1. HERO SECTION */}
      <section className="hero-section">
        <div style={{ maxWidth: '900px', margin: '0 auto', textAlign: 'center' }}>
          <div className="hero-badge">
            <Sparkles size={16} />
            <span>
              {currentUser?.name
                ? `WELCOME BACK, ${currentUser.name.toUpperCase()} • AI FOOD INTELLIGENCE`
                : 'AI-POWERED FOOD INTELLIGENCE & CLOUD KITCHENS'}
            </span>
          </div>

          <h1 className="hero-title">
            Your Food. Your Taste. <br />
            <span style={{ color: 'var(--primary)', textShadow: '0 0 40px rgba(255, 77, 46, 0.4)' }}>
              Your Genie.
            </span>
          </h1>

          <p className="hero-subtitle">
            Experience next-generation predictive taste intelligence, instant speech ordering, verified hygiene-audited cloud kitchens, and dynamic personalized feasts.
          </p>

          {/* AI Search & Prompt Bar */}
          <form onSubmit={handleAiSearch} className="ai-prompt-box">
            <Sparkles size={22} color="var(--primary)" style={{ flexShrink: 0 }} />
            <input
              type="text"
              className="ai-prompt-input"
              placeholder="Ask Genie: 'Spicy chicken curry with garlic naan under ₹350'..."
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
            />
            <button
              type="button"
              onClick={() => openVoiceAssistant()}
              style={{
                background: 'linear-gradient(135deg, rgba(255, 77, 46, 0.25) 0%, rgba(255, 42, 0, 0.15) 100%)',
                border: '1px solid rgba(255, 77, 46, 0.5)',
                color: '#ff7a59',
                borderRadius: 'var(--radius-full)',
                padding: '8px 14px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontWeight: 700,
                fontSize: '0.84rem',
                cursor: 'pointer',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap'
              }}
              title="Voice Assistant (Speak to Search)"
              aria-label="Voice Search"
            >
              <Mic size={16} /> <span>Voice</span>
            </button>
            <button type="submit" className="btn-ai" style={{ padding: '10px 22px' }}>
              <Search size={16} /> Ask Genie
            </button>
          </form>

          {/* Hero Quick Action Buttons */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', marginTop: '22px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => openVoiceAssistant()}
              className="btn-primary"
              style={{
                background: 'linear-gradient(135deg, #ff4d2e 0%, #ff1f00 100%)',
                color: '#fff',
                padding: '10px 20px',
                fontWeight: 800,
                fontSize: '0.88rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 20px rgba(255, 77, 46, 0.45)',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              <Mic size={18} />
              <span>🎙️ Voice Food Assistant</span>
            </button>

            <button
              onClick={() => openLiveCam()}
              className="btn-primary"
              style={{
                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                color: '#fff',
                padding: '10px 20px',
                fontWeight: 800,
                fontSize: '0.88rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 20px rgba(239, 68, 68, 0.4)',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              <Camera size={18} />
              <span>🔴 Watch Live 360° Kitchen Cam</span>
            </button>

            <button
              onClick={handleSurpriseMe}
              disabled={isSpinning}
              className="btn-secondary"
              style={{ background: 'rgba(255, 255, 255, 0.08)', borderColor: 'var(--border-light)' }}
            >
              <Dices size={18} className={isSpinning ? 'spin-anim' : ''} color="var(--primary)" />
              {isSpinning ? 'Rolling the Taste Dice...' : 'Surprise Me!'}
            </button>

            <Link to="/customer/food-dna" className="btn-secondary" style={{ background: 'rgba(139, 92, 246, 0.12)', borderColor: 'rgba(139, 92, 246, 0.3)', color: '#c4b5fd' }}>
              <Dna size={18} /> Taste DNA ({foodDNA.score}/100)
            </Link>

            <Link to="/customer/food-battle" className="btn-secondary" style={{ background: 'rgba(245, 158, 11, 0.12)', borderColor: 'rgba(245, 158, 11, 0.3)', color: '#fcd34d' }}>
              <Swords size={18} /> Food Battle Arena
            </Link>
          </div>
        </div>
      </section>

      {/* 1.5 LIVE 360° HYGIENE SPOTLIGHT BANNER */}
      <div style={{ maxWidth: '1280px', margin: '0 auto 30px auto', padding: '0 20px' }}>
        <div
          onClick={() => openLiveCam()}
          style={{
            background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(20, 24, 33, 0.9) 100%)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            borderRadius: 'var(--radius-xl)',
            padding: '20px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '20px',
            cursor: 'pointer',
            flexWrap: 'wrap',
            boxShadow: '0 8px 32px rgba(239, 68, 68, 0.15)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '52px',
                height: '52px',
                borderRadius: '50%',
                background: 'rgba(239, 68, 68, 0.2)',
                border: '2px solid #ef4444',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <Camera size={26} color="#ef4444" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444', animation: 'pulse 1.5s infinite' }} />
                <strong style={{ color: '#fff', fontSize: '1.05rem', fontWeight: 900 }}>
                  Live 360° Kitchen & Hygiene Stream Active
                </strong>
                <span style={{ fontSize: '0.72rem', background: 'rgba(16, 185, 129, 0.2)', color: '#10b981', padding: '2px 8px', borderRadius: 'var(--radius-full)', fontWeight: 800 }}>
                  ISO-22000 99.4% CLEAN
                </span>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', margin: 0 }}>
                Click to pan 360° across cooking stations, inspect chef glove sanitization, and view real-time HEPA air filters.
              </p>
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              openLiveCam();
            }}
            className="btn-primary"
            style={{
              background: '#ef4444',
              color: '#fff',
              padding: '10px 18px',
              borderRadius: 'var(--radius-md)',
              fontWeight: 800,
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            <Eye size={16} /> Open 360° Cam
          </button>
        </div>
      </div>

      {/* 2. PROMO OFFERS STRIP */}
      <div style={{ maxWidth: '1280px', margin: '0 auto 40px auto', padding: '0 20px' }}>
        <div style={{ display: 'flex', gap: '16px', overflowX: 'auto', paddingBottom: '8px' }} className="no-scrollbar">
          {OFFERS_DATA.slice(0, 4).map(offer => (
            <div
              key={offer.id}
              onClick={() => {
                applyCoupon(offer.code);
                showToast(`🎉 Coupon ${offer.code} Applied!`, 'success');
              }}
              style={{
                minWidth: '280px',
                background: 'linear-gradient(135deg, rgba(255, 77, 46, 0.1) 0%, rgba(20, 24, 33, 0.8) 100%)',
                border: '1px dashed rgba(255, 77, 46, 0.4)',
                borderRadius: 'var(--radius-lg)',
                padding: '14px 18px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexShrink: 0,
                transition: 'all 0.2s ease'
              }}
            >
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)', textTransform: 'uppercase' }}>
                  {offer.code}
                </div>
                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff', marginTop: '2px' }}>
                  {offer.title}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                  Min order ₹{offer.minOrder} • Tap to apply
                </div>
              </div>
              <Tag size={20} color="var(--primary)" />
            </div>
          ))}
        </div>
      </div>

      {/* 3. EXPLORE BY CUISINE (ROUNDED CARDS) */}
      <section style={{ maxWidth: '1280px', margin: '0 auto 48px auto', padding: '0 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h2 className="section-title">Explore by Cuisine</h2>
            <p className="section-subtitle">Authentic flavors crafted by specialized culinary hubs</p>
          </div>
          <Link to="/customer/explore" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
            View All <ChevronRight size={16} />
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(135px, 1fr))', gap: '14px' }}>
          {cuisineCards.map((c, i) => (
            <Link
              key={i}
              to={`/customer/explore?cuisine=${encodeURIComponent(c.name)}`}
              style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-lg)',
                padding: '16px 12px',
                textAlign: 'center',
                transition: 'transform 0.2s ease, border-color 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.borderColor = 'var(--primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = 'var(--border-light)';
              }}
            >
              <img
                src={c.image}
                alt={c.name}
                style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255, 255, 255, 0.1)' }}
              />
              <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#fff' }}>{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. MOOD-TO-FOOD SELECTOR */}
      <section style={{ maxWidth: '1280px', margin: '0 auto 48px auto', padding: '0 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#10b981', fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '4px' }}>
              <Smile size={14} /> HOW ARE YOU FEELING RIGHT NOW?
            </div>
            <h2 className="section-title">Mood-Based Food Matcher</h2>
            <p className="section-subtitle">Let our AI match your current vibe with the ideal culinary comfort</p>
          </div>
        </div>

        {/* Mood Chips */}
        <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '12px', marginBottom: '20px' }} className="no-scrollbar">
          {moods.map((mood) => (
            <button
              key={mood.name}
              onClick={() => setSelectedMood(mood.name)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 20px',
                borderRadius: 'var(--radius-full)',
                border: selectedMood === mood.name ? '1px solid var(--primary)' : '1px solid var(--border-light)',
                background: selectedMood === mood.name ? 'rgba(255, 77, 46, 0.15)' : 'var(--bg-secondary)',
                color: selectedMood === mood.name ? '#fff' : 'var(--text-muted)',
                fontWeight: 700,
                fontSize: '0.92rem',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s ease'
              }}
            >
              <span style={{ fontSize: '1.2rem' }}>{mood.emoji}</span>
              <span>{mood.name}</span>
            </button>
          ))}
        </div>

        <div className="foods-grid">
          {moodDishes.map((food) => (
            <FoodCard
              key={food.id}
              food={food}
              showExplanation={true}
              explanationText={`Recommended for ${selectedMood} mood based on rich aroma & satisfaction.`}
            />
          ))}
        </div>
      </section>

      {/* 5. 90%+ AI TASTE MATCHES (FOOD DNA DRIVEN) */}
      <section style={{ maxWidth: '1280px', margin: '0 auto 48px auto', padding: '0 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#c4b5fd', fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '4px' }}>
              <Dna size={14} /> TAILORED TO YOUR TASTE GENOME
            </div>
            <h2 className="section-title">90%+ AI Taste Matches</h2>
            <p className="section-subtitle">Dishes with maximum compatibility with your spice & flavor preferences</p>
          </div>
          <Link to="/customer/explore?filter=ai-matches" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
            View More <ChevronRight size={16} />
          </Link>
        </div>

        <div className="foods-grid">
          {aiMatches.map((food) => (
            <FoodCard key={food.id} food={food} />
          ))}
        </div>
      </section>

      {/* 6. TRENDING BESTSELLERS */}
      <section style={{ maxWidth: '1280px', margin: '0 auto 48px auto', padding: '0 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#f59e0b', fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '4px' }}>
              <TrendingUp size={14} /> HIGH DEMAND IN YOUR CITY
            </div>
            <h2 className="section-title">Trending Bestsellers</h2>
            <p className="section-subtitle">The most ordered and highly rated dishes this week</p>
          </div>
          <Link to="/customer/explore?filter=bestsellers" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
            View More <ChevronRight size={16} />
          </Link>
        </div>

        <div className="foods-grid">
          {trendingFoods.map((food) => (
            <FoodCard key={food.id} food={food} />
          ))}
        </div>
      </section>

      {/* 7. CHEF SPECIALS & MASTER PLATTERS */}
      <section style={{ maxWidth: '1280px', margin: '0 auto 48px auto', padding: '0 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#ff4d2e', fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '4px' }}>
              <ChefHat size={14} /> MASTER CULINARY SIGNATURES
            </div>
            <h2 className="section-title">Chef Specials & Signature Platters</h2>
            <p className="section-subtitle">Exquisite recipes crafted by master executive chefs across cloud kitchens</p>
          </div>
          <Link to="/customer/explore?tag=Chef%20Special" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
            View More <ChevronRight size={16} />
          </Link>
        </div>

        <div className="foods-grid">
          {chefSpecials.map((food) => (
            <FoodCard key={food.id} food={food} />
          ))}
        </div>
      </section>

      {/* 8. BENGALI HERITAGE SPECIALS */}
      <section style={{ maxWidth: '1280px', margin: '0 auto 48px auto', padding: '0 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '4px' }}>
              🐟 KOLKATA CULINARY LEGENDS
            </div>
            <h2 className="section-title">Bengali Heritage Specials</h2>
            <p className="section-subtitle">Authentic Shorshe Ilish, Kosha Mangsho, Luchi Alur Dum & Matka Mishti Doi</p>
          </div>
          <Link to="/customer/explore?cuisine=Bengali" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
            View All Bengali <ChevronRight size={16} />
          </Link>
        </div>

        <div className="foods-grid">
          {bengaliSpecials.map((food) => (
            <FoodCard key={food.id} food={food} />
          ))}
        </div>
      </section>

      {/* 9. HIGH PROTEIN & FITNESS FUEL */}
      <section style={{ maxWidth: '1280px', margin: '0 auto 48px auto', padding: '0 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#10b981', fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '4px' }}>
              <Zap size={14} /> 30G+ PROTEIN MACRO TRACKED
            </div>
            <h2 className="section-title">High Protein Gym & Post-Workout Fuel</h2>
            <p className="section-subtitle">Clean, calorie-counted, high-protein bowls, grills, and keto meals</p>
          </div>
          <Link to="/customer/explore?cuisine=Healthy" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
            View Healthy <ChevronRight size={16} />
          </Link>
        </div>

        <div className="foods-grid">
          {highProteinFoods.map((food) => (
            <FoodCard key={food.id} food={food} />
          ))}
        </div>
      </section>

      {/* 10. MIDNIGHT CRAVINGS (OPEN TILL 4 AM) */}
      <section style={{ maxWidth: '1280px', margin: '0 auto 48px auto', padding: '0 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#818cf8', fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '4px' }}>
              <Moon size={14} /> LATE NIGHT HUNGER STATION
            </div>
            <h2 className="section-title">Midnight Cravings (Open till 4 AM)</h2>
            <p className="section-subtitle">Sourdough pizzas, smash burgers, peri-peri fries & kathi rolls</p>
          </div>
          <Link to="/customer/explore?cuisine=Fast%20Food" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
            View Midnight Menu <ChevronRight size={16} />
          </Link>
        </div>

        <div className="foods-grid">
          {midnightCravings.map((food) => (
            <FoodCard key={food.id} food={food} />
          ))}
        </div>
      </section>

      {/* 11. ASIAN WOK & MOMOS STATION */}
      <section style={{ maxWidth: '1280px', margin: '0 auto 48px auto', padding: '0 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#f43f5e', fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '4px' }}>
              🥢 WOK HEI & STEAMED DUMPLINGS
            </div>
            <h2 className="section-title">Asian Wok & Momos Station</h2>
            <p className="section-subtitle">Darjeeling momos, Hakka noodles, Schezwan fried rice & chilli chicken</p>
          </div>
          <Link to="/customer/explore?cuisine=Chinese" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
            View Asian Menu <ChevronRight size={16} />
          </Link>
        </div>

        <div className="foods-grid">
          {asianWokStation.map((food) => (
            <FoodCard key={food.id} food={food} />
          ))}
        </div>
      </section>

      {/* 12. SWEET TOOTH & ARTISAN DESSERTS */}
      <section style={{ maxWidth: '1280px', margin: '0 auto 48px auto', padding: '0 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#ec4899', fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '4px' }}>
              🍰 SWEET INDULGENCE
            </div>
            <h2 className="section-title">Artisan Desserts & Shakes</h2>
            <p className="section-subtitle">Belgian truffle cake, NY blueberry cheesecake, fudge brownies & mango lassi</p>
          </div>
          <Link to="/customer/explore?cuisine=Desserts" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
            View Desserts <ChevronRight size={16} />
          </Link>
        </div>

        <div className="foods-grid">
          {sweetTreats.map((food) => (
            <FoodCard key={food.id} food={food} />
          ))}
        </div>
      </section>

      {/* 13. UNDER ₹199 POCKET-FRIENDLY BITES */}
      <section style={{ maxWidth: '1280px', margin: '0 auto 48px auto', padding: '0 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#10b981', fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '4px' }}>
              💸 MAX FLAVOR, POCKET FRIENDLY
            </div>
            <h2 className="section-title">Under ₹199 Value Feasts</h2>
            <p className="section-subtitle">Delicious comfort food, rolls, chaats, and thalis without breaking the bank</p>
          </div>
          <Link to="/customer/explore?maxPrice=199" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
            View All Budget Deals <ChevronRight size={16} />
          </Link>
        </div>

        <div className="foods-grid">
          {pocketFriendly.map((food) => (
            <FoodCard key={food.id} food={food} />
          ))}
        </div>
      </section>

      {/* 14. CERTIFIED CLOUD KITCHENS SPOTLIGHT */}
      <section style={{ maxWidth: '1280px', margin: '0 auto 48px auto', padding: '0 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#10b981', fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '4px' }}>
              <ShieldCheck size={14} /> 100% HYGIENE AUDITED
            </div>
            <h2 className="section-title">Certified Cloud Kitchens</h2>
            <p className="section-subtitle">Virtual kitchens with live trust scores, chef certifications, and contactless thermal packing</p>
          </div>
          <Link to="/customer/cloud-kitchens" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
            View All Kitchens <ChevronRight size={16} />
          </Link>
        </div>

        <div className="kitchens-grid">
          {activeKitchens.slice(0, 6).map((kitchen) => (
            <KitchenCard key={kitchen.id} kitchen={kitchen} />
          ))}
        </div>
      </section>

      {/* 15. TASTE DNA & AI SOMMELIER PROMO CARD */}
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 20px' }}>
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(255, 77, 46, 0.15) 0%, rgba(139, 92, 246, 0.25) 100%)',
            border: '1px solid var(--border-ai)',
            borderRadius: 'var(--radius-xl)',
            padding: '40px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '24px',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)'
          }}
        >
          <div style={{ maxWidth: '600px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#c4b5fd', fontWeight: 800, fontSize: '0.82rem', textTransform: 'uppercase', marginBottom: '8px' }}>
              <Sparkles size={16} /> NEXT-GEN FOOD INTELLIGENCE
            </div>
            <h2 style={{ fontSize: '2rem', fontWeight: 900, color: '#fff', marginBottom: '10px' }}>
              Discover Your Personalized Food DNA
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>
              Meal Genie analyzes your spice tolerance, cuisine affinities, nutritional goals, and order history to compute a custom Food Genome. Never wonder what to eat again.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
            <Link to="/customer/food-dna" className="btn-primary" style={{ padding: '14px 28px' }}>
              <Dna size={18} /> View My Food DNA
            </Link>
            <Link to="/customer/ai-genie" className="btn-secondary" style={{ padding: '14px 28px' }}>
              <Sparkles size={18} /> Talk with AI Genie
            </Link>
          </div>
        </div>
      </div>

      {/* 16. SPIN & WIN + GHOST KITCHEN PROMO BANNERS */}
      <div style={{ maxWidth: '1280px', margin: '48px auto 0', padding: '0 20px 60px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>

        {/* Spin & Win Card */}
        <div onClick={() => navigate('/customer/spin-win')} style={{ background: 'linear-gradient(135deg, rgba(255,140,0,0.18) 0%, rgba(255,77,46,0.22) 50%, rgba(255,77,46,0.08) 100%)', border: '1px solid rgba(255,77,46,0.35)', borderRadius: 'var(--radius-xl)', padding: '28px', cursor: 'pointer', position: 'relative', overflow: 'hidden', transition: 'transform 0.3s, box-shadow 0.3s' }} onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 24px 60px rgba(255,77,46,0.25)'; }} onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
          <div style={{ position: 'absolute', right: -10, top: -10, fontSize: 90, opacity: 0.1, lineHeight: 1 }}>🎰</div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,77,46,0.2)', border: '1px solid rgba(255,77,46,0.4)', borderRadius: '9999px', padding: '4px 12px', fontSize: 10, color: '#ff8c6b', fontWeight: 800, letterSpacing: 1, marginBottom: 12 }}>🎰 SPIN & WIN</div>
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 22, fontWeight: 900, color: '#fff', marginBottom: 8 }}>Try Your Luck!</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, lineHeight: 1.6, marginBottom: 16 }}>3 free spins daily. Win discounts, free food & more!</p>
          <div style={{ background: 'linear-gradient(135deg, #ff4d2e, #ff8c00)', borderRadius: 'var(--radius-full)', padding: '9px 18px', fontSize: 13, fontWeight: 800, color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 6, boxShadow: '0 6px 20px rgba(255,77,46,0.45)' }}>
            <Zap size={14} /> Spin Now — Free!
          </div>
        </div>

        {/* Flash Sales Card */}
        <div onClick={() => navigate('/customer/flash-sales')} style={{ background: 'linear-gradient(135deg, rgba(245,158,11,0.15) 0%, rgba(239,68,68,0.15) 100%)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 'var(--radius-xl)', padding: '28px', cursor: 'pointer', position: 'relative', overflow: 'hidden', transition: 'transform 0.3s, box-shadow 0.3s' }} onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 24px 60px rgba(245,158,11,0.2)'; }} onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
          <div style={{ position: 'absolute', right: -10, top: -10, fontSize: 90, opacity: 0.1, lineHeight: 1 }}>⚡</div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.35)', borderRadius: '9999px', padding: '4px 12px', fontSize: 10, color: '#f87171', fontWeight: 800, letterSpacing: 1, marginBottom: 12, animation: 'livePulse 1.5s ease-in-out infinite' }}>🔴 LIVE DEALS</div>
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 22, fontWeight: 900, color: '#fff', marginBottom: 8 }}>⚡ Flash Sales</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, lineHeight: 1.6, marginBottom: 16 }}>Blink-and-miss deals. Up to 67% off for 60 seconds only!</p>
          <div style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)', borderRadius: 'var(--radius-full)', padding: '9px 18px', fontSize: 13, fontWeight: 800, color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 6, boxShadow: '0 6px 20px rgba(245,158,11,0.4)' }}>
            <Flame size={14} /> Grab Deals Now
          </div>
        </div>

        {/* Ghost Kitchen Card */}
        <div onClick={() => navigate('/customer/ghost-kitchen')} style={{ background: 'linear-gradient(135deg, rgba(76,29,149,0.25) 0%, rgba(124,58,237,0.15) 100%)', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 'var(--radius-xl)', padding: '28px', cursor: 'pointer', position: 'relative', overflow: 'hidden', transition: 'transform 0.3s, box-shadow 0.3s' }} onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 24px 60px rgba(124,58,237,0.25)'; }} onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
          <div style={{ position: 'absolute', right: -10, top: -10, fontSize: 90, opacity: 0.1, lineHeight: 1 }}>🌙</div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(139,92,246,0.4)', borderRadius: '9999px', padding: '4px 12px', fontSize: 10, color: '#c4b5fd', fontWeight: 800, letterSpacing: 1, marginBottom: 12 }}>🌙 MIDNIGHT MODE</div>
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 22, fontWeight: 900, color: '#fff', marginBottom: 8 }}>Ghost Kitchen</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, lineHeight: 1.6, marginBottom: 16 }}>City sleeps. You don't. Exclusive midnight menu 10PM–5AM.</p>
          <div style={{ background: 'linear-gradient(135deg, #7c3aed, #4c1d95)', borderRadius: 'var(--radius-full)', padding: '9px 18px', fontSize: 13, fontWeight: 800, color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 6, boxShadow: '0 6px 20px rgba(124,58,237,0.45)' }}>
            <Moon size={14} /> Enter Ghost Kitchen
          </div>
        </div>

        {/* Meal Vibe Card */}
        <div onClick={() => navigate('/customer/meal-vibe')} style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.18) 0%, rgba(236,72,153,0.15) 100%)', border: '1px solid rgba(236,72,153,0.3)', borderRadius: 'var(--radius-xl)', padding: '28px', cursor: 'pointer', position: 'relative', overflow: 'hidden', transition: 'transform 0.3s, box-shadow 0.3s' }} onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 24px 60px rgba(236,72,153,0.2)'; }} onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
          <div style={{ position: 'absolute', right: -10, top: -10, fontSize: 90, opacity: 0.1, lineHeight: 1 }}>🎵</div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(236,72,153,0.15)', border: '1px solid rgba(236,72,153,0.35)', borderRadius: '9999px', padding: '4px 12px', fontSize: 10, color: '#f9a8d4', fontWeight: 800, letterSpacing: 1, marginBottom: 12 }}>🎵 NOT ON SWIGGY</div>
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 22, fontWeight: 900, color: '#fff', marginBottom: 8 }}>Meal + Vibe</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, lineHeight: 1.6, marginBottom: 16 }}>Pick your vibe → get curated playlist + perfectly paired food.</p>
          <div style={{ background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', borderRadius: 'var(--radius-full)', padding: '9px 18px', fontSize: 13, fontWeight: 800, color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 6, boxShadow: '0 6px 20px rgba(236,72,153,0.4)' }}>
            <Sparkles size={14} /> Choose Your Vibe
          </div>
        </div>

      </div>
    </div>
  );
};
