import React from 'react';
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { Bike, ShieldCheck, ExternalLink } from 'lucide-react';
import { PartnerDashboard } from './pages/PartnerDashboard';
import { AcceptOfferPage } from './pages/AcceptOfferPage';
import { AdminDashboard } from './pages/AdminDashboard';

const TopNav = () => (
  <header
    style={{
      position: 'sticky',
      top: 0,
      zIndex: 50,
      background: 'rgba(8, 11, 18, 0.9)',
      backdropFilter: 'blur(14px)',
      borderBottom: '1px solid rgba(255,255,255,0.08)'
    }}
  >
    <div
      style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '12px 18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div
          style={{
            width: '34px',
            height: '34px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #ff4d2e, #ff2a00)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Bike size={19} color="#fff" />
        </div>
        <div>
          <div style={{ fontWeight: 900, fontSize: '1rem', letterSpacing: '-0.02em' }}>
            MEALGENIE <span style={{ color: '#ff7a59' }}>PARTNER OPS</span>
          </div>
          <div style={{ fontSize: '0.66rem', color: '#94a3b8', fontWeight: 700 }}>
            Separate Delivery &amp; Admin App
          </div>
        </div>
      </div>

      <nav style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <NavLink
          to="/"
          end
          style={({ isActive }) => ({
            padding: '8px 14px',
            borderRadius: '999px',
            fontSize: '0.82rem',
            fontWeight: 800,
            background: isActive ? 'rgba(255,77,46,0.2)' : 'rgba(255,255,255,0.05)',
            border: isActive ? '1px solid rgba(255,77,46,0.5)' : '1px solid rgba(255,255,255,0.08)',
            color: '#fff',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          })}
        >
          <Bike size={15} /> Partner App &amp; Earnings
        </NavLink>

        <NavLink
          to="/admin"
          style={({ isActive }) => ({
            padding: '8px 14px',
            borderRadius: '999px',
            fontSize: '0.82rem',
            fontWeight: 800,
            background: isActive ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.05)',
            border: isActive ? '1px solid rgba(16,185,129,0.5)' : '1px solid rgba(255,255,255,0.08)',
            color: '#fff',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          })}
        >
          <ShieldCheck size={15} /> Admin Dashboard
        </NavLink>

        <a
          href="http://localhost:5173"
          target="_blank"
          rel="noreferrer"
          style={{
            padding: '8px 14px',
            borderRadius: '999px',
            fontSize: '0.8rem',
            fontWeight: 700,
            background: 'rgba(139,92,246,0.14)',
            border: '1px solid rgba(139,92,246,0.35)',
            color: '#c4b5fd',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px'
          }}
        >
          Customer App <ExternalLink size={13} />
        </a>
      </nav>
    </div>
  </header>
);

export default function App() {
  return (
    <BrowserRouter>
      <TopNav />
      <Routes>
        <Route path="/" element={<PartnerDashboard />} />
        <Route path="/partner/:partnerId" element={<PartnerDashboard />} />
        <Route path="/accept/:token" element={<AcceptOfferPage />} />
        <Route path="/driver/accept/:token" element={<AcceptOfferPage />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
