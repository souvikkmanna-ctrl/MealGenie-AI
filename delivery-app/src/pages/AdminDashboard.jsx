import React, { useState, useEffect } from 'react';
import { deliveryApi, setAdminToken } from '../services/api';
import {
  ShieldCheck,
  Users,
  Radio,
  MapPin,
  Download,
  IndianRupee,
  Lock,
  LogOut,
  Power,
  RefreshCw,
  Bike,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

const MAP_WAYPOINTS = [
  { x: 90, y: 240 },
  { x: 185, y: 210 },
  { x: 290, y: 180 },
  { x: 395, y: 145 },
  { x: 500, y: 110 },
  { x: 610, y: 75 }
];

const getOrderPlotPoint = (delivery, index) => {
  const progress =
    typeof delivery.driverLocation?.routeProgress === 'number'
      ? delivery.driverLocation.routeProgress
      : delivery.stage <= 2
      ? 10
      : delivery.stage <= 4
      ? 25
      : delivery.stage === 5
      ? 45
      : 72;
  const frac = Math.min(1, Math.max(0, progress / 100));
  const seg = Math.min(MAP_WAYPOINTS.length - 2, Math.floor(frac * (MAP_WAYPOINTS.length - 1)));
  const segFrac = frac * (MAP_WAYPOINTS.length - 1) - seg;
  const p1 = MAP_WAYPOINTS[seg];
  const p2 = MAP_WAYPOINTS[seg + 1];
  const offset = (index % 3) * 14 - 14;
  return {
    x: p1.x + (p2.x - p1.x) * segFrac,
    y: p1.y + (p2.y - p1.y) * segFrac + offset
  };
};

export const AdminDashboard = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');

  const [overview, setOverview] = useState(null);
  const [filterPartner, setFilterPartner] = useState('all');
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [busyId, setBusyId] = useState('');
  const [notice, setNotice] = useState('');

  const fetchOverview = async (pId = filterPartner, period = filterPeriod) => {
    try {
      const data = await deliveryApi.getAdminOverview(pId, period);
      setOverview(data);
    } catch (err) {
      if (err.message?.includes('401') || err.message?.includes('Admin')) {
        setIsAdmin(false);
      }
    }
  };

  useEffect(() => {
    deliveryApi.adminMe()
      .then(() => {
        setIsAdmin(true);
        fetchOverview();
      })
      .catch(() => setIsAdmin(false))
      .finally(() => setCheckingAuth(false));
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    fetchOverview(filterPartner, filterPeriod);
  }, [isAdmin, filterPartner, filterPeriod]);

  // Real-time SSE monitoring + polling fallback
  useEffect(() => {
    if (!isAdmin) return;
    let es;
    try {
      es = new EventSource('/api/delivery/stream/all');
      const refresh = () => fetchOverview(filterPartner, filterPeriod);
      es.addEventListener('order_created', refresh);
      es.addEventListener('order_accepted', refresh);
      es.addEventListener('location_updated', refresh);
      es.addEventListener('status_updated', refresh);
      es.addEventListener('order_delivered', refresh);
      es.addEventListener('partner_status_updated', refresh);
    } catch {}

    const poll = setInterval(() => fetchOverview(filterPartner, filterPeriod), 6000);
    return () => {
      if (es) es.close();
      clearInterval(poll);
    };
  }, [isAdmin, filterPartner, filterPeriod]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await deliveryApi.adminLogin(passcode);
      if (res.token) setAdminToken(res.token);
      setIsAdmin(true);
      await fetchOverview();
    } catch (err) {
      setAuthError(err.message || 'Invalid passcode');
    }
  };

  const handleLogout = async () => {
    await deliveryApi.adminLogout().catch(() => {});
    setAdminToken(null);
    setIsAdmin(false);
  };

  const handleToggleActivation = async (partner) => {
    setBusyId(partner.id);
    setNotice('');
    try {
      const res = await deliveryApi.togglePartnerActivation(partner.id, !partner.isActive);
      setNotice(res.message);
      await fetchOverview();
    } catch (err) {
      setNotice(err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleExportCsv = () => {
    const rows = overview?.reportRows || [];
    const header = ['Order ID', 'Partner', 'Kitchen', 'Address', 'Status', 'OTP Verified', 'Base Pay', 'Bonus', 'Tip', 'Total Earning', 'Date'];
    const csvLines = [
      header.join(','),
      ...rows.map(r => [
        r.orderId,
        `"${r.partnerName}"`,
        `"${r.kitchenName}"`,
        `"${(r.deliveryAddress || '').replace(/"/g, '""')}"`,
        `"${r.status}"`,
        r.otpVerified ? 'Yes' : 'No',
        r.basePay,
        r.distanceBonus,
        r.tipAmount,
        r.totalEarning,
        `"${r.deliveredAt || r.placedAt}"`
      ].join(','))
    ];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mealgenie-delivery-report-${filterPartner}-${filterPeriod}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (checkingAuth) {
    return (
      <div style={{ textAlign: 'center', padding: '80px' }}>
        <RefreshCw size={28} color="#ff4d2e" className="spin-anim" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div style={{ maxWidth: '420px', margin: '60px auto', padding: '20px' }}>
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '22px', padding: '28px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(255,77,46,0.16)', color: '#ff7a59', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
            <Lock size={24} />
          </div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 900, marginBottom: '6px' }}>Admin Control Login</h1>
          <p style={{ fontSize: '0.84rem', color: 'var(--muted)', marginBottom: '18px' }}>
            Enter Admin Passcode to manage all 5 delivery partners, live GPS monitoring, and earnings reports.
          </p>
          {authError && (
            <div style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)', color: '#fca5a5', padding: '10px 12px', borderRadius: '10px', fontSize: '0.82rem', marginBottom: '12px' }}>
              {authError}
            </div>
          )}
          <form onSubmit={handleLogin}>
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter Admin Passcode"
              style={{ width: '100%', padding: '12px 14px', borderRadius: '12px', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border)', color: '#fff', fontSize: '0.94rem', marginBottom: '12px' }}
            />
            <button type="submit" style={{ width: '100%', padding: '12px', borderRadius: '12px', border: 'none', background: 'linear-gradient(135deg, #ff4d2e, #ff2a00)', color: '#fff', fontWeight: 800, cursor: 'pointer', marginBottom: '10px' }}>
              Unlock Admin Dashboard
            </button>
            <button
              type="button"
              onClick={() => setPasscode('admin123')}
              style={{ width: '100%', padding: '9px', borderRadius: '10px', border: '1px dashed var(--border)', background: 'transparent', color: 'var(--muted)', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}
            >
              ⚡ Fill Default Demo Passcode (admin123)
            </button>
          </form>
        </div>
      </div>
    );
  }

  const totals = overview?.platformTotals || {};
  const partners = overview?.partners || [];
  const activeDeliveries = overview?.activeDeliveries || [];
  const reportRows = overview?.reportRows || [];

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '24px 18px 60px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '22px' }}>
        <div>
          <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#34d399', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            MEALGENIE DISPATCH OPERATIONS CENTER
          </div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 900 }}>Admin Delivery Partner Dashboard</h1>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button type="button" onClick={() => fetchOverview()} style={{ background: 'var(--card)', border: '1px solid var(--border)', color: '#fff', borderRadius: '10px', padding: '9px 14px', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button type="button" onClick={handleLogout} style={{ background: 'rgba(239,68,68,0.14)', border: '1px solid rgba(239,68,68,0.35)', color: '#f87171', borderRadius: '10px', padding: '9px 14px', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>

      {notice && (
        <div style={{ background: 'rgba(16,185,129,0.14)', border: '1px solid rgba(16,185,129,0.35)', color: '#6ee7b7', padding: '11px 16px', borderRadius: '12px', marginBottom: '18px', fontSize: '0.86rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={16} /> <span>{notice}</span>
        </div>
      )}

      {/* Platform Summary KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '24px' }}>
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '16px' }}>
          <div style={{ fontSize: '0.72rem', color: 'var(--muted)', fontWeight: 800 }}>ACTIVE PARTNERS</div>
          <div style={{ fontSize: '1.65rem', fontWeight: 900, marginTop: '4px' }}>{totals.activePartners || 0} / 5</div>
          <div style={{ fontSize: '0.75rem', color: '#34d399' }}>{totals.onlinePartners || 0} Online Ready</div>
        </div>
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '16px' }}>
          <div style={{ fontSize: '0.72rem', color: 'var(--muted)', fontWeight: 800 }}>LIVE ACTIVE DELIVERIES</div>
          <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#ff7a59', marginTop: '4px' }}>{activeDeliveries.length}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Real-time SSE monitored</div>
        </div>
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '16px' }}>
          <div style={{ fontSize: '0.72rem', color: 'var(--muted)', fontWeight: 800 }}>DAILY / WEEKLY PAYOUT</div>
          <div style={{ fontSize: '1.65rem', fontWeight: 900, marginTop: '4px' }}>₹{totals.dailyEarnings || 0} / ₹{totals.weeklyEarnings || 0}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Partner earnings</div>
        </div>
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '16px' }}>
          <div style={{ fontSize: '0.72rem', color: 'var(--muted)', fontWeight: 800 }}>MONTHLY / LIFETIME</div>
          <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#34d399', marginTop: '4px' }}>₹{totals.monthlyEarnings || 0} / ₹{totals.totalEarnings || 0}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{totals.completedDeliveries || 0} completed orders</div>
        </div>
      </div>

      {/* 1. MANAGE ALL 5 PARTNERS (ACTIVATION + ONLINE/OFFLINE) */}
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '20px', padding: '22px', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 900, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Users size={18} color="#ff7a59" /> Manage All 5 Delivery Partners
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '14px' }}>
          {partners.map(p => (
            <div key={p.id} style={{ background: 'var(--card-alt)', border: p.isActive ? '1px solid var(--border)' : '1px solid rgba(239,68,68,0.4)', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px', opacity: p.isActive ? 1 : 0.8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img src={p.photo} alt={p.name} style={{ width: '46px', height: '46px', borderRadius: '50%', objectFit: 'cover' }} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: '0.96rem' }}>{p.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{p.displayPhone}</div>
                  <div style={{ fontSize: '0.72rem', color: '#fbbf24' }}>★ {p.rating} • {p.vehicleNumber}</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                <span style={{ padding: '3px 8px', borderRadius: '999px', fontSize: '0.68rem', fontWeight: 800, background: p.isOnline && p.isActive ? 'rgba(16,185,129,0.2)' : 'rgba(148,163,184,0.16)', color: p.isOnline && p.isActive ? '#34d399' : '#94a3b8' }}>
                  {p.isOnline && p.isActive ? '● ONLINE' : '○ OFFLINE'}
                </span>
                <span style={{ padding: '3px 8px', borderRadius: '999px', fontSize: '0.68rem', fontWeight: 800, background: p.isActive ? 'rgba(59,130,246,0.2)' : 'rgba(239,68,68,0.2)', color: p.isActive ? '#93c5fd' : '#f87171' }}>
                  {p.isActive ? 'ACTIVE' : 'DEACTIVATED'}
                </span>
              </div>

              <div style={{ fontSize: '0.78rem', color: '#cbd5e1', display: 'flex', justifyContent: 'space-between' }}>
                <span>Delivered: <strong>{p.earnings?.completedDeliveries || 0}</strong></span>
                <span>Earned: <strong style={{ color: '#34d399' }}>₹{p.earnings?.totalEarnings || 0}</strong></span>
              </div>

              <button
                type="button"
                disabled={busyId === p.id}
                onClick={() => handleToggleActivation(p)}
                style={{
                  marginTop: 'auto',
                  padding: '9px',
                  borderRadius: '10px',
                  border: 'none',
                  background: p.isActive ? 'rgba(239,68,68,0.2)' : 'linear-gradient(135deg, #10b981, #059669)',
                  color: p.isActive ? '#fca5a5' : '#fff',
                  fontWeight: 800,
                  fontSize: '0.78rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <Power size={13} />
                <span>{busyId === p.id ? 'Updating...' : p.isActive ? 'Deactivate Partner' : 'Activate Partner'}</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 2. ACTIVE DELIVERY MONITORING & LIVE GPS MAP */}
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '20px', padding: '22px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Radio size={18} color="#10b981" className="pulse-dot" /> Active Delivery Monitoring &amp; Live GPS Map
          </h2>
          <span style={{ fontSize: '0.76rem', color: '#34d399', fontWeight: 700 }}>
            {activeDeliveries.length} Active Order(s)
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '18px' }}>
          {/* Live Radar GPS Map */}
          <div style={{ background: '#070a12', border: '1px solid rgba(139,92,246,0.3)', borderRadius: '16px', padding: '14px', position: 'relative' }}>
            <svg viewBox="0 0 700 300" style={{ width: '100%', height: '270px', display: 'block' }}>
              <defs>
                <pattern id="adminGrid" width="28" height="28" patternUnits="userSpaceOnUse">
                  <path d="M 28 0 L 0 0 0 28" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="700" height="300" fill="url(#adminGrid)" rx="12" />
              <polyline
                points={MAP_WAYPOINTS.map(pt => `${pt.x},${pt.y}`).join(' ')}
                fill="none"
                stroke="rgba(139,92,246,0.55)"
                strokeWidth="4"
                strokeDasharray="8 6"
              />
              <circle cx="90" cy="240" r="10" fill="#ff4d2e" />
              <text x="108" y="244" fill="#ff7a59" fontSize="11" fontWeight="700">Kitchen Hub</text>
              <circle cx="610" cy="75" r="10" fill="#10b981" />
              <text x="530" y="60" fill="#34d399" fontSize="11" fontWeight="700">Delivery Zone</text>

              {activeDeliveries.map((del, i) => {
                const pt = getOrderPlotPoint(del, i);
                return (
                  <g key={del.id} transform={`translate(${pt.x}, ${pt.y})`}>
                    <circle r="18" fill="rgba(16,185,129,0.22)" />
                    <circle r="9" fill={del.driver ? '#8b5cf6' : '#f59e0b'} stroke="#fff" strokeWidth="2.5" />
                    <text x="14" y="-8" fill="#fff" fontSize="11" fontWeight="800">
                      #{del.id} ({del.driver?.name?.split(' ')[0] || 'Open'})
                    </text>
                  </g>
                );
              })}
            </svg>
            <div style={{ fontSize: '0.74rem', color: 'var(--muted)', marginTop: '6px', display: 'flex', justifyContent: 'space-between' }}>
              <span>Purple Pin = Assigned Partner Live GPS</span>
              <span>Amber Pin = Awaiting First Accept</span>
            </div>
          </div>

          {/* Live Deliveries List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '305px', overflowY: 'auto' }}>
            {activeDeliveries.length === 0 ? (
              <div style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--muted)', background: 'rgba(255,255,255,0.02)', borderRadius: '14px' }}>
                No active deliveries right now.
              </div>
            ) : activeDeliveries.map(del => (
              <div key={del.id} style={{ padding: '12px 14px', borderRadius: '14px', background: 'var(--card-alt)', border: '1px solid var(--border)', fontSize: '0.82rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <strong style={{ fontSize: '0.92rem' }}>#{del.id} • {del.kitchenName}</strong>
                  <span style={{ color: del.driver ? '#34d399' : '#fbbf24', fontWeight: 800 }}>
                    Stage {del.stage}/7 ({del.status})
                  </span>
                </div>
                <div style={{ color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                  <Bike size={14} color="#8b5cf6" />
                  <span>Partner: <strong>{del.driver?.name || 'Searching among online partners...'}</strong></span>
                </div>
                <div style={{ color: 'var(--muted)', display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                  <span>
                    <MapPin size={12} style={{ verticalAlign: 'middle' }} />{' '}
                    {del.driverLocation
                      ? `GPS: ${del.driverLocation.lat}, ${del.driverLocation.lng} (${del.driverLocation.speed} km/h)`
                      : 'No GPS ping yet'}
                  </span>
                  <span>ETA: {del.etaMinutes} min</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. PARTNER-WISE DELIVERY HISTORY & EARNINGS REPORTS */}
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '20px', padding: '22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IndianRupee size={18} color="#fbbf24" /> Partner-Wise Delivery History &amp; Earnings Reports
          </h2>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <select
              value={filterPartner}
              onChange={(e) => setFilterPartner(e.target.value)}
              style={{ background: 'var(--card-alt)', color: '#fff', border: '1px solid var(--border)', borderRadius: '10px', padding: '8px 12px', fontSize: '0.82rem', fontWeight: 700 }}
            >
              <option value="all">All 5 Partners</option>
              {partners.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            <select
              value={filterPeriod}
              onChange={(e) => setFilterPeriod(e.target.value)}
              style={{ background: 'var(--card-alt)', color: '#fff', border: '1px solid var(--border)', borderRadius: '10px', padding: '8px 12px', fontSize: '0.82rem', fontWeight: 700 }}
            >
              <option value="all">All Time</option>
              <option value="daily">Today (Daily)</option>
              <option value="weekly">Last 7 Days (Weekly)</option>
              <option value="monthly">This Month (Monthly)</option>
            </select>

            <button
              type="button"
              onClick={handleExportCsv}
              style={{ background: 'rgba(16,185,129,0.18)', border: '1px solid rgba(16,185,129,0.4)', color: '#34d399', borderRadius: '10px', padding: '8px 14px', fontSize: '0.82rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Download size={14} /> Export CSV
            </button>
          </div>
        </div>

        {reportRows.length === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>No delivery records match this filter.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem' }}>
              <thead>
                <tr style={{ textAlign: 'left', color: 'var(--muted)', borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '10px 8px' }}>Order ID</th>
                  <th style={{ padding: '10px 8px' }}>Partner</th>
                  <th style={{ padding: '10px 8px' }}>Kitchen</th>
                  <th style={{ padding: '10px 8px' }}>Status</th>
                  <th style={{ padding: '10px 8px' }}>Base</th>
                  <th style={{ padding: '10px 8px' }}>Bonus</th>
                  <th style={{ padding: '10px 8px' }}>Tip</th>
                  <th style={{ padding: '10px 8px' }}>Payout</th>
                </tr>
              </thead>
              <tbody>
                {reportRows.map(row => (
                  <tr key={`${row.orderId}-${row.partnerId}`} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '10px 8px', fontWeight: 800 }}>#{row.orderId}</td>
                    <td style={{ padding: '10px 8px', fontWeight: 700 }}>{row.partnerName}</td>
                    <td style={{ padding: '10px 8px' }}>{row.kitchenName}</td>
                    <td style={{ padding: '10px 8px' }}>
                      <span style={{ padding: '3px 8px', borderRadius: '999px', fontSize: '0.7rem', fontWeight: 800, background: row.stage >= 7 ? 'rgba(16,185,129,0.18)' : 'rgba(245,158,11,0.18)', color: row.stage >= 7 ? '#34d399' : '#fbbf24' }}>
                        {row.status} {row.otpVerified ? '✓' : ''}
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
    </div>
  );
};
