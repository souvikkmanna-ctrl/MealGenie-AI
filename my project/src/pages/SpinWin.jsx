import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Gift, Zap, Star, Trophy, Sparkles, Clock } from 'lucide-react';
import confetti from 'canvas-confetti';

const PRIZES = [
  { id: 1, label: '10% OFF',     emoji: '🎉', color: '#ff4d2e', type: 'discount', value: 10,  description: '10% off on your next order!' },
  { id: 2, label: 'Free Drink',  emoji: '🥤', color: '#8b5cf6', type: 'freeItem', value: 'drink', description: 'Get a free cold drink with your order!' },
  { id: 3, label: '50 OFF',      emoji: '💸', color: '#10b981', type: 'flat',     value: 50,  description: '50 flat off on orders above 299!' },
  { id: 4, label: 'Try Again',   emoji: '😅', color: '#475569', type: 'none',     value: null, description: 'Better luck next time!' },
  { id: 5, label: '20% OFF',     emoji: '🔥', color: '#f59e0b', type: 'discount', value: 20,  description: '20% off - big savings!' },
  { id: 6, label: 'Free Fries',  emoji: '🍟', color: '#3b82f6', type: 'freeItem', value: 'fries', description: 'Free fries added to your next order!' },
  { id: 7, label: '100 OFF',     emoji: '🤑', color: '#ec4899', type: 'flat',     value: 100, description: '100 off on orders above 499!' },
  { id: 8, label: 'Free Dessert',emoji: '🍰', color: '#a855f7', type: 'freeItem', value: 'dessert', description: 'Complimentary dessert with your order!' },
];

const NUM_SEGMENTS = PRIZES.length;
const SEGMENT_ANGLE = 360 / NUM_SEGMENTS;

