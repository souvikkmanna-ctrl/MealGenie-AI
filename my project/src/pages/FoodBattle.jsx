import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { resolveCanonicalFood } from '../data/foodImageRegistry';
import FoodImage from '../components/FoodImage';
import {
  Swords, Trophy, Sparkles,
  ShoppingBag, Zap, Scale, TrendingUp, Award
} from 'lucide-react';
import confetti from 'canvas-confetti';

/* ── Compute AI verdict between two dishes ── */
function computeVerdict(dish1, dish2) {
  if (!dish1 || !dish2) return null;
  let score1 = 0, score2 = 0;
  const breakdown = [];

  const p1 = Number(dish1.price) || 0;
  const p2 = Number(dish2.price) || 0;
  if (p1 < p2) { score1 += 2; breakdown.push({ label: 'Value for Money', winner: 1, note: 'Rs.' + (p2 - p1) + ' cheaper' }); }
  else if (p2 < p1) { score2 += 2; breakdown.push({ label: 'Value for Money', winner: 2, note: 'Rs.' + (p1 - p2) + ' cheaper' }); }
  else breakdown.push({ label: 'Value for Money', winner: 0, note: 'Same price' });

  const r1 = Number(dish1.rating) || 0, r2 = Number(dish2.rating) || 0;
  if (r1 > r2) { score1 += 2; breakdown.push({ label: 'Customer Rating', winner: 1, note: r1 + ' vs ' + r2 + ' stars' }); }
  else if (r2 > r1) { score2 += 2; breakdown.push({ label: 'Customer Rating', winner: 2, note: r2 + ' vs ' + r1 + ' stars' }); }
  else { score1 += 1; score2 += 1; breakdown.push({ label: 'Customer Rating', winner: 0, note: 'Tied at ' + r1 }); }

  const pr1 = parseInt(dish1.protein) || 0, pr2 = parseInt(dish2.protein) || 0;
  if (pr1 > pr2) { score1 += 1.5; breakdown.push({ label: 'Protein Power', winner: 1, note: dish1.protein + ' vs ' + dish2.protein }); }
  else if (pr2 > pr1) { score2 += 1.5; breakdown.push({ label: 'Protein Power', winner: 2, note: dish2.protein + ' vs ' + dish1.protein }); }
  else breakdown.push({ label: 'Protein Power', winner: 0, note: 'Equal protein' });

  const c1 = parseInt(dish1.calories) || 0, c2 = parseInt(dish2.calories) || 0;
  if (c1 < c2 && c1 > 0) { score1 += 1; breakdown.push({ label: 'Health Score', winner: 1, note: c1 + ' vs ' + c2 + ' kcal' }); }
  else if (c2 < c1 && c2 > 0) { score2 += 1; breakdown.push({ label: 'Health Score', winner: 2, note: c2 + ' vs ' + c1 + ' kcal' }); }
  else breakdown.push({ label: 'Health Score', winner: 0, note: 'Similar calories' });

  const t1 = parseInt(dish1.deliveryTime) || 30, t2 = parseInt(dish2.deliveryTime) || 30;
  if (t1 < t2) { score1 += 0.5; breakdown.push({ label: 'Delivery Speed', winner: 1, note: dish1.deliveryTime + ' vs ' + dish2.deliveryTime }); }
  else if (t2 < t1) { score2 += 0.5; breakdown.push({ label: 'Delivery Speed', winner: 2, note: dish2.deliveryTime + ' vs ' + dish1.deliveryTime }); }
  else breakdown.push({ label: 'Delivery Speed', winner: 0, note: 'Same ETA' });

  const winnerId = score1 >= score2 ? 1 : 2;
  const winner = score1 >= score2 ? dish1 : dish2;
  return { winner, winnerId, score1, score2, breakdown };
}

