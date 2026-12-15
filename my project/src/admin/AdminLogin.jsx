import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Lock, ShieldCheck, AlertTriangle } from 'lucide-react';
import { useAdminAuth } from './AdminAuthContext';

export const AdminLogin = () => {
  const { login } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [passcode, setPasscode] = useState('');
  const [busy, setBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  const redirectTo =
    location.state?.from && location.state.from.startsWith('/admin') && location.state.from !== '/admin/login'
      ? location.state.from
      : '/admin';

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setBusy(true);
    try {
      await login(passcode);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setAuthError(err.message || 'Invalid Admin Passcode');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ maxWidth: '440px', margin: '60px auto', padding: '0 20px 60px' }}>
      <div
        style={{
          background: '#121723',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '24px',
          padding: '32px',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.55)'
        }}
      >
        <div
          style={{
            width: '52px',
            height: '52px',
            borderRadius: '15px',
            background: 'rgba(16, 185, 129, 0.16)',
            border: '1px solid rgba(16, 185, 129, 0.35)',
            color: '#34d399',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '16px'
          }}
        >
          <Lock size={25} />
        </div>

        <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#34d399', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          MealGenie Operations &amp; Management
        </div>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 900, marginTop: '4px', marginBottom: '8px' }}>
          Admin Control Login
        </h1>
        <p style={{ fontSize: '0.86rem', color: '#94a3b8', marginBottom: '20px', lineHeight: 1.5 }}>
          Enter your Admin Passcode to manage customers, delivery partners, restaurants, food items, orders, payments, and sales analytics.
        </p>

        {authError && (
          <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.4)', color: '#fca5a5', padding: '10px 13px', borderRadius: '10px', fontSize: '0.84rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={16} /> <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleLogin}>
          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#cbd5e1', marginBottom: '6px' }}>
            Admin Passcode
          </label>
          <input
            type="password"
            required
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder="Enter Admin Passcode"
            style={{
              width: '100%',
              padding: '12px 14px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: '#fff',
              fontSize: '0.94rem',
              marginBottom: '14px'
            }}
          />

          <button
            type="submit"
            disabled={busy}
            style={{
              width: '100%',
              padding: '13px',
              borderRadius: '12px',
              border: 'none',
              background: 'linear-gradient(135deg, #10b981, #059669)',
              color: '#fff',
              fontWeight: 800,
              fontSize: '0.94rem',
              cursor: busy ? 'wait' : 'pointer',
              marginBottom: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '7px'
            }}
          >
            <ShieldCheck size={17} /> {busy ? 'Unlocking...' : 'Unlock Admin Dashboard'}
          </button>

          <button
            type="button"
            onClick={() => setPasscode('admin123')}
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '10px',
              border: '1px dashed rgba(255, 255, 255, 0.16)',
              background: 'transparent',
              color: '#94a3b8',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            ⚡ Fill Default Demo Passcode (admin123)
          </button>
        </form>
      </div>
    </div>
  );
};
