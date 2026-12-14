import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import {
  Bike,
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
  RefreshCw
} from 'lucide-react';

// Base coordinates (Bengaluru / Kolkata demo path) for indoor GPS simulation
const SIMULATED_ROUTE_GPS = [
  { lat: 12.9352, lng: 77.6245, progress: 15, speed: 24 },
  { lat: 12.9415, lng: 77.6288, progress: 35, speed: 32 },
  { lat: 12.9498, lng: 77.6341, progress: 55, speed: 36 },
  { lat: 12.9585, lng: 77.6389, progress: 75, speed: 29 },
  { lat: 12.9662, lng: 77.6412, progress: 92, speed: 18 },
  { lat: 12.9716, lng: 77.6448, progress: 100, speed: 0 }
];

export const DeliveryPartnerPortal = () => {
  const { token } = useParams();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [offerState, setOfferState] = useState(null);
  const [activeToken, setActiveToken] = useState(token);
  const [actionBusy, setActionBusy] = useState(false);
  const [notice, setNotice] = useState('');

  // Live GPS state
  const [gpsActive, setGpsActive] = useState(false);
  const [lastCoords, setLastCoords] = useState(null);
  const [simStepIndex, setSimStepIndex] = useState(0);
  const watchIdRef = useRef(null);

  // Delivery OTP state
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');

  const loadOffer = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getDeliveryOffer(token);
      setOfferState(res);
      if (res.assignmentToken) {
        setActiveToken(res.assignmentToken);
      }
      if (res.order?.driverLocation) {
        setLastCoords(res.order.driverLocation);
      }
    } catch (err) {
      setError(err.message || 'Unable to load this delivery offer link.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOffer();
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [token]);

  const handleAcceptOrder = async () => {
    setActionBusy(true);
    setNotice('');
    setError('');
    try {
      const res = await api.acceptDeliveryOffer(token);
      if (res.assignmentToken) {
        setActiveToken(res.assignmentToken);
      }
      setNotice(res.message || 'Order assigned to you!');
      await loadOffer();
    } catch (err) {
      setError(err.message || 'Could not claim this order.');
      await loadOffer();
    } finally {
      setActionBusy(false);
    }
  };

  const pushGpsCoordinates = async (coords) => {
    try {
      const res = await api.sendDriverLocation(activeToken, coords);
      if (res.driverLocation) {
        setLastCoords(res.driverLocation);
      }
    } catch (err) {
      setError(err.message || 'Failed to update GPS location.');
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
      setError('Geolocation is not supported by this browser. Use "Simulate GPS Move" below instead.');
      return;
    }

    setError('');
    setGpsActive(true);
    setNotice('Live GPS broadcaster active — sending location to customer map.');

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const speedKmh = pos.coords.speed ? Math.round(pos.coords.speed * 3.6) : 28;
        pushGpsCoordinates({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy || 10),
          speed: speedKmh,
          heading: pos.coords.heading || 0,
          routeProgress: Math.min(95, (offerState?.order?.driverLocation?.routeProgress || 20) + 5)
        });
      },
      (geoErr) => {
        setGpsActive(false);
        setError(`GPS permission/signal notice: ${geoErr.message}. You can still use "Simulate GPS Move" below.`);
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
    );
  };

  const handleSimulateGpsStep = async () => {
    setActionBusy(true);
    const point = SIMULATED_ROUTE_GPS[Math.min(simStepIndex, SIMULATED_ROUTE_GPS.length - 1)];
    await pushGpsCoordinates({
      lat: point.lat,
      lng: point.lng,
      accuracy: 8,
      speed: point.speed,
      heading: 45,
      routeProgress: point.progress
    });
    setSimStepIndex(prev => Math.min(SIMULATED_ROUTE_GPS.length - 1, prev + 1));
    setNotice(`Sent GPS ping (${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}) • Route ${point.progress}%`);
    setActionBusy(false);
  };

  const handleStageUpdate = async (newStage) => {
    setActionBusy(true);
    setError('');
    setNotice('');
    try {
      const res = await api.updateDeliveryPartnerStatus(activeToken, { stage: newStage });
      setNotice(res.message);
      await loadOffer();
    } catch (err) {
      setError(err.message || 'Could not update delivery status.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleVerifyOtpAndComplete = async (e) => {
    e.preventDefault();
    setOtpError('');
    setError('');
    const clean = otpInput.replace(/\D/g, '');
    if (clean.length !== 4) {
      setOtpError('Enter the 4-digit OTP shown on the customer’s screen.');
      return;
    }

    setActionBusy(true);
    try {
      const res = await api.updateDeliveryPartnerStatus(activeToken, { stage: 7, otp: clean });
      setNotice(res.message || 'OTP verified! Delivery completed.');
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      setGpsActive(false);
      await loadOffer();
    } catch (err) {
      setOtpError(err.message || 'Invalid Delivery OTP.');
    } finally {
      setActionBusy(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0c10', color: '#fff', padding: '20px' }}>
        <div style={{ textAlign: 'center' }}>
          <RefreshCw size={32} color="#ff4d2e" className="spin-anim" />
          <div style={{ marginTop: '12px', fontWeight: 700 }}>Verifying Partner Dispatch Link...</div>
        </div>
      </div>
    );
  }

  const partner = offerState?.partner;
  const order = offerState?.order;

  return (
    <div style={{ minHeight: '100vh', background: '#0a0c10', color: '#fff', padding: '24px 16px 60px' }}>
      <div style={{ maxWidth: '540px', margin: '0 auto' }}>
        {/* Header Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #ff4d2e, #ff2a00)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bike size={22} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#ff7a59', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                MEALGENIE PARTNER PORTAL
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: 900 }}>
                {partner ? partner.name : 'Delivery Dispatch'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={loadOffer}
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff', borderRadius: '10px', padding: '8px 12px', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        {/* Banners */}
        {error && (
          <div style={{ background: 'rgba(239,68,68,0.14)', border: '1px solid rgba(239,68,68,0.4)', color: '#fca5a5', padding: '14px 16px', borderRadius: '14px', marginBottom: '16px', display: 'flex', gap: '10px', fontSize: '0.86rem' }}>
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div style={{ background: 'rgba(16,185,129,0.14)', border: '1px solid rgba(16,185,129,0.4)', color: '#6ee7b7', padding: '14px 16px', borderRadius: '14px', marginBottom: '16px', display: 'flex', gap: '10px', fontSize: '0.86rem' }}>
            <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{notice}</span>
          </div>
        )}

        {!order ? (
          <div style={{ background: '#141822', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px', padding: '28px', textAlign: 'center' }}>
            <p style={{ color: '#94a3b8', marginBottom: '16px' }}>This delivery dispatch link is unavailable or expired.</p>
            <Link to="/" style={{ color: '#ff7a59', fontWeight: 800 }}>Return to MealGenie</Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Partner Identity Strip */}
            {partner && (
              <div style={{ background: '#141822', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
                <img src={partner.photo} alt={partner.name} style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: '1rem' }}>{partner.name}</div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                    {partner.vehicleNumber} • {partner.displayPhone}
                  </div>
                </div>
                <span style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 800, background: offerState.isClaimedByMe ? 'rgba(16,185,129,0.2)' : offerState.isClaimedByOther ? 'rgba(239,68,68,0.2)' : 'rgba(245,158,11,0.2)', color: offerState.isClaimedByMe ? '#10b981' : offerState.isClaimedByOther ? '#f87171' : '#fbbf24' }}>
                  {offerState.isClaimedByMe ? 'ASSIGNED TO YOU' : offerState.isClaimedByOther ? 'CLAIMED' : 'OPEN OFFER'}
                </span>
              </div>
            )}

            {/* Order Info Card */}
            <div style={{ background: '#141822', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px', padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 800 }}>ORDER ID</div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 900 }}>#{order.id}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 800 }}>TOTAL AMOUNT</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#ff7a59' }}>₹{order.totalAmount}</div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.88rem' }}>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <Store size={17} color="#ff7a59" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700 }}>PICKUP KITCHEN</div>
                    <div style={{ fontWeight: 700 }}>{order.kitchenName}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <MapPin size={17} color="#10b981" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700 }}>DELIVER TO CUSTOMER</div>
                    <div style={{ fontWeight: 600, color: '#e2e8f0' }}>{order.deliveryAddress}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <Package size={17} color="#8b5cf6" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700 }}>ITEMS ({order.items?.length || 0}) • {order.paymentMethod}</div>
                    <div style={{ color: '#cbd5e1', fontSize: '0.82rem' }}>
                      {order.items?.map(it => `${it.quantity}x ${it.food?.name || 'Item'}`).join(', ')}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* CASE 1: AVAILABLE TO CLAIM (FIRST-ACCEPT-WINS) */}
            {offerState.canAccept && (
              <div style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.16), rgba(5,150,105,0.08))', border: '1px solid rgba(16,185,129,0.4)', borderRadius: '18px', padding: '22px', textAlign: 'center' }}>
                <div style={{ fontSize: '0.82rem', color: '#6ee7b7', fontWeight: 800, marginBottom: '6px' }}>
                  ⚡ FIRST-ACCEPT-WINS DISPATCH
                </div>
                <p style={{ fontSize: '0.86rem', color: '#cbd5e1', marginBottom: '16px' }}>
                  Tap below immediately to claim Order #{order.id} before another partner accepts it.
                </p>
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={handleAcceptOrder}
                  style={{
                    width: '100%',
                    padding: '15px',
                    borderRadius: '14px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #10b981, #059669)',
                    color: '#fff',
                    fontWeight: 900,
                    fontSize: '1rem',
                    cursor: actionBusy ? 'not-allowed' : 'pointer',
                    boxShadow: '0 8px 24px rgba(16, 185, 129, 0.35)'
                  }}
                >
                  {actionBusy ? 'Claiming Order...' : '✅ Accept Order Now'}
                </button>
              </div>
            )}

            {/* CASE 2: ALREADY CLAIMED BY ANOTHER PARTNER */}
            {offerState.isClaimedByOther && (
              <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.35)', borderRadius: '18px', padding: '24px', textAlign: 'center' }}>
                <AlertTriangle size={34} color="#f87171" style={{ marginBottom: '10px' }} />
                <h2 style={{ fontSize: '1.2rem', fontWeight: 900, color: '#fff', marginBottom: '6px' }}>
                  Order Already Accepted
                </h2>
                <p style={{ color: '#fca5a5', fontSize: '0.88rem' }}>
                  <strong>{offerState.claimedByName || 'Another partner'}</strong> accepted Order #{order.id} first. This offer link is now closed.
                </p>
              </div>
            )}

            {/* CASE 3: CLAIMED BY THIS PARTNER -> LIVE GPS + STATUS + OTP */}
            {offerState.isClaimedByMe && (
              <>
                {order.stage >= 7 && order.otpVerified ? (
                  <div style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.45)', borderRadius: '18px', padding: '26px', textAlign: 'center' }}>
                    <ShieldCheck size={40} color="#10b981" style={{ marginBottom: '10px' }} />
                    <h2 style={{ fontSize: '1.3rem', fontWeight: 900, marginBottom: '6px' }}>Delivery Completed &amp; Verified!</h2>
                    <p style={{ fontSize: '0.86rem', color: '#a7f3d0' }}>
                      Customer OTP verified successfully for Order #{order.id}. Great job, {partner?.name}!
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Live GPS Broadcaster */}
                    <div style={{ background: '#141822', border: '1px solid rgba(139,92,246,0.35)', borderRadius: '18px', padding: '20px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Radio size={18} color={gpsActive ? '#10b981' : '#8b5cf6'} />
                          <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>Real-Time GPS Tracking</h3>
                        </div>
                        <span style={{ fontSize: '0.72rem', fontWeight: 800, color: gpsActive ? '#10b981' : '#94a3b8' }}>
                          {gpsActive ? '● STREAMING' : 'STANDBY'}
                        </span>
                      </div>

                      {lastCoords && (
                        <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '10px', padding: '10px 12px', fontSize: '0.78rem', color: '#cbd5e1', marginBottom: '12px' }}>
                          📍 Lat: <strong>{lastCoords.lat}</strong>, Lng: <strong>{lastCoords.lng}</strong> • Speed: <strong>{lastCoords.speed} km/h</strong>
                        </div>
                      )}

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <button
                          type="button"
                          onClick={toggleRealGps}
                          style={{
                            padding: '11px',
                            borderRadius: '12px',
                            border: 'none',
                            background: gpsActive ? '#dc2626' : 'linear-gradient(135deg, #8b5cf6, #6d28d9)',
                            color: '#fff',
                            fontWeight: 800,
                            fontSize: '0.82rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px'
                          }}
                        >
                          {gpsActive ? <Square size={14} /> : <Play size={14} />}
                          <span>{gpsActive ? 'Stop Device GPS' : 'Start Device GPS'}</span>
                        </button>

                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={handleSimulateGpsStep}
                          style={{
                            padding: '11px',
                            borderRadius: '12px',
                            border: '1px solid rgba(255,255,255,0.16)',
                            background: 'rgba(255,255,255,0.06)',
                            color: '#fff',
                            fontWeight: 800,
                            fontSize: '0.82rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px'
                          }}
                        >
                          <Navigation size={14} color="#ff7a59" />
                          <span>Simulate GPS Move</span>
                        </button>
                      </div>
                    </div>

                    {/* Stage Progression Controls */}
                    <div style={{ background: '#141822', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px', padding: '20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                        <Clock size={17} color="#ff7a59" />
                        <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>Update Delivery Stage (Current: {order.stage}/7)</h3>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                        {[
                          { s: 3, label: '3. Preparing' },
                          { s: 4, label: '4. Packed & Ready' },
                          { s: 5, label: '5. Picked Up' },
                          { s: 6, label: '6. On the Way' }
                        ].map(item => (
                          <button
                            key={item.s}
                            type="button"
                            disabled={actionBusy}
                            onClick={() => handleStageUpdate(item.s)}
                            style={{
                              padding: '10px',
                              borderRadius: '10px',
                              border: order.stage === item.s ? '1.5px solid #ff4d2e' : '1px solid rgba(255,255,255,0.1)',
                              background: order.stage === item.s ? 'rgba(255,77,46,0.18)' : 'rgba(255,255,255,0.04)',
                              color: '#fff',
                              fontWeight: 800,
                              fontSize: '0.8rem',
                              cursor: 'pointer'
                            }}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Customer Delivery OTP Verification */}
                    <div style={{ background: '#141822', border: '1px solid rgba(16,185,129,0.35)', borderRadius: '18px', padding: '20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                        <KeyRound size={18} color="#10b981" />
                        <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>Complete Delivery with Customer OTP</h3>
                      </div>
                      <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '12px' }}>
                        Ask the customer for their 4-digit Delivery OTP shown on their MealGenie tracking page.
                      </p>

                      <form onSubmit={handleVerifyOtpAndComplete} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          value={otpInput}
                          onChange={(e) => {
                            setOtpInput(e.target.value.replace(/\D/g, ''));
                            if (otpError) setOtpError('');
                          }}
                          placeholder="4-digit OTP"
                          style={{
                            flex: '1 1 130px',
                            padding: '12px 14px',
                            borderRadius: '12px',
                            background: 'rgba(255,255,255,0.06)',
                            border: otpError ? '1.5px solid #ef4444' : '1px solid rgba(255,255,255,0.16)',
                            color: '#fff',
                            fontSize: '1.1rem',
                            fontWeight: 900,
                            letterSpacing: '0.25em',
                            textAlign: 'center',
                            outline: 'none'
                          }}
                        />
                        <button
                          type="submit"
                          disabled={actionBusy}
                          style={{
                            flex: '1 1 180px',
                            padding: '12px 16px',
                            borderRadius: '12px',
                            border: 'none',
                            background: 'linear-gradient(135deg, #10b981, #059669)',
                            color: '#fff',
                            fontWeight: 800,
                            fontSize: '0.88rem',
                            cursor: actionBusy ? 'not-allowed' : 'pointer'
                          }}
                        >
                          {actionBusy ? 'Verifying...' : 'Verify OTP & Deliver'}
                        </button>
                      </form>
                      {otpError && (
                        <div style={{ color: '#f87171', fontSize: '0.78rem', fontWeight: 600, marginTop: '8px' }}>
                          {otpError}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