/* ── Dish Selector with image preview ── */
function DishSelector({ label, accentColor, value, onChange, foods, dish }) {
  return (
    <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid ' + accentColor + '33', borderRadius: '16px', padding: '14px 16px' }}>
      <label style={{ fontSize: '0.72rem', fontWeight: 800, color: accentColor, textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '8px', display: 'block' }}>{label}</label>
      {dish && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
          <FoodImage food={dish} alt={dish.name} style={{ width: '48px', height: '48px', borderRadius: '10px', objectFit: 'cover', border: '2px solid ' + accentColor + '55' }} />
          <div>
            <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff', lineHeight: 1.2 }}>{dish.name}</div>
            <div style={{ fontSize: '0.78rem', color: accentColor, fontWeight: 700 }}>Rs.{dish.price}</div>
          </div>
        </div>
      )}
      <select value={value} onChange={e => onChange(e.target.value)}
        style={{ width: '100%', background: 'rgba(255,255,255,0.06)', color: '#fff', border: '1px solid ' + accentColor + '44', borderRadius: '10px', padding: '10px 12px', fontSize: '0.88rem', fontWeight: 600, outline: 'none', cursor: 'pointer' }}>
        {(foods || []).map(f => (
          <option key={f.id} value={f.id} style={{ background: '#1a1d2e', color: '#fff' }}>{f.name} — Rs.{f.price}</option>
        ))}
      </select>
    </div>
  );
}

