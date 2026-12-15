import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Mic,
  MicOff,
  X,
  Sparkles,
  Search,
  ArrowRight,
  ShoppingBag,
  Volume2,
  VolumeX,
  Languages,
  RotateCcw,
  AlertCircle,
  Camera,
  MapPin,
  Tag,
  Flame,
  CheckCircle2,
  Plus,
  History,
  WifiOff
} from 'lucide-react';
import { searchFoodsCatalog } from '../services/foodSearchService';
import { getSafeFoodImageUrl, getNeutralFoodPlaceholder } from '../data/foodImageRegistry';

// ─────────────────────────────────────────────────────────────
// PHONETIC NORMALIZER — Indian food speech corrections
// ─────────────────────────────────────────────────────────────
const normalizeFoodVoiceQuery = (rawText) => {
  if (!rawText) return '';
  let text = rawText.toLowerCase().trim();

  text = text
    .replace(/\b(show me|show|find me|find|search for|search|get me|get|look for|dikhao|batao|lao|chahiye|dekhna hai|khaana|food|dishes|dish|menu|please|ek|do|teen|mujhe|humko|hume|add|order|karo|bhejo|mangwao|mangwa do|i want to eat|i want|give me|open|khana hai|mujhe chahiye|de do|lete hain|order karna hai)\\b/gi, ' ')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const fixes = [
    // Biryani variations — most important fix
    [/\bbriyani\b/gi, 'biryani'], [/\bbiriyani\b/gi, 'biryani'], [/\bbirayni\b/gi, 'biryani'],
    [/\bbirani\b/gi, 'biryani'], [/\bbiriyan\b/gi, 'biryani'], [/\bbiryan\b/gi, 'biryani'],
    [/\bbiryani\b/gi, 'biryani'], // normalize existing correct spelling too (no-op but safe)
    // Chicken
    [/\bchiken\b/gi, 'chicken'], [/\bchikn\b/gi, 'chicken'],
    // Paneer
    [/\bpanir\b/gi, 'paneer'], [/\bpanner\b/gi, 'paneer'], [/\bpanear\b/gi, 'paneer'],
    // Pizza, Burger, Noodles
    [/\bpizzza\b/gi, 'pizza'], [/\bpiza\b/gi, 'pizza'],
    [/\bburgar\b/gi, 'burger'], [/\bburgr\b/gi, 'burger'],
    [/\bmomo\b/gi, 'momos'], [/\bnoodels\b/gi, 'noodles'],
    // Indian food
    [/\btika\b/gi, 'tikka'], [/\btanduri\b/gi, 'tandoori'],
    [/\bdesert\b/gi, 'dessert'],
    [/\bmutton\b/gi, 'mutton'], // already correct but ensure
    [/\bhyderabadi\b/gi, 'hyderabadi'],
  ];
  for (const [pattern, rep] of fixes) text = text.replace(pattern, rep);
  return text.trim() || rawText.trim();
};

