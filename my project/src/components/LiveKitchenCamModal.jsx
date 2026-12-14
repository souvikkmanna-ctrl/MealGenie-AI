import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X,
  ShieldCheck,
  Camera,
  Activity,
  Sparkles,
  Flame,
  CheckCircle2,
  Volume2,
  VolumeX,
  Compass,
  ChefHat,
  Radio,
  Scan,
  Zap,
  ZoomIn,
  ZoomOut,
  Send,
  ShoppingBag,
  Mic,
  MicOff,
  MessageSquare,
  ThumbsUp,
  Award,
  ChevronLeft,
  ChevronRight,
  Info,
  Thermometer,
  Droplets,
  Wind,
  Headphones,
  Star,
  Clock,
  AlertCircle,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FoodImage } from './FoodImage';

export const LiveKitchenCamModal = ({ isOpen, onClose, kitchenName = "Spice Lab Cloud Kitchen #04", kitchenId = "k-spice-lab" }) => {
  const { showToast, foods, addToCart } = useApp();
  const [activeCam, setActiveCam] = useState('tandoor');

  // 360° Pan & Tilt State — continuous infinite drag, tilt & gyroscope
  const [heading, setHeading] = useState(45); // 0° to 360° continuous azimuth
  const [pitch, setPitch] = useState(0); // -20° to +20° vertical tilt
  const [isDragging, setIsDragging] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isAudioOn, setIsAudioOn] = useState(false);
  const [isAutoPanning, setIsAutoPanning] = useState(true); // Smooth 360° auto-tour

  // Device Orientation / Gyroscope Motion State
  const [isGyroActive, setIsGyroActive] = useState(true);
  const [gyroSupported, setGyroSupported] = useState(false);
  const [gyroMotionDetected, setGyroMotionDetected] = useState(false);
  const initialOrientationRef = useRef(null);
  const lastMotionTimeRef = useRef(0);

  // Vision Mode: 'normal' | 'thermal' | 'uvc'
  const [visionMode, setVisionMode] = useState('normal');

  // Fullscreen State
  const [isFullscreen, setIsFullscreen] = useState(false);
  const modalRootRef = useRef(null);

  // UI Overlays: Drawers and Modals
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState('dishes'); // 'dishes' | 'chat'
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  // Hygiene Scanner State
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [selectedPin, setSelectedPin] = useState(null);
  const [auditLog, setAuditLog] = useState(null);
  const [fps] = useState(60);

  // Voice Intercom State
  const [isListening, setIsListening] = useState(false);
  const [isChefSpeaking, setIsChefSpeaking] = useState(false);
  const [chefNote, setChefNote] = useState('');
  const [conversationLogs, setConversationLogs] = useState([
    {
      id: 1,
      sender: 'chef',
      time: 'Just now',
      text: 'Namaste! Main Executive Chef Vikram Sen hoon. Hamari kitchen 100% ISO-22000 cleanroom certified hai. Screen drag karein ya phone ko tilt/move karein 360° dekhne ke liye!'
    }
  ]);

  const containerRef = useRef(null);
  const audioCtxRef = useRef(null);
  const recognitionRef = useRef(null);
  const chatScrollRef = useRef(null);
  const lastPosRef = useRef({ x: 0, y: 0 });
  const touchStartDistRef = useRef(null);
  const touchStartZoomRef = useRef(1);

  // ──────────────────────────────────────────────
  // FULLSCREEN API TOGGLE
  // ──────────────────────────────────────────────
  const toggleFullscreen = useCallback(() => {
    try {
      if (!document.fullscreenElement) {
        const el = modalRootRef.current || document.documentElement;
        if (el.requestFullscreen) {
          el.requestFullscreen();
        } else if (el.webkitRequestFullscreen) {
          el.webkitRequestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
      }
    } catch (err) {
      console.log('Fullscreen error:', err);
    }
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, []);

  // ──────────────────────────────────────────────
  // KEYBOARD CONTROLS (Esc, Arrows, Fullscreen, Zoom)
  // ──────────────────────────────────────────────
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      // Ignore if user is typing in chat/input
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
        if (e.key === 'Escape') {
          document.activeElement.blur();
        }
        return;
      }

      if (e.key === 'Escape') {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowLeft') {
        lastMotionTimeRef.current = Date.now();
        setHeading(prev => (prev - 15 + 360) % 360);
      } else if (e.key === 'ArrowRight') {
        lastMotionTimeRef.current = Date.now();
        setHeading(prev => (prev + 15) % 360);
      } else if (e.key === 'ArrowUp') {
        lastMotionTimeRef.current = Date.now();
        setPitch(p => Math.min(20, p + 3));
      } else if (e.key === 'ArrowDown') {
        lastMotionTimeRef.current = Date.now();
        setPitch(p => Math.max(-20, p - 3));
      } else if (e.key === '+' || e.key === '=') {
        setZoomLevel(z => Math.min(2.5, z + 0.15));
      } else if (e.key === '-' || e.key === '_') {
        setZoomLevel(z => Math.max(1, z - 0.15));
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, toggleFullscreen]);

  // ──────────────────────────────────────────────
  // 360° GYROSCOPE / DEVICE MOTION ENGINE (Google Maps Style)
  // ──────────────────────────────────────────────
  const requestGyroPermission = async () => {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      try {
        const permission = await DeviceOrientationEvent.requestPermission();
        if (permission === 'granted') {
          setIsGyroActive(true);
          initialOrientationRef.current = null;
          showToast('📱 360° Gyroscope Sensor Active! Tilt device to look around.', 'success');
        } else {
          showToast('Motion permission denied. You can still drag screen.', 'info');
        }
      } catch (err) {
        setIsGyroActive(true);
      }
    } else {
      setIsGyroActive(prev => !prev);
      initialOrientationRef.current = null;
    }
  };

  const recalibrateGyro = () => {
    initialOrientationRef.current = null;
    showToast('🧭 360° Gyro Recalibrated to current view!', 'info');
  };

  // Device orientation event listener
  useEffect(() => {
    if (!isOpen || !isGyroActive) return;

    const handleOrientation = (e) => {
      const { alpha, beta, gamma } = e;
      if (alpha === null && beta === null && gamma === null) return;
      setGyroSupported(true);

      // Calibrate reference point on first movement or recalibration
      if (!initialOrientationRef.current) {
        initialOrientationRef.current = {
          alpha: alpha || 0,
          beta: beta || 0,
          gamma: gamma || 0,
          baseHeading: heading
        };
        return;
      }

      const deltaAlpha = (alpha || 0) - initialOrientationRef.current.alpha;
      const deltaBeta = (beta || 0) - initialOrientationRef.current.beta;
      const deltaGamma = (gamma || 0) - initialOrientationRef.current.gamma;

      // Sensitivity filter to prevent jitter
      if (Math.abs(deltaAlpha) > 0.4 || Math.abs(deltaBeta) > 0.4 || Math.abs(deltaGamma) > 0.4) {
        setGyroMotionDetected(true);
        lastMotionTimeRef.current = Date.now();

        // Map device motion: Horizontal rotation from alpha/gamma, vertical tilt from beta
        const motionAngle = alpha !== null ? deltaAlpha : (deltaGamma * 1.8);
        setHeading(() => {
          let next = (initialOrientationRef.current.baseHeading - motionAngle * 1.2) % 360;
          return next < 0 ? next + 360 : next;
        });

        // Vertical tilt
        setPitch(() => {
          return Math.max(-20, Math.min(20, deltaBeta * 0.35));
        });
      }
    };

    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => window.removeEventListener('deviceorientation', handleOrientation, true);
  }, [isOpen, isGyroActive, heading]);

  // ──────────────────────────────────────────────
  // AUTO-ROTATE LOOP (Smooth 360° Pan)
  // ──────────────────────────────────────────────
  useEffect(() => {
    if (!isOpen || !isAutoPanning) return;

    const interval = setInterval(() => {
      // Pause auto-rotation if user is actively dragging or actively moving phone
      const timeSinceMotion = Date.now() - lastMotionTimeRef.current;
      if (!isDragging && timeSinceMotion > 2000) {
        setHeading(prev => (prev + 0.3) % 360);
        setGyroMotionDetected(false);
      }
    }, 30);

    return () => clearInterval(interval);
  }, [isOpen, isAutoPanning, isDragging]);

  // Desktop Mouse Parallax Simulator
  const handleMouseMoveParallax = (e) => {
    if (isDragging || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    setPitch(yPct * -12);
  };

  // ──────────────────────────────────────────────
  // 360° DRAG PAN & TILT — CONTINUOUS SEAMLESS GESTURES
  // ──────────────────────────────────────────────
  const handlePointerDown = useCallback((e) => {
    if (e.touches && e.touches.length === 2) {
      // Pinch-to-zoom start
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      touchStartDistRef.current = dist;
      touchStartZoomRef.current = zoomLevel;
      setIsDragging(false);
      return;
    }

    setIsDragging(true);
    lastMotionTimeRef.current = Date.now();
    const clientX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY ?? 0;
    lastPosRef.current = { x: clientX, y: clientY };
  }, [zoomLevel]);

  const handlePointerMove = useCallback((e) => {
    if (e.touches && e.touches.length === 2 && touchStartDistRef.current) {
      // Pinch-to-zoom scaling
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const ratio = dist / touchStartDistRef.current;
      setZoomLevel(Math.max(1, Math.min(2.5, touchStartZoomRef.current * ratio)));
      return;
    }

    if (!isDragging) return;
    lastMotionTimeRef.current = Date.now();
    const clientX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY ?? 0;
    const deltaX = lastPosRef.current.x - clientX;
    const deltaY = clientY - lastPosRef.current.y;
    lastPosRef.current = { x: clientX, y: clientY };

    // Continuous 360° modulo wrap-around
    setHeading(prev => {
      const next = (prev + deltaX * 0.3) % 360;
      return next < 0 ? next + 360 : next;
    });

    // Reset initial orientation reference so gyro continues seamlessly from here
    if (initialOrientationRef.current) {
      initialOrientationRef.current.baseHeading = (heading + deltaX * 0.3) % 360;
    }

    // Pitch tilt clamped between -20° and +20°
    setPitch(prev => Math.max(-20, Math.min(20, prev + deltaY * 0.12)));
  }, [isDragging, heading]);

  const handlePointerUp = useCallback(() => {
    setIsDragging(false);
    touchStartDistRef.current = null;
    lastMotionTimeRef.current = Date.now();
  }, []);

  // Preset angle jump
  const jumpToAngle = (targetDeg) => {
    lastMotionTimeRef.current = Date.now();
    setHeading(targetDeg % 360);
    if (initialOrientationRef.current) {
      initialOrientationRef.current.baseHeading = targetDeg % 360;
    }
  };

  // Step buttons
  const panStep = (direction) => {
    lastMotionTimeRef.current = Date.now();
    setHeading(prev => {
      const next = (prev + direction * 45) % 360;
      return next < 0 ? next + 360 : next;
    });
  };

  // Mouse wheel horizontal scroll & zoom
  const handleWheel = useCallback((e) => {
    e.preventDefault();
    lastMotionTimeRef.current = Date.now();
    if (e.ctrlKey || e.metaKey) {
      // Zoom
      setZoomLevel(z => Math.max(1, Math.min(2.5, z - e.deltaY * 0.002)));
    } else {
      // Pan
      const delta = e.deltaX !== 0 ? e.deltaX : e.deltaY;
      setHeading(prev => {
        const next = (prev + delta * 0.25) % 360;
        return next < 0 ? next + 360 : next;
      });
    }
  }, []);

  // Auto pan toggle
  const toggleAutoPan = () => {
    setIsAutoPanning(prev => !prev);
    lastMotionTimeRef.current = 0;
  };

  // Attach wheel listener with passive:false
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [handleWheel]);

  // ──────────────────────────────────────────────
  // CAMERA DATA & STATIONS
  // ──────────────────────────────────────────────
  const cameras = [
    {
      id: 'tandoor',
      name: 'Cam 01 — Master Charcoal Tandoor & Fire Grill',
      station: '🔥 Flame & Tandoor',
      image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=2400&q=90',
      temperature: '482°C Clay Flame',
      airQuality: '99.4% ISO Cleanroom',
      chefName: 'Executive Chef Vikram Sen',
      chefInfo: 'Executive Chef Vikram Sen • Temp: 98.4°F • N95 Mask ✅',
      description: 'Smokeless charcoal tandoor station using 100% organic compressed coconut-shell charcoal. Zero toxic smoke emission. Temperature-controlled to 482°C for perfect naan, kebabs & curries. HEPA exhaust hood running 24/7 at negative pressure to capture 99.8% grease particles.',
      facts: ['100% organic coconut-shell charcoal', 'Zero CO₂ emission policy', '482°C precision temperature', 'HEPA exhaust captures 99.8% grease', 'Chef N95 mask & heat-shield gloves verified'],
      pins: [
        { id: 'p1', x: 22, y: 42, icon: '🔥', title: '482°C Smokeless Charcoal Tandoor', status: 'Optimal Heat ✅', detail: '100% organic compressed coconut-shell charcoal with zero toxic smoke. Deep smoky flavor — zero carbon residue on food.' },
        { id: 'p2', x: 55, y: 58, icon: '🛡️', title: 'SS-304 Antimicrobial Counter', status: 'Sanitized @ 14:30 ✅', detail: 'Food-grade 304 stainless steel sanitized with food-safe hospital-grade ethanol spray every 60 minutes. Zero cross-contamination risk.' },
        { id: 'p3', x: 80, y: 30, icon: '💨', title: 'High-Velocity HEPA Exhaust Hood', status: 'Active 24/7 ✅', detail: 'Negative air-pressure suction with 3-stage HEPA filtration. Captures 99.8% microscopic grease particles and heat fumes.' }
      ]
    },
    {
      id: 'prep',
      name: 'Cam 02 — Cold Prep & Hydro-Ozone Washing',
      station: '💧 Sterile Veg Prep',
      image: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=2400&q=90',
      temperature: '18.5°C Chilled Prep',
      airQuality: '99.8% Sterile Airflow',
      chefName: 'Sous Chef Anita Roy',
      chefInfo: 'Sous Chef Anita Roy • Temp: 98.2°F • Food-Grade Gloves ✅',
      description: 'Dedicated chilled prep zone at 18.5°C to prevent microbial growth. All vegetables pass through 3-stage ozone hydro-wash system that neutralizes 99.9% pesticides. Color-coded cutting boards prevent cross-contamination between vegetables, meat and dairy.',
      facts: ['18.5°C chilled zone prevents bacteria', '3-Stage ozone hydro-wash system', 'Pesticide-free in under 90 seconds', 'Color-coded antimicrobial boards', 'Farm-fresh antibiotic-free sourcing'],
      pins: [
        { id: 'p4', x: 28, y: 48, icon: '💧', title: '3-Stage Ozone Hydro-Wash System', status: 'Pesticide-Free ✅', detail: 'Ozone-infused micro-bubble water bath neutralizes 99.9% pesticides, soil microbes and bacteria from raw vegetables in under 90 seconds.' },
        { id: 'p5', x: 65, y: 38, icon: '🧤', title: 'Color-Coded Antimicrobial Boards', status: 'Zero Cross-Contamination ✅', detail: 'Green for organic greens, Red for meats, Yellow for dairy. All boards UV-C sanitized between sessions.' }
      ]
    },
    {
      id: 'plating',
      name: 'Cam 03 — Executive Plating & Quality Audit',
      station: '⭐ Plating & QA',
      image: 'https://images.unsplash.com/photo-1581299894007-aaa50297cf16?auto=format&fit=crop&w=2400&q=90',
      temperature: '22.0°C Climate Controlled',
      airQuality: '99.9% HEPA Class 100',
      chefName: 'Quality Inspector R. Joshi',
      chefInfo: 'Quality Inspector R. Joshi • Portion & Temp Audit ✅',
      description: 'Class 100 HEPA climate-controlled plating station at 22°C. Every dish is laser-thermometer tested to ensure minimum 75°C core temperature before it leaves the kitchen. Hydroponic organic microgreens and pure saffron are sourced and washed in RO-purified mineral water.',
      facts: ['Every dish laser-temp tested ≥75°C', 'Class 100 HEPA cleanroom', '22°C climate-controlled environment', 'Organic hydroponic microgreens', 'RO pure water for all garnishes'],
      pins: [
        { id: 'p6', x: 38, y: 52, icon: '🌡️', title: 'Laser Core Temperature Audit', status: 'Food Temp ≥75°C ✅', detail: 'Every hot dish undergoes laser temperature scan to guarantee it leaves at ≥75°C — the WHO-mandated pathogen-kill threshold.' },
        { id: 'p7', x: 75, y: 45, icon: '🌱', title: 'Organic Microgreens & Pure Saffron', status: '100% Natural ✅', detail: 'Farm-sourced hydroponic microgreens washed in reverse osmosis pure mineral water. No chemical preservatives or artificial colors.' }
      ]
    },
    {
      id: 'packaging',
      name: 'Cam 04 — UV-C Thermal Sealing & Dispatch',
      station: '📦 UV-C Packaging',
      image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=2400&q=90',
      temperature: '65.0°C Thermal Hold',
      airQuality: '100% UV-C Sanitized',
      chefName: 'Sterility Operator M. Qureshi',
      chefInfo: 'Sterility Operator M. Qureshi • Tamper Seal Verified ✅',
      description: 'Zero-touch contactless thermal packaging station. All containers pass through 254nm UV-C disinfection tunnel before being hermetically sealed with a tamper-evident QR hot-seal batch barcode for full temperature & delivery traceability.',
      facts: ['254nm UV-C pathogen kill tunnel', 'Tamper-evident QR hot-seal', 'Zero-touch contactless workflow', 'Thermal hold box at 65°C', 'Full batch traceability & GPS logging'],
      pins: [
        { id: 'p8', x: 42, y: 48, icon: '🛡️', title: '254nm UV-C Disinfection Tunnel', status: 'Sterilized ✅', detail: 'All food containers pass through automated UV-C chamber that eliminates 99.99% surface microbes in 8 seconds.' },
        { id: 'p9', x: 75, y: 58, icon: '🔒', title: 'Tamper-Evident QR Hot Seal', status: 'Zero-Touch Delivery ✅', detail: 'Airtight thermal seal with unique digital batch barcode for complete temperature & GPS delivery tracking.' }
      ]
    }
  ];

  const currentCam = cameras.find(c => c.id === activeCam) || cameras[0];
  const relatedFoods = (foods || []).filter(f => f.kitchenId === kitchenId).slice(0, 4);

  // ──────────────────────────────────────────────
  // WEB AUDIO API — KITCHEN SOUNDS
  // ──────────────────────────────────────────────
  useEffect(() => {
    if (isAudioOn) {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioContext();
        audioCtxRef.current = ctx;

        // Pink noise (sizzle base)
        const bufSize = ctx.sampleRate * 3;
        const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
        const data = buf.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0;
        for (let i = 0; i < bufSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179; b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520; b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522; b5 = -0.7616 * b5 - white * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5) * 0.11;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        noise.loop = true;

        const bandpass = ctx.createBiquadFilter();
        bandpass.type = 'bandpass';
        bandpass.frequency.value = 1100;
        bandpass.Q.value = 0.8;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 0.5);

        noise.connect(bandpass);
        bandpass.connect(gain);
        gain.connect(ctx.destination);
        noise.start(0);

        // Low rumble (tandoor hum)
        const osc = ctx.createOscillator();
        osc.frequency.value = 58;
        osc.type = 'sawtooth';
        const oscGain = ctx.createGain();
        oscGain.gain.value = 0.04;
        osc.connect(oscGain);
        oscGain.connect(ctx.destination);
        osc.start();
      } catch (err) {
        console.log('Audio error', err);
      }
    } else {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => { });
        audioCtxRef.current = null;
      }
    }
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => { });
      }
      window.speechSynthesis?.cancel();
    };
  }, [isAudioOn]);

  // ──────────────────────────────────────────────
  // TEXT-TO-SPEECH (Chef Voice)
  // ──────────────────────────────────────────────
  const speakAsChef = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 0.90;
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v => v.lang.includes('en-IN') || v.name.includes('India') || v.lang.includes('hi'));
    if (preferred) utterance.voice = preferred;
    utterance.onstart = () => setIsChefSpeaking(true);
    utterance.onend = () => setIsChefSpeaking(false);
    utterance.onerror = () => setIsChefSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  // ──────────────────────────────────────────────
  // VOICE QUERY HANDLER
  // ──────────────────────────────────────────────
  const processVoiceQuery = (query) => {
    const q = query.toLowerCase();
    let reply = '';

    if (q.includes('hygien') || q.includes('clean') || q.includes('safe') || q.includes('sanitiz')) {
      reply = `Bilkul! ${currentCam.chefName} guarantee karte hain — hamari kitchen ${currentCam.airQuality} certified hai. ${currentCam.station} station par ${currentCam.facts[0]} use hota hai. Aap screen par green pins click karke har detail dekh sakte hain.`;
    } else if (q.includes('benefit') || q.includes('health') || q.includes('protein') || q.includes('calorie') || q.includes('nutriti')) {
      reply = 'Hamare sabhi meals cold-pressed organic oils, clay tandoor aur zero maida policy ke sath bante hain. High protein, low sugar — diabetes, weight loss aur fitness ke liye optimized. Har dish ka nutritional breakdown app me available hai.';
    } else if (q.includes('allerg') || q.includes('gluten') || q.includes('lactose') || q.includes('nut') || q.includes('intoleran')) {
      reply = 'Aapki allergy safety hamari top priority hai! Hum separate antimicrobial prep zones use karte hain. Gluten-free, dairy-free aur nut-free options available hain. Please aapka order place karte time allergy note karein — chef personally handle karenge.';
    } else if (q.includes('ingredi') || q.includes('oil') || q.includes('ghee') || q.includes('chicken') || q.includes('spice') || q.includes('masala')) {
      reply = '100% farm-fresh antibiotic-free chicken, A2 organic desi ghee, ozone hydro-washed vegetables aur cold-pressed coconut oil use karte hain. Koi artificial preservative, artificial color ya MSG nahi.';
    } else if (q.includes('feedback') || q.includes('taste') || q.includes('delicious') || q.includes('good') || q.includes('excellent') || q.includes('amazing')) {
      reply = 'Bahut shukriya aapka! Aapka feedback kitchen log me note kar liya gaya. Aise words se hamare chefs ka dil khush ho jaata hai. Aapko special loyalty points credit kiye gaye hain!';
      showToast('⭐ Chef Feedback Logged! Loyalty points credited.', 'success');
    } else if (q.includes('bad') || q.includes('wrong') || q.includes('problem') || q.includes('complaint') || q.includes('issue')) {
      reply = 'Hum bahut sorry hain agar koi problem hui! Aapki concern seriously lete hain. Iska ticket raise kar diya gaya hai aur QA manager review karenge. 15 minute me response milega.';
      showToast('⚠️ Complaint escalated to QA Manager.', 'error');
    } else if (q.includes('time') || q.includes('kitna') || q.includes('ready') || q.includes('deliver')) {
      reply = 'Aapka order approx 25–35 minutes me ready hoga. Real-time tracking app me available hai. Current station pe chef full speed pe hai!';
    } else {
      reply = `Ji bilkul! Main ${currentCam.chefName} bol raha/rahi hoon — ${currentCam.station} se. Mujhse directly hygiene, ingredients, health benefits, allergies ya feedback ke baare me poochh sakte hain!`;
    }

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setConversationLogs(prev => [
      ...prev,
      { id: Date.now(), sender: 'user', time, text: query },
      { id: Date.now() + 1, sender: 'chef', time, text: reply }
    ]);
    speakAsChef(reply);

    // Open drawer to chat tab to show response
    setDrawerTab('chat');
    setIsDrawerOpen(true);
  };

  // Auto-scroll chat
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [conversationLogs]);

  // ──────────────────────────────────────────────
  // SPEECH RECOGNITION
  // ──────────────────────────────────────────────
  const toggleVoiceIntercom = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast('Voice not supported in this browser. Please type in chat drawer.', 'error');
      setDrawerTab('chat');
      setIsDrawerOpen(true);
      return;
    }
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-IN';
    recognition.onstart = () => {
      setIsListening(true);
      setDrawerTab('chat');
      setIsDrawerOpen(true);
      showToast('🎙️ Listening... Ask about hygiene, ingredients or food safety!', 'info');
    };
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setIsListening(false);
      processVoiceQuery(transcript);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  // ──────────────────────────────────────────────
  // LASER HYGIENE SCAN
  // ──────────────────────────────────────────────
  const triggerLaserScan = () => {
    if (isScanning) return;
    setIsScanning(true);
    setScanProgress(0);
    setSelectedPin(null);
    setAuditLog(null);
    let progress = 0;
    const interval = setInterval(() => {
      progress += 4;
      setScanProgress(Math.min(progress, 100));
      if (progress >= 100) {
        clearInterval(interval);
        setIsScanning(false);
        setAuditLog({
          time: new Date().toLocaleTimeString(),
          sterility: '99.88% (Class 100 Certified)',
          oilPurity: '14.1% TPM — Grade A Fresh Oil',
          uvcStatus: 'Active 254nm Barrier — Zero Pathogen',
          microbialCount: '<10 CFU/cm² (Hospital Grade)',
          staffHygiene: 'Pass — Double-Gloved & N95 Verified',
          foodSafetyScore: '100/100 — SAFE ✅'
        });
        showToast('🛡️ ISO-22000 Scan Complete: Kitchen Verified 100% SAFE!', 'success');
        speakAsChef('Live laser scan complete. All stations, surfaces and cooking parameters are 100% sterile and safe for your meal.');
      }
    }, 50);
  };

  if (!isOpen) return null;

  // Heading compass direction helper
  const getCompassDirection = (deg) => {
    const d = (deg % 360 + 360) % 360;
    if (d >= 337.5 || d < 22.5) return 'N (0°)';
    if (d >= 22.5 && d < 67.5) return 'NE (45°)';
    if (d >= 67.5 && d < 112.5) return 'E (90°)';
    if (d >= 112.5 && d < 157.5) return 'SE (135°)';
    if (d >= 157.5 && d < 202.5) return 'S (180°)';
    if (d >= 202.5 && d < 247.5) return 'SW (225°)';
    if (d >= 247.5 && d < 292.5) return 'W (270°)';
    return 'NW (315°)';
  };

  // ──────────────────────────────────────────────
  // RENDER: TRUE FULLSCREEN EDGE-TO-EDGE 360° CAM
  // ──────────────────────────────────────────────
  return (
    <div
      ref={modalRootRef}
      className="kitchen-cam-fullscreen-modal"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        margin: 0,
        padding: 0,
        overflow: 'hidden',
        background: '#02040a',
        zIndex: 99999,
        display: 'flex',
        flexDirection: 'column',
        userSelect: 'none'
      }}
    >
      {/* ═══════════════════════════════════════════════════
          EDGE-TO-EDGE 360° VIEWPORT (WIDTH: 100vw, HEIGHT: 100vh)
          User can click & drag anywhere across the entire screen!
      ═══════════════════════════════════════════════════ */}
      <div
        ref={containerRef}
        onMouseDown={handlePointerDown}
        onMouseMove={(e) => { handlePointerMove(e); handleMouseMoveParallax(e); }}
        onMouseUp={handlePointerUp}
        onMouseLeave={handlePointerUp}
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100vw',
          height: '100vh',
          overflow: 'hidden',
          cursor: isDragging ? 'grabbing' : 'grab',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          touchAction: 'none',
          zIndex: 1
        }}
      >
        {/* Continuous 360° Equirectangular Panoramic Canvas */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            width: '100vw',
            height: '100vh',
            transform: `scale(${zoomLevel}) rotateX(${pitch * 0.22}deg)`,
            transformOrigin: '50% 50%',
            transition: isDragging ? 'none' : 'transform 0.15s ease-out',
            overflow: 'hidden',
            willChange: 'transform',
            pointerEvents: 'none'
          }}
        >
          {/* Seamless Panoramic Repeating Background */}
          <div
            style={{
              position: 'absolute',
              inset: '-10%',
              width: '120vw',
              height: '120vh',
              backgroundImage: `url(${currentCam.image})`,
              backgroundSize: 'calc(360vw) 100%',
              backgroundRepeat: 'repeat-x',
              backgroundPosition: `calc(${-heading}vw) center`,
              transform: `translateY(${pitch * 4}px)`,
              transition: isDragging ? 'filter 0.3s' : 'filter 0.3s, transform 0.1s ease-out',
              filter:
                visionMode === 'thermal'
                  ? 'brightness(0.7) saturate(3) hue-rotate(180deg) contrast(1.6) sepia(0.5)'
                  : visionMode === 'uvc'
                    ? 'brightness(0.55) saturate(0.3) hue-rotate(215deg) contrast(1.4) blur(0.3px)'
                    : 'brightness(0.92) saturate(1.15) contrast(1.06)',
              willChange: 'background-position'
            }}
          />
        </div>

        {/* Immersive Camera Fisheye Vignette */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 3,
            background: visionMode === 'thermal'
              ? 'radial-gradient(ellipse at center, transparent 40%, rgba(30,0,0,0.82) 100%)'
              : visionMode === 'uvc'
                ? 'radial-gradient(ellipse at center, transparent 42%, rgba(0,10,35,0.85) 100%)'
                : 'radial-gradient(ellipse at center, transparent 48%, rgba(2,4,10,0.78) 100%)'
          }}
        />

        {/* ── THERMAL FLIR Vision Mode Overlay ── */}
        {visionMode === 'thermal' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              zIndex: 4,
              background:
                'radial-gradient(ellipse 55% 45% at 24% 52%, rgba(255,80,0,0.55) 0%, transparent 70%), ' +
                'radial-gradient(ellipse 30% 35% at 58% 48%, rgba(255,160,0,0.45) 0%, transparent 65%), ' +
                'radial-gradient(ellipse 20% 22% at 80% 38%, rgba(255,200,0,0.35) 0%, transparent 60%), ' +
                'linear-gradient(180deg, rgba(20,0,0,0.45) 0%, rgba(80,10,0,0.25) 100%)',
              mixBlendMode: 'screen',
              animation: 'thermalShimmer 3s ease-in-out infinite alternate'
            }}
          />
        )}

        {/* ── UV-C Sterilization Vision Mode Overlay ── */}
        {visionMode === 'uvc' && (
          <>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                zIndex: 4,
                background:
                  'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(0,120,255,0.20) 0%, transparent 80%), ' +
                  'radial-gradient(ellipse 35% 30% at 20% 40%, rgba(100,180,255,0.35) 0%, transparent 60%), ' +
                  'radial-gradient(ellipse 25% 25% at 78% 60%, rgba(0,200,255,0.3) 0%, transparent 55%), ' +
                  'linear-gradient(180deg, rgba(0,0,40,0.5) 0%, rgba(0,0,20,0.3) 100%)',
                mixBlendMode: 'screen',
                animation: 'uvcPulse 2.5s ease-in-out infinite alternate'
              }}
            />
            {/* Scanlines grid */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                zIndex: 5,
                backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,150,255,0.05) 3px, rgba(0,150,255,0.05) 4px)',
                animation: 'scanlines 8s linear infinite'
              }}
            />
            {/* UV-C Active Sterilization Particle Points */}
            {[...Array(14)].map((_, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: `${8 + (i * 7) % 86}%`,
                  top: `${12 + (i * 11) % 76}%`,
                  width: `${4 + (i % 4)}px`,
                  height: `${4 + (i % 4)}px`,
                  borderRadius: '50%',
                  background: '#60a5fa',
                  boxShadow: '0 0 10px #60a5fa, 0 0 20px #3b82f6',
                  opacity: 0.8,
                  pointerEvents: 'none',
                  zIndex: 6,
                  animation: `uvDot ${1.4 + (i % 3) * 0.4}s ease-in-out ${i * 0.15}s infinite alternate`
                }}
              />
            ))}
          </>
        )}

        {/* ── LASER HYGIENE SCAN BEAM ── */}
        {isScanning && (
          <div
            style={{
              position: 'absolute',
              top: `${scanProgress}%`,
              left: 0,
              right: 0,
              height: '3px',
              background: 'linear-gradient(90deg, transparent, #10b981, #00ff88, #10b981, transparent)',
              boxShadow: '0 0 25px #10b981, 0 0 50px #10b981',
              zIndex: 15,
              transition: 'top 0.05s linear'
            }}
          >
            <div
              style={{
                position: 'absolute',
                right: 24,
                top: -26,
                background: 'rgba(16,185,129,0.96)',
                backdropFilter: 'blur(8px)',
                color: '#fff',
                padding: '3px 12px',
                borderRadius: '6px',
                fontSize: '0.72rem',
                fontWeight: 900,
                letterSpacing: '0.04em'
              }}
            >
              ⚡ LASER HYGIENE SCAN: {scanProgress}%
            </div>
          </div>
        )}

        {/* ── INTERACTIVE 360° HYGIENE PINS (Anchored to true 360° azimuth) ── */}
        {currentCam.pins.map(pin => {
          const pinAzimuth = (pin.x / 100) * 360;
          let relAngle = (pinAzimuth - heading) % 360;
          if (relAngle > 180) relAngle -= 360;
          if (relAngle < -180) relAngle += 360;

          // Screen horizontal position based on 100° FOV
          const screenX = 50 + relAngle;
          const isVisible = screenX >= 4 && screenX <= 96;

          if (!isVisible) return null;

          return (
            <div
              key={pin.id}
              style={{
                position: 'absolute',
                left: `${screenX}%`,
                top: `${pin.y + pitch * 0.5}%`,
                transform: 'translate(-50%, -50%)',
                zIndex: 10,
                cursor: 'pointer'
              }}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedPin(selectedPin?.id === pin.id ? null : pin);
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: selectedPin?.id === pin.id ? 'rgba(16,185,129,0.95)' : 'rgba(6,10,22,0.88)',
                  backdropFilter: 'blur(10px)',
                  border: `1px solid ${selectedPin?.id === pin.id ? '#10b981' : 'rgba(16,185,129,0.6)'}`,
                  borderRadius: '999px',
                  padding: '5px 12px',
                  color: '#fff',
                  boxShadow: '0 6px 20px rgba(0,0,0,0.85), 0 0 16px rgba(16,185,129,0.3)',
                  animation: 'pulse 2.2s infinite',
                  transition: 'transform 0.15s ease, background 0.2s',
                  fontSize: '0.74rem',
                  fontWeight: 800
                }}
              >
                <ShieldCheck size={14} color={selectedPin?.id === pin.id ? '#fff' : '#10b981'} />
                <span>{pin.icon} {pin.title.split(' ').slice(0, 3).join(' ')}</span>
              </div>
            </div>
          );
        })}

        {/* Pin Details Dialog Popup */}
        {selectedPin && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              background: 'rgba(6,10,22,0.96)',
              backdropFilter: 'blur(20px)',
              border: '1px solid #10b981',
              borderRadius: '18px',
              padding: '20px 24px',
              color: '#fff',
              maxWidth: '400px',
              width: '90%',
              boxShadow: '0 30px 80px rgba(0,0,0,0.98), 0 0 35px rgba(16,185,129,0.3)',
              zIndex: 30,
              animation: 'fadeIn 0.2s ease'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{ fontWeight: 900, color: '#10b981', fontSize: '0.94rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={18} /> {selectedPin.title}
              </div>
              <button
                onClick={() => setSelectedPin(null)}
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: 'none',
                  borderRadius: '50%',
                  width: 28,
                  height: 28,
                  color: '#fff',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <X size={15} />
              </button>
            </div>
            <div style={{ fontSize: '0.74rem', color: '#60a5fa', fontWeight: 800, marginBottom: '8px' }}>
              STATUS: {selectedPin.status}
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
              {selectedPin.detail}
            </p>
            <div style={{ marginTop: '12px', fontSize: '0.72rem', color: '#10b981', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '5px' }}>
              <CheckCircle2 size={13} /> LIVE ISO-22000 AUDIT PROTOCOL VERIFIED
            </div>
          </div>
        )}

        {/* ISO 22000 Audit Log Popup */}
        {auditLog && (
          <div
            style={{
              position: 'absolute',
              top: '80px',
              left: '20px',
              background: 'rgba(6,10,22,0.96)',
              backdropFilter: 'blur(20px)',
              border: '1px solid #10b981',
              borderRadius: '16px',
              padding: '16px 20px',
              color: '#fff',
              maxWidth: '340px',
              width: '92%',
              boxShadow: '0 25px 60px rgba(0,0,0,0.95), 0 0 30px rgba(16,185,129,0.25)',
              zIndex: 35,
              animation: 'fadeIn 0.25s ease'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{ fontWeight: 900, color: '#10b981', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ShieldCheck size={16} /> ISO 22000 AUDIT REPORT
              </div>
              <button
                onClick={() => setAuditLog(null)}
                style={{ background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer', padding: 0 }}
              >
                <X size={15} />
              </button>
            </div>
            {[
              ['Cleanroom Sterility', auditLog.sterility, '#10b981'],
              ['Oil Quality (TPM)', auditLog.oilPurity, '#f59e0b'],
              ['UV-C Disinfection', auditLog.uvcStatus, '#60a5fa'],
              ['Surface Microbial', auditLog.microbialCount, '#10b981'],
              ['Staff Mask & Gloves', auditLog.staffHygiene, '#10b981'],
              ['Overall Safety Score', auditLog.foodSafetyScore, '#10b981'],
            ].map(([label, val, col]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px', fontSize: '0.74rem' }}>
                <span style={{ color: 'var(--text-muted)', fontWeight: 600, flexShrink: 0, marginRight: 8 }}>{label}:</span>
                <span style={{ color: col, fontWeight: 800, textAlign: 'right' }}>{val}</span>
              </div>
            ))}
            <div style={{ marginTop: '10px', fontSize: '0.70rem', color: '#10b981', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '5px' }}>
              <CheckCircle2 size={13} /> VERIFIED AT {auditLog.time}
            </div>
          </div>
        )}

        {/* Floating Pan Step Arrows on Left & Right Screen Edges */}
        <button
          onClick={(e) => { e.stopPropagation(); panStep(-1); }}
          style={{
            position: 'absolute',
            left: 16,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: 'rgba(6,10,22,0.85)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.18)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 20,
            boxShadow: '0 6px 20px rgba(0,0,0,0.7)',
            transition: 'all 0.2s'
          }}
          title="Pan Left 45°"
        >
          <ChevronLeft size={24} />
        </button>

        <button
          onClick={(e) => { e.stopPropagation(); panStep(1); }}
          style={{
            position: 'absolute',
            right: 16,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: 'rgba(6,10,22,0.85)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.18)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 20,
            boxShadow: '0 6px 20px rgba(0,0,0,0.7)',
            transition: 'all 0.2s'
          }}
          title="Pan Right 45°"
        >
          <ChevronRight size={24} />
        </button>
      </div>

      {/* ═══════════════════════════════════════════════════
          FLOATING TOP HEADER HUD (Translucent Glass Bar)
      ═══════════════════════════════════════════════════ */}
      <header
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          padding: '10px 16px',
          background: 'linear-gradient(180deg, rgba(3,6,15,0.92) 0%, rgba(3,6,15,0.7) 70%, transparent 100%)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Live status badge + Kitchen Name */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(239,68,68,0.20)',
              border: '1px solid rgba(239,68,68,0.6)',
              color: '#ef4444',
              padding: '4px 10px',
              borderRadius: '999px',
              fontSize: '0.72rem',
              fontWeight: 900,
              letterSpacing: '0.04em',
              flexShrink: 0
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#ef4444', animation: 'pulse 1.2s infinite', display: 'block' }} />
            LIVE 360°
          </div>

          <div style={{ minWidth: 0 }}>
            <h2 style={{ fontSize: '0.94rem', fontWeight: 900, color: '#fff', display: 'flex', alignItems: 'center', gap: '6px', margin: 0 }}>
              <ChefHat size={16} color="var(--primary)" />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{kitchenName}</span>
            </h2>
            <div style={{ fontSize: '0.68rem', color: '#10b981', fontWeight: 700, marginTop: '1px' }}>
              ● {currentCam.chefInfo}
            </div>
          </div>
        </div>

        {/* Center: Camera Station Switcher Tabs */}
        <div
          className="cam-stations-bar"
          style={{
            display: 'flex',
            gap: '6px',
            overflowX: 'auto',
            padding: '2px 4px',
            borderRadius: '999px',
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)'
          }}
        >
          {cameras.map(cam => (
            <button
              key={cam.id}
              onClick={() => {
                setActiveCam(cam.id);
                setSelectedPin(null);
                setAuditLog(null);
                setHeading(45);
                setPitch(0);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 12px',
                borderRadius: '999px',
                background: activeCam === cam.id
                  ? 'linear-gradient(135deg, rgba(255,77,46,0.4), rgba(139,92,246,0.4))'
                  : 'transparent',
                border: activeCam === cam.id ? '1px solid var(--primary)' : '1px solid transparent',
                color: activeCam === cam.id ? '#fff' : 'var(--text-dim)',
                cursor: 'pointer',
                fontSize: '0.74rem',
                fontWeight: 800,
                whiteSpace: 'nowrap',
                transition: 'all 0.2s ease'
              }}
            >
              <Camera size={13} color={activeCam === cam.id ? 'var(--primary)' : 'var(--text-dim)'} />
              {cam.station}
            </button>
          ))}
        </div>

        {/* Right: Actions, Fullscreen, and Prominent Exit Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          {/* Laser Scan */}
          <button
            onClick={triggerLaserScan}
            disabled={isScanning}
            style={{
              background: isScanning ? 'rgba(16,185,129,0.25)' : 'linear-gradient(135deg, #10b981, #059669)',
              color: '#fff',
              border: isScanning ? '1px solid #10b981' : 'none',
              padding: '6px 12px',
              borderRadius: '999px',
              fontSize: '0.72rem',
              fontWeight: 900,
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              cursor: isScanning ? 'default' : 'pointer',
              boxShadow: isScanning ? 'none' : '0 0 16px rgba(16,185,129,0.4)'
            }}
          >
            <Scan size={13} />
            <span className="hud-btn-text">{isScanning ? `${scanProgress}%` : 'Hygiene Scan'}</span>
          </button>

          {/* Voice Intercom */}
          <button
            onClick={toggleVoiceIntercom}
            style={{
              background: isListening ? '#ef4444' : 'linear-gradient(135deg, #8b5cf6, #3b82f6)',
              color: '#fff',
              border: 'none',
              padding: '6px 12px',
              borderRadius: '999px',
              fontSize: '0.72rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              cursor: 'pointer',
              animation: isListening ? 'pulse 0.8s infinite' : 'none'
            }}
          >
            {isListening ? <MicOff size={13} /> : <Mic size={13} />}
            <span className="hud-btn-text">{isListening ? 'Listening…' : 'Speak to Chef'}</span>
          </button>

          {/* Vision Modes */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '2px',
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '999px',
              padding: '2px'
            }}
          >
            {[
              { id: 'normal', label: 'HD', emoji: '📷', color: '#fff' },
              { id: 'thermal', label: 'FLIR', emoji: '🔥', color: '#f97316' },
              { id: 'uvc', label: 'UV-C', emoji: '🛡️', color: '#60a5fa' }
            ].map(mode => (
              <button
                key={mode.id}
                onClick={() => setVisionMode(mode.id)}
                style={{
                  padding: '3px 8px',
                  borderRadius: '999px',
                  background: visionMode === mode.id ? 'rgba(255,255,255,0.2)' : 'transparent',
                  border: visionMode === mode.id ? `1px solid ${mode.color}` : '1px solid transparent',
                  color: visionMode === mode.id ? mode.color : 'var(--text-dim)',
                  fontSize: '0.68rem',
                  fontWeight: 800,
                  cursor: 'pointer'
                }}
                title={`${mode.label} Vision`}
              >
                {mode.emoji} {mode.label}
              </button>
            ))}
          </div>

          {/* Audio Sound Toggle */}
          <button
            onClick={() => setIsAudioOn(v => !v)}
            style={{
              background: isAudioOn ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.06)',
              border: isAudioOn ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.12)',
              color: isAudioOn ? '#10b981' : 'var(--text-dim)',
              width: 32,
              height: 32,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
            title={isAudioOn ? 'Mute Kitchen Audio' : 'Play Kitchen Audio'}
          >
            {isAudioOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>

          {/* Auto Pan Toggle */}
          <button
            onClick={toggleAutoPan}
            style={{
              background: isAutoPanning ? 'rgba(251,191,36,0.2)' : 'rgba(255,255,255,0.06)',
              border: isAutoPanning ? '1px solid #fbbf24' : '1px solid rgba(255,255,255,0.12)',
              color: isAutoPanning ? '#fbbf24' : 'var(--text-dim)',
              width: 32,
              height: 32,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
            title={isAutoPanning ? 'Pause Auto-Pan 360°' : 'Start Auto-Pan 360°'}
          >
            <Compass size={14} className={isAutoPanning ? 'spin-anim' : ''} />
          </button>

          {/* Gyroscope Sensor Toggle */}
          <button
            onClick={requestGyroPermission}
            style={{
              background: isGyroActive ? 'rgba(139,92,246,0.2)' : 'rgba(255,255,255,0.06)',
              border: isGyroActive ? '1px solid #8b5cf6' : '1px solid rgba(255,255,255,0.12)',
              color: isGyroActive ? '#c4b5fd' : 'var(--text-dim)',
              padding: '4px 9px',
              borderRadius: '999px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.68rem',
              fontWeight: 800,
              cursor: 'pointer'
            }}
            title="360° Gyroscope Sensor"
          >
            📱 <span className="hud-btn-text">Gyro</span>
          </button>

          {/* Station Hygiene & Info Modal Toggle */}
          <button
            onClick={() => setIsInfoOpen(v => !v)}
            style={{
              background: isInfoOpen ? 'rgba(16,185,129,0.25)' : 'rgba(255,255,255,0.06)',
              border: isInfoOpen ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.12)',
              color: isInfoOpen ? '#10b981' : 'var(--text-dim)',
              width: 32,
              height: 32,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
            title="Hygiene Specifications & Facts"
          >
            <Info size={14} />
          </button>

          {/* Hot Counter Dishes & Chef Chat Drawer Toggle */}
          <button
            onClick={() => setIsDrawerOpen(v => !v)}
            style={{
              background: isDrawerOpen ? 'rgba(255,77,46,0.25)' : 'rgba(255,255,255,0.06)',
              border: isDrawerOpen ? '1px solid var(--primary)' : '1px solid rgba(255,255,255,0.12)',
              color: isDrawerOpen ? 'var(--primary)' : 'var(--text-dim)',
              padding: '5px 11px',
              borderRadius: '999px',
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '0.72rem',
              fontWeight: 800,
              cursor: 'pointer',
              position: 'relative'
            }}
          >
            <ShoppingBag size={13} />
            <span className="hud-btn-text">Hot Dishes & Chat</span>
            {relatedFoods.length > 0 && (
              <span
                style={{
                  background: 'var(--primary)',
                  color: '#fff',
                  fontSize: '0.62rem',
                  fontWeight: 900,
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {relatedFoods.length}
              </span>
            )}
          </button>

          {/* ═══════════════════════════════════════════════════
              CLEARLY VISIBLE FULLSCREEN TOGGLE BUTTON
          ═══════════════════════════════════════════════════ */}
          <button
            onClick={toggleFullscreen}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.25)',
              color: '#fff',
              padding: '5px 11px',
              borderRadius: '999px',
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '0.72rem',
              fontWeight: 800,
              cursor: 'pointer',
              transition: 'background 0.2s'
            }}
            title={isFullscreen ? 'Exit Fullscreen (F)' : 'Enter Fullscreen (F)'}
          >
            {isFullscreen ? <Minimize2 size={14} color="#10b981" /> : <Maximize2 size={14} color="#60a5fa" />}
            <span className="hud-btn-text">{isFullscreen ? 'Windowed' : 'Fullscreen'}</span>
          </button>

          {/* ═══════════════════════════════════════════════════
              PROMINENT EXIT / CLOSE BUTTON (Clearly Visible)
          ═══════════════════════════════════════════════════ */}
          <button
            onClick={onClose}
            className="cam-exit-btn"
            style={{
              background: 'rgba(239, 68, 68, 0.25)',
              border: '1px solid rgba(239, 68, 68, 0.7)',
              color: '#fff',
              padding: '5px 12px',
              borderRadius: '999px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.76rem',
              fontWeight: 900,
              cursor: 'pointer',
              boxShadow: '0 0 14px rgba(239,68,68,0.3)',
              transition: 'all 0.2s ease'
            }}
            title="Exit 360° Kitchen View (Esc)"
          >
            <X size={16} color="#ef4444" />
            <span>EXIT</span>
          </button>
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════
          FLOATING BOTTOM HUD (Angle Presets, Scrubber, Zoom, Telemetry)
      ═══════════════════════════════════════════════════ */}
      <footer
        style={{
          position: 'absolute',
          bottom: 18,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 40,
          background: 'rgba(4,8,18,0.90)',
          backdropFilter: 'blur(18px)',
          border: '1px solid rgba(255,255,255,0.14)',
          borderRadius: '999px',
          padding: '6px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          color: '#fff',
          boxShadow: '0 12px 40px rgba(0,0,0,0.85), 0 0 24px rgba(139,92,246,0.15)',
          maxWidth: 'calc(100vw - 32px)',
          overflowX: 'auto'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Dynamic Compass Angle Indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#c4b5fd', fontSize: '0.74rem', fontWeight: 800, whiteSpace: 'nowrap' }}>
          <Compass size={16} color="#a78bfa" style={{ transform: `rotate(${-heading}deg)`, transition: 'transform 0.1s linear' }} />
          <span>{getCompassDirection(heading)}</span>
        </div>

        <div style={{ width: 1, height: 16, background: 'rgba(255,255,255,0.15)' }} />

        {/* Quick Angle Presets */}
        <div style={{ display: 'flex', gap: '4px', whiteSpace: 'nowrap' }}>
          {[
            { label: 'Stove 0°', deg: 0 },
            { label: 'Prep 90°', deg: 90 },
            { label: 'Pack 180°', deg: 180 },
            { label: 'Clean 270°', deg: 270 }
          ].map(station => (
            <button
              key={station.label}
              onClick={() => jumpToAngle(station.deg)}
              style={{
                background: Math.abs(heading - station.deg) < 25 ? 'rgba(139,92,246,0.4)' : 'rgba(255,255,255,0.06)',
                border: Math.abs(heading - station.deg) < 25 ? '1px solid #8b5cf6' : '1px solid rgba(255,255,255,0.08)',
                color: Math.abs(heading - station.deg) < 25 ? '#fff' : 'var(--text-dim)',
                padding: '3px 8px',
                borderRadius: '6px',
                fontSize: '0.67rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              {station.label}
            </button>
          ))}
        </div>

        <div style={{ width: 1, height: 16, background: 'rgba(255,255,255,0.15)' }} />

        {/* 360° Scrub Slider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input
            type="range"
            min={0}
            max={360}
            value={Math.round(heading)}
            onChange={(e) => {
              lastMotionTimeRef.current = Date.now();
              setHeading(Number(e.target.value));
            }}
            style={{
              width: 100,
              accentColor: 'var(--primary)',
              cursor: 'pointer'
            }}
            title="360° Scrub Slider"
          />
        </div>

        <div style={{ width: 1, height: 16, background: 'rgba(255,255,255,0.15)' }} />

        {/* Zoom Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
          <button
            onClick={() => setZoomLevel(z => Math.max(1, z - 0.15))}
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: 'none',
              borderRadius: '4px',
              color: '#fff',
              padding: '3px 6px',
              cursor: 'pointer'
            }}
            title="Zoom Out (-)"
          >
            <ZoomOut size={13} />
          </button>
          <span style={{ fontSize: '0.68rem', fontFamily: 'monospace', color: '#c4b5fd', minWidth: '32px', textAlign: 'center' }}>
            {zoomLevel.toFixed(1)}x
          </span>
          <button
            onClick={() => setZoomLevel(z => Math.min(2.5, z + 0.15))}
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: 'none',
              borderRadius: '4px',
              color: '#fff',
              padding: '3px 6px',
              cursor: 'pointer'
            }}
            title="Zoom In (+)"
          >
            <ZoomIn size={13} />
          </button>
        </div>

        {/* Telemetry pill */}
        <div className="hud-telemetry-text" style={{ color: 'var(--text-dim)', fontSize: '0.68rem', whiteSpace: 'nowrap' }}>
          {fps}fps • 4K HD • {currentCam.temperature} • Air: {currentCam.airQuality}
        </div>
      </footer>

      {/* ═══════════════════════════════════════════════════
          FLOATING COLLAPSIBLE SIDE DRAWER
          (Order Counter Dishes & Voice Intercom Chat)
      ═══════════════════════════════════════════════════ */}
      {isDrawerOpen && (
        <aside
          style={{
            position: 'absolute',
            top: 70,
            right: 18,
            bottom: 20,
            width: 'min(380px, calc(100vw - 36px))',
            background: 'rgba(5,9,20,0.94)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '20px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.95), 0 0 30px rgba(139,92,246,0.15)',
            zIndex: 45,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            animation: 'fadeIn 0.25s ease'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Drawer Top Navigation Tabs */}
          <div
            style={{
              padding: '10px 14px',
              background: 'rgba(255,255,255,0.03)',
              borderBottom: '1px solid rgba(255,255,255,0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                onClick={() => setDrawerTab('dishes')}
                style={{
                  background: drawerTab === 'dishes' ? 'rgba(255,77,46,0.25)' : 'transparent',
                  border: drawerTab === 'dishes' ? '1px solid var(--primary)' : '1px solid transparent',
                  color: drawerTab === 'dishes' ? '#fff' : 'var(--text-dim)',
                  padding: '4px 12px',
                  borderRadius: '999px',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <ShoppingBag size={13} />
                Hot Dishes ({relatedFoods.length})
              </button>
              <button
                onClick={() => setDrawerTab('chat')}
                style={{
                  background: drawerTab === 'chat' ? 'rgba(139,92,246,0.25)' : 'transparent',
                  border: drawerTab === 'chat' ? '1px solid #8b5cf6' : '1px solid transparent',
                  color: drawerTab === 'chat' ? '#c4b5fd' : 'var(--text-dim)',
                  padding: '4px 12px',
                  borderRadius: '999px',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <MessageSquare size={13} />
                Chef Chat
              </button>
            </div>

            <button
              onClick={() => setIsDrawerOpen(false)}
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: 'none',
                borderRadius: '50%',
                width: 26,
                height: 26,
                color: '#fff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              title="Close Drawer"
            >
              <X size={14} />
            </button>
          </div>

          {/* TAB 1: ORDER HOT COUNTER DISHES */}
          {drawerTab === 'dishes' && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '12px' }}>
              <div style={{ marginBottom: '10px' }}>
                <div style={{ fontSize: '0.70rem', color: 'var(--primary)', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  🔥 Prepared Live on Camera
                </div>
                <div style={{ fontSize: '0.88rem', fontWeight: 900, color: '#fff' }}>
                  Order While Watching
                </div>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', paddingRight: '4px' }}>
                {relatedFoods.length > 0 ? (
                  relatedFoods.map(dish => (
                    <div
                      key={dish.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: '12px',
                        padding: '8px'
                      }}
                    >
                      <FoodImage food={dish} alt={dish.name} style={{ width: 48, height: 48, borderRadius: '8px', objectFit: 'cover', flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '0.80rem', fontWeight: 800, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {dish.name}
                        </div>
                        <div style={{ fontSize: '0.66rem', color: '#10b981', fontWeight: 700, marginTop: '1px' }}>● Ready to pack</div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 900, color: 'var(--primary)' }}>₹{dish.price}</div>
                      </div>
                      <button
                        onClick={() => { addToCart(dish, 1); showToast(`${dish.name} added to cart!`, 'success'); }}
                        style={{
                          background: 'var(--primary)',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '7px 10px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '0.74rem',
                          fontWeight: 800
                        }}
                      >
                        <ShoppingBag size={13} /> Add
                      </button>
                    </div>
                  ))
                ) : (
                  <div style={{ textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.80rem', padding: '30px 10px' }}>
                    <Sparkles size={24} style={{ margin: '0 auto 8px', opacity: 0.4 }} />
                    Dishes coming up live on this station!
                  </div>
                )}
              </div>

              {/* Kitchen Hygiene Rating */}
              <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.08)', textAlign: 'center' }}>
                <div style={{ fontSize: '0.70rem', color: 'var(--text-dim)', fontWeight: 700, marginBottom: '6px' }}>
                  Rate this Kitchen's Cleanliness
                </div>
                <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      onClick={() => {
                        processVoiceQuery(`I give this kitchen ${star} stars for hygiene!`);
                        showToast(`⭐ ${star}/5 Hygiene Rating submitted!`, 'success');
                      }}
                      style={{
                        background: 'rgba(251,191,36,0.12)',
                        border: '1px solid rgba(251,191,36,0.3)',
                        borderRadius: '6px',
                        padding: '4px 8px',
                        cursor: 'pointer'
                      }}
                    >
                      ⭐
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CHEF VOICE INTERCOM CHAT */}
          {drawerTab === 'chat' && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              {/* Messages scroll area */}
              <div
                ref={chatScrollRef}
                style={{
                  flex: 1,
                  overflowY: 'auto',
                  padding: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}
              >
                {conversationLogs.map(log => (
                  <div key={log.id} style={{ display: 'flex', flexDirection: 'column', alignItems: log.sender === 'user' ? 'flex-end' : 'flex-start' }}>
                    <div
                      style={{
                        maxWidth: '85%',
                        background: log.sender === 'user'
                          ? 'linear-gradient(135deg, var(--primary), #8b5cf6)'
                          : 'rgba(16,185,129,0.14)',
                        border: log.sender === 'chef' ? '1px solid rgba(16,185,129,0.3)' : 'none',
                        borderRadius: log.sender === 'user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                        padding: '8px 12px',
                        fontSize: '0.76rem',
                        color: log.sender === 'user' ? '#fff' : '#d1fae5',
                        lineHeight: 1.45
                      }}
                    >
                      {log.sender === 'chef' && (
                        <div style={{ fontSize: '0.64rem', color: '#10b981', fontWeight: 900, marginBottom: '3px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                          <ChefHat size={11} /> {currentCam.chefName}
                        </div>
                      )}
                      {log.text}
                    </div>
                    <div style={{ fontSize: '0.62rem', color: 'var(--text-dim)', marginTop: '2px', padding: '0 4px' }}>
                      {log.time}
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Prompt Chips */}
              <div style={{ padding: '6px 12px', display: 'flex', flexWrap: 'wrap', gap: '4px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                {['Is it hygienic?', 'Allergy info?', 'Ingredients used?', 'Ready time?'].map(q => (
                  <button
                    key={q}
                    onClick={() => processVoiceQuery(q)}
                    style={{
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      color: 'var(--text-muted)',
                      borderRadius: '999px',
                      padding: '3px 8px',
                      fontSize: '0.66rem',
                      cursor: 'pointer',
                      fontWeight: 600
                    }}
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* Chat Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!chefNote.trim()) return;
                  processVoiceQuery(chefNote);
                  setChefNote('');
                }}
                style={{
                  padding: '10px 12px',
                  background: 'rgba(0,0,0,0.3)',
                  borderTop: '1px solid rgba(255,255,255,0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <input
                  type="text"
                  placeholder="Ask chef about food safety..."
                  value={chefNote}
                  onChange={(e) => setChefNote(e.target.value)}
                  style={{
                    flex: 1,
                    background: 'rgba(255,255,255,0.07)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: '999px',
                    padding: '7px 14px',
                    fontSize: '0.78rem',
                    color: '#fff',
                    outline: 'none'
                  }}
                />
                <button
                  type="submit"
                  disabled={!chefNote.trim()}
                  style={{
                    background: chefNote.trim() ? 'var(--primary)' : 'rgba(255,255,255,0.08)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '999px',
                    padding: '7px 12px',
                    cursor: chefNote.trim() ? 'pointer' : 'default'
                  }}
                >
                  <Send size={13} />
                </button>
              </form>
            </div>
          )}
        </aside>
      )}

      {/* ═══════════════════════════════════════════════════
          FLOATING COLLAPSIBLE HYGIENE & STATION INFO MODAL
      ═══════════════════════════════════════════════════ */}
      {isInfoOpen && (
        <div
          style={{
            position: 'absolute',
            top: 70,
            left: 20,
            maxWidth: '380px',
            width: 'calc(100vw - 40px)',
            background: 'rgba(5,9,20,0.95)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(16,185,129,0.4)',
            borderRadius: '20px',
            padding: '18px 20px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.95), 0 0 30px rgba(16,185,129,0.15)',
            zIndex: 48,
            animation: 'fadeIn 0.2s ease',
            color: '#fff'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <div style={{ fontSize: '0.86rem', color: '#10b981', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ShieldCheck size={16} /> {currentCam.station} Station Specs
            </div>
            <button
              onClick={() => setIsInfoOpen(false)}
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: 'none',
                borderRadius: '50%',
                width: 26,
                height: 26,
                color: '#fff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <X size={14} />
            </button>
          </div>

          <p style={{ fontSize: '0.80rem', color: 'var(--text-muted)', lineHeight: 1.55, margin: '0 0 12px 0' }}>
            {currentCam.description}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '14px' }}>
            {currentCam.facts.map((fact, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: 'rgba(16,185,129,0.12)',
                  border: '1px solid rgba(16,185,129,0.3)',
                  borderRadius: '999px',
                  padding: '3px 9px',
                  fontSize: '0.70rem',
                  color: '#10b981',
                  fontWeight: 700
                }}
              >
                <CheckCircle2 size={11} /> {fact}
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
            <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '10px', padding: '8px 10px' }}>
              <div style={{ fontSize: '0.66rem', color: '#f59e0b', fontWeight: 800 }}>TEMPERATURE</div>
              <div style={{ fontSize: '0.80rem', color: '#fff', fontWeight: 900, marginTop: '2px' }}>{currentCam.temperature}</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '10px', padding: '8px 10px' }}>
              <div style={{ fontSize: '0.66rem', color: '#10b981', fontWeight: 800 }}>AIR PURITY</div>
              <div style={{ fontSize: '0.80rem', color: '#fff', fontWeight: 900, marginTop: '2px' }}>{currentCam.airQuality}</div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════
          STYLES FOR ANIMATIONS & RESPONSIVE BREAKPOINTS
      ═══════════════════════════════════════════════════ */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.97) translateY(-4px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @keyframes spin-anim {
          to { transform: rotate(360deg); }
        }
        .spin-anim {
          animation: spin-anim 3s linear infinite;
        }
        @keyframes thermalShimmer {
          0% { opacity: 0.75; transform: scale(1); }
          100% { opacity: 1; transform: scale(1.015); }
        }
        @keyframes uvcPulse {
          0% { opacity: 0.65; }
          100% { opacity: 1; }
        }
        @keyframes uvDot {
          0% { transform: scale(0.8); opacity: 0.5; }
          100% { transform: scale(1.4); opacity: 0.95; }
        }
        @keyframes scanlines {
          0% { background-position-y: 0px; }
          100% { background-position-y: 100px; }
        }
        .cam-exit-btn:hover {
          background: #ef4444 !important;
          color: #fff !important;
          border-color: #ef4444 !important;
          transform: scale(1.05);
        }
        .cam-exit-btn:hover svg {
          color: #fff !important;
        }
        @media (max-width: 900px) {
          .cam-stations-bar {
            display: none !important;
          }
          .hud-telemetry-text {
            display: none !important;
          }
        }
        @media (max-width: 640px) {
          .hud-btn-text {
            display: none !important;
          }
        }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.22); }
      `}</style>
    </div>
  );
};