/* ── Individual Food Card ── */
function FoodCard({ dish, isWinner, borderColor, addToCart }) {
  if (!dish) return null;
  return (
    <div style={{ background: 'rgba(255,255,255,0.03)', border: isWinner ? '2px solid #10b981' : '1px solid ' + borderColor + '22', borderRadius: '20px', overflow: 'hidden', position: 'relative', transition: 'all 0.4s ease', boxShadow: isWinner ? '0 0 32px rgba(16,185,129,0.35)' : 'none', transform: isWinner ? 'scale(1.02)' : 'scale(1)' }}>
      {isWinner && (
        <div style={{ position: 'absolute', top: '12px', left: '12px', zIndex: 3, background: 'linear-gradient(135deg,#10b981,#059669)', color: '#fff', padding: '5px 12px', borderRadius: '50px', fontSize: '0.72rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '5px', boxShadow: '0 4px 12px rgba(16,185,129,0.5)' }}>
          <Trophy size={13} /> WINNER
        </div>
      )}
      <div style={{ position: 'relative', height: '180px' }}>
        <FoodImage food={dish} alt={dish.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top,rgba(0,0,0,0.7) 0%,transparent 60%)' }} />
        <div style={{ position: 'absolute', bottom: '10px', left: '12px', fontSize: '1rem', fontWeight: 800, color: '#fff' }}>{dish.name}</div>
      </div>
      <div style={{ padding: '14px 16px' }}>
        {[
          { label: 'Price', value: 'Rs.' + dish.price, color: '#f59e0b' },
          { label: 'Rating', value: (dish.rating || 'N/A') + ' star', color: '#fbbf24' },
          { label: 'Protein', value: dish.protein || 'N/A', color: '#10b981' },
          { label: 'Calories', value: dish.calories ? dish.calories + ' kcal' : 'N/A', color: '#60a5fa' },
          { label: 'ETA', value: dish.deliveryTime || '30 min', color: '#a78bfa' },
        ].map(m => (
          <div key={m.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)' }}>{m.label}</span>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: m.color }}>{m.value}</span>
          </div>
        ))}
        <button onClick={() => addToCart(dish, 1)}
          style={{ width: '100%', marginTop: '14px', background: isWinner ? 'linear-gradient(135deg,#10b981,#059669)' : 'rgba(255,255,255,0.08)', border: '1px solid ' + (isWinner ? '#10b981' : 'rgba(255,255,255,0.12)'), color: '#fff', borderRadius: '10px', padding: '10px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px' }}>
          <ShoppingBag size={15} /> Add to Cart - Rs.{dish.price}
        </button>
      </div>
    </div>
  );
}

/* ── Verdict breakdown panel ── */
function VerdictPanel({ verdict, dish1, dish2, accent, addToCart, onReset }) {
  const { winner, score1, score2, breakdown } = verdict;
  return (
    <div style={{ margin: '0 28px 28px', background: 'linear-gradient(135deg,rgba(16,185,129,0.12) 0%,rgba(139,92,246,0.1) 100%)', border: '1.5px solid rgba(16,185,129,0.4)', borderRadius: '20px', padding: '28px', animation: 'fadeInUp 0.5s ease' }}>
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <div style={{ fontSize: '0.72rem', color: '#10b981', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '3px', marginBottom: '8px' }}>AI VERDICT</div>
        <h3 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#fff', margin: '0 0 6px' }}>{winner.name} Wins!</h3>
        <div style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.55)' }}>Score: <strong style={{ color: '#fff' }}>{score1.toFixed(1)}</strong> vs <strong style={{ color: '#fff' }}>{score2.toFixed(1)}</strong></div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
        {breakdown.map((row, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.04)', borderRadius: '10px', padding: '10px 14px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0, background: row.winner === 1 ? accent : row.winner === 2 ? '#8b5cf6' : '#555' }} />
            <span style={{ flex: 1, fontSize: '0.82rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>{row.label}</span>
            <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.45)' }}>{row.note}</span>
            <span style={{ fontSize: '0.72rem', fontWeight: 800, padding: '2px 8px', borderRadius: '50px', flexShrink: 0, background: row.winner === 0 ? 'rgba(255,255,255,0.08)' : row.winner === 1 ? accent + '33' : '#8b5cf633', color: row.winner === 0 ? '#888' : row.winner === 1 ? accent : '#a78bfa' }}>
              {row.winner === 0 ? 'TIE' : row.winner === 1 ? dish1.name.split(' ')[0] : dish2.name.split(' ')[0]}
            </span>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <button onClick={() => addToCart(winner, 1)}
          style={{ flex: 1, minWidth: '180px', background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', color: '#fff', borderRadius: '12px', padding: '14px 20px', fontSize: '0.92rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', boxShadow: '0 8px 24px rgba(16,185,129,0.4)' }}>
          <Sparkles size={17} /> Order Winner - Rs.{winner.price}
        </button>
        <button onClick={onReset}
          style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.7)', borderRadius: '12px', padding: '14px 20px', fontSize: '0.88rem', fontWeight: 700, cursor: 'pointer' }}>
          Reset Battle
        </button>
      </div>
    </div>
  );
}

/* ── Single Challenge Block ── */
function ChallengeBattle({ challengeNumber, foods, accentColor, addToCart }) {
  const accent = accentColor;
  const defaults = challengeNumber === 1
    ? ['f-chicken-biryani', 'f-mutton-biryani']
    : ['f-ni-butter-chicken', 'f-si-masala-dosa'];

  const [id1, setId1] = useState(defaults[0]);
  const [id2, setId2] = useState(defaults[1]);
  const [revealed, setRevealed] = useState(false);
  const [animating, setAnimating] = useState(false);

  const dish1 = resolveCanonicalFood(id1, foods);
  const dish2 = resolveCanonicalFood(id2, foods);
  const verdict = (dish1 && dish2) ? computeVerdict(dish1, dish2) : null;

  const handleReveal = () => {
    if (animating) return;
    setAnimating(true);
    setRevealed(false);
    setTimeout(() => {
      setRevealed(true);
      setAnimating(false);
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.5 }, colors: [accent, '#ffffff', '#ffd700'] });
    }, 600);
  };

  return (
    <div style={{ background: 'linear-gradient(145deg,#0f1117 0%,#1a1d2e 100%)', border: '1.5px solid ' + accent + '44', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 0 28px ' + accent + '33', marginBottom: '40px' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg,' + accent + '22 0%,transparent 100%)', borderBottom: '1px solid ' + accent + '33', padding: '20px 28px', display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'linear-gradient(135deg,' + accent + ',' + accent + '99)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1.2rem', color: '#fff', boxShadow: '0 4px 16px ' + accent + '66' }}>
          {challengeNumber}
        </div>
        <div>
          <div style={{ fontSize: '0.75rem', color: accent, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '2px' }}>CHALLENGE {challengeNumber}</div>
          <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff' }}>{challengeNumber === 1 ? 'Head-to-Head Clash' : 'Ultimate Showdown'}</div>
        </div>
        <div style={{ marginLeft: 'auto' }}><Swords size={20} color={accent} /></div>
      </div>

      {/* Selectors */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 52px 1fr', gap: '16px', padding: '24px 28px 20px', alignItems: 'center' }} className="battle-selectors-grid">
        <DishSelector label="FIGHTER 1" accentColor={accent} value={id1} onChange={setId1} foods={foods} dish={dish1} />
        <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'linear-gradient(135deg,' + accent + ',#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '0.9rem', color: '#fff', margin: '0 auto', flexShrink: 0 }}>VS</div>
        <DishSelector label="FIGHTER 2" accentColor="#8b5cf6" value={id2} onChange={setId2} foods={foods} dish={dish2} />
      </div>

      {/* Food Cards */}
      {dish1 && dish2 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 20px 1fr', padding: '0 28px 28px' }} className="battle-arena-grid">
          <FoodCard dish={dish1} isWinner={revealed && verdict && verdict.winnerId === 1} borderColor={accent} addToCart={addToCart} />
          <div />
          <FoodCard dish={dish2} isWinner={revealed && verdict && verdict.winnerId === 2} borderColor="#8b5cf6" addToCart={addToCart} />
        </div>
      )}

      {/* Reveal Button */}
      {!revealed && (
        <div style={{ padding: '0 28px 28px', textAlign: 'center' }}>
          <button onClick={handleReveal} disabled={animating}
            style={{ background: 'linear-gradient(135deg,' + accent + ',#8b5cf6)', border: 'none', color: '#fff', padding: '16px 44px', borderRadius: '50px', fontSize: '1rem', fontWeight: 800, cursor: animating ? 'not-allowed' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: '10px', boxShadow: '0 8px 32px ' + accent + '55', opacity: animating ? 0.7 : 1 }}>
            <Zap size={20} />
            {animating ? 'Analyzing...' : 'Reveal Challenge ' + challengeNumber + ' Winner'}
          </button>
        </div>
      )}

      {/* Verdict */}
      {revealed && verdict && (
        <VerdictPanel verdict={verdict} dish1={dish1} dish2={dish2} accent={accent} addToCart={addToCart} onReset={() => setRevealed(false)} />
      )}
    </div>
  );
}

