import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShieldCheck,
  Camera,
  Activity,
  Sparkles,
  ChefHat,
  Flame,
  CheckCircle2,
  Building2,
  ShoppingBag,
  Clock,
  Radio,
  Scan,
  Compass,
  RotateCw,
  Eye,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Volume2,
  VolumeX,
  Thermometer,
  Wind,
  Layers,
  AlertCircle
} from 'lucide-react';
import { LiveKitchenCamModal } from '../components/LiveKitchenCamModal';
import { CLOUD_KITCHENS } from '../data/kitchensData';
import { FOODS_DATA } from '../data/foodsData';
import FoodImage from '../components/FoodImage';

export const LiveKitchenCam = () => {
  const { kitchens = CLOUD_KITCHENS, foods = FOODS_DATA, addToCart, openLiveCam } = useApp();
  const [selectedKitchen, setSelectedKitchen] = useState(kitchens?.[0] || CLOUD_KITCHENS[0]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 360 PANORAMIC CONTROLS
  const [heading, setHeading] = useState(45); // 0 to 360 deg
  const [pitch, setPitch] = useState(0); // -15 to +15 deg
  const [zoomLevel, setZoomLevel] = useState(1);
  const [visionMode, setVisionMode] = useState('normal'); // 'normal' | 'thermal' | 'uv'
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [startY, setStartY] = useState(0);
  const [isAudioMuted, setIsAudioMuted] = useState(true);

  const containerRef = useRef(null);

  // Stations
  const STATIONS = [
    { name: 'Stove & Wok Station', angle: 0, desc: 'Live Flame & Wok Toss Area', temp: '482°C', icon: '🔥' },
    { name: 'Prep & Chopping Hub', angle: 90, desc: 'Clean Sanitized Stainless Prep', temp: '18°C', icon: '🔪' },
    { name: 'Packaging & Seal Zone', angle: 180, desc: 'Thermal Tamper-Proof Packaging', temp: '68°C', icon: '📦' },
    { name: 'Hygiene & Clean Station', angle: 270, desc: 'UV-C & Automated Handwash Hub', temp: '22°C', icon: '🧼' }
  ];

  // Mouse Drag Handlers for 360 Continuous Pan
  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartX(e.clientX);
    setStartY(e.clientY);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const deltaX = e.clientX - startX;
    const deltaY = e.clientY - startY;

    // Pan heading 360 deg continuously
    setHeading((prev) => {
      let next = (prev - deltaX * 0.3) % 360;
      if (next < 0) next += 360;
      return Math.round(next);
    });

    // Pitch tilt (-15 to 15 deg)
    setPitch((prev) => {
      const next = prev - deltaY * 0.15;
      return Math.min(Math.max(next, -15), 15);
    });

    setStartX(e.clientX);
    setStartY(e.clientY);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch Handlers for Mobile 360 Pan
  const handleTouchStart = (e) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setStartX(e.touches[0].clientX);
      setStartY(e.touches[0].clientY);
    }
  };

  const handleTouchMove = (e) => {
    if (!isDragging || e.touches.length !== 1) return;
    const deltaX = e.touches[0].clientX - startX;
    const deltaY = e.touches[0].clientY - startY;

    setHeading((prev) => {
      let next = (prev - deltaX * 0.4) % 360;
      if (next < 0) next += 360;
      return Math.round(next);
    });

    setPitch((prev) => {
      const next = prev - deltaY * 0.2;
      return Math.min(Math.max(next, -15), 15);
    });

    setStartX(e.touches[0].clientX);
    setStartY(e.touches[0].clientY);
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // Background displacement calculation for true 360 panoramic wrap
  const bgOffsetX = (heading / 360) * 100;
  const bgOffsetY = 50 + pitch * 1.5;

  const activeKitchenDishes = foods.filter(f => f.kitchenId === selectedKitchen?.id).slice(0, 4);

  return (
    <div style={{ minHeight: '100vh', padding: '30px 20px 80px', background: 'var(--bg-main)' }}>
      <div style={{ maxWidth: '1360px', margin: '0 auto' }}>
        
        {/* Page Hero Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              color: '#ef4444',
              fontSize: '0.80rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              marginBottom: '10px',
              background: 'rgba(239, 68, 68, 0.12)',
              padding: '6px 16px',
              borderRadius: 'var(--radius-full)',
              border: '1px solid rgba(239, 68, 68, 0.3)'
            }}
          >
            <Radio size={14} className="spin-anim" /> 100% LIVE INTERACTIVE 360° CHEF CAM NETWORK
          </div>
          <h1 style={{ fontSize: '2.4rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.02em' }}>
            Live 360° Kitchen & Hygiene Cam
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '720px', margin: '8px auto 0' }}>
            Drag left and right to spin 360° across cooking stations. Watch executive chefs prepare dishes live, inspect ISO 22000 cleanroom air quality, and order dishes right from the counter.
          </p>
        </div>

        {/* Kitchen Selector Tabs */}
        <div
          style={{
            display: 'flex',
            gap: '10px',
            overflowX: 'auto',
            paddingBottom: '12px',
            marginBottom: '20px'
          }}
        >
          {kitchens.map(k => (
            <button
              key={k.id}
              onClick={() => setSelectedKitchen(k)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: 'var(--radius-full)',
                background: selectedKitchen?.id === k.id ? 'linear-gradient(135deg, var(--primary), #8b5cf6)' : 'rgba(255, 255, 255, 0.05)',
                border: selectedKitchen?.id === k.id ? 'none' : '1px solid var(--border-light)',
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                boxShadow: selectedKitchen?.id === k.id ? '0 4px 20px rgba(255, 77, 46, 0.4)' : 'none',
                transition: 'var(--transition-fast)'
              }}
            >
              <Building2 size={16} />
              <span>{k.name}</span>
            </button>
          ))}
        </div>

        {/* Main Live Cam Grid Display */}
        {selectedKitchen && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px' }} className="kitchen-cam-layout">
            
            {/* Left Interactive 360 Pan Canvas */}
            <div
              style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-ai)',
                borderRadius: 'var(--radius-xl)',
                overflow: 'hidden',
                position: 'relative',
                boxShadow: '0 20px 60px rgba(0,0,0,0.7)'
              }}
            >
              {/* Interactive 360 Panoramic Viewport */}
              <div
                ref={containerRef}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                style={{
                  position: 'relative',
                  height: '460px',
                  overflow: 'hidden',
                  cursor: isDragging ? 'grabbing' : 'grab',
                  userSelect: 'none',
                  backgroundImage: `url(${selectedKitchen.image || "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=2400&q=80"})`,
                  backgroundSize: `${zoomLevel * 300}% ${zoomLevel * 160}%`,
                  backgroundPosition: `${bgOffsetX}% ${bgOffsetY}%`,
                  backgroundRepeat: 'repeat-x',
                  filter: visionMode === 'thermal'
                    ? 'hue-rotate(200deg) contrast(180%) saturate(220%)'
                    : visionMode === 'uv'
                    ? 'hue-rotate(270deg) brightness(1.2) contrast(150%)'
                    : 'brightness(0.95)'
                }}
              >
                {/* 360 Scanning Grid Overlay */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)',
                    backgroundSize: '24px 24px',
                    pointerEvents: 'none'
                  }}
                />

                {/* Top Overlay HUD Bar */}
                <div
                  style={{
                    position: 'absolute',
                    top: '16px',
                    left: '16px',
                    right: '16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    pointerEvents: 'none',
                    zIndex: 10
                  }}
                >
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <div
                      style={{
                        background: 'rgba(239, 68, 68, 0.92)',
                        color: '#fff',
                        padding: '5px 12px',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.74rem',
                        fontWeight: 900,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: '0 0 15px rgba(239, 68, 68, 0.6)'
                      }}
                    >
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#fff', animation: 'pulse 1s infinite' }} />
                      LIVE 360° PANORAMA
                    </div>

                    <div
                      style={{
                        background: 'rgba(5, 7, 12, 0.75)',
                        backdropFilter: 'blur(8px)',
                        border: '1px solid var(--border-light)',
                        color: '#fff',
                        padding: '5px 10px',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px'
                      }}
                    >
                      <Compass size={13} color="var(--primary)" style={{ transform: `rotate(${heading}deg)`, transition: 'transform 0.1s linear' }} />
                      <span>{heading}° AZIMUTH</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '6px', pointerEvents: 'auto' }}>
                    <button
                      onClick={() => setIsAudioMuted(!isAudioMuted)}
                      style={{
                        background: 'rgba(5, 7, 12, 0.75)',
                        border: '1px solid var(--border-light)',
                        color: '#fff',
                        padding: '6px 10px',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '0.75rem',
                        cursor: 'pointer'
                      }}
                    >
                      {isAudioMuted ? <VolumeX size={14} /> : <Volume2 size={14} color="#10b981" />}
                    </button>

                    <button
                      onClick={() => setIsModalOpen(true)}
                      style={{
                        background: 'var(--primary)',
                        border: 'none',
                        color: '#fff',
                        padding: '6px 12px',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '0.75rem',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      <Maximize2 size={14} /> Fullscreen 360°
                    </button>
                  </div>
                </div>

                {/* Drag Hint HUD */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: '75px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'rgba(0, 0, 0, 0.75)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    padding: '6px 16px',
                    borderRadius: 'var(--radius-full)',
                    color: '#fff',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    pointerEvents: 'none',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.5)'
                  }}
                >
                  <RotateCw size={13} className="spin-anim" /> Drag horizontally to rotate 360° view
                </div>

                {/* Bottom Control Bar on Canvas */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: '16px',
                    left: '16px',
                    right: '16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'rgba(5, 7, 12, 0.85)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '8px 14px',
                    zIndex: 10
                  }}
                >
                  {/* Preset Station Quick Buttons */}
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {STATIONS.map(st => (
                      <button
                        key={st.name}
                        onClick={() => setHeading(st.angle)}
                        style={{
                          background: Math.abs(heading - st.angle) < 25 ? 'var(--primary)' : 'rgba(255, 255, 255, 0.08)',
                          border: '1px solid ' + (Math.abs(heading - st.angle) < 25 ? 'var(--primary)' : 'var(--border-light)'),
                          color: '#fff',
                          padding: '5px 10px',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <span>{st.icon}</span>
                        <span>{st.name.split(' ')[0]}</span>
                      </button>
                    ))}
                  </div>

                  {/* Vision Mode Filter Buttons */}
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {[
                      { mode: 'normal', label: 'RGB', icon: Eye },
                      { mode: 'thermal', label: 'FLIR Thermal', icon: Flame },
                      { mode: 'uv', label: 'UV-C Clean', icon: Sparkles }
                    ].map(v => (
                      <button
                        key={v.mode}
                        onClick={() => setVisionMode(v.mode)}
                        style={{
                          background: visionMode === v.mode ? 'rgba(16, 185, 129, 0.25)' : 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid ' + (visionMode === v.mode ? '#10b981' : 'var(--border-light)'),
                          color: visionMode === v.mode ? '#10b981' : 'var(--text-dim)',
                          padding: '5px 8px',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '0.70rem',
                          fontWeight: 800,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <v.icon size={12} />
                        <span>{v.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Real-time Hygiene Health Bar */}
              <div
                style={{
                  padding: '16px 20px',
                  background: 'linear-gradient(90deg, rgba(16, 185, 129, 0.1), rgba(139, 92, 246, 0.1))',
                  borderTop: '1px solid var(--border-light)',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: '14px',
                  textAlign: 'center'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', fontWeight: 800 }}>STERILITY RATING</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#10b981', marginTop: '2px' }}>99.8% ISO-22000</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', fontWeight: 800 }}>CHEF HEALTH CHECK</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#fff', marginTop: '2px' }}>98.4°F (PASS)</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', fontWeight: 800 }}>HEPA AIR FILTRATION</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#60a5fa', marginTop: '2px' }}>PM2.5: 03 µg/m³</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', fontWeight: 800 }}>ACTIVE STATIONS</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#f59e0b', marginTop: '2px' }}>4 STATIONS 360°</div>
                </div>
              </div>
            </div>

            {/* Right Column: Live Station Details & Menu Dishes */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Executive Chef & Kitchen Card */}
              <div
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-xl)',
                  padding: '20px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                  <img
                    src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=200&q=80"
                    alt="Head Chef"
                    style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary)' }}
                  />
                  <div>
                    <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.95rem' }}>Executive Chef Rajesh Sharma</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-dim)' }}>Head of Cloud Culinary • 14 Yrs Exp</div>
                  </div>
                </div>

                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: '14px' }}>
                  "All ingredients undergo UV-C decontamination before entering the wok line. Stainless steel stations sanitized every 45 minutes."
                </div>

                <div
                  style={{
                    background: 'rgba(16, 185, 129, 0.1)',
                    border: '1px solid rgba(16, 185, 129, 0.3)',
                    borderRadius: 'var(--radius-md)',
                    padding: '10px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}
                >
                  <ShieldCheck size={20} color="#10b981" />
                  <div>
                    <strong style={{ color: '#10b981', fontSize: '0.82rem' }}>FSSAI Gold Cleanroom Verified</strong>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>Audit #GN-849201 • Valid 2026</div>
                  </div>
                </div>
              </div>

              {/* Live Order From This Kitchen */}
              <div
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-xl)',
                  padding: '20px'
                }}
              >
                <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Flame size={16} color="var(--primary)" /> Hot Dishes Cooking Now
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {activeKitchenDishes.map(dish => (
                    <div
                      key={dish.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '10px',
                        background: 'rgba(255, 255, 255, 0.03)',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-light)'
                      }}
                    >
                      <FoodImage
                        food={dish}
                        alt={dish.name}
                        style={{ width: '46px', height: '46px', borderRadius: 'var(--radius-md)', objectFit: 'cover' }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {dish.name}
                        </div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 900, color: 'var(--primary)', marginTop: '2px' }}>
                          ₹{dish.price}
                        </div>
                      </div>
                      <button
                        onClick={() => addToCart(dish, 1)}
                        className="btn-primary"
                        style={{ padding: '6px 10px', fontSize: '0.75rem', borderRadius: 'var(--radius-md)' }}
                      >
                        <ShoppingBag size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Clean Fullscreen 360 Cam Modal */}
        <LiveKitchenCamModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          kitchenName={selectedKitchen?.name}
          kitchenId={selectedKitchen?.id}
        />

        <style>{`
          @media (max-width: 900px) {
            .kitchen-cam-layout {
              grid-template-columns: 1fr !important;
            }
          }
        `}</style>
      </div>
    </div>
  );
};
