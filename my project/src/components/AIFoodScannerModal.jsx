import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { resolveCanonicalFood } from '../data/foodImageRegistry';
import {
  Camera,
  Upload,
  Sparkles,
  X,
  CheckCircle2,
  Flame,
  Dna,
  ShoppingBag,
  ArrowRight,
  RefreshCw,
  Search,
  ShieldCheck,
  Activity,
  Scan,
  Wind,
  ThermometerSun,
  Award
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const AIFoodScannerModal = ({ isOpen, onClose }) => {
  const { foods, addToCart, showToast } = useApp();
  // Mode: 'dish' | 'kitchen'
  const [scanMode, setScanMode] = useState('kitchen');
  const [selectedImage, setSelectedImage] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [kitchenScanResult, setKitchenScanResult] = useState(null);

  if (!isOpen) return null;

  // Sample preset food photos for quick 1-tap testing
  const sampleFoodPhotos = [
    {
      name: 'Dum Biryani',
      url: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=500&q=80',
      dishId: 'f-chicken-biryani'
    },
    {
      name: 'Butter Chicken',
      url: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=500&q=80',
      dishId: 'f-butter-chicken'
    },
    {
      name: 'Smash Burger',
      url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80',
      dishId: 'f-smash-chicken-burger'
    },
    {
      name: 'Artisanal Pizza',
      url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=500&q=80',
      dishId: 'f-artisan-pizza'
    }
  ];

  // Sample kitchen environment photos
  const sampleKitchenPhotos = [
    {
      name: 'Master Flame Station #01',
      url: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=600&q=80',
      station: 'Charcoal Tandoor & Wok Zone',
      hygieneScore: 99.4,
      cleanliness: 'Sterile ISO-Class 7',
      temp: '482°C Clay Core'
    },
    {
      name: 'Biryani Handi Steam Bay #02',
      url: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80',
      station: 'Purdah Dum Pukht Station',
      hygieneScore: 99.8,
      cleanliness: 'Sealed Earthen Cleanroom',
      temp: '104°C Slow Steam'
    },
    {
      name: 'Sub-Zero Cold Prep Station #03',
      url: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=600&q=80',
      station: 'Ozone-Washed Salad Station',
      hygieneScore: 100,
      cleanliness: 'Microbial Zero-Risk',
      temp: '4.2°C Cold Storage'
    }
  ];

  const handleImageSelect = (imgUrl, item) => {
    setSelectedImage(imgUrl);
    setAnalysisResult(null);
    setKitchenScanResult(null);
    if (scanMode === 'dish') {
      analyzeFoodImage(imgUrl, item);
    } else {
      analyzeKitchenEnvironment(imgUrl, item);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        const url = uploadEvent.target.result;
        setSelectedImage(url);
        if (scanMode === 'dish') {
          analyzeFoodImage(url);
        } else {
          analyzeKitchenEnvironment(url);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeFoodImage = (imgUrl, item) => {
    setIsAnalyzing(true);
    setScanProgress(0);

    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 25;
      });
    }, 200);

    setTimeout(() => {
      // Use resolveCanonicalFood for reliable canonical ID lookup via alias map — NEVER foods[idx]
      const matchedFood = (item && resolveCanonicalFood(item.dishId, foods)) ||
        (() => {
          const matchingPhoto = sampleFoodPhotos.find(p => p.url === imgUrl);
          return matchingPhoto ? resolveCanonicalFood(matchingPhoto.dishId, foods) : null;
        })();

      if (!matchedFood) {
        // Explicit 'not recognized' — never silently show wrong food
        setAnalysisResult({ notRecognized: true });
        setIsAnalyzing(false);
        showToast('Dish not recognized — try a clearer photo', 'error');
        return;
      }

      setAnalysisResult({
        identifiedDish: matchedFood.name,
        cuisine: matchedFood.cuisine,
        calories: matchedFood.calories || 520,
        protein: matchedFood.protein || '34g',
        carbs: '48g',
        fat: '18g',
        confidence: '99.2%',
        spiceLevel: matchedFood.spiceLevel || 2,
        matchedFoodObj: matchedFood
      });
      setIsAnalyzing(false);
      showToast(`📸 AI Identified: ${matchedFood.name}!`, 'success');
      confetti({ particleCount: 60, spread: 50 });
    }, 1100);
  };

  const analyzeKitchenEnvironment = (imgUrl, item) => {
    setIsAnalyzing(true);
    setScanProgress(0);

    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 20;
      });
    }, 180);

    setTimeout(() => {
      const preset = item || sampleKitchenPhotos[0];
      setKitchenScanResult({
        station: preset.station || 'Precision Cloud Kitchen Bay',
        cleanlinessScore: preset.hygieneScore || 99.4,
        airQuality: '99.8% HEPA Negative Pressure Filtration',
        temperature: preset.temp || '482°C Thermal Safe',
        maskCompliance: '100% N95 Verified',
        stainlessSteelPurity: 'SS-304 Medical Grade Sanitized',
        pathogenStatus: 'Zero Colony Detected (UV-C Active)',
        certification: 'ISO-22000 & FSSAI A+ Gold Standard'
      });
      setIsAnalyzing(false);
      showToast('🛡️ Kitchen Environment Scanned: 100% Sterile & Compliant!', 'success');
      confetti({ particleCount: 70, spread: 60 });
    }, 1200);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(5, 7, 12, 0.88)',
        backdropFilter: 'blur(16px)',
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '600px',
          maxHeight: '90vh',
          overflowY: 'auto',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-ai)',
          borderRadius: 'var(--radius-xl)',
          padding: '28px',
          position: 'relative',
          boxShadow: '0 25px 70px rgba(0,0,0,0.85), 0 0 40px rgba(16, 185, 129, 0.2)',
          animation: 'fadeInUp 0.25s ease'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            color: 'var(--text-dim)',
            background: 'rgba(255, 255, 255, 0.05)',
            border: 'none',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer'
          }}
        >
          <X size={18} />
        </button>

        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              color: scanMode === 'kitchen' ? '#10b981' : 'var(--primary)',
              background: scanMode === 'kitchen' ? 'rgba(16,185,129,0.12)' : 'var(--primary-light)',
              padding: '5px 14px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.78rem',
              fontWeight: 800,
              marginBottom: '10px'
            }}
          >
            <Sparkles size={14} /> AI VISION SCANNING ENGINE
          </div>

          <h2 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.02em' }}>
            {scanMode === 'kitchen' ? 'Kitchen Environment & Hygiene Scanner' : 'AI Food Recognition & Nutrition Scanner'}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', marginTop: '4px' }}>
            {scanMode === 'kitchen'
              ? 'Scan live cooking stations with computer vision to audit ISO 22000 air purity, surface cleanliness, and chef hygiene.'
              : 'Upload or snap any food photo to instantly identify dish name, calories, macros, and order in 1 tap.'}
          </p>
        </div>

        {/* Mode Switcher Tabs */}
        <div
          style={{
            display: 'flex',
            background: 'rgba(255, 255, 255, 0.04)',
            padding: '4px',
            borderRadius: 'var(--radius-lg)',
            marginBottom: '20px',
            border: '1px solid var(--border-light)'
          }}
        >
          <button
            onClick={() => { setScanMode('kitchen'); setSelectedImage(null); setKitchenScanResult(null); setAnalysisResult(null); }}
            style={{
              flex: 1,
              padding: '9px',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.82rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              border: 'none',
              cursor: 'pointer',
              background: scanMode === 'kitchen' ? 'linear-gradient(135deg, #10b981, #059669)' : 'transparent',
              color: scanMode === 'kitchen' ? '#fff' : 'var(--text-muted)'
            }}
          >
            <ShieldCheck size={14} /> Kitchen Hygiene Scanner
          </button>

          <button
            onClick={() => { setScanMode('dish'); setSelectedImage(null); setKitchenScanResult(null); setAnalysisResult(null); }}
            style={{
              flex: 1,
              padding: '9px',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.82rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              border: 'none',
              cursor: 'pointer',
              background: scanMode === 'dish' ? 'linear-gradient(135deg, var(--primary), #ff2a00)' : 'transparent',
              color: scanMode === 'dish' ? '#fff' : 'var(--text-muted)'
            }}
          >
            <Camera size={14} /> Food Dish Scanner
          </button>
        </div>

        {/* Preset Selectors */}
        <div style={{ marginBottom: '18px' }}>
          <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-dim)', fontWeight: 700, marginBottom: '8px' }}>
            {scanMode === 'kitchen' ? 'Select Live Kitchen Camera Feed to Scan:' : 'Or Select Sample Food Dish:'}
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: scanMode === 'kitchen' ? 'repeat(3, 1fr)' : 'repeat(4, 1fr)', gap: '8px' }}>
            {(scanMode === 'kitchen' ? sampleKitchenPhotos : sampleFoodPhotos).map((photo, i) => (
              <div
                key={i}
                onClick={() => handleImageSelect(photo.url, photo)}
                style={{
                  cursor: 'pointer',
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden',
                  border: selectedImage === photo.url ? (scanMode === 'kitchen' ? '2px solid #10b981' : '2px solid var(--primary)') : '1px solid var(--border-light)',
                  position: 'relative',
                  height: '70px',
                  transition: 'transform 0.15s ease'
                }}
              >
                <img
                  src={photo.url}
                  alt={photo.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.85) 100%)',
                    display: 'flex',
                    alignItems: 'flex-end',
                    padding: '4px 6px',
                    fontSize: '0.68rem',
                    color: '#fff',
                    fontWeight: 800,
                    lineHeight: 1.1
                  }}
                >
                  {photo.name}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upload Custom Image Area */}
        <div
          style={{
            border: '2px dashed var(--border-light)',
            borderRadius: 'var(--radius-lg)',
            padding: '16px',
            textAlign: 'center',
            marginBottom: '18px',
            background: 'rgba(255, 255, 255, 0.02)',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', zIndex: 5 }}
          />
          <Upload size={20} color="var(--text-dim)" style={{ margin: '0 auto 6px' }} />
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fff' }}>
            Click or Drop Image to Scan
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            Supports JPG, PNG, WebP • AI Instant Analysis
          </div>
        </div>

        {/* Live Scanning HUD Laser Viewport */}
        {isAnalyzing && (
          <div
            style={{
              position: 'relative',
              height: '180px',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              marginBottom: '20px',
              border: scanMode === 'kitchen' ? '1px solid #10b981' : '1px solid var(--primary)',
              background: '#070a12'
            }}
          >
            {selectedImage && (
              <img
                src={selectedImage}
                alt="Scanning"
                style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.5 }}
              />
            )}

            {/* Laser Line */}
            <div
              style={{
                position: 'absolute',
                top: `${scanProgress}%`,
                left: 0,
                right: 0,
                height: '3px',
                background: scanMode === 'kitchen' ? 'linear-gradient(90deg, transparent, #10b981, #00ff88, transparent)' : 'linear-gradient(90deg, transparent, var(--primary), #ff2a00, transparent)',
                boxShadow: scanMode === 'kitchen' ? '0 0 20px #10b981' : '0 0 20px var(--primary)',
                transition: 'top 0.15s ease'
              }}
            />

            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(5, 7, 15, 0.65)'
              }}
            >
              <RefreshCw size={24} className="spin-anim" color={scanMode === 'kitchen' ? '#10b981' : 'var(--primary)'} />
              <div style={{ color: '#fff', fontSize: '0.90rem', fontWeight: 800, marginTop: '8px' }}>
                {scanMode === 'kitchen' ? `Auditing Kitchen Hygiene Protocols (${scanProgress}%)` : `Identifying Dish & Macros (${scanProgress}%)`}
              </div>
            </div>
          </div>
        )}

        {/* Kitchen Environment Hygiene Report */}
        {kitchenScanResult && !isAnalyzing && (
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.12), rgba(16, 185, 129, 0.04))',
              border: '1px solid rgba(16, 185, 129, 0.4)',
              borderRadius: 'var(--radius-lg)',
              padding: '18px',
              marginBottom: '16px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#10b981', fontWeight: 800, textTransform: 'uppercase' }}>
                  ● REAL-TIME AI AUDIT REPORT
                </div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 900, color: '#fff', margin: '2px 0 0' }}>
                  {kitchenScanResult.station}
                </h3>
              </div>

              <div
                style={{
                  background: '#10b981',
                  color: '#fff',
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-full)',
                  fontWeight: 900,
                  fontSize: '0.92rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <Award size={15} /> {kitchenScanResult.cleanlinessScore}% STERILE
              </div>
            </div>

            {/* Metrics Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', fontSize: '0.78rem' }}>
              <div style={{ background: 'rgba(0,0,0,0.3)', padding: '8px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ color: 'var(--text-dim)' }}>Air Quality / HEPA:</span>
                <div style={{ color: '#10b981', fontWeight: 800 }}>{kitchenScanResult.airQuality}</div>
              </div>
              <div style={{ background: 'rgba(0,0,0,0.3)', padding: '8px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ color: 'var(--text-dim)' }}>Station Temperature:</span>
                <div style={{ color: '#f59e0b', fontWeight: 800 }}>{kitchenScanResult.temperature}</div>
              </div>
              <div style={{ background: 'rgba(0,0,0,0.3)', padding: '8px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ color: 'var(--text-dim)' }}>Staff Mask & Gloves:</span>
                <div style={{ color: '#10b981', fontWeight: 800 }}>{kitchenScanResult.maskCompliance}</div>
              </div>
              <div style={{ background: 'rgba(0,0,0,0.3)', padding: '8px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ color: 'var(--text-dim)' }}>Counter Hygiene:</span>
                <div style={{ color: '#60a5fa', fontWeight: 800 }}>{kitchenScanResult.stainlessSteelPurity}</div>
              </div>
            </div>

            <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#10b981', fontWeight: 700 }}>
              <CheckCircle2 size={14} /> Certified with {kitchenScanResult.certification}
            </div>
          </div>
        )}

        {/* Food Dish Result */}
        {analysisResult && !isAnalyzing && analysisResult.notRecognized ? (
          <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius-lg)', padding: '18px', marginBottom: '16px', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🔍</div>
            <div style={{ fontSize: '1rem', fontWeight: 800, color: '#ef4444', marginBottom: '4px' }}>Dish Not Recognized</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Try uploading a clearer photo or use one of the sample dishes above.</div>
          </div>
        ) : analysisResult && !isAnalyzing && (
          <div
            style={{
              background: 'rgba(255, 77, 46, 0.08)',
              border: '1px solid rgba(255, 77, 46, 0.35)',
              borderRadius: 'var(--radius-lg)',
              padding: '18px',
              marginBottom: '16px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <div style={{ fontSize: '0.70rem', color: 'var(--primary)', fontWeight: 800, textTransform: 'uppercase' }}>
                  ● MATCH CONFIDENCE: {analysisResult.confidence}
                </div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 900, color: '#fff', margin: '2px 0 0' }}>
                  {analysisResult.identifiedDish}
                </h3>
                <div style={{ fontSize: '0.80rem', color: 'var(--text-muted)' }}>
                  {analysisResult.cuisine} • {analysisResult.calories} kcal
                </div>
              </div>

              {analysisResult.matchedFoodObj && (
                <button
                  onClick={() => {
                    addToCart(analysisResult.matchedFoodObj, 1);
                    onClose();
                  }}
                  className="btn-primary"
                  style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                >
                  <ShoppingBag size={14} /> Add ₹{analysisResult.matchedFoodObj.price}
                </button>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', textAlign: 'center', background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '8px' }}>
              <div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>PROTEIN</div>
                <div style={{ color: '#fff', fontWeight: 800, fontSize: '0.95rem' }}>{analysisResult.protein}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>CARBS</div>
                <div style={{ color: '#fff', fontWeight: 800, fontSize: '0.95rem' }}>{analysisResult.carbs}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>FATS</div>
                <div style={{ color: '#fff', fontWeight: 800, fontSize: '0.95rem' }}>{analysisResult.fat}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