export const SpinWin = () => {
  const { showToast } = useApp();
  const canvasRef = useRef(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [prize, setPrize] = useState(null);
  const [spinsLeft, setSpinsLeft] = useState(3);
  const [wonPrizes, setWonPrizes] = useState([]);
  const [showResult, setShowResult] = useState(false);
  const animationRef = useRef(null);
  const angleRef = useRef(0);

  useEffect(() => { drawWheel(angleRef.current); }, []);

  const lighten = (hex, amount) => {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, (num >> 16) + amount);
    const g = Math.min(255, ((num >> 8) & 0xff) + amount);
    const b = Math.min(255, (num & 0xff) + amount);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  };

  const drawWheel = (rotationAngle) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = canvas.width / 2 - 10;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    PRIZES.forEach((p, i) => {
      const startAngle = ((i * SEGMENT_ANGLE - 90 + rotationAngle) * Math.PI) / 180;
      const endAngle = (((i + 1) * SEGMENT_ANGLE - 90 + rotationAngle) * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();
      const segGrad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
      segGrad.addColorStop(0, lighten(p.color, 50));
      segGrad.addColorStop(1, p.color);
      ctx.fillStyle = segGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate((startAngle + endAngle) / 2);
      ctx.textAlign = 'right';
      ctx.font = '20px serif';
      ctx.fillText(p.emoji, radius - 12, 6);
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.fillStyle = '#fff';
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 5;
      ctx.fillText(p.label, radius - 42, 6);
      ctx.restore();
    });

    const centerGrad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 36);
    centerGrad.addColorStop(0, '#1e2235');
    centerGrad.addColorStop(1, '#0d1117');
    ctx.beginPath();
    ctx.arc(centerX, centerY, 36, 0, Math.PI * 2);
    ctx.fillStyle = centerGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,77,46,0.8)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.font = '20px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎰', centerX, centerY);
  };

  const spin = () => {
    if (isSpinning || spinsLeft <= 0) return;
    setIsSpinning(true);
    setShowResult(false);
    setPrize(null);
    const winIndex = Math.floor(Math.random() * NUM_SEGMENTS);
    const totalRotation = 360 * (5 + Math.random() * 3) + (360 - winIndex * SEGMENT_ANGLE - SEGMENT_ANGLE / 2);
    const startAngle = angleRef.current;
    const duration = 4500;
    const startTime = performance.now();
    const easeOut = (t) => 1 - Math.pow(1 - t, 4);
    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const angle = startAngle + totalRotation * easeOut(progress);
      angleRef.current = angle % 360;
      drawWheel(angle);
      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setIsSpinning(false);
        setSpinsLeft(prev => prev - 1);
        const won = PRIZES[winIndex];
        setPrize(won);
        setShowResult(true);
        if (won.type !== 'none') {
          setWonPrizes(prev => [...prev, won]);
          confetti({ particleCount: 160, spread: 80, origin: { y: 0.5 }, colors: [won.color, '#fff', '#f59e0b'] });
          showToast('You won: ' + won.label + '!', 'success');
        } else {
          showToast('Better luck next time! 😅', 'info');
        }
      }
    };
    animationRef.current = requestAnimationFrame(animate);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', paddingTop: '80px' }}>
      <div style={{
        background: 'linear-gradient(135deg, #1a0a2e 0%, #0d1117 40%, #1a0505 100%)',
        padding: '40px 20px', textAlign: 'center',
        borderBottom: '1px solid rgba(255,77,46,0.2)',
      }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(255,77,46,0.15)', border: '1px solid rgba(255,77,46,0.4)',
          borderRadius: '9999px', padding: '6px 18px',
          marginBottom: 16, fontSize: 13, color: '#ff4d2e', fontWeight: 600,
        }}>
          <Zap size={14} /> EXCLUSIVE FEATURE
        </div>
        <h1 style={{
          fontFamily: 'var(--font-heading)', fontSize: 'clamp(28px, 6vw, 52px)',
          fontWeight: 900, lineHeight: 1.1, marginBottom: 12,
          background: 'linear-gradient(135deg, #ff4d2e, #f59e0b, #8b5cf6)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          Spin & Win
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 16, maxWidth: 420, margin: '0 auto 20px' }}>
          Spin the wheel and win exclusive discounts, free items & more!
        </p>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)',
          borderRadius: '9999px', padding: '8px 20px',
          color: '#10b981', fontWeight: 700, fontSize: 15,
        }}>
          <Star size={16} /> {spinsLeft} Spin{spinsLeft !== 1 ? 's' : ''} Remaining Today
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,320px)', gap: 32, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
            <div style={{ position: 'relative' }}>
              <div style={{
                position: 'absolute', top: -24, left: '50%', transform: 'translateX(-50%)',
                zIndex: 10, fontSize: 30, lineHeight: 1,
                filter: 'drop-shadow(0 4px 8px rgba(255,77,46,0.9))',
                color: '#ff4d2e',
              }}>▼</div>
              <canvas ref={canvasRef} width={320} height={320} style={{
                borderRadius: '50%', display: 'block',
                boxShadow: '0 0 60px rgba(255,77,46,0.3), 0 0 120px rgba(139,92,246,0.15)',
              }} />
            </div>

            <button onClick={spin} disabled={isSpinning || spinsLeft <= 0} style={{
              padding: '16px 48px',
              background: spinsLeft <= 0 ? 'rgba(71,85,105,0.4)' : isSpinning
                ? 'linear-gradient(135deg, #ff8c6b, #c44520)'
                : 'linear-gradient(135deg, #ff4d2e, #ff8c00)',
              border: 'none', borderRadius: '9999px',
              color: '#fff', fontSize: 18, fontWeight: 800,
              cursor: spinsLeft <= 0 ? 'not-allowed' : isSpinning ? 'default' : 'pointer',
              boxShadow: spinsLeft > 0 && !isSpinning ? '0 8px 30px rgba(255,77,46,0.5)' : 'none',
              transition: 'all 0.3s', display: 'flex', alignItems: 'center', gap: 10,
            }}>
              {isSpinning ? '⚙️ Spinning...' : spinsLeft <= 0 ? '🕐 Come Back Tomorrow' : '⚡ SPIN THE WHEEL!'}
            </button>

            {showResult && prize && (
              <div style={{
                background: prize.type !== 'none' ? prize.color + '18' : 'var(--bg-tertiary)',
                border: '1px solid ' + (prize.type !== 'none' ? prize.color + '55' : 'var(--border-light)'),
                borderRadius: '22px', padding: '24px', textAlign: 'center', width: '100%',
                animation: 'popIn 0.5s cubic-bezier(0.34,1.56,0.64,1)',
              }}>
                <div style={{ fontSize: 52, marginBottom: 12 }}>{prize.emoji}</div>
                <div style={{
                  fontSize: 28, fontWeight: 900, fontFamily: 'var(--font-heading)',
                  color: prize.type !== 'none' ? prize.color : 'var(--text-muted)', marginBottom: 8,
                }}>{prize.label}</div>
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{prize.description}</p>
                {prize.type !== 'none' && (
                  <div style={{
                    marginTop: 16, background: 'rgba(0,0,0,0.3)',
                    border: '1px dashed rgba(255,255,255,0.2)',
                    borderRadius: '10px', padding: '10px 16px',
                    fontFamily: 'monospace', fontSize: 18, letterSpacing: 3,
                    color: prize.color, fontWeight: 700,
                  }}>SPIN{prize.value}WIN</div>
                )}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-light)', borderRadius: '22px', padding: 20 }}>
              <h3 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 16, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-main)' }}>
                <Gift size={18} style={{ color: '#f59e0b' }} /> Possible Prizes
              </h3>
              {PRIZES.filter(p => p.type !== 'none').map(p => (
                <div key={p.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', marginBottom: 8,
                  background: p.color + '12', border: '1px solid ' + p.color + '30', borderRadius: '10px',
                }}>
                  <span style={{ fontSize: 22 }}>{p.emoji}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13, color: p.color }}>{p.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>{p.description}</div>
                  </div>
                </div>
              ))}
            </div>

            {wonPrizes.length > 0 && (
              <div style={{ background: 'var(--bg-secondary)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: '22px', padding: 20 }}>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 16, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8, color: '#10b981' }}>
                  <Trophy size={18} /> Your Rewards
                </h3>
                {wonPrizes.map((p, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', marginBottom: 8,
                    background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '10px',
                  }}>
                    <span>{p.emoji}</span>
                    <div style={{ flex: 1, fontWeight: 700, fontSize: 13, color: 'var(--text-main)' }}>{p.label}</div>
                    <div style={{ background: 'rgba(16,185,129,0.2)', color: '#10b981', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: '9999px' }}>APPLY</div>
                  </div>
                ))}
              </div>
            )}

            <div style={{ background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: '16px', padding: 16 }}>
              <h4 style={{ fontSize: 13, fontWeight: 700, color: '#8b5cf6', marginBottom: 10, display: 'flex', gap: 6, alignItems: 'center' }}>
                <Sparkles size={14} /> How It Works
              </h4>
              <ul style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 2, paddingLeft: 16 }}>
                <li>3 free spins every day</li>
                <li>Prizes applied automatically at checkout</li>
                <li>Cannot be combined with other offers</li>
                <li>Valid for 24 hours after winning</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <style>{'@keyframes popIn { from { opacity:0; transform:scale(0.7); } to { opacity:1; transform:scale(1); } }'}</style>
    </div>
  );
};