/* ── Main Page Export ── */
export const FoodBattle = () => {
  const { foods, addToCart } = useApp();

  if (!foods || foods.length === 0) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '16px' }}>
        <Swords size={48} color="var(--primary)" style={{ opacity: 0.4 }} />
        <p style={{ color: 'var(--text-muted)' }}>Loading battle arena...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 20px 60px' }}>

      {/* Page Header */}
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(255,77,46,0.15)', color: 'var(--primary)', padding: '6px 18px', borderRadius: '50px', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '16px' }}>
          <Swords size={16} /> Food Battle Arena
        </div>
        <h1 style={{ fontSize: 'clamp(2rem,5vw,3.4rem)', fontWeight: 900, color: '#fff', margin: '0 0 14px', lineHeight: 1.1 }}>
          Clash of{' '}
          <span style={{ background: 'linear-gradient(135deg,#ff4d2e,#f59e0b)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Flavors
          </span>
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '1rem', maxWidth: '540px', margin: '0 auto', lineHeight: 1.6 }}>
          Pick two dishes in each challenge. Our AI analyzes price, rating, nutrition and speed — then reveals the ultimate winner.
        </p>

        {/* Stats bar */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '28px', flexWrap: 'wrap' }}>
          {[
            { icon: <Scale size={16} />, label: '5 Metrics', sub: 'Analyzed' },
            { icon: <TrendingUp size={16} />, label: 'AI Verdict', sub: 'Powered' },
            { icon: <Award size={16} />, label: '2 Challenges', sub: 'Available' },
          ].map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '10px 18px' }}>
              <span style={{ color: 'var(--primary)' }}>{s.icon}</span>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#fff' }}>{s.label}</div>
                <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)' }}>{s.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Challenge 1 */}
      <ChallengeBattle challengeNumber={1} foods={foods} accentColor="#ff4d2e" addToCart={addToCart} />

      {/* Round Divider */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', margin: '8px 0 40px' }}>
        <div style={{ flex: 1, height: '1px', background: 'linear-gradient(to right,transparent,rgba(255,255,255,0.15))' }} />
        <div style={{ padding: '8px 20px', borderRadius: '50px', background: 'linear-gradient(135deg,#ff4d2e22,#8b5cf622)', border: '1px solid rgba(255,255,255,0.12)', fontSize: '0.78rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '2px' }}>
          Round 2
        </div>
        <div style={{ flex: 1, height: '1px', background: 'linear-gradient(to left,transparent,rgba(255,255,255,0.15))' }} />
      </div>

      {/* Challenge 2 */}
      <ChallengeBattle challengeNumber={2} foods={foods} accentColor="#8b5cf6" addToCart={addToCart} />

      <style>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @media (max-width: 768px) {
          .battle-selectors-grid, .battle-arena-grid { grid-template-columns: 1fr !important; }
        }
        select option { background: #1a1d2e; color: #fff; }
      `}</style>
    </div>
  );
};
