import React from 'react';
import { useApp } from '../context/AppContext';
import { FoodCard } from '../components/FoodCard';
import {
  Dna,
  Flame,
  Heart,
  Sparkles,
  Zap,
  Award,
  Globe,
  Sliders,
  CheckCircle2,
  TrendingUp,
  Compass
} from 'lucide-react';

export const FoodDNA = () => {
  const { foodDNA, updateDNA, foods, userProfile } = useApp();

  const allCuisines = ['North Indian', 'Bengali', 'Chinese', 'Pan-Asian', 'Fast Food', 'Healthy', 'South Indian', 'Italian', 'Desserts', 'Street Food'];

  // Calculate matching dishes based on current DNA
  const dnaMatchedFoods = foods.filter(f => {
    if (foodDNA.spicy > 70 && f.spiceLevel >= 2) return true;
    if (foodDNA.healthy > 70 && (f.cuisine === 'Healthy' || f.tags.includes('High Protein'))) return true;
    if (foodDNA.indianAffinity > 80 && (f.cuisine === 'North Indian' || f.cuisine === 'Bengali')) return true;
    return f.aiMatchScore >= 94;
  }).slice(0, 6);

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '30px 20px' }}>
      {/* Top Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.25) 0%, rgba(16, 185, 129, 0.15) 100%)',
          border: '1px solid var(--border-ai)',
          borderRadius: 'var(--radius-xl)',
          padding: '40px',
          marginBottom: '36px',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '24px' }}>
          <div style={{ maxWidth: '650px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(139, 92, 246, 0.2)', color: '#c4b5fd', padding: '6px 14px', borderRadius: 'var(--radius-full)', fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '14px' }}>
              <Dna size={16} /> PERSONALIZED CULINARY GENOME
            </div>
            <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 900, color: '#fff', marginBottom: '12px' }}>
              Your Food DNA Fingerprint
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.6 }}>
              Meal Genie continuously learns your palette from your spice tolerances, health targets, previous orders, and favorite dishes.
            </p>
          </div>

          {/* Big Circular Score Badge */}
          <div
            style={{
              background: 'rgba(10, 13, 20, 0.85)',
              border: '2px solid var(--accent-ai)',
              boxShadow: '0 0 35px var(--accent-ai-glow)',
              borderRadius: 'var(--radius-xl)',
              padding: '24px 36px',
              textAlign: 'center'
            }}
          >
            <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.05em' }}>
              FOOD DNA SCORE
            </div>
            <div style={{ fontSize: '3.4rem', fontWeight: 900, color: '#fff', fontFamily: 'var(--font-heading)', margin: '4px 0' }}>
              <span className="ai-gradient-text">{foodDNA.score}</span>
              <span style={{ fontSize: '1.4rem', color: 'var(--text-dim)' }}>/100</span>
            </div>
            <div style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 700 }}>
              ★ Ultra-High Predictive Accuracy
            </div>
          </div>
        </div>
      </div>

      {/* Grid: DNA Metrics & Interactive Tuning Sliders */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '28px', marginBottom: '40px' }}>
        {/* Left Column: Preference Sliders (Interactive Tuning) */}
        <div
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-xl)',
            padding: '30px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Sliders size={20} color="var(--primary)" />
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#fff' }}>Fine-Tune Your Taste Genome</h2>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '24px' }}>
            Drag the sliders to adjust your AI weighting in real-time:
          </p>

          {/* Spicy Slider */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 700, marginBottom: '8px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Flame size={16} color="#ff4d2e" /> Spice Preference
              </span>
              <span style={{ color: '#ff4d2e' }}>{foodDNA.spicy}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={foodDNA.spicy}
              onChange={(e) => updateDNA('spicy', Number(e.target.value))}
              style={{ width: '100%', accentColor: '#ff4d2e' }}
            />
          </div>

          {/* Healthy / Fitness Slider */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 700, marginBottom: '8px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Zap size={16} color="#10b981" /> Healthy & Calorie-Conscious
              </span>
              <span style={{ color: '#10b981' }}>{foodDNA.healthy}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={foodDNA.healthy}
              onChange={(e) => updateDNA('healthy', Number(e.target.value))}
              style={{ width: '100%', accentColor: '#10b981' }}
            />
          </div>

          {/* Sweetness Slider */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 700, marginBottom: '8px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Heart size={16} color="#ec4899" /> Sweetness & Desserts
              </span>
              <span style={{ color: '#ec4899' }}>{foodDNA.sweet}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={foodDNA.sweet}
              onChange={(e) => updateDNA('sweet', Number(e.target.value))}
              style={{ width: '100%', accentColor: '#ec4899' }}
            />
          </div>

          {/* Indian Food Affinity */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 700, marginBottom: '8px' }}>
              <span>Indian Cuisine Affinity</span>
              <span style={{ color: '#f59e0b' }}>{foodDNA.indianAffinity}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={foodDNA.indianAffinity}
              onChange={(e) => updateDNA('indianAffinity', Number(e.target.value))}
              style={{ width: '100%', accentColor: '#f59e0b' }}
            />
          </div>

          {/* Protein Focus */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 700, marginBottom: '8px' }}>
              <span>High Protein Focus</span>
              <span style={{ color: '#8b5cf6' }}>{foodDNA.proteinFocus}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={foodDNA.proteinFocus}
              onChange={(e) => updateDNA('proteinFocus', Number(e.target.value))}
              style={{ width: '100%', accentColor: '#8b5cf6' }}
            />
          </div>
        </div>

        {/* Right Column: Taste Passport & Cuisines Journey */}
        <div
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-xl)',
            padding: '30px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Globe size={20} color="#3b82f6" />
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#fff' }}>Taste Passport & Cuisines Journey</h2>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '24px' }}>
            You have explored <strong style={{ color: '#fff' }}>{foodDNA.exploredCuisines.length} of {allCuisines.length}</strong> major culinary regions on Meal Genie:
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '30px' }}>
            {allCuisines.map(c => {
              const isExplored = foodDNA.exploredCuisines.includes(c);
              return (
                <div
                  key={c}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: isExplored ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                    border: isExplored ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid var(--border-light)',
                    color: isExplored ? '#10b981' : 'var(--text-dim)'
                  }}
                >
                  {isExplored ? <CheckCircle2 size={15} /> : <span>○</span>}
                  <span>{c}</span>
                </div>
              );
            })}
          </div>

          <div
            style={{
              padding: '16px 20px',
              background: 'rgba(255, 255, 255, 0.03)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-light)'
            }}
          >
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff', marginBottom: '4px' }}>
              🏆 Taste Explorer Level: Master Connoisseur
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Try ordering a dish from <strong>South Indian</strong> or <strong>Italian</strong> to unlock your next Taste Passport milestone badge!
            </div>
          </div>
        </div>
      </div>

      {/* AI Matched Recommendations for this DNA */}
      <section>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
          <Sparkles size={20} color="#8b5cf6" />
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fff' }}>
            Live Foods Matched to Your Updated DNA
          </h2>
        </div>

        <div className="food-grid">
          {dnaMatchedFoods.map(food => (
            <FoodCard
              key={food.id}
              food={food}
              showExplanation={true}
              explanationText={`Matches your ${foodDNA.spicy}% spice & ${food.cuisine} preference.`}
            />
          ))}
        </div>
      </section>
    </div>
  );
};
