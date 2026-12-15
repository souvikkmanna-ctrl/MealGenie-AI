import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShieldCheck, Cpu, Utensils, Heart, Mail, CheckCircle2, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Footer = () => {
  const { showToast } = useApp();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email && email.includes('@')) {
      showToast('🎉 Subscribed to Meal Genie AI VIP Taste Drops!', 'success');
      setEmail('');
    }
  };

  return (
    <footer
      style={{
        background: 'linear-gradient(180deg, var(--bg-primary) 0%, #06070a 100%)',
        borderTop: '1px solid var(--border-light)',
        paddingTop: '60px',
        paddingBottom: '30px',
        marginTop: '80px',
        color: 'var(--text-muted)'
      }}
    >
      <div style={{ maxWidth: '1360px', margin: '0 auto', padding: '0 24px' }}>
        {/* Top Guarantee Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '20px',
            marginBottom: '50px',
            paddingBottom: '40px',
            borderBottom: '1px solid var(--border-light)'
          }}
        >
          <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Cpu size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 700, color: '#fff', fontSize: '1rem' }}>AI Taste Match Engine</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-dim)' }}>98% flavor prediction based on your unique Food DNA</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'var(--secondary-light)', color: 'var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <ShieldCheck size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 700, color: '#fff', fontSize: '1rem' }}>95+ Hygiene Certified</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-dim)' }}>All Cloud Kitchens are 100% verified & audited</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(139, 92, 246, 0.15)', color: '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Sparkles size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 700, color: '#fff', fontSize: '1rem' }}>Voice-Powered Ordering</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-dim)' }}>Speak naturally to discover and add food in seconds</div>
            </div>
          </div>
        </div>

        {/* Links Columns */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '36px',
            marginBottom: '50px'
          }}
        >
          {/* Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, #ff4d2e, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                <Sparkles size={20} />
              </div>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', fontWeight: 900, color: '#fff' }}>
                MEAL GENIE
              </span>
            </div>
            <p style={{ fontSize: '0.86rem', lineHeight: 1.6, color: 'var(--text-muted)', marginBottom: '16px' }}>
              “Your Food. Your Taste. Your Genie.” Next-generation AI-powered food intelligence, personalized discovery, and verified cloud kitchens.
            </p>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
              Bengaluru • Kolkata • Mumbai • New Delhi • Hyderabad
            </div>
          </div>

          {/* Quick Nav */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '0.95rem', fontWeight: 700, marginBottom: '16px' }}>Explore Genie</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem' }}>
              <li><Link to="/customer/explore" style={{ transition: 'color 0.15s' }}>All 100+ Food Items</Link></li>
              <li><Link to="/customer/cloud-kitchens">Cloud Kitchens Hub</Link></li>
              <li><Link to="/customer/ai-genie" style={{ color: '#c4b5fd' }}>✨ AI Genie Food Advisor</Link></li>
              <li><Link to="/customer/food-dna">🧬 Food DNA Profile</Link></li>
              <li><Link to="/customer/food-battle">⚔️ Food Battle (Dish Comparison)</Link></li>
              <li><Link to="/customer/meal-planner">📅 AI Meal Planner</Link></li>
            </ul>
          </div>

          {/* Smart Features */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '0.95rem', fontWeight: 700, marginBottom: '16px' }}>Innovations</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem' }}>
              <li><Link to="/customer/group-order">Group Food Mode & Split Bill</Link></li>
              <li><Link to="/customer/offers">Genie Deals & Discounts</Link></li>
              <li><Link to="/customer/explore?filter=healthy">Macro-Counted Health Bowls</Link></li>
              <li><Link to="/customer/explore?filter=bengali">Authentic Bengali Heritage</Link></li>
              <li><Link to="/customer/orders">Live Multi-Stage Order Tracking</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '0.95rem', fontWeight: 700, marginBottom: '14px' }}>AI Taste Drops</h4>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
              Get weekly AI-personalized culinary drops, cloud kitchen secrets, and secret coupons.
            </p>
            <form onSubmit={handleSubscribe} style={{ display: 'flex', gap: '6px' }}>
              <input
                type="email"
                placeholder="Enter your email..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-full)',
                  padding: '8px 14px',
                  color: '#fff',
                  fontSize: '0.85rem',
                  flex: 1
                }}
              />
              <button
                type="submit"
                style={{
                  background: 'var(--primary)',
                  color: '#fff',
                  padding: '8px 14px',
                  borderRadius: 'var(--radius-full)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <ArrowRight size={16} />
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div
          style={{
            borderTop: '1px solid var(--border-light)',
            paddingTop: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '0.82rem',
            color: 'var(--text-dim)'
          }}
        >
          <div>
            © {new Date().getFullYear()} MEAL GENIE Inc. Built with AI & Passion. All rights reserved.
          </div>
          <div style={{ display: 'flex', gap: '20px' }}>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Cloud Kitchen Partner Terms</span>
            <span>Security & Hygiene Standard</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