// ─────────────────────────────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────────────────────────────
export const VoiceAssistantModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { foods = [], addToCart, showToast } = useApp();

  // ── UI State (only for rendering) ──
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [assistantState, setAssistantState] = useState('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('Tap the microphone to speak your cravings.');
  const [manualText, setManualText] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('en-IN');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [matchedDish, setMatchedDish] = useState(null);
  const [actionDone, setActionDone] = useState(null);
  const [equalizerBars, setEqualizerBars] = useState([6, 6, 6, 6, 6, 6, 6]);

  // ── Stable Refs (never stale — these are the source of truth for logic) ──
  const recognitionRef = useRef(null);
  const isListeningIntentRef = useRef(false);
  const isExecutingRef = useRef(false);
  const autoExecTimerRef = useRef(null);
  const retryTimerRef = useRef(null);
  const equalizerIntervalRef = useRef(null);
  const soundEnabledRef = useRef(soundEnabled);
  const selectedLanguageRef = useRef(selectedLanguage);
  const foodsRef = useRef(foods);
  const latestSpeechRef = useRef(''); // CRITICAL FIX: Track latest speech for onend execution

  // KEY FIX: These refs always hold the LATEST function versions
  // This completely solves stale closure issues in SpeechRecognition callbacks
  const executeCommandRef = useRef(null);
  const startListeningRef = useRef(null);

  // Keep refs in sync with latest values
  useEffect(() => { soundEnabledRef.current = soundEnabled; }, [soundEnabled]);
  useEffect(() => { selectedLanguageRef.current = selectedLanguage; }, [selectedLanguage]);
  useEffect(() => { foodsRef.current = foods; }, [foods]);

  // ── Sound FX ──
  const playSoundEffect = useCallback((type) => {
    if (!soundEnabledRef.current) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      if (type === 'start') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(740, now + 0.14);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now); osc.stop(now + 0.25);
      } else if (type === 'success') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(587, now);
        osc.frequency.setValueAtTime(880, now + 0.09);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now); osc.stop(now + 0.36);
      } else if (type === 'error') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.setValueAtTime(240, now + 0.12);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now); osc.stop(now + 0.3);
      }
    } catch { /* ignore audio errors */ }
  }, []);

  // ── Text-to-Speech ──
  const speakFeedback = useCallback((text) => {
    if (!soundEnabledRef.current || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05; utterance.pitch = 1.02;
      const lang = selectedLanguageRef.current;
      const voice = window.speechSynthesis.getVoices().find(
        v => v.lang === lang || v.lang.includes(lang.split('-')[0]) || v.name.includes('India')
      );
      if (voice) utterance.voice = voice;
      utterance.lang = lang;
      window.speechSynthesis.speak(utterance);
    } catch { /* ignore tts errors */ }
  }, []);

  // ── Equalizer ──
  const startEqualizer = useCallback(() => {
    if (equalizerIntervalRef.current) clearInterval(equalizerIntervalRef.current);
    equalizerIntervalRef.current = setInterval(() => {
      setEqualizerBars([
        Math.floor(8 + Math.random() * 22), Math.floor(12 + Math.random() * 26),
        Math.floor(18 + Math.random() * 30), Math.floor(10 + Math.random() * 24),
        Math.floor(16 + Math.random() * 28), Math.floor(12 + Math.random() * 22),
        Math.floor(8 + Math.random() * 20)
      ]);
    }, 100);
  }, []);

  const stopEqualizer = useCallback(() => {
    if (equalizerIntervalRef.current) { clearInterval(equalizerIntervalRef.current); equalizerIntervalRef.current = null; }
    setEqualizerBars([4, 4, 4, 4, 4, 4, 4]);
  }, []);

  // ── Stop Listening ──
  const stopListening = useCallback(() => {
    isListeningIntentRef.current = false;
    if (retryTimerRef.current) { clearTimeout(retryTimerRef.current); retryTimerRef.current = null; }
    if (autoExecTimerRef.current) { clearTimeout(autoExecTimerRef.current); autoExecTimerRef.current = null; }
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch { /* ignore */ }
      recognitionRef.current = null;
    }
    stopEqualizer();
    setIsListening(false);
  }, [stopEqualizer]);

  // ── Food Matcher (Swiggy / Zomato Precision Search) ──
  const findBestFoodMatch = useCallback((query) => {
    const foodList = foodsRef.current;
    if (!query || !foodList.length) return null;
    const cleanQ = normalizeFoodVoiceQuery(query).toLowerCase();

    // 1. Direct name match
    const exact = foodList.find(f => f.name.toLowerCase() === cleanQ);
    if (exact) return exact;

    // 2. High-precision catalog search (strict archetype & protein match)
    const results = searchFoodsCatalog(foodList, cleanQ);
    if (results && results.length > 0) {
      return results[0];
    }

    return null;
  }, []); // no deps — uses foodsRef

  // ─────────────────────────────────────────────────────────────
  // EXECUTE COMMAND
  // CRITICAL: Does NOT depend on transcript/interimTranscript/manualText state.
  // Always receives the spoken text directly as a parameter.
  // This prevents ALL stale closure issues with SpeechRecognition callbacks.
  // ─────────────────────────────────────────────────────────────
  const executeCommand = useCallback((spokenText) => {
    const raw = (spokenText || '').trim();
    if (!raw || isExecutingRef.current) return;

    const text = raw.toLowerCase();
    isExecutingRef.current = true;
    stopListening();
    setAssistantState('processing');
    const isHindi = selectedLanguageRef.current === 'hi-IN';
    setFeedbackMessage(isHindi ? 'ऑर्डर समझ रहे हैं... ✨' : 'Understanding your request... ✨');

    setTimeout(() => {
      // Always reset isExecutingRef when done — no matter what happens
      const done = () => { isExecutingRef.current = false; };

      try {
        // ── ADD TO CART ──
        const isAddIntent =
          text.includes('add to cart') || text.includes('add in cart') ||
          text.includes('cart me dalo') || text.includes('cart mein dalo') ||
          text.includes('cart me add') || text.includes('order karo') ||
          text.includes('mangwa do') || text.includes('mangwao') ||
          text.includes('cart dal do') ||
          text.startsWith('add ') || text.startsWith('order ');

        if (isAddIntent) {
          const dishQ = text.replace(/\b(add to cart|add in cart|cart me dalo|cart mein dalo|cart me add|order karo|add|order|mangwa do|mangwao|cart dal do|please|mujhe|ek|do|1|2)\b/gi, ' ').trim();
          const match = findBestFoodMatch(dishQ) || findBestFoodMatch(raw);
          if (match) {
            addToCart(match, 1);
            setMatchedDish(match);
            setActionDone({ type: 'cart_added', food: match });
            setAssistantState('executed');
            playSoundEffect('success');
            const msg = isHindi ? `${match.name} कार्ट में जोड़ा! 🛒` : `Added ${match.name} to cart! 🛒`;
            setFeedbackMessage(msg);
            speakFeedback(isHindi ? `${match.name} कार्ट में जोड़ दिया` : `Added ${match.name} to cart!`);
            showToast(`🛒 Added: ${match.name}`, 'success');
            done(); return;
          }
        }

        // ── CART ──
        if (text.includes('open cart') || text.includes('show cart') || text.includes('view cart') ||
          text.includes('my cart') || text === 'cart' || text.includes('cart dikhao') ||
          text.includes('cart kholo') || text.includes('checkout') || text.includes('cart dekho')) {
          setAssistantState('executed'); playSoundEffect('success');
          setFeedbackMessage('Opening your Cart 🛒');
          speakFeedback(isHindi ? 'कार्ट खोल रहे हैं' : 'Opening cart!');
          showToast('Opening Cart...', 'info');
          setTimeout(() => { onClose(); navigate('/customer/cart'); }, 600);
          done(); return;
        }

        // ── TRACK ORDER ──
        if (text.includes('track') || text.includes('where is my food') || text.includes('order status') ||
          text.includes('delivery status') || text.includes('rider') || text.includes('khana kahan hai') ||
          text.includes('kahan pahuncha') || text.includes('track order') || text.includes('order track')) {
          setAssistantState('executed'); playSoundEffect('success');
          setFeedbackMessage('Opening Live GPS Rider Tracking 🛵');
          speakFeedback(isHindi ? 'लाइव ट्रैकिंग खोल रहे हैं' : 'Tracking your order!');
          showToast('Opening Live Tracking...', 'info');
          setTimeout(() => { onClose(); navigate('/customer/order-tracking'); }, 600);
          done(); return;
        }

        // ── ORDER HISTORY ──
        if (text.includes('order history') || text.includes('past orders') || text.includes('previous orders') ||
          text.includes('my orders') || text.includes('purane order') || text.includes('last order') ||
          text.includes('pichhle order') || text.includes('order list')) {
          setAssistantState('executed'); playSoundEffect('success');
          setFeedbackMessage('Opening Your Order History 📜');
          speakFeedback('Opening order history!');
          showToast('Opening Order History...', 'info');
          setTimeout(() => { onClose(); navigate('/customer/orders'); }, 600);
          done(); return;
        }

        // ── LIVE CAM ──
        if (text.includes('360') || text.includes('camera') || text.includes('live cam') ||
          text.includes('kitchen cam') || text.includes('hygiene') || text.includes('kitchen dekhna') ||
          text.includes('live kitchen') || text.includes('rasoi')) {
          setAssistantState('executed'); playSoundEffect('success');
          setFeedbackMessage('Launching 360° Live Kitchen Cam 📹');
          speakFeedback('Opening live kitchen camera!');
          showToast('Launching Live Kitchen Cam...', 'info');
          setTimeout(() => { onClose(); navigate('/customer/kitchen-cam'); }, 600);
          done(); return;
        }

        // ── OFFERS ──
        if (text.includes('offer') || text.includes('discount') || text.includes('coupon') ||
          text.includes('promo') || text.includes('deal') || text.includes('chhoot') ||
          text.includes('sasta') || text.includes('50 percent') || text.includes('cashback')) {
          setAssistantState('executed'); playSoundEffect('success');
          setFeedbackMessage('Opening Exclusive Offers 🏷️');
          speakFeedback('Showing discount offers!');
          showToast('Opening Offers...', 'info');
          setTimeout(() => { onClose(); navigate('/customer/offers'); }, 600);
          done(); return;
        }

        // ── AI GENIE ──
        if (text.includes('what should i eat') || text.includes('suggest food') || text.includes('recommend') ||
          text.includes('surprise me') || text.includes('ask genie') || text.includes('kya khaye') ||
          text.includes('bhookh lagi') || text.includes('bhukh lagi') || text.includes('ai genie') ||
          text.includes('genie') || text.includes('kya khana chahiye')) {
          setAssistantState('executed'); playSoundEffect('success');
          setFeedbackMessage('Launching AI Genie Meal Advisor ✨');
          speakFeedback('Opening AI Genie!');
          showToast('Opening AI Genie Advisor...', 'info');
          setTimeout(() => { onClose(); navigate('/customer/ai-genie'); }, 600);
          done(); return;
        }

        // ── VEG ONLY ──
        if (text.includes('veg food') || text.includes('pure veg') || text.includes('vegetarian') ||
          text.includes('shakahari') || text === 'veg' || text.includes('only veg')) {
          setAssistantState('executed'); playSoundEffect('success');
          setFeedbackMessage('Filtering Pure Vegetarian Dishes 🥗');
          speakFeedback('Showing vegetarian food!');
          showToast('Showing Pure Veg Dishes', 'success');
          setTimeout(() => { onClose(); navigate('/customer/explore?filter=veg'); }, 600);
          done(); return;
        }

        // ── KITCHENS ──
        if (text.includes('cloud kitchen') || text.includes('kitchens') ||
          text.includes('restaurants') || text.includes('top kitchens')) {
          setAssistantState('executed'); playSoundEffect('success');
          setFeedbackMessage('Showing Top Cloud Kitchens 🏢');
          speakFeedback('Opening cloud kitchens!');
          showToast('Opening Cloud Kitchens...', 'info');
          setTimeout(() => { onClose(); navigate('/customer/cloud-kitchens'); }, 600);
          done(); return;
        }

        // ── FAVORITES ──
        if (text.includes('favorites') || text.includes('favourite') || text.includes('saved') ||
          text.includes('pasandeeda') || text.includes('wishlist')) {
          setAssistantState('executed'); playSoundEffect('success');
          setFeedbackMessage('Opening Your Favourites ❤️');
          speakFeedback('Opening favourites!');
          showToast('Opening Favourites...', 'info');
          setTimeout(() => { onClose(); navigate('/customer/favorites'); }, 600);
          done(); return;
        }

        // ── PROFILE ──
        if (text.includes('profile') || text.includes('my account') || text.includes('account') ||
          text.includes('mera account') || text.includes('settings')) {
          setAssistantState('executed'); playSoundEffect('success');
          setFeedbackMessage('Opening Your Profile 👤');
          speakFeedback('Opening profile!');
          showToast('Opening Profile...', 'info');
          setTimeout(() => { onClose(); navigate('/customer/profile'); }, 600);
          done(); return;
        }

        // ── DEFAULT: FOOD SEARCH ──
        const searchQuery = normalizeFoodVoiceQuery(text) || text;
        const matched = findBestFoodMatch(searchQuery);
        if (matched) setMatchedDish(matched);

        setAssistantState('executed');
        playSoundEffect('success');
        const responseMsg = isHindi
          ? `"${searchQuery}" के लिए सर्च किया जा रहा है ✓`
          : `Showing top results for "${searchQuery}" ✓`;
        setFeedbackMessage(responseMsg);
        speakFeedback(isHindi ? `${searchQuery} के व्यंजन दिखाए जा रहे हैं` : `Showing ${searchQuery} dishes!`);
        showToast(`🎙️ Voice Search: ${searchQuery}`, 'success');
        setTimeout(() => {
          done();
          onClose();
          navigate(`/customer/explore?search=${encodeURIComponent(searchQuery)}`);
        }, 700);

      } catch (err) {
        console.error('[VA] Command execution error:', err);
        setAssistantState('idle');
        setFeedbackMessage('Something went wrong. Please try again.');
        done(); // ALWAYS reset even on unexpected errors
      }
    }, 300);
  }, [findBestFoodMatch, addToCart, playSoundEffect, speakFeedback, showToast, onClose, navigate, stopListening]);
  // ↑ NOTE: Does NOT depend on transcript/interimTranscript/manualText — no stale closure risk

  // ─────────────────────────────────────────────────────────────
  // START LISTENING
  // Uses executeCommandRef.current for callbacks — always latest version
  // ─────────────────────────────────────────────────────────────
  const startListening = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setAssistantState('unsupported');
      setFeedbackMessage('Voice recognition requires Chrome or Edge browser. Use text search below.');
      return;
    }

    // Clean abort any existing instance
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch { /* ignore */ }
      recognitionRef.current = null;
    }
    if (retryTimerRef.current) { clearTimeout(retryTimerRef.current); retryTimerRef.current = null; }
    if (autoExecTimerRef.current) { clearTimeout(autoExecTimerRef.current); autoExecTimerRef.current = null; }

    isListeningIntentRef.current = true;
    isExecutingRef.current = false; // ALWAYS reset on fresh start
    latestSpeechRef.current = ''; // Reset on fresh start

    setTranscript('');
    setInterimTranscript('');
    setMatchedDish(null);
    setActionDone(null);
    setIsListening(true);
    setAssistantState('listening');

    const isHindi = selectedLanguageRef.current === 'hi-IN';
    setFeedbackMessage(isHindi
      ? 'सुन रहे हैं... बोलिए! 🎙️'
      : 'Listening... Speak now! 🎙️'
    );
    playSoundEffect('start');
    startEqualizer();

    try {
      const rec = new SpeechRecognition();
      recognitionRef.current = rec;
      rec.continuous = true; // Changed to true to prevent silent auto-stops
      rec.interimResults = true;
      rec.lang = selectedLanguageRef.current;
      rec.maxAlternatives = 3; // more alternatives = better accuracy

      rec.onstart = () => {
        setIsListening(true);
        setAssistantState('listening');
      };

      rec.onresult = (event) => {
        if (isExecutingRef.current) return;

        const results = Array.from(event.results);
        let finalStr = '';
        let interimStr = '';
        for (const result of results) {
          if (result.isFinal) {
            // Pick best alternative (highest confidence)
            finalStr += result[0].transcript;
          } else {
            interimStr += result[0].transcript;
          }
        }

        const currentText = (finalStr || interimStr).trim();
        latestSpeechRef.current = currentText; // Track the latest text
        if (finalStr) setTranscript(finalStr);
        setInterimTranscript(interimStr);

        if (autoExecTimerRef.current) clearTimeout(autoExecTimerRef.current);

        const lastResult = results[results.length - 1];
        if (lastResult?.isFinal && currentText.length > 0) {
          // CRITICAL: Call via ref to always get latest executeCommand
          executeCommandRef.current?.(currentText);
        } else if (currentText.length > 2) {
          // Debounce for interim results
          const capturedText = currentText;
          autoExecTimerRef.current = setTimeout(() => {
            if (!isExecutingRef.current && capturedText.length > 2) {
              executeCommandRef.current?.(capturedText);
            }
          }, 1200);
        }
      };

      rec.onerror = (event) => {
        console.warn('[VA] SpeechRecognition error:', event.error);

        if (event.error === 'not-allowed' || event.error === 'service-not-allowed' || event.error === 'audio-capture') {
          isListeningIntentRef.current = false;
          setIsListening(false);
          stopEqualizer();
          setAssistantState('permission_denied');
          setFeedbackMessage('Microphone blocked. Click 🔒 in browser URL bar → set Microphone to Allow → tap Try Again.');
          playSoundEffect('error');

        } else if (event.error === 'no-speech') {
          // Stay in listening state — don't stop
          setFeedbackMessage(selectedLanguageRef.current === 'hi-IN'
            ? 'कोई आवाज़ नहीं... माइक के पास बोलें 🎙️'
            : 'No speech detected. Speak clearly near your microphone 🎙️'
          );

        } else if (event.error === 'network') {
          setAssistantState('network_error');
          setFeedbackMessage('Voice network error. Retrying in 2 seconds... 🔄');
          playSoundEffect('error');
          stopEqualizer();
          setIsListening(false);
          // Auto-retry after 2s
          if (isListeningIntentRef.current) {
            retryTimerRef.current = setTimeout(() => {
              if (isListeningIntentRef.current && !isExecutingRef.current) {
                startListeningRef.current?.();
              }
            }, 2000);
          }

        } else {
          console.warn('[VA] Unhandled error:', event.error);
          // For unknown errors, try to restart
          if (isListeningIntentRef.current && !isExecutingRef.current) {
            retryTimerRef.current = setTimeout(() => {
              startListeningRef.current?.();
            }, 1000);
          }
        }
      };

      // CRITICAL FIX: onend uses startListeningRef.current for restart
      // This avoids the stale rec reference bug entirely
      rec.onend = () => {
        // If the user spoke but the engine ended before the debounce fired, execute it!
        if (latestSpeechRef.current.trim().length > 1 && !isExecutingRef.current) {
          executeCommandRef.current?.(latestSpeechRef.current.trim());
          return;
        }

        if (isListeningIntentRef.current && !isExecutingRef.current) {
          // Restart after brief pause using the LATEST startListening via ref
          retryTimerRef.current = setTimeout(() => {
            if (isListeningIntentRef.current && !isExecutingRef.current) {
              startListeningRef.current?.();
            }
          }, 300);
        } else {
          setIsListening(false);
          stopEqualizer();
        }
      };

      rec.start();

    } catch (err) {
      console.error('[VA] Failed to start recognition:', err);
      setIsListening(false);
      stopEqualizer();
      isExecutingRef.current = false;
      setAssistantState('idle');
      setFeedbackMessage('Could not start microphone. Try the text search or tap a dish below.');
    }
  }, [playSoundEffect, startEqualizer, stopEqualizer]);
  // ↑ Does NOT depend on executeCommand — uses executeCommandRef.current instead

  // ── Keep function refs always up-to-date ──
  useEffect(() => { executeCommandRef.current = executeCommand; }, [executeCommand]);
  useEffect(() => { startListeningRef.current = startListening; }, [startListening]);

  // ── Modal Open/Close Effect ──
  useEffect(() => {
    if (!isOpen) {
      stopListening();
      setTranscript('');
      setInterimTranscript('');
      setMatchedDish(null);
      setActionDone(null);
      setAssistantState('idle');
      setFeedbackMessage('Tap the microphone to speak your cravings.');
      setManualText('');
      isExecutingRef.current = false;
      return;
    }

    // Small delay to ensure modal animation completes, then start listening
    // No requestMicPermission — SpeechRecognition handles its own permissions
    const timer = setTimeout(() => {
      startListeningRef.current?.();
    }, 250);

    return () => {
      clearTimeout(timer);
      stopListening();
    };
  }, [isOpen, stopListening]);

  // ── Language Switch ──
  const handleLanguageSwitch = useCallback((lang) => {
    setSelectedLanguage(lang);
    selectedLanguageRef.current = lang;
    isExecutingRef.current = false;
    // Stop and restart with new language
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch { /* ignore */ }
      recognitionRef.current = null;
    }
    stopEqualizer();
    setTimeout(() => {
      if (isListeningIntentRef.current) {
        startListeningRef.current?.();
      }
    }, 300);
  }, [stopEqualizer]);

  if (!isOpen) return null;

  const currentDisplaySpeech = transcript || interimTranscript;
  const isNetworkError = assistantState === 'network_error';

  const quickFoodChips = [
    { label: 'Chicken Biryani', icon: '🍗', query: 'Chicken Biryani' },
    { label: 'Butter Chicken', icon: '🥘', query: 'Butter Chicken' },
    { label: 'Paneer Tikka', icon: '🧀', query: 'Paneer Tikka' },
    { label: 'Cheese Pizza', icon: '🍕', query: 'Cheese Pizza' },
    { label: 'Steam Momos', icon: '🥟', query: 'Momos' },
    { label: 'Smash Burger', icon: '🍔', query: 'Burger' },
    { label: 'Gulab Jamun', icon: '🍨', query: 'Gulab Jamun' },
    { label: 'Cold Coffee', icon: '☕', query: 'Cold Coffee' }
  ];

  const quickActionChips = [
    { label: 'Open Cart', icon: <ShoppingBag size={13} />, action: 'Open Cart' },
    { label: 'Track Order', icon: <MapPin size={13} />, action: 'Track Order' },
    { label: 'Live 360° Cam', icon: <Camera size={13} />, action: 'Live Cam' },
    { label: '50% Offers', icon: <Tag size={13} />, action: 'Offers' },
    { label: 'AI Meal Advisor', icon: <Sparkles size={13} />, action: 'Suggest Food' },
    { label: 'Order History', icon: <History size={13} />, action: 'Order History' }
  ];

  const handleChipClick = (query) => {
    isExecutingRef.current = false;
    stopListening();
    setTranscript(query);
    executeCommandRef.current?.(query);
  };

  return (
    <div
      style={{
        position: 'fixed', inset: 0,
        backgroundColor: 'rgba(5, 8, 15, 0.92)',
        backdropFilter: 'blur(28px)', WebkitBackdropFilter: 'blur(28px)',
        zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '16px'
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'linear-gradient(165deg, rgba(22, 28, 46, 0.99) 0%, rgba(10, 13, 24, 0.99) 100%)',
          border: `1px solid ${isListening ? 'rgba(255,77,46,0.45)' : 'rgba(139,92,246,0.3)'}`,
          boxShadow: '0 32px 96px rgba(0,0,0,0.96), 0 0 64px rgba(255,77,46,0.12)',
          borderRadius: '28px', width: '100%', maxWidth: '540px',
          padding: '26px 24px 22px', position: 'relative', textAlign: 'center',
          animation: 'modalPop 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
          overflow: 'hidden', transition: 'border-color 0.3s'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient glow */}
        <div style={{
          position: 'absolute', top: '-70px', left: '50%', transform: 'translateX(-50%)',
          width: '340px', height: '130px', pointerEvents: 'none', transition: 'background 0.4s',
          background: isListening
            ? 'radial-gradient(ellipse, rgba(255,77,46,0.5), transparent 70%)'
            : 'radial-gradient(ellipse, rgba(139,92,246,0.32), transparent 70%)'
        }} />

        {/* ── Top Bar ── */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          {/* Language Toggle */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '3px',
            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '999px', padding: '3px 4px'
          }}>
            <Languages size={12} color="rgba(255,255,255,0.4)" style={{ marginLeft: '6px' }} />
            {[['en-IN', 'English'], ['hi-IN', 'हिंदी']].map(([lang, label]) => (
              <button
                key={lang}
                type="button"
                onClick={() => handleLanguageSwitch(lang)}
                style={{
                  background: selectedLanguage === lang ? '#ff4d2e' : 'transparent',
                  color: selectedLanguage === lang ? '#fff' : 'rgba(255,255,255,0.45)',
                  border: 'none', padding: '4px 10px', borderRadius: '999px',
                  fontSize: '0.73rem', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s'
                }}
              >{label}</button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" onClick={() => setSoundEnabled(v => !v)}
              style={{
                width: 32, height: 32, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.06)', color: soundEnabled ? '#fff' : 'rgba(255,255,255,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
              }}
              aria-label="Toggle sound"
            >
              {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            </button>
            <button type="button" onClick={onClose}
              style={{
                width: 32, height: 32, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.5)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
              }}
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* ── Status Pill ── */}
        <div style={{ marginBottom: '8px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '7px',
            background: isListening ? 'rgba(255,77,46,0.18)' : isNetworkError ? 'rgba(234,179,8,0.12)' : 'rgba(139,92,246,0.14)',
            color: isListening ? '#ff7a59' : isNetworkError ? '#fbbf24' : '#c4b5fd',
            border: `1px solid ${isListening ? 'rgba(255,77,46,0.4)' : isNetworkError ? 'rgba(234,179,8,0.3)' : 'rgba(139,92,246,0.3)'}`,
            padding: '4px 14px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 800,
            letterSpacing: '0.5px', marginBottom: '8px'
          }}>
            <span style={{
              width: 8, height: 8, borderRadius: '50%',
              backgroundColor: isListening ? '#ff4d2e' : isNetworkError ? '#fbbf24' : '#8b5cf6',
              boxShadow: isListening ? '0 0 10px #ff4d2e' : 'none',
              animation: isListening ? 'pulse 1s infinite' : 'none'
            }} />
            {isListening ? '● LIVE VOICE ACTIVE' : isNetworkError ? 'RECONNECTING...' : assistantState === 'processing' ? 'PROCESSING...' : 'VOICE READY'}
          </div>

          <h2 style={{ fontSize: '1.38rem', fontWeight: 800, color: '#fff', margin: 0, letterSpacing: '-0.02em' }}>
            {isListening
              ? (selectedLanguage === 'hi-IN' ? 'हम सुन रहे हैं... 🎙️' : 'Listening to your cravings... 🎙️')
              : (selectedLanguage === 'hi-IN' ? 'बोलकर ऑर्डर करें' : 'What are you craving today?')}
          </h2>
        </div>

        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.84rem', margin: '4px 0 16px', minHeight: '20px' }}>
          {feedbackMessage}
        </p>

        {/* Permission Denied Banner */}
        {assistantState === 'permission_denied' && (
          <div style={{
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: '16px', padding: '12px 16px', marginBottom: '16px',
            textAlign: 'left', display: 'flex', alignItems: 'flex-start', gap: '12px'
          }}>
            <AlertCircle size={20} color="#ef4444" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ flex: 1, fontSize: '0.82rem', color: '#fca5a5' }}>
              <div style={{ fontWeight: 700, marginBottom: 4, color: '#fff' }}>Microphone Permission Blocked</div>
              Click the 🔒 padlock in your browser address bar → set <b>Microphone</b> to <b>Allow</b> → reload page.
              <div style={{ marginTop: 10 }}>
                <button type="button" onClick={() => {
                  isExecutingRef.current = false;
                  startListeningRef.current?.();
                }} style={{
                  background: '#ef4444', color: '#fff', border: 'none', borderRadius: 8,
                  padding: '6px 14px', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer',
                  display: 'inline-flex', alignItems: 'center', gap: 5
                }}>
                  <RotateCcw size={12} /> Try Again
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Network Error Banner */}
        {isNetworkError && (
          <div style={{
            background: 'rgba(234,179,8,0.1)', border: '1px solid rgba(234,179,8,0.3)',
            borderRadius: '14px', padding: '10px 14px', marginBottom: '16px',
            display: 'flex', alignItems: 'center', gap: 10
          }}>
            <WifiOff size={18} color="#fbbf24" style={{ flexShrink: 0 }} />
            <div style={{ flex: 1, fontSize: '0.82rem', color: '#fde68a' }}>
              Voice network error — retrying automatically...
              <button type="button" onClick={() => {
                isExecutingRef.current = false;
                startListeningRef.current?.();
              }} style={{
                marginLeft: 10, background: 'rgba(234,179,8,0.25)', color: '#fbbf24',
                border: '1px solid rgba(234,179,8,0.4)', borderRadius: 6,
                padding: '2px 10px', fontSize: '0.74rem', fontWeight: 700, cursor: 'pointer'
              }}>Retry Now</button>
            </div>
          </div>
        )}

        {/* Unsupported Banner */}
        {assistantState === 'unsupported' && (
          <div style={{
            background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.3)',
            borderRadius: '14px', padding: '10px 14px', marginBottom: '16px',
            fontSize: '0.82rem', color: '#c4b5fd'
          }}>
            ⚠️ Voice recognition requires <b>Chrome</b> or <b>Edge</b>. Use text search below.
          </div>
        )}

        {/* ── Animated Mic Orb ── */}
        <div style={{
          position: 'relative', width: 130, height: 130,
          margin: '0 auto 12px', display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          {isListening && ['-10px', '-24px', '-38px'].map((inset, i) => (
            <div key={i} style={{
              position: 'absolute', inset, borderRadius: '50%',
              background: `rgba(255, 77, 46, ${0.25 - i * 0.07})`,
              animation: `pulseWave ${1.4 + i * 0.7}s infinite ease-out ${i * 0.3}s`
            }} />
          ))}

          <button
            type="button"
            onClick={() => {
              if (isListening) {
                isListeningIntentRef.current = false;
                stopListening();
                setAssistantState('idle');
                setFeedbackMessage('Tap the microphone to speak your cravings.');
              } else {
                isExecutingRef.current = false;
                startListeningRef.current?.();
              }
            }}
            style={{
              width: 86, height: 86, borderRadius: '50%', border: 'none',
              background: isListening
                ? 'linear-gradient(135deg, #ff4d2e 0%, #ff1500 100%)'
                : 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)',
              color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: isListening
                ? '0 0 40px rgba(255,77,46,0.9), 0 8px 24px rgba(0,0,0,0.4)'
                : '0 0 28px rgba(139,92,246,0.5), 0 8px 20px rgba(0,0,0,0.4)',
              transform: isListening ? 'scale(1.07)' : 'scale(1)',
              transition: 'all 0.15s ease-out', cursor: 'pointer', zIndex: 5
            }}
            aria-label={isListening ? 'Stop listening' : 'Start voice recognition'}
          >
            {isListening ? <Mic size={40} /> : <MicOff size={32} />}
          </button>
        </div>

        {/* Equalizer */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, height: 30, marginBottom: 14 }}>
          {equalizerBars.map((h, i) => (
            <span key={i} style={{
              width: 4, height: `${isListening ? h : 4}px`, borderRadius: 4,
              background: isListening ? (i % 2 === 0 ? '#ff4d2e' : '#ff7a59') : 'rgba(255,255,255,0.18)',
              transition: 'height 0.09s ease',
              boxShadow: isListening ? '0 0 6px rgba(255,77,46,0.5)' : 'none'
            }} />
          ))}
        </div>

        {/* Live Transcription */}
        {currentDisplaySpeech ? (
          <div style={{
            background: 'rgba(255,77,46,0.1)', border: '1px solid rgba(255,77,46,0.4)',
            borderRadius: 16, padding: '12px 18px', marginBottom: 14,
            color: '#fff', fontSize: '1.02rem', fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
          }}>
            <Sparkles size={16} color="#ff7a59" />
            <span>"{currentDisplaySpeech}"</span>
          </div>
        ) : (
          <div style={{
            background: 'rgba(255,255,255,0.03)', border: '1px dashed rgba(255,255,255,0.12)',
            borderRadius: 14, padding: '10px 14px', marginBottom: 14,
            color: 'rgba(255,255,255,0.38)', fontSize: '0.84rem'
          }}>
            Say: <span style={{ color: '#fed7aa', fontWeight: 600 }}>"Chicken Biryani"</span>,{' '}
            <span style={{ color: '#fed7aa', fontWeight: 600 }}>"Add Pizza to Cart"</span>, or{' '}
            <span style={{ color: '#fed7aa', fontWeight: 600 }}>"Track Order"</span>
          </div>
        )}

        {/* Matched Dish Card */}
        {matchedDish && (
          <div style={{
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,77,46,0.3)',
            borderRadius: 16, padding: '10px 14px', marginBottom: 14,
            display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left'
          }}>
            <img
              src={getSafeFoodImageUrl(matchedDish)}
              alt={matchedDish.name}
              style={{ width: 50, height: 50, borderRadius: 10, objectFit: 'cover' }}
              onError={(e) => {
                e.target.src = getNeutralFoodPlaceholder(matchedDish);
              }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.87rem', fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {matchedDish.name}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#ff7a59', fontWeight: 700 }}>
                ₹{matchedDish.price} • ⭐ {matchedDish.rating}
              </div>
            </div>
            {actionDone?.type === 'cart_added' ? (
              <button type="button" onClick={() => { onClose(); navigate('/customer/cart'); }} style={{
                background: '#ff4d2e', color: '#fff', border: 'none', borderRadius: '999px',
                padding: '6px 12px', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', gap: 4
              }}><CheckCircle2 size={13} /> View Cart</button>
            ) : (
              <button type="button" onClick={() => {
                addToCart(matchedDish, 1);
                setActionDone({ type: 'cart_added', food: matchedDish });
                showToast(`Added ${matchedDish.name} to cart`, 'success');
              }} style={{
                background: 'rgba(255,77,46,0.18)', border: '1px solid #ff4d2e', color: '#ff7a59',
                borderRadius: '999px', padding: '6px 12px', fontSize: '0.76rem', fontWeight: 700,
                cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4
              }}><Plus size={13} /> Add</button>
            )}
          </div>
        )}

        {/* 1-Tap Quick Chips */}
        <div style={{ textAlign: 'left', marginBottom: 14 }}>
          <div style={{
            fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.38)',
            marginBottom: 8, display: 'flex', alignItems: 'center',
            justifyContent: 'space-between', textTransform: 'uppercase', letterSpacing: '0.5px'
          }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Flame size={12} color="#ff4d2e" /> Tap to Order Instantly
            </span>
            <span style={{ fontSize: '0.69rem', color: '#ff7a59', fontWeight: 700 }}>1-TAP VOICE</span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {quickFoodChips.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleChipClick(chip.query)}
                style={{
                  background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
                  padding: '6px 12px', borderRadius: '999px', fontSize: '0.80rem',
                  color: '#fff', fontWeight: 600, cursor: 'pointer',
                  display: 'inline-flex', alignItems: 'center', gap: 6, transition: 'all 0.15s'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,77,46,0.2)'; e.currentTarget.style.borderColor = 'rgba(255,77,46,0.5)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'; }}
              >
                <span>{chip.icon}</span><span>{chip.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Text Search Fallback */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const q = manualText.trim();
            if (!q) return;
            isExecutingRef.current = false;
            stopListening();
            executeCommandRef.current?.(q);
          }}
          style={{
            display: 'flex', alignItems: 'center',
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '999px', padding: '4px 6px 4px 14px', marginBottom: 14
          }}
        >
          <Search size={14} color="rgba(255,255,255,0.3)" style={{ marginRight: 8, flexShrink: 0 }} />
          <input
            type="text"
            placeholder="Type: 'Biryani', 'Open Cart', 'Track Order'..."
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            style={{ background: 'transparent', color: '#fff', fontSize: '0.84rem', flex: 1, border: 'none', outline: 'none' }}
          />
          <button type="submit" style={{
            background: '#ff4d2e', color: '#fff', padding: '6px 14px', borderRadius: '999px',
            fontWeight: 700, fontSize: '0.78rem', display: 'flex', alignItems: 'center',
            gap: 4, cursor: 'pointer', border: 'none'
          }}>
            Search <ArrowRight size={13} />
          </button>
        </form>

        {/* Quick Action Chips */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 12, display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
          {quickActionChips.map((action, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleChipClick(action.action)}
              style={{
                background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.25)',
                padding: '4px 10px', borderRadius: '999px', fontSize: '0.74rem',
                color: '#c4b5fd', fontWeight: 600, cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', gap: 5, transition: 'all 0.15s'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(139,92,246,0.25)'; e.currentTarget.style.borderColor = 'rgba(139,92,246,0.5)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(139,92,246,0.1)'; e.currentTarget.style.borderColor = 'rgba(139,92,246,0.25)'; }}
            >
              {action.icon}{action.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
