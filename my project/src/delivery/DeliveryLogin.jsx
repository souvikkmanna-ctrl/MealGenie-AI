import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Bike, Phone, KeyRound, CheckCircle2, AlertTriangle, ArrowRight, RefreshCw } from 'lucide-react';
import { useDeliveryAuth } from './DeliveryAuthContext';
import { deliveryApi } from '../services/deliveryApi';

export const DeliveryLogin = () => {
  const { sendOtp, verifyOtp } = useDeliveryAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [partners, setPartners] = useState([]);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('phone'); // 'phone' | 'otp'
  const [devOtpHint, setDevOtpHint] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const redirectTo = location.state?.from && location.state.from.startsWith('/delivery')
    ? location.state.from
    : '/delivery';

  useEffect(() => {
    deliveryApi.getPartners()
      .then((res) => {
        if (Array.isArray(res?.partners)) {
          setPartners(res.partners);
        }
      })
      .catch(() => {});
  }, []);

  const triggerSendOtp = async (targetPhone) => {
    setError('');
    setNotice('');
    setBusy(true);
    try {
      const res = await sendOtp(targetPhone);
      setStep('otp');
      setNotice(res.message || 'OTP sent to your registered mobile number.');
      if (res.testOtp) {
        setDevOtpHint(res.testOtp);
      } else {
        setDevOtpHint('');
      }
    } catch (err) {
      setError(err.message || 'Could not send partner OTP.');
    } finally {
      setBusy(false);
    }
  };

  const handleSendOtpSubmit = async (e) => {
    e.preventDefault();
    await triggerSendOtp(phone);
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await verifyOtp(phone, otp);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'OTP verification failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleQuickPartnerSelect = async (partnerItem) => {
    const cleanPhone = partnerItem.phone.replace(/^\+91/, '');
    setPhone(cleanPhone);
    setOtp('');
    await triggerSendOtp(cleanPhone);
  };

  return (
    <div style={{ maxWidth: '500px', margin: '44px auto', padding: '0 18px 60px' }}>
      <div
        style={{
          background: '#121723',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '24px',
          padding: '30px',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.55)'
        }}
      >
        <div
          style={{
            width: '54px',
            height: '54px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, rgba(255, 77, 46, 0.2), rgba(255, 42, 0, 0.12))',
            border: '1px solid rgba(255, 77, 46, 0.35)',
            color: '#ff7a59',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '16px'
          }}
        >
          <Bike size={28} />
        </div>

        <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#ff7a59', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          MealGenie Delivery Partner Portal
        </div>
        <h1 style={{ fontSize: '1.65rem', fontWeight: 900, marginTop: '4px', marginBottom: '8px' }}>
          Delivery Partner Sign In
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '0.88rem', marginBottom: '20px', lineHeight: 1.5 }}>
          Sign in with your registered partner mobile number to view assigned orders, accept/reject requests, stream live GPS, and track earnings.
        </p>

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.14)', border: '1px solid rgba(239, 68, 68, 0.4)', color: '#fca5a5', padding: '11px 14px', borderRadius: '12px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem' }}>
            <AlertTriangle size={16} /> <span>{error}</span>
          </div>
        )}

        {notice && (
          <div style={{ background: 'rgba(16, 185, 129, 0.14)', border: '1px solid rgba(16, 185, 129, 0.4)', color: '#6ee7b7', padding: '11px 14px', borderRadius: '12px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem' }}>
            <CheckCircle2 size={16} /> <span>{notice}</span>
          </div>
        )}

        {step === 'phone' ? (
          <form onSubmit={handleSendOtpSubmit}>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#cbd5e1', marginBottom: '8px' }}>
              Registered Mobile Number (10 digits)
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <span style={{ padding: '12px 12px', borderRadius: '12px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', fontWeight: 800, color: '#cbd5e1' }}>
                +91
              </span>
              <div style={{ position: 'relative', flex: 1 }}>
                <Phone size={16} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/[^\d]/g, '').slice(0, 10))}
                  placeholder="7384424220"
                  style={{
                    width: '100%',
                    padding: '12px 14px 12px 38px',
                    borderRadius: '12px',
                    background: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    color: '#fff',
                    fontSize: '0.95rem',
                    fontWeight: 700
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              style={{
                width: '100%',
                padding: '13px',
                borderRadius: '12px',
                border: 'none',
                background: 'linear-gradient(135deg, #ff4d2e, #ff2a00)',
                color: '#fff',
                fontWeight: 800,
                fontSize: '0.94rem',
                cursor: busy ? 'wait' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              {busy ? <RefreshCw size={16} className="spin-anim" /> : <ArrowRight size={16} />}
              <span>{busy ? 'Sending OTP...' : 'Send Partner Login OTP'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifySubmit}>
            <div style={{ fontSize: '0.82rem', color: '#cbd5e1', marginBottom: '10px' }}>
              Verifying mobile <strong>+91 {phone}</strong>
            </div>

            {devOtpHint && (
              <div
                onClick={() => setOtp(devOtpHint)}
                style={{
                  background: 'rgba(139, 92, 246, 0.16)',
                  border: '1px dashed rgba(139, 92, 246, 0.5)',
                  color: '#ddd6fe',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  marginBottom: '12px',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
                title="Click to auto-fill OTP"
              >
                <span>Demo OTP: <strong style={{ letterSpacing: '0.16em' }}>{devOtpHint}</strong></span>
                <span style={{ fontSize: '0.72rem', color: '#c4b5fd' }}>Tap to fill</span>
              </div>
            )}

            <div style={{ position: 'relative', marginBottom: '14px' }}>
              <KeyRound size={16} color="#10b981" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit OTP"
                style={{
                  width: '100%',
                  padding: '12px 14px 12px 38px',
                  borderRadius: '12px',
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: '#fff',
                  fontSize: '1.05rem',
                  fontWeight: 800,
                  letterSpacing: '0.2em'
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => {
                  setStep('phone');
                  setOtp('');
                  setDevOtpHint('');
                  setError('');
                }}
                style={{
                  padding: '12px 16px',
                  borderRadius: '12px',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  background: 'rgba(255, 255, 255, 0.05)',
                  color: '#cbd5e1',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Back
              </button>
              <button
                type="submit"
                disabled={busy}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '12px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: '0.94rem',
                  cursor: busy ? 'wait' : 'pointer'
                }}
              >
                {busy ? 'Verifying...' : 'Verify & Open Dashboard'}
              </button>
            </div>
          </form>
        )}

        {/* Quick Registered Partners Selector for Testing */}
        {partners.length > 0 && (
          <div style={{ marginTop: '24px', paddingTop: '18px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '10px' }}>
              Registered Delivery Partners (Quick OTP Sign-In)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))', gap: '8px' }}>
              {partners.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  disabled={busy}
                  onClick={() => handleQuickPartnerSelect(p)}
                  style={{
                    padding: '9px 11px',
                    borderRadius: '12px',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    background: 'rgba(255, 255, 255, 0.04)',
                    color: '#f8fafc',
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '9px'
                  }}
                >
                  <img src={p.photo} alt={p.name} style={{ width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover' }} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: '0.8rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                    <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{p.displayPhone}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
