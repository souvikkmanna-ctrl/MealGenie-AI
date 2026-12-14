import React, { useState, useEffect, useRef } from 'react';
import {
  MapPin,
  Bike,
  Home as HomeIcon,
  Navigation,
  Compass,
  Zap,
  Clock,
  ShieldCheck,
  Maximize2,
  Minimize2,
  RefreshCw,
  Phone,
  MessageSquare,
  Layers,
  ChefHat,
  Sparkles,
  ThermometerSun,
  Eye,
  Crosshair,
  Sliders,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Radio
} from 'lucide-react';
import { DeliveryChatModal } from './DeliveryChatModal';

export const LiveDeliveryMap = ({ order, currentStage, onUpdateStage }) => {
  const [mapMode, setMapMode] = useState('neon'); // 'neon' | 'satellite' | 'heatmap'
  const [is3DMode, setIs3DMode] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [driverProgress, setDriverProgress] = useState(0); // 0 to 100%
  const [speed, setSpeed] = useState(34);
  const [bagTemp, setBagTemp] = useState(67);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [cameraFocus, setCameraFocus] = useState('all'); // 'all' | 'rider' | 'customer'

  // Path coordinates
  const pathPoints = [
    { x: 110, y: 340, street: 'Kitchen Dispatch Bay' },
    { x: 170, y: 320, street: 'Koramangala 80 Feet Road' },
    { x: 260, y: 330, street: 'Sony World Junction' },
    { x: 330, y: 260, street: '100 Feet Ring Expressway' },
    { x: 420, y: 230, street: 'Domlur Flyover Ramp' },
    { x: 500, y: 190, street: 'Indiranagar 12th Main' },
    { x: 580, y: 210, street: 'CMH Metro Avenue' },
    { x: 650, y: 160, street: 'Defence Colony Link Rd' },
    { x: 730, y: 130, street: 'Customer Destination Gate' }
  ];

  // Stage or Live Partner GPS Progress Target
  useEffect(() => {
    const gpsProgress = order?.driverLocation?.routeProgress;
    let target = 0;
    if (typeof gpsProgress === 'number' && !Number.isNaN(gpsProgress)) {
      target = Math.min(100, Math.max(0, gpsProgress));
    } else if (currentStage <= 4) {
      target = 0;
    } else if (currentStage === 5) {
      target = 18;
    } else if (currentStage === 6) {
      target = 66;
    } else if (currentStage >= 7) {
      target = 100;
    }

    const interval = setInterval(() => {
      setDriverProgress(prev => {
        if (Math.abs(prev - target) < 1) return target;
        return prev + (target - prev) * 0.15;
      });
    }, 40);

    return () => clearInterval(interval);
  }, [currentStage, order?.driverLocation?.routeProgress]);

  // Speed & Temperature fluctuation (or live GPS speed when streaming)
  useEffect(() => {
    if (typeof order?.driverLocation?.speed === 'number') {
      setSpeed(order.driverLocation.speed);
      return;
    }
    if (currentStage === 6) {
      const interval = setInterval(() => {
        setSpeed(Math.floor(30 + Math.random() * 14));
        setBagTemp(Math.floor(66 + Math.random() * 3));
      }, 2500);
      return () => clearInterval(interval);
    } else {
      setSpeed(0);
    }
  }, [currentStage, order?.driverLocation?.speed]);

  // Interpolate rider coordinates and orientation along path
  const getRiderInfo = () => {
    const totalSegments = pathPoints.length - 1;
    const progressFrac = Math.max(0, Math.min(100, driverProgress)) / 100;
    const currentSegmentIndex = Math.min(
      totalSegments - 1,
      Math.floor(progressFrac * totalSegments)
    );

    const segmentFrac = (progressFrac * totalSegments) - currentSegmentIndex;
    const p1 = pathPoints[currentSegmentIndex];
    const p2 = pathPoints[currentSegmentIndex + 1] || p1;

    const x = p1.x + (p2.x - p1.x) * segmentFrac;
    const y = p1.y + (p2.y - p1.y) * segmentFrac;
    const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x) * (180 / Math.PI);

    return {
      x,
      y,
      angle,
      street: p1.street,
      nextStreet: p2.street
    };
  };

  const rider = getRiderInfo();

  const svgPathD = pathPoints.reduce((acc, pt, i) => {
    return i === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`;
  }, '');

  const distKm = currentStage >= 7
    ? '0.0 km'
    : currentStage <= 4
    ? '3.4 km'
    : `${Math.max(0.1, ((100 - driverProgress) * 0.034)).toFixed(1)} km`;

  const getTurnByTurnInstruction = () => {
    if (currentStage < 4) return 'Chef is preparing your meal in the kitchen';
    if (currentStage === 4) return 'Order sealed & handed over to delivery rider';
    if (currentStage === 5) return 'Rider departed kitchen • Merging onto Koramangala 80 Feet Rd';
    if (currentStage === 6) {
      if (driverProgress < 40) return `Currently navigating along ${rider.street} (1.9 km left)`;
      if (driverProgress < 75) return `Passing ${rider.street} • Approaching Indiranagar link`;
      return `Approaching ${order?.deliveryAddress?.split(',')[0] || 'Customer Gate'} • Arriving in 2 mins`;
    }
    return '🎉 Delivery completed at customer doorstep!';
  };

  return (
    <div
      style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-light)',
        borderRadius: 'var(--radius-xl)',
        padding: '24px',
        marginBottom: '32px',
        position: 'relative',
        boxShadow: '0 25px 60px rgba(0, 0, 0, 0.5)'
      }}
    >
      {/* Top Controls & Status Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '18px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 12px #10b981', display: 'inline-block' }} />
            <h2 style={{ fontSize: '1.3rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.3px' }}>
              Ultra-HD Live GPS Delivery Radar
            </h2>
            <span style={{ fontSize: '0.72rem', background: 'rgba(139, 92, 246, 0.2)', border: '1px solid rgba(139, 92, 246, 0.4)', color: '#c4b5fd', padding: '2px 8px', borderRadius: 'var(--radius-full)', fontWeight: 800 }}>
              AI DYNAMIC ROUTING
            </span>
          </div>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-dim)', marginTop: '3px' }}>
            Sub-meter precision satellite telemetry with EV scooter tracking
          </p>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {/* 3D Isometric View Toggle */}
          <button
            onClick={() => setIs3DMode(!is3DMode)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: 'var(--radius-md)',
              background: is3DMode ? 'rgba(255, 77, 46, 0.15)' : 'rgba(255, 255, 255, 0.06)',
              border: is3DMode ? '1px solid var(--border-active)' : '1px solid var(--border-light)',
              color: is3DMode ? 'var(--primary)' : '#fff',
              fontSize: '0.78rem',
              fontWeight: 800,
              cursor: 'pointer'
            }}
          >
            <Eye size={14} />
            <span>{is3DMode ? '3D Isometric Angle' : '2D Top-Down'}</span>
          </button>

          {/* Map Layer Mode Toggle */}
          <button
            onClick={() => setMapMode(mapMode === 'neon' ? 'satellite' : mapMode === 'satellite' ? 'heatmap' : 'neon')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid var(--border-light)',
              color: '#fff',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            <Layers size={14} color="var(--primary)" />
            <span>
              {mapMode === 'neon' ? 'Cyber Neon' : mapMode === 'satellite' ? 'Satellite View' : 'Traffic Heatmap'}
            </span>
          </button>

          {/* Rider Chat Button */}
          <button
            onClick={() => setIsChatOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 14px',
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, var(--primary), #ff2a00)',
              color: '#fff',
              fontSize: '0.78rem',
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(255, 77, 46, 0.35)'
            }}
          >
            <MessageSquare size={14} />
            <span>Chat with Rider</span>
          </button>
        </div>
      </div>

      {/* Turn-by-Turn Dynamic Road Banner */}
      <div
        style={{
          background: 'linear-gradient(90deg, rgba(20, 26, 40, 0.95), rgba(15, 18, 28, 0.95))',
          border: '1px solid rgba(139, 92, 246, 0.3)',
          borderRadius: 'var(--radius-lg)',
          padding: '12px 18px',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: 'rgba(139, 92, 246, 0.2)',
              border: '1px solid #8b5cf6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#c4b5fd'
            }}
          >
            <Navigation size={18} style={{ transform: `rotate(${rider.angle}deg)` }} />
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: '#c4b5fd', fontWeight: 800, textTransform: 'uppercase' }}>
              TURN-BY-TURN TELEMETRY
            </div>
            <div style={{ fontSize: '0.94rem', fontWeight: 800, color: '#fff' }}>
              {getTurnByTurnInstruction()}
            </div>
          </div>
        </div>

        {/* Live Thermal Bag & Safety Sensor */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ThermometerSun size={16} color="#ff8a00" />
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>BAG TEMP</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#ff8a00' }}>{bagTemp}°C Hot-Sealed</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={16} color="#10b981" />
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>HYGIENE</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#10b981' }}>100% Sanitized</div>
            </div>
          </div>
        </div>
      </div>

      {/* 3D Map Viewport Frame */}
      <div
        style={{
          width: '100%',
          height: '420px',
          background: mapMode === 'satellite'
            ? 'radial-gradient(ellipse at center, #0e1a2b 0%, #060a12 100%)'
            : mapMode === 'heatmap'
            ? 'radial-gradient(ellipse at center, #1a0f1e 0%, #08060a 100%)'
            : 'radial-gradient(ellipse at center, #101626 0%, #070910 100%)',
          borderRadius: 'var(--radius-xl)',
          position: 'relative',
          overflow: 'hidden',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: 'inset 0 0 60px rgba(0, 0, 0, 0.85)',
          perspective: is3DMode ? '1000px' : 'none'
        }}
      >
        {/* Transform Container for 3D Angle */}
        <div
          style={{
            width: '100%',
            height: '100%',
            transform: is3DMode
              ? `rotateX(24deg) scale(${zoomLevel * 1.06}) translateY(-10px)`
              : `scale(${zoomLevel})`,
            transformOrigin: '50% 60%',
            transition: 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
            position: 'relative'
          }}
        >
          {/* Main SVG Vector Canvas */}
          <svg
            viewBox="0 0 840 420"
            style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }}
          >
            <defs>
              {/* Grid Pattern */}
              <pattern id="hdGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(255,255,255,0.025)" strokeWidth="1" />
              </pattern>

              {/* Dynamic Flow Gradient */}
              <linearGradient id="routeFlowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ff4d2e" />
                <stop offset="45%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>

              {/* Traffic Congestion Heatmap Pattern */}
              <linearGradient id="trafficGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="40%" stopColor="#f59e0b" />
                <stop offset="65%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>
            </defs>

            <rect width="100%" height="100%" fill="url(#hdGrid)" />

            {/* City Blocks & Buildings 3D Footprints */}
            <g fill="rgba(255, 255, 255, 0.02)" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="1">
              <rect x="40" y="40" width="100" height="70" rx="8" />
              <rect x="160" y="40" width="120" height="60" rx="8" />
              <rect x="400" y="40" width="140" height="80" rx="8" />
              <rect x="560" y="40" width="140" height="90" rx="8" />
              <rect x="50" y="240" width="80" height="60" rx="8" />
              <rect x="200" y="240" width="100" height="70" rx="8" />
              <rect x="360" y="280" width="160" height="80" rx="8" />
              <rect x="540" y="280" width="180" height="90" rx="8" />
            </g>

            {/* Waterway / Canal */}
            <path
              d="M 0 160 Q 200 190 420 150 T 840 190 L 840 230 Q 500 200 200 240 T 0 210 Z"
              fill="rgba(59, 130, 246, 0.08)"
            />
            <text x="350" y="185" fill="rgba(59, 130, 246, 0.35)" fontSize="10" fontWeight="900" letterSpacing="4">
              EMERALD CANAL WATERWAY
            </text>

            {/* Road Networks */}
            <g stroke="rgba(255, 255, 255, 0.08)" strokeWidth="4" strokeLinecap="round" fill="none">
              <line x1="20" y1="120" x2="820" y2="120" />
              <line x1="20" y1="230" x2="820" y2="230" />
              <line x1="20" y1="360" x2="820" y2="360" />
              <line x1="140" y1="20" x2="140" y2="400" />
              <line x1="320" y1="20" x2="320" y2="400" />
              <line x1="520" y1="20" x2="520" y2="400" />
              <line x1="710" y1="20" x2="710" y2="400" />
            </g>

            {/* Traffic Signal Intersections (Animated Blinking Beacons) */}
            <g>
              <circle cx="140" cy="120" r="4" fill="#10b981" style={{ animation: 'pulseWave 1.8s infinite' }} />
              <circle cx="320" cy="230" r="4" fill="#f59e0b" style={{ animation: 'pulseWave 1.8s infinite 0.6s' }} />
              <circle cx="520" cy="230" r="4" fill="#10b981" style={{ animation: 'pulseWave 1.8s infinite 1.2s' }} />
            </g>

            {/* Delivery Route Glow Path */}
            <path
              d={svgPathD}
              fill="none"
              stroke={mapMode === 'heatmap' ? 'url(#trafficGrad)' : 'url(#routeFlowGrad)'}
              strokeWidth="14"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.25"
            />

            {/* Sharp Delivery Route Core */}
            <path
              d={svgPathD}
              fill="none"
              stroke={mapMode === 'heatmap' ? 'url(#trafficGrad)' : 'url(#routeFlowGrad)'}
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Animated Laser Pulse along path */}
            <path
              d={svgPathD}
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeDasharray="10, 16"
              strokeLinecap="round"
              style={{ animation: 'dashMove 0.8s linear infinite' }}
            />

            {/* Kitchen Marker */}
            <g transform="translate(110, 340)">
              <circle r="30" fill="rgba(255, 77, 46, 0.25)" style={{ animation: 'pulseWave 2s infinite' }} />
              <circle r="16" fill="#ff4d2e" stroke="#ffffff" strokeWidth="3" />
              <circle r="5" fill="#ffffff" />
            </g>

            {/* Customer Destination Marker */}
            <g transform="translate(730, 130)">
              <circle r="32" fill="rgba(16, 185, 129, 0.3)" style={{ animation: 'pulseWave 2s infinite 0.7s' }} />
              <circle r="16" fill="#10b981" stroke="#ffffff" strokeWidth="3" />
              <circle r="5" fill="#ffffff" />
            </g>

            {/* Moving Delivery EV Vehicle Marker */}
            <g transform={`translate(${rider.x}, ${rider.y})`}>
              {/* Electric Pulse Halo */}
              <circle r="36" fill="rgba(139, 92, 246, 0.25)" style={{ animation: 'pulseWave 1.4s infinite' }} />
              {/* Headlight Beam Cone */}
              <path
                d="M 0 0 L 50 -18 L 50 18 Z"
                fill="rgba(255, 255, 255, 0.25)"
                transform={`rotate(${rider.angle})`}
              />
              {/* Vehicle Shell */}
              <circle r="18" fill="#8b5cf6" stroke="#ffffff" strokeWidth="3" />
              {/* Heading Indicator Arrow */}
              <polygon
                points="0,-9 8,7 0,3 -8,7"
                fill="#ffffff"
                transform={`rotate(${rider.angle + 90})`}
              />
            </g>
          </svg>

          {/* HTML Floating Tags on Markers */}
          {/* Kitchen Tag */}
          <div
            style={{
              position: 'absolute',
              left: '13%',
              top: '78%',
              transform: 'translate(-50%, -100%)',
              background: 'rgba(15, 18, 25, 0.95)',
              border: '1px solid rgba(255, 77, 46, 0.6)',
              borderRadius: 'var(--radius-md)',
              padding: '6px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.8)',
              pointerEvents: 'none'
            }}
          >
            <ChefHat size={14} color="#ff4d2e" />
            <div>
              <div style={{ fontSize: '0.76rem', fontWeight: 900, color: '#fff' }}>{order?.kitchenName || 'Kitchen'}</div>
              <div style={{ fontSize: '0.62rem', color: '#ff4d2e', fontWeight: 800 }}>ORIGIN KITCHEN HUB</div>
            </div>
          </div>

          {/* Customer Destination Tag */}
          <div
            style={{
              position: 'absolute',
              left: '87%',
              top: '30%',
              transform: 'translate(-50%, -100%)',
              background: 'rgba(15, 18, 25, 0.95)',
              border: '1px solid rgba(16, 185, 129, 0.6)',
              borderRadius: 'var(--radius-md)',
              padding: '6px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.8)',
              pointerEvents: 'none'
            }}
          >
            <HomeIcon size={14} color="#10b981" />
            <div>
              <div style={{ fontSize: '0.76rem', fontWeight: 900, color: '#fff' }}>Customer Doorstep</div>
              <div style={{ fontSize: '0.62rem', color: '#10b981', fontWeight: 800 }}>DESTINATION PIN</div>
            </div>
          </div>

          {/* Floating Live Vehicle Tooltip */}
          <div
            style={{
              position: 'absolute',
              left: `${(rider.x / 840) * 100}%`,
              top: `${(rider.y / 420) * 100}%`,
              transform: 'translate(-50%, -145%)',
              background: 'linear-gradient(135deg, rgba(25, 30, 45, 0.98), rgba(12, 15, 24, 0.98))',
              border: '1px solid #8b5cf6',
              borderRadius: 'var(--radius-lg)',
              padding: '8px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              boxShadow: '0 12px 30px rgba(0,0,0,0.9), 0 0 20px rgba(139, 92, 246, 0.5)',
              zIndex: 20,
              pointerEvents: 'none',
              transition: 'left 0.15s ease, top 0.15s ease'
            }}
          >
            <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bike size={16} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: '0.82rem', fontWeight: 900, color: '#fff' }}>
                {order?.driver?.name || (order?.assignmentStatus === 'pending_acceptance' ? 'Awaiting Partner' : 'Sujay Bhunia')} • EV Bike
              </div>
              <div style={{ fontSize: '0.68rem', color: '#c4b5fd', fontWeight: 800 }}>
                {order?.driverLocation?.lat
                  ? `LIVE GPS (${order.driverLocation.lat}, ${order.driverLocation.lng}) • ${speed} km/h`
                  : currentStage === 7
                  ? 'ARRIVED AT DESTINATION'
                  : `${speed} km/h • ${distKm} away`}
              </div>
            </div>
          </div>
        </div>

        {/* Floating Zoom & Recenter Controls inside map */}
        <div style={{ position: 'absolute', right: '16px', bottom: '16px', display: 'flex', flexDirection: 'column', gap: '6px', zIndex: 30 }}>
          <button
            onClick={() => setZoomLevel(Math.min(1.4, zoomLevel + 0.1))}
            style={{ width: '34px', height: '34px', borderRadius: '8px', background: 'rgba(20, 24, 36, 0.9)', color: '#fff', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontWeight: 900 }}
            title="Zoom In"
          >
            +
          </button>
          <button
            onClick={() => setZoomLevel(Math.max(0.8, zoomLevel - 0.1))}
            style={{ width: '34px', height: '34px', borderRadius: '8px', background: 'rgba(20, 24, 36, 0.9)', color: '#fff', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontWeight: 900 }}
            title="Zoom Out"
          >
            -
          </button>
          <button
            onClick={() => { setZoomLevel(1); setIs3DMode(true); }}
            style={{ width: '34px', height: '34px', borderRadius: '8px', background: 'rgba(20, 24, 36, 0.9)', color: 'var(--primary)', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            title="Reset Center"
          >
            <Crosshair size={16} />
          </button>
        </div>
      </div>

      {/* Live Telemetry Sensor Bar */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '12px',
          marginTop: '16px'
        }}
      >
        <div style={{ background: 'rgba(255, 255, 255, 0.04)', padding: '12px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 800 }}>Remaining Dist</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#fff', marginTop: '2px' }}>{distKm}</div>
        </div>

        <div style={{ background: 'rgba(255, 255, 255, 0.04)', padding: '12px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 800 }}>Vehicle Speed</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#8b5cf6', marginTop: '2px' }}>{currentStage === 7 ? '0 km/h' : `${speed} km/h`}</div>
        </div>

        <div style={{ background: 'rgba(255, 255, 255, 0.04)', padding: '12px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 800 }}>EV Battery</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#10b981', marginTop: '2px' }}>88% ⚡ Rapid</div>
        </div>

        <div style={{ background: 'rgba(255, 255, 255, 0.04)', padding: '12px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 800 }}>Weather on Road</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#ff8a00', marginTop: '2px' }}>24°C • Clear Sky</div>
        </div>
      </div>

      {/* Interactive Stage Jump Simulator (For live demonstration and testing) */}
      {onUpdateStage && (
        <div
          style={{
            marginTop: '20px',
            padding: '14px 18px',
            background: 'rgba(255, 255, 255, 0.03)',
            borderRadius: 'var(--radius-lg)',
            border: '1px dashed var(--border-light)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.76rem', fontWeight: 800, color: '#c4b5fd', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sliders size={14} /> LIVE SIMULATION CONTROLLER (CLICK TO JUMP STAGE)
            </span>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
              Current Stage: {currentStage} / 7
            </span>
          </div>

          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
            {[
              { s: 1, label: '1. Placed' },
              { s: 2, label: '2. Accepted' },
              { s: 3, label: '3. Cooking' },
              { s: 4, label: '4. Packed' },
              { s: 5, label: '5. Picked Up' },
              { s: 6, label: '6. On Road' },
              { s: 7, label: '7. Delivered' }
            ].map(item => (
              <button
                key={item.s}
                onClick={() => onUpdateStage(item.s)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.76rem',
                  fontWeight: 800,
                  background: currentStage === item.s ? 'var(--primary)' : 'rgba(255, 255, 255, 0.06)',
                  color: '#fff',
                  border: currentStage === item.s ? '1px solid var(--border-active)' : '1px solid var(--border-light)',
                  cursor: 'pointer',
                  flexShrink: 0
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Driver Chat Modal */}
      <DeliveryChatModal
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        driver={order?.driver}
        order={order}
      />
    </div>
  );
};
