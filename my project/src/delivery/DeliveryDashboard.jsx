import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { deliveryApi } from '../services/deliveryApi';
import { useDeliveryAuth } from './DeliveryAuthContext';
import {
  Bike,
  Power,
  IndianRupee,
  Calendar,
  TrendingUp,
  Package,
  MapPin,
  Store,
  Navigation,
  Radio,
  Play,
  Square,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  XCircle
} from 'lucide-react';

const SIMULATED_ROUTE_GPS = [
  { lat: 12.9352, lng: 77.6245, progress: 20, speed: 26 },
  { lat: 12.9428, lng: 77.6295, progress: 42, speed: 34 },
  { lat: 12.9512, lng: 77.6350, progress: 65, speed: 35 },
  { lat: 12.9610, lng: 77.6402, progress: 86, speed: 22 },
  { lat: 12.9716, lng: 77.6448, progress: 100, speed: 0 }
];

export const DeliveryDashboard = () => {
  const { partnerId: routePartnerId } = useParams();
  const { partner: authPartner, setPartner: setAuthPartner } = useDeliveryAuth();

  const authPartnerId = authPartner?.id;
  const targetPartnerId = authPartnerId || routePartnerId || 'drv-sujay';

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [historyFilter, setHistoryFilter] = useState('all'); // 'all' | 'completed' | 'active'

  // Live GPS + OTP controls for active order
  const [gpsActive, setGpsActive] = useState(false);
  const [simStep, setSimStep] = useState(0);
  const [otpInput, setOtpInput] = useState('');
  const watchIdRef = useRef(null);

  const fetchDashboard = useCallback(async (id = targetPartnerId) => {
    try {
      const dashRes = await deliveryApi.getPartnerDashboard(id);
      setDashboard(dashRes);
      if (dashRes?.partner && authPartnerId === dashRes.partner.id) {
        setAuthPartner(dashRes.partner);
      }
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [targetPartnerId, authPartnerId, setAuthPartner]);

  useEffect(() => {
    const initialTimer = setTimeout(() => {
      fetchDashboard(targetPartnerId);
    }, 0);
    const interval = setInterval(() => fetchDashboard(targetPartnerId), 6000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [fetchDashboard, targetPartnerId]);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const handleToggleOnline = async () => {
    if (!dashboard?.partner) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const res = await deliveryApi.togglePartnerOnline(dashboard.partner.id, !dashboard.partner.isOnline);
      setNotice(res.message);
      await fetchDashboard(dashboard.partner.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleClaimOrder = async (orderId) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const res = await deliveryApi.claimOpenOrder(targetPartnerId, orderId);
      setNotice(res.message);
      await fetchDashboard(targetPartnerId);
    } catch (err) {
      setError(err.message);
      await fetchDashboard(targetPartnerId);
    } finally {
      setBusy(false);
    }
  };

  const handleRejectOrder = async (orderId) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const res = await deliveryApi.rejectOpenOrder(targetPartnerId, orderId);
      setNotice(res.message || `Order #${orderId} rejected.`);
      await fetchDashboard(targetPartnerId);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const toggleRealGps = () => {
    const token = dashboard?.assignmentToken;
    if (!token) return;

    if (gpsActive) {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      setGpsActive(false);
      return;
    }

    if (!navigator.geolocation) {
      setError('Device GPS unavailable. Use Simulate GPS Move instead.');
      return;
    }

    setGpsActive(true);
    setNotice('Live device GPS streaming started.');
    watchIdRef.current = navigator.geolocation.watchPosition(
      async (pos) => {
        try {
          await deliveryApi.sendLocation(token, {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: Math.round(pos.coords.accuracy || 10),
            speed: pos.coords.speed ? Math.round(pos.coords.speed * 3.6) : 30,
            routeProgress: Math.min(95, (dashboard?.activeOrder?.driverLocation?.routeProgress || 20) + 5)
          });
          fetchDashboard(targetPartnerId);
        } catch {
          // Ignore intermittent GPS ping failures
        }
      },
      (geoErr) => {
        setGpsActive(false);
        setError(`GPS error: ${geoErr.message}`);
      },
      { enableHighAccuracy: true, maximumAge: 3000 }
    );
  };

  const handleSimulateGps = async () => {
    const token = dashboard?.assignmentToken;
    if (!token) return;
    setBusy(true);
    const point = SIMULATED_ROUTE_GPS[Math.min(simStep, SIMULATED_ROUTE_GPS.length - 1)];
    try {
      await deliveryApi.sendLocation(token, {
        lat: point.lat,
        lng: point.lng,
        accuracy: 8,
        speed: point.speed,
        routeProgress: point.progress
      });
      setSimStep((s) => Math.min(SIMULATED_ROUTE_GPS.length - 1, s + 1));
      setNotice(`Live GPS sent (${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}) • Route ${point.progress}%`);
      await fetchDashboard(targetPartnerId);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleStageUpdate = async (stage) => {
    const token = dashboard?.assignmentToken;
    if (!token) return;
    setBusy(true);
    setError('');
    try {
      const res = await deliveryApi.updateStatus(token, { stage });
      setNotice(res.message);
      await fetchDashboard(targetPartnerId);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleCompleteWithOtp = async (e) => {
    e.preventDefault();
    const token = dashboard?.assignmentToken;
    if (!token) return;
    const clean = otpInput.replace(/\D/g, '');
    if (clean.length !== 4) {
      setError('Please enter the 4-digit OTP shown on the customer tracking screen.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await deliveryApi.updateStatus(token, { stage: 7, otp: clean });
      setNotice(res.message);
      setOtpInput('');
      setSimStep(0);
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      setGpsActive(false);
      await fetchDashboard(targetPartnerId);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const partner = dashboard?.partner;
  const earnings = dashboard?.earnings || {};
  const activeOrder = dashboard?.activeOrder;
  const openOrders = dashboard?.openOrders || [];
  const history = dashboard?.deliveryHistory || [];
  const filteredHistory = history.filter((row) => {
    if (historyFilter === 'completed') return row.stage >= 7;
    if (historyFilter === 'active') return row.stage < 7;
    return true;
  });

  return (
    <div style={{ maxWidth: '1220px', margin: '0 auto', padding: '24px 18px 60px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '22px' }}>
        <div>
          <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#ff7a59', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            DELIVERY PARTNER CONSOLE • {partner?.zone || 'ACTIVE SHIFT'}
          </div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 900 }}>Partner Dashboard &amp; Earnings</h1>
        </div>

        <button
          type="button"
          onClick={() => fetchDashboard(targetPartnerId)}
          style={{
            background: '#121723',
            border: '1px solid rgba(255,255,255,0.09)',
            color: '#fff',
            borderRadius: '12px',
            padding: '10px 14px',
            fontWeight: 700,
            fontSize: '0.84rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {/* Notices */}
      {error && (
        <div style={{ background: 'rgba(239,68,68,0.14)', border: '1px solid rgba(239,68,68,0.4)', color: '#fca5a5', padding: '12px 16px', borderRadius: '12px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.86rem' }}>
          <AlertTriangle size={17} /> <span>{error}</span>
        </div>
      )}
      {notice && (
        <div style={{ background: 'rgba(16,185,129,0.14)', border: '1px solid rgba(16,185,129,0.4)', color: '#6ee7b7', padding: '12px 16px', borderRadius: '12px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.86rem' }}>
          <CheckCircle2 size={17} /> <span>{notice}</span>
        </div>
      )}

      {loading && !partner ? (
        <div style={{ textAlign: 'center', padding: '60px' }}>
          <RefreshCw size={30} color="#ff4d2e" className="spin-anim" />
        </div>
      ) : partner && (
        <>
          {/* Partner Profile & Online/Offline Toggle Banner */}
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(255,77,46,0.14), rgba(139,92,246,0.12))',
              border: '1px solid rgba(255,255,255,0.09)',
              borderRadius: '20px',
              padding: '22px 24px',
              marginBottom: '22px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <img src={partner.photo} alt={partner.name} style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.25)' }} />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 900 }}>{partner.name}</h2>
                  <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 800, background: partner.isActive ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)', color: partner.isActive ? '#34d399' : '#f87171' }}>
                    {partner.isActive ? 'ADMIN: ACTIVE' : 'ADMIN: DEACTIVATED'}
                  </span>
                </div>
                <div style={{ fontSize: '0.84rem', color: '#94a3b8', marginTop: '3px' }}>
                  📞 {partner.displayPhone} • 🛵 {partner.vehicleNumber} • ⭐ {partner.rating}
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={busy || !partner.isActive}
              onClick={handleToggleOnline}
              style={{
                padding: '12px 22px',
                borderRadius: '999px',
                border: 'none',
                background: !partner.isActive
                  ? '#334155'
                  : partner.isOnline
                  ? 'linear-gradient(135deg, #10b981, #059669)'
                  : 'linear-gradient(135deg, #475569, #334155)',
                color: '#fff',
                fontWeight: 900,
                fontSize: '0.88rem',
                cursor: busy || !partner.isActive ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: partner.isOnline && partner.isActive ? '0 6px 20px rgba(16,185,129,0.35)' : 'none'
              }}
            >
              <Power size={16} />
              <span>
                {!partner.isActive
                  ? 'Deactivated by Admin'
                  : partner.isOnline
                  ? 'ONLINE — Accepting Orders'
                  : 'OFFLINE — Tap to Go Online'}
              </span>
            </button>
          </div>

          {/* 1. EARNINGS DASHBOARD CARDS */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px', marginBottom: '24px' }}>
            <div style={{ background: '#121723', border: '1px solid rgba(255,255,255,0.09)', borderRadius: '16px', padding: '18px' }}>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <IndianRupee size={14} color="#ff7a59" /> AVG PER DELIVERY
              </div>
              <div style={{ fontSize: '1.75rem', fontWeight: 900, marginTop: '6px' }}>₹{earnings.perDeliveryAvg || 65}</div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '2px' }}>Base ₹{partner.basePay || 45} + Distance Bonus + Tips</div>
            </div>

            <div style={{ background: '#121723', border: '1px solid rgba(16,185,129,0.25)', borderRadius: '16px', padding: '18px' }}>
              <div style={{ fontSize: '0.72rem', color: '#34d399', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Calendar size={14} /> TODAY (DAILY)
              </div>
              <div style={{ fontSize: '1.75rem', fontWeight: 900, color: '#fff', marginTop: '6px' }}>₹{earnings.dailyEarnings || 0}</div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '2px' }}>{earnings.dailyDeliveries || 0} deliveries completed today</div>
            </div>

            <div style={{ background: '#121723', border: '1px solid rgba(139,92,246,0.25)', borderRadius: '16px', padding: '18px' }}>
              <div style={{ fontSize: '0.72rem', color: '#c4b5fd', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <TrendingUp size={14} /> LAST 7 DAYS (WEEKLY)
              </div>
              <div style={{ fontSize: '1.75rem', fontWeight: 900, color: '#fff', marginTop: '6px' }}>₹{earnings.weeklyEarnings || 0}</div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '2px' }}>{earnings.weeklyDeliveries || 0} deliveries this week</div>
            </div>

            <div style={{ background: '#121723', border: '1px solid rgba(245,158,11,0.25)', borderRadius: '16px', padding: '18px' }}>
              <div style={{ fontSize: '0.72rem', color: '#fbbf24', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Bike size={14} /> THIS MONTH / TOTAL
              </div>
              <div style={{ fontSize: '1.75rem', fontWeight: 900, color: '#fff', marginTop: '6px' }}>
                ₹{earnings.monthlyEarnings || 0}
                <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 700 }}> / ₹{earnings.totalEarnings || 0}</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '2px' }}>{earnings.completedDeliveries || 0} total lifetime deliveries</div>
            </div>
          </div>

          {/* 2. ACTIVE DELIVERY & OPEN DELIVERY REQUESTS */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px', marginBottom: '26px' }}>
            {/* Active Delivery Console */}
            <div style={{ background: '#121723', border: '1px solid rgba(255,255,255,0.09)', borderRadius: '20px', padding: '22px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 900, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Navigation size={18} color="#ff7a59" /> Assigned Active Delivery
              </h3>

              {!activeOrder ? (
                <div style={{ padding: '26px 16px', textAlign: 'center', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', color: '#94a3b8', fontSize: '0.88rem' }}>
                  No active delivery right now. Accept an incoming delivery request on the right or open an SMS dispatch link!
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderRadius: '12px', background: 'rgba(255,77,46,0.1)', border: '1px solid rgba(255,77,46,0.28)' }}>
                    <div>
                      <div style={{ fontWeight: 900, fontSize: '1.05rem' }}>Order #{activeOrder.id}</div>
                      <div style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>{activeOrder.kitchenName} → {activeOrder.deliveryAddress}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.72rem', color: '#34d399', fontWeight: 800 }}>PAYOUT</div>
                      <div style={{ fontWeight: 900, fontSize: '1.05rem' }}>₹{activeOrder.partnerEarning?.totalEarning || 65}</div>
                    </div>
                  </div>

                  {/* GPS controls */}
                  <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.28)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 800, marginBottom: '8px' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Radio size={14} color={gpsActive ? '#10b981' : '#c4b5fd'} /> Live GPS Telemetry
                      </span>
                      <span style={{ color: activeOrder.driverLocation ? '#34d399' : '#94a3b8' }}>
                        {activeOrder.driverLocation
                          ? `${activeOrder.driverLocation.lat}, ${activeOrder.driverLocation.lng} (${activeOrder.driverLocation.speed} km/h)`
                          : 'Waiting for GPS ping'}
                      </span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      <button type="button" onClick={toggleRealGps} style={{ padding: '9px', borderRadius: '9px', border: 'none', background: gpsActive ? '#dc2626' : '#7c3aed', color: '#fff', fontWeight: 800, fontSize: '0.78rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                        {gpsActive ? <Square size={13} /> : <Play size={13} />} {gpsActive ? 'Stop GPS' : 'Start Device GPS'}
                      </button>
                      <button type="button" disabled={busy} onClick={handleSimulateGps} style={{ padding: '9px', borderRadius: '9px', border: '1px solid rgba(255,255,255,0.09)', background: 'rgba(255,255,255,0.06)', color: '#fff', fontWeight: 800, fontSize: '0.78rem', cursor: 'pointer' }}>
                        Simulate GPS Move
                      </button>
                    </div>
                  </div>

                  {/* Delivery Status Stages */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
                    {[
                      { s: 3, label: '3. Prep' },
                      { s: 4, label: '4. Packed' },
                      { s: 5, label: '5. Picked' },
                      { s: 6, label: '6. On Way' }
                    ].map((st) => (
                      <button
                        key={st.s}
                        type="button"
                        disabled={busy}
                        onClick={() => handleStageUpdate(st.s)}
                        style={{
                          padding: '8px 6px',
                          borderRadius: '8px',
                          border: activeOrder.stage === st.s ? '1.5px solid #ff4d2e' : '1px solid rgba(255,255,255,0.09)',
                          background: activeOrder.stage === st.s ? 'rgba(255,77,46,0.2)' : 'rgba(255,255,255,0.04)',
                          color: '#fff',
                          fontWeight: 800,
                          fontSize: '0.74rem',
                          cursor: 'pointer'
                        }}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>

                  {/* Customer OTP verification */}
                  <form onSubmit={handleCompleteWithOtp} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <KeyRound size={18} color="#10b981" style={{ flexShrink: 0 }} />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                      placeholder="4-digit Customer OTP"
                      style={{ flex: 1, padding: '10px 12px', borderRadius: '10px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.09)', color: '#fff', fontWeight: 800, letterSpacing: '0.18em', textAlign: 'center' }}
                    />
                    <button type="submit" disabled={busy} style={{ padding: '10px 16px', borderRadius: '10px', border: 'none', background: '#10b981', color: '#fff', fontWeight: 800, fontSize: '0.82rem', cursor: 'pointer' }}>
                      Verify OTP &amp; Deliver
                    </button>
                  </form>
                </div>
              )}
            </div>

            {/* Open Delivery Requests (Accept or Reject) */}
            <div style={{ background: '#121723', border: '1px solid rgba(255,255,255,0.09)', borderRadius: '20px', padding: '22px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 900, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Package size={18} color="#10b981" /> Incoming Delivery Requests ({openOrders.length})
              </h3>

              {!partner.isActive ? (
                <div style={{ padding: '24px', textAlign: 'center', borderRadius: '14px', background: 'rgba(239,68,68,0.08)', color: '#fca5a5', fontSize: '0.86rem' }}>
                  Account deactivated by Admin. New orders are hidden.
                </div>
              ) : !partner.isOnline ? (
                <div style={{ padding: '24px', textAlign: 'center', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', color: '#94a3b8', fontSize: '0.86rem' }}>
                  You are currently <strong>Offline</strong>. Switch to Online above to receive and accept orders.
                </div>
              ) : openOrders.length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', color: '#94a3b8', fontSize: '0.86rem' }}>
                  No pending delivery requests right now. New customer orders placed on MealGenie will appear here in real time.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {openOrders.map((ord) => (
                    <div key={ord.id} style={{ padding: '14px', borderRadius: '14px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                      <div style={{ minWidth: 0, flex: '1 1 200px' }}>
                        <div style={{ fontWeight: 900 }}>Order #{ord.id} • ₹{ord.partnerEarning?.totalEarning || 65} Payout</div>
                        <div style={{ fontSize: '0.78rem', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '5px', marginTop: '2px' }}>
                          <Store size={13} color="#ff7a59" /> {ord.kitchenName}
                        </div>
                        <div style={{ fontSize: '0.76rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <MapPin size={13} color="#10b981" /> {ord.deliveryAddress}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleRejectOrder(ord.id)}
                          style={{ padding: '9px 12px', borderRadius: '10px', border: '1px solid rgba(239,68,68,0.4)', background: 'rgba(239,68,68,0.14)', color: '#fca5a5', fontWeight: 800, fontSize: '0.8rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                          <XCircle size={14} /> Reject
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleClaimOrder(ord.id)}
                          style={{ padding: '9px 16px', borderRadius: '10px', border: 'none', background: '#10b981', color: '#fff', fontWeight: 800, fontSize: '0.82rem', cursor: 'pointer' }}
                        >
                          Accept Order
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 3. COMPLETED DELIVERIES & PER-DELIVERY EARNINGS TABLE */}
          <div style={{ background: '#121723', border: '1px solid rgba(255,255,255,0.09)', borderRadius: '20px', padding: '22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 900 }}>
                Deliveries &amp; Earnings History ({filteredHistory.length})
              </h3>
              <div style={{ display: 'flex', gap: '6px' }}>
                {[
                  { id: 'all', label: `All (${history.length})` },
                  { id: 'completed', label: `Completed (${history.filter(r => r.stage >= 7).length})` },
                  { id: 'active', label: `In Progress (${history.filter(r => r.stage < 7).length})` }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setHistoryFilter(tab.id)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '999px',
                      border: historyFilter === tab.id ? '1px solid rgba(255,77,46,0.6)' : '1px solid rgba(255,255,255,0.09)',
                      background: historyFilter === tab.id ? 'rgba(255,77,46,0.18)' : 'rgba(255,255,255,0.04)',
                      color: '#fff',
                      fontSize: '0.76rem',
                      fontWeight: 800,
                      cursor: 'pointer'
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredHistory.length === 0 ? (
              <p style={{ color: '#94a3b8', fontSize: '0.88rem' }}>No deliveries recorded in this filter yet.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
                  <thead>
                    <tr style={{ textAlign: 'left', color: '#94a3b8', borderBottom: '1px solid rgba(255,255,255,0.09)' }}>
                      <th style={{ padding: '10px 8px' }}>Order ID</th>
                      <th style={{ padding: '10px 8px' }}>Kitchen</th>
                      <th style={{ padding: '10px 8px' }}>Status</th>
                      <th style={{ padding: '10px 8px' }}>Base Pay</th>
                      <th style={{ padding: '10px 8px' }}>Distance Bonus</th>
                      <th style={{ padding: '10px 8px' }}>Tip</th>
                      <th style={{ padding: '10px 8px' }}>Total Earned</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredHistory.map((row) => (
                      <tr key={row.orderId} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <td style={{ padding: '10px 8px', fontWeight: 800 }}>#{row.orderId}</td>
                        <td style={{ padding: '10px 8px' }}>{row.kitchenName}</td>
                        <td style={{ padding: '10px 8px' }}>
                          <span style={{ padding: '3px 8px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 800, background: row.stage >= 7 ? 'rgba(16,185,129,0.18)' : 'rgba(245,158,11,0.18)', color: row.stage >= 7 ? '#34d399' : '#fbbf24' }}>
                            {row.status} {row.otpVerified ? '• OTP ✓' : ''}
                          </span>
                        </td>
                        <td style={{ padding: '10px 8px' }}>₹{row.basePay}</td>
                        <td style={{ padding: '10px 8px' }}>₹{row.distanceBonus}</td>
                        <td style={{ padding: '10px 8px' }}>₹{row.tipAmount}</td>
                        <td style={{ padding: '10px 8px', fontWeight: 900, color: '#34d399' }}>₹{row.totalEarning}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
