import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { deliveryApi } from '../services/deliveryApi';
import {
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Navigation,
  Package,
  ShieldCheck,
  Clock,
  Store,
  KeyRound,
  Radio,
  Play,
  Square,
  RefreshCw,
  IndianRupee,
  XCircle
} from 'lucide-react';

const SIMULATED_ROUTE_GPS = [
  { lat: 12.9352, lng: 77.6245, progress: 18, speed: 24 },
  { lat: 12.9415, lng: 77.6288, progress: 38, speed: 32 },
  { lat: 12.9498, lng: 77.6341, progress: 58, speed: 36 },
  { lat: 12.9585, lng: 77.6389, progress: 78, speed: 29 },
  { lat: 12.9662, lng: 77.6412, progress: 92, speed: 18 },
  { lat: 12.9716, lng: 77.6448, progress: 100, speed: 0 }
];

export const DeliveryAcceptOffer = () => {
  const { token } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [offerState, setOfferState] = useState(null);
  const [activeToken, setActiveToken] = useState(token);
  const [busy, setBusy] = useState(false);

  const [gpsActive, setGpsActive] = useState(false);
  const [lastCoords, setLastCoords] = useState(null);
  const [simStep, setSimStep] = useState(0);
  const watchIdRef = useRef(null);

  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');

  const loadOffer = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await deliveryApi.getOffer(token);
      setOfferState(res);
      if (res.assignmentToken) setActiveToken(res.assignmentToken);
      if (res.order?.driverLocation) setLastCoords(res.order.driverLocation);
    } catch (err) {
      setError(err.message || 'Unable to load dispatch offer.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    const initialTimer = setTimeout(() => {
      loadOffer();
    }, 0);
    return () => {
      clearTimeout(initialTimer);
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [loadOffer]);

  const handleAccept = async () => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const res = await deliveryApi.acceptOffer(token);
      if (res.assignmentToken) setActiveToken(res.assignmentToken);
      setNotice(res.message || 'Order assigned to you!');
      await loadOffer();
    } catch (err) {
      setError(err.message);
      await loadOffer();
    } finally {
      setBusy(false);
    }
  };

  const handleReject = async () => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const res = await deliveryApi.rejectOffer(token);
      setNotice(res.message || 'Delivery request declined.');
      await loadOffer();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const pushGps = async (coords) => {
    try {
      const res = await deliveryApi.sendLocation(activeToken, coords);
      if (res.driverLocation) setLastCoords(res.driverLocation);
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleRealGps = () => {
    if (gpsActive) {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      setGpsActive(false);
      setNotice('Paused live device GPS tracking.');
      return;
    }

    if (!navigator.geolocation) {
      setError('Geolocation unavailable in this browser. Use "Simulate GPS Move".');
      return;
    }

    setError('');
    setGpsActive(true);
    setNotice('Live GPS streaming active.');
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        pushGps({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy || 10),
          speed: pos.coords.speed ? Math.round(pos.coords.speed * 3.6) : 28,
          heading: pos.coords.heading || 0,
          routeProgress: Math.min(95, (offerState?.order?.driverLocation?.routeProgress || 20) + 5)
        });
      },
      (geoErr) => {
        setGpsActive(false);
        setError(`GPS error: ${geoErr.message}. Use "Simulate GPS Move" instead.`);
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
    );
  };

  const handleSimulateStep = async () => {
    setBusy(true);
    const point = SIMULATED_ROUTE_GPS[Math.min(simStep, SIMULATED_ROUTE_GPS.length - 1)];
    await pushGps({
      lat: point.lat,
      lng: point.lng,
      accuracy: 8,
      speed: point.speed,
      heading: 45,
      routeProgress: point.progress
    });
    setSimStep((s) => Math.min(SIMULATED_ROUTE_GPS.length - 1, s + 1));
    setNotice(`GPS updated (${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}) • ${point.progress}%`);
    setBusy(false);
  };

  const handleStage = async (stage) => {
    setBusy(true);
    setError('');
    try {
      const res = await deliveryApi.updateStatus(activeToken, { stage });
      setNotice(res.message);
      await loadOffer();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setOtpError('');
    const clean = otpInput.replace(/\D/g, '');
    if (clean.length !== 4) {
      setOtpError('Enter the 4-digit OTP shown on the customer tracking page.');
      return;
    }
    setBusy(true);
    try {
      const res = await deliveryApi.updateStatus(activeToken, { stage: 7, otp: clean });
      setNotice(res.message);
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      setGpsActive(false);
      await loadOffer();
    } catch (err) {
      setOtpError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '560px', margin: '60px auto', textAlign: 'center', padding: '20px' }}>
        <RefreshCw size={32} color="#ff4d2e" className="spin-anim" />
        <p style={{ marginTop: '12px', fontWeight: 700 }}>Opening Delivery Dispatch Link...</p>
      </div>
    );
  }

  const partner = offerState?.partner;
  const order = offerState?.order;

  return (
    <div style={{ maxWidth: '580px', margin: '0 auto', padding: '24px 16px 60px' }}>
      {partner && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img src={partner.photo} alt={partner.name} style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover' }} />
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>{partner.name}</div>
              <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                {partner.vehicleNumber} • {partner.displayPhone}
              </div>
            </div>
          </div>
          <Link
            to="/delivery"
            style={{
              padding: '8px 14px',
              borderRadius: '10px',
              background: 'rgba(16,185,129,0.14)',
              border: '1px solid rgba(16,185,129,0.35)',
              color: '#34d399',
              fontSize: '0.8rem',
              fontWeight: 800,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px'
            }}
          >
            <IndianRupee size={14} /> Partner Dashboard
          </Link>
        </div>
      )}

      {error && (
        <div style={{ background: 'rgba(239,68,68,0.14)', border: '1px solid rgba(239,68,68,0.4)', color: '#fca5a5', padding: '12px 15px', borderRadius: '12px', marginBottom: '14px', display: 'flex', gap: '8px', fontSize: '0.85rem' }}>
          <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div style={{ background: 'rgba(16,185,129,0.14)', border: '1px solid rgba(16,185,129,0.4)', color: '#6ee7b7', padding: '12px 15px', borderRadius: '12px', marginBottom: '14px', display: 'flex', gap: '8px', fontSize: '0.85rem' }}>
          <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{notice}</span>
        </div>
      )}

      {!order ? (
        <div style={{ background: '#121723', border: '1px solid rgba(255,255,255,0.09)', borderRadius: '16px', padding: '26px', textAlign: 'center' }}>
          <p style={{ color: '#94a3b8', marginBottom: '12px' }}>Dispatch offer not found or expired.</p>
          <Link to="/delivery" style={{ color: '#ff4d2e', fontWeight: 800 }}>Open Delivery Dashboard</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ background: '#121723', border: '1px solid rgba(255,255,255,0.09)', borderRadius: '18px', padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px' }}>
              <div>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 800 }}>ORDER ID</div>
                <div style={{ fontSize: '1.3rem', fontWeight: 900 }}>#{order.id}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 800 }}>YOUR PAYOUT</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#10b981' }}>
                  ₹{order.partnerEarning?.totalEarning || 65}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.86rem' }}>
              <div style={{ display: 'flex', gap: '9px' }}>
                <Store size={16} color="#ff7a59" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 700 }}>PICKUP KITCHEN</div>
                  <div style={{ fontWeight: 700 }}>{order.kitchenName}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '9px' }}>
                <MapPin size={16} color="#10b981" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 700 }}>DELIVER TO</div>
                  <div style={{ color: '#e2e8f0' }}>{order.deliveryAddress}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '9px' }}>
                <Package size={16} color="#8b5cf6" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 700 }}>ORDER VALUE ₹{order.totalAmount} • {order.paymentMethod}</div>
                  <div style={{ color: '#cbd5e1', fontSize: '0.82rem' }}>
                    {order.items?.map((it) => `${it.quantity}x ${it.food?.name || 'Dish'}`).join(', ')}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {partner && !partner.isActive && (
            <div style={{ background: 'rgba(239,68,68,0.14)', border: '1px solid rgba(239,68,68,0.4)', borderRadius: '16px', padding: '18px', textAlign: 'center', color: '#fca5a5' }}>
              <strong>Account Deactivated:</strong> Admin has deactivated your partner account. You cannot accept or deliver orders right now.
            </div>
          )}

          {offerState.canAccept && (
            <div style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.4)', borderRadius: '18px', padding: '22px', textAlign: 'center' }}>
              <div style={{ fontSize: '0.78rem', color: '#6ee7b7', fontWeight: 800, marginBottom: '6px' }}>
                ⚡ FIRST-ACCEPT-WINS DISPATCH
              </div>
              <p style={{ fontSize: '0.84rem', color: '#cbd5e1', marginBottom: '14px' }}>
                Accept this order to assign it to you, or reject it to pass to other partners.
              </p>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleReject}
                  style={{ flex: '0 0 120px', padding: '14px', borderRadius: '12px', border: '1px solid rgba(239,68,68,0.45)', background: 'rgba(239,68,68,0.15)', color: '#fca5a5', fontWeight: 800, fontSize: '0.9rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}
                >
                  <XCircle size={15} /> Reject
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleAccept}
                  style={{ flex: 1, padding: '14px', borderRadius: '12px', border: 'none', background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', fontWeight: 900, fontSize: '0.96rem', cursor: 'pointer' }}
                >
                  {busy ? 'Claiming...' : '✅ Accept Order Now'}
                </button>
              </div>
            </div>
          )}

          {offerState.isClaimedByOther && (
            <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.35)', borderRadius: '18px', padding: '22px', textAlign: 'center' }}>
              <AlertTriangle size={32} color="#f87171" style={{ marginBottom: '8px' }} />
              <h3 style={{ fontWeight: 900, marginBottom: '4px' }}>Order Already Taken</h3>
              <p style={{ fontSize: '0.85rem', color: '#fca5a5' }}>
                <strong>{offerState.claimedByName}</strong> claimed Order #{order.id} first.
              </p>
            </div>
          )}

          {offerState.isClaimedByMe && (
            <>
              {order.stage >= 7 && order.otpVerified ? (
                <div style={{ background: 'rgba(16,185,129,0.14)', border: '1px solid rgba(16,185,129,0.45)', borderRadius: '18px', padding: '24px', textAlign: 'center' }}>
                  <ShieldCheck size={38} color="#10b981" style={{ marginBottom: '8px' }} />
                  <h3 style={{ fontWeight: 900, marginBottom: '4px' }}>Delivered &amp; OTP Verified!</h3>
                  <p style={{ fontSize: '0.86rem', color: '#a7f3d0', marginBottom: '14px' }}>
                    You earned <strong>₹{order.partnerEarning?.totalEarning || 65}</strong> for Order #{order.id}.
                  </p>
                  <Link
                    to="/delivery"
                    style={{ display: 'inline-block', padding: '10px 18px', borderRadius: '10px', background: '#10b981', color: '#fff', fontWeight: 800, fontSize: '0.84rem' }}
                  >
                    View Earnings Dashboard →
                  </Link>
                </div>
              ) : (
                <>
                  <div style={{ background: '#121723', border: '1px solid rgba(139,92,246,0.35)', borderRadius: '18px', padding: '18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <span style={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: '7px' }}>
                        <Radio size={17} color={gpsActive ? '#10b981' : '#8b5cf6'} /> Live GPS Broadcaster
                      </span>
                      <span style={{ fontSize: '0.72rem', fontWeight: 800, color: gpsActive ? '#10b981' : '#94a3b8' }}>
                        {gpsActive ? '● STREAMING' : 'STANDBY'}
                      </span>
                    </div>
                    {lastCoords && (
                      <div style={{ background: 'rgba(255,255,255,0.04)', padding: '9px 12px', borderRadius: '10px', fontSize: '0.78rem', color: '#cbd5e1', marginBottom: '10px' }}>
                        📍 {lastCoords.lat}, {lastCoords.lng} • {lastCoords.speed} km/h
                      </div>
                    )}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <button type="button" onClick={toggleRealGps} style={{ padding: '10px', borderRadius: '10px', border: 'none', background: gpsActive ? '#dc2626' : '#7c3aed', color: '#fff', fontWeight: 800, fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                        {gpsActive ? <Square size={14} /> : <Play size={14} />}
                        <span>{gpsActive ? 'Stop GPS' : 'Start Device GPS'}</span>
                      </button>
                      <button type="button" disabled={busy} onClick={handleSimulateStep} style={{ padding: '10px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.16)', background: 'rgba(255,255,255,0.06)', color: '#fff', fontWeight: 800, fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                        <Navigation size={14} color="#ff7a59" /> Simulate GPS Move
                      </button>
                    </div>
                  </div>

                  <div style={{ background: '#121723', border: '1px solid rgba(255,255,255,0.09)', borderRadius: '18px', padding: '18px' }}>
                    <div style={{ fontWeight: 800, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '7px' }}>
                      <Clock size={16} color="#ff7a59" /> Stage ({order.stage}/7)
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      {[
                        { s: 3, label: '3. Preparing' },
                        { s: 4, label: '4. Packed' },
                        { s: 5, label: '5. Picked Up' },
                        { s: 6, label: '6. On the Way' }
                      ].map((it) => (
                        <button key={it.s} type="button" disabled={busy} onClick={() => handleStage(it.s)} style={{ padding: '10px', borderRadius: '10px', border: order.stage === it.s ? '1.5px solid #ff4d2e' : '1px solid rgba(255,255,255,0.09)', background: order.stage === it.s ? 'rgba(255,77,46,0.18)' : 'rgba(255,255,255,0.04)', color: '#fff', fontWeight: 800, fontSize: '0.8rem', cursor: 'pointer' }}>
                          {it.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ background: '#121723', border: '1px solid rgba(16,185,129,0.35)', borderRadius: '18px', padding: '18px' }}>
                    <div style={{ fontWeight: 800, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '7px' }}>
                      <KeyRound size={17} color="#10b981" /> Customer OTP Delivery Verification
                    </div>
                    <form onSubmit={handleVerifyOtp} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '10px' }}>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        value={otpInput}
                        onChange={(e) => { setOtpInput(e.target.value.replace(/\D/g, '')); setOtpError(''); }}
                        placeholder="4-digit OTP"
                        style={{ flex: '1 1 120px', padding: '11px', borderRadius: '10px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.09)', color: '#fff', fontSize: '1.1rem', fontWeight: 900, textAlign: 'center', letterSpacing: '0.25em' }}
                      />
                      <button type="submit" disabled={busy} style={{ flex: '1 1 170px', padding: '11px 16px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>
                        {busy ? 'Verifying...' : 'Verify OTP & Deliver'}
                      </button>
                    </form>
                    {otpError && <div style={{ color: '#f87171', fontSize: '0.78rem', marginTop: '6px' }}>{otpError}</div>}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
