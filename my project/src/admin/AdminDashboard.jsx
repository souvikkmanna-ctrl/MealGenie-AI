import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi } from '../services/adminApi';
import {
  Users,
  Radio,
  MapPin,
  Download,
  IndianRupee,
  Power,
  RefreshCw,
  Bike,
  CheckCircle2,
  AlertTriangle,
  Store,
  Utensils,
  ShoppingBag,
  CreditCard,
  BarChart3,
  Plus,
  Trash2,
  Search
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

const cardStyle = {
  background: '#121723',
  border: '1px solid rgba(255, 255, 255, 0.09)',
  borderRadius: '18px',
  padding: '20px'
};

const inputStyle = {
  width: '100%',
  padding: '9px 12px',
  borderRadius: '10px',
  background: 'rgba(255, 255, 255, 0.06)',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  color: '#fff',
  fontSize: '0.84rem'
};

const TABS = [
  { id: 'overview', label: 'Overview & Analytics', path: '/admin', icon: BarChart3 },
  { id: 'customers', label: 'Customers', path: '/admin/customers', icon: Users },
  { id: 'partners', label: 'Delivery Partners', path: '/admin/partners', icon: Bike },
  { id: 'restaurants', label: 'Restaurants', path: '/admin/restaurants', icon: Store },
  { id: 'foods', label: 'Food Items', path: '/admin/foods', icon: Utensils },
  { id: 'orders', label: 'Orders', path: '/admin/orders', icon: ShoppingBag },
  { id: 'payments', label: 'Payments', path: '/admin/payments', icon: CreditCard }
];

export const AdminDashboard = ({ initialTab = 'overview' }) => {
  const navigate = useNavigate();
  const activeTab = initialTab;

  // Core data states
  const [overview, setOverview] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [kitchens, setKitchens] = useState([]);
  const [foods, setFoods] = useState([]);
  const [orders, setOrders] = useState([]);
  const [paymentsData, setPaymentsData] = useState({ totals: {}, payments: [] });

  // Filters & UI states
  const [filterPartner, setFilterPartner] = useState('all');
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [orderFilter, setOrderFilter] = useState('all');
  const [busyId, setBusyId] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Create Restaurant Form
  const [newKitchen, setNewKitchen] = useState({
    name: '',
    cuisine: '',
    tagline: '',
    deliveryTime: '25-30 min',
    priceForTwo: '₹450'
  });

  // Create Food Item Form
  const [newFood, setNewFood] = useState({
    name: '',
    price: '',
    cuisine: 'North Indian',
    category: 'Main Course',
    kitchenId: 'k-spice-lab',
    isVeg: true,
    isBestseller: false
  });

  const loadAllAdminData = useCallback(async (pId = filterPartner, period = filterPeriod) => {
    try {
      const [ov, an, cust, kit, fd, ord, pay] = await Promise.all([
        adminApi.getOverview(pId, period),
        adminApi.getAnalytics(),
        adminApi.getCustomers(),
        adminApi.getKitchens(),
        adminApi.getFoods(),
        adminApi.getOrders(),
        adminApi.getPayments()
      ]);
      setOverview(ov);
      setAnalytics(an);
      setCustomers(cust.customers || []);
      setKitchens(kit.kitchens || []);
      setFoods(fd.foods || []);
      setOrders(ord.orders || []);
      setPaymentsData({ totals: pay.totals || {}, payments: pay.payments || [] });
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  }, [filterPartner, filterPeriod]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAllAdminData(filterPartner, filterPeriod);
    }, 0);
    return () => clearTimeout(timer);
  }, [loadAllAdminData, filterPartner, filterPeriod]);

  // Real-time SSE monitoring + polling
  useEffect(() => {
    let es;
    try {
      es = new EventSource('/api/delivery/stream/all');
      const refresh = () => loadAllAdminData(filterPartner, filterPeriod);
      es.addEventListener('order_created', refresh);
      es.addEventListener('order_accepted', refresh);
      es.addEventListener('location_updated', refresh);
      es.addEventListener('status_updated', refresh);
      es.addEventListener('order_delivered', refresh);
      es.addEventListener('partner_status_updated', refresh);
    } catch {
      // Ignore SSE errors and rely on polling fallback
    }

    const poll = setInterval(() => loadAllAdminData(filterPartner, filterPeriod), 8000);
    return () => {
      if (es) es.close();
      clearInterval(poll);
    };
  }, [loadAllAdminData, filterPartner, filterPeriod]);

  const handleTogglePartnerActivation = async (partner) => {
    setBusyId(partner.id);
    setNotice('');
    try {
      const res = await adminApi.togglePartnerActivation(partner.id, !partner.isActive);
      setNotice(res.message);
      await loadAllAdminData();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleToggleCustomerStatus = async (customer) => {
    setBusyId(customer.id);
    setNotice('');
    try {
      const res = await adminApi.toggleCustomerStatus(customer.id, !customer.isSuspended);
      setNotice(res.message);
      await loadAllAdminData();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleCreateKitchen = async (e) => {
    e.preventDefault();
    setBusyId('create-kitchen');
    try {
      const res = await adminApi.createKitchen(newKitchen);
      setNotice(res.message);
      setNewKitchen({ name: '', cuisine: '', tagline: '', deliveryTime: '25-30 min', priceForTwo: '₹450' });
      await loadAllAdminData();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleToggleKitchenOpen = async (kitchen) => {
    setBusyId(kitchen.id);
    try {
      const res = await adminApi.updateKitchen(kitchen.id, { isOpen: !kitchen.isOpen });
      setNotice(res.message);
      await loadAllAdminData();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleDeleteKitchen = async (kitchen) => {
    setBusyId(kitchen.id);
    try {
      await adminApi.deleteKitchen(kitchen.id);
      setNotice(`Removed restaurant "${kitchen.name}".`);
      await loadAllAdminData();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleCreateFood = async (e) => {
    e.preventDefault();
    setBusyId('create-food');
    try {
      const res = await adminApi.createFood(newFood);
      setNotice(res.message);
      setNewFood({
        name: '',
        price: '',
        cuisine: 'North Indian',
        category: 'Main Course',
        kitchenId: kitchens[0]?.id || 'k-spice-lab',
        isVeg: true,
        isBestseller: false
      });
      await loadAllAdminData();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleToggleFoodAvailable = async (food) => {
    setBusyId(food.id);
    try {
      const res = await adminApi.updateFood(food.id, { isAvailable: food.isAvailable === false });
      setNotice(res.message);
      await loadAllAdminData();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleDeleteFood = async (food) => {
    setBusyId(food.id);
    try {
      await adminApi.deleteFood(food.id);
      setNotice(`Deleted "${food.name}".`);
      await loadAllAdminData();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleOrderStageChange = async (orderId, stage) => {
    setBusyId(orderId);
    try {
      const res = await adminApi.updateOrderStage(orderId, stage);
      setNotice(res.message);
      await loadAllAdminData();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleAssignPartner = async (orderId, partnerId) => {
    if (!partnerId) return;
    setBusyId(orderId);
    try {
      const res = await adminApi.assignOrderPartner(orderId, partnerId);
      setNotice(res.message);
      await loadAllAdminData();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleExportCsv = () => {
    const rows = overview?.reportRows || [];
    const header = ['Order ID', 'Partner', 'Kitchen', 'Address', 'Status', 'OTP Verified', 'Base Pay', 'Bonus', 'Tip', 'Total Earning', 'Date'];
    const csvLines = [
      header.join(','),
      ...rows.map((r) =>
        [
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
        ].join(',')
      )
    ];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mealgenie-delivery-report-${filterPartner}-${filterPeriod}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totals = overview?.platformTotals || {};
  const partners = overview?.partners || [];
  const activeDeliveries = overview?.activeDeliveries || [];
  const reportRows = overview?.reportRows || [];
  const kpis = analytics?.kpis || {};

  const lowerSearch = searchTerm.trim().toLowerCase();
  const filteredCustomers = customers.filter(
    (c) =>
      !lowerSearch ||
      c.name?.toLowerCase().includes(lowerSearch) ||
      c.email?.toLowerCase().includes(lowerSearch) ||
      c.phone?.toLowerCase().includes(lowerSearch)
  );
  const filteredFoods = foods
    .filter(
      (f) =>
        !lowerSearch ||
        f.name?.toLowerCase().includes(lowerSearch) ||
        f.cuisine?.toLowerCase().includes(lowerSearch) ||
        f.category?.toLowerCase().includes(lowerSearch)
    )
    .slice(0, 60);
  const filteredOrders = orders.filter((o) => {
    if (orderFilter === 'active' && o.stage >= 7) return false;
    if (orderFilter === 'delivered' && o.stage < 7) return false;
    if (!lowerSearch) return true;
    return (
      o.id?.toLowerCase().includes(lowerSearch) ||
      o.customerName?.toLowerCase().includes(lowerSearch) ||
      o.kitchenName?.toLowerCase().includes(lowerSearch)
    );
  });

  return (
    <div style={{ maxWidth: '1380px', margin: '0 auto', padding: '22px 18px 60px' }}>
      {/* Sub-Header & Refresh */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
        <div>
          <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#34d399', letterSpacing: '0.07em', textTransform: 'uppercase' }}>
            MEALGENIE ADMIN CONTROL CENTER
          </div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 900 }}>Platform Management &amp; Live Ops</h1>
        </div>

        <button
          type="button"
          onClick={() => loadAllAdminData()}
          style={{
            background: '#121723',
            border: '1px solid rgba(255,255,255,0.1)',
            color: '#fff',
            borderRadius: '10px',
            padding: '9px 14px',
            fontWeight: 700,
            fontSize: '0.82rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <RefreshCw size={14} className={loading ? 'spin-anim' : ''} /> Sync Live Data
        </button>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px' }}>
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id || (activeTab === 'analytics' && tab.id === 'overview');
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigate(tab.path)}
              style={{
                padding: '9px 14px',
                borderRadius: '11px',
                border: isActive ? '1px solid rgba(16,185,129,0.5)' : '1px solid rgba(255,255,255,0.08)',
                background: isActive ? 'rgba(16,185,129,0.18)' : '#121723',
                color: isActive ? '#6ee7b7' : '#cbd5e1',
                fontWeight: 800,
                fontSize: '0.82rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Icon size={15} /> {tab.label}
            </button>
          );
        })}
      </div>

      {error && (
        <div style={{ background: 'rgba(239,68,68,0.14)', border: '1px solid rgba(239,68,68,0.38)', color: '#fca5a5', padding: '11px 16px', borderRadius: '12px', marginBottom: '16px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertTriangle size={16} /> <span>{error}</span>
        </div>
      )}
      {notice && (
        <div style={{ background: 'rgba(16,185,129,0.14)', border: '1px solid rgba(16,185,129,0.35)', color: '#6ee7b7', padding: '11px 16px', borderRadius: '12px', marginBottom: '16px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={16} /> <span>{notice}</span>
        </div>
      )}

      {/* TAB 1: OVERVIEW & SALES ANALYTICS */}
      {(activeTab === 'overview' || activeTab === 'analytics') && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Sales & Platform KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px' }}>
            <div style={cardStyle}>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 800 }}>TOTAL SALES REVENUE</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 900, color: '#34d399', marginTop: '4px' }}>₹{kpis.totalRevenue || 0}</div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Today: ₹{kpis.dailyRevenue || 0} • Week: ₹{kpis.weeklyRevenue || 0}</div>
            </div>
            <div style={cardStyle}>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 800 }}>ORDERS &amp; AVG TICKET</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 900, color: '#fff', marginTop: '4px' }}>{kpis.totalOrders || 0} Orders</div>
              <div style={{ fontSize: '0.75rem', color: '#ff7a59' }}>{kpis.activeOrders || 0} Active • Avg ₹{kpis.avgOrderValue || 0}</div>
            </div>
            <div style={cardStyle}>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 800 }}>CUSTOMERS &amp; CATALOG</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 900, color: '#c4b5fd', marginTop: '4px' }}>{kpis.customersCount || 0} Users</div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{kpis.kitchensCount || 0} Restaurants • {kpis.foodsCount || 0} Dishes</div>
            </div>
            <div style={cardStyle}>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 800 }}>DELIVERY FLEET</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 900, marginTop: '4px' }}>{totals.activePartners || 0} / {kpis.partnersCount || 5} Active</div>
              <div style={{ fontSize: '0.75rem', color: '#34d399' }}>{totals.onlinePartners || 0} Online • Payout ₹{totals.totalEarnings || 0}</div>
            </div>
          </div>

          {/* Live Active Delivery Monitoring & GPS Radar Map */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Radio size={18} color="#10b981" className="pulse-dot" /> Active Delivery Monitoring &amp; Live GPS Map
              </h2>
              <span style={{ fontSize: '0.76rem', color: '#34d399', fontWeight: 700 }}>
                {activeDeliveries.length} Active Order(s)
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '18px' }}>
              <div style={{ background: '#070a12', border: '1px solid rgba(139,92,246,0.3)', borderRadius: '16px', padding: '14px' }}>
                <svg viewBox="0 0 700 300" style={{ width: '100%', height: '260px', display: 'block' }}>
                  <defs>
                    <pattern id="adminGrid" width="28" height="28" patternUnits="userSpaceOnUse">
                      <path d="M 28 0 L 0 0 0 28" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
                    </pattern>
                  </defs>
                  <rect width="700" height="300" fill="url(#adminGrid)" rx="12" />
                  <polyline
                    points={MAP_WAYPOINTS.map((pt) => `${pt.x},${pt.y}`).join(' ')}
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
                <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '6px', display: 'flex', justifyContent: 'space-between' }}>
                  <span>Purple Pin = Assigned Partner Live GPS</span>
                  <span>Amber Pin = Awaiting First Accept</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '295px', overflowY: 'auto' }}>
                {activeDeliveries.length === 0 ? (
                  <div style={{ padding: '40px 16px', textAlign: 'center', color: '#94a3b8', background: 'rgba(255,255,255,0.02)', borderRadius: '14px' }}>
                    No active deliveries right now.
                  </div>
                ) : activeDeliveries.map((del) => (
                  <div key={del.id} style={{ padding: '12px 14px', borderRadius: '14px', background: '#182032', border: '1px solid rgba(255,255,255,0.08)', fontSize: '0.82rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <strong style={{ fontSize: '0.92rem' }}>#{del.id} • {del.kitchenName}</strong>
                      <span style={{ color: del.driver ? '#34d399' : '#fbbf24', fontWeight: 800 }}>
                        Stage {del.stage}/7 ({del.status})
                      </span>
                    </div>
                    <div style={{ color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                      <Bike size={14} color="#8b5cf6" />
                      <span>Partner: <strong>{del.driver?.name || 'Searching online partners...'}</strong></span>
                    </div>
                    <div style={{ color: '#94a3b8', display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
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

          {/* Sales Analytics Breakdowns */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
            <div style={cardStyle}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 900, marginBottom: '12px' }}>Top Performing Restaurants</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {(analytics?.topKitchens || []).map((k) => (
                  <div key={k.name} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 12px', borderRadius: '10px', background: '#182032', fontSize: '0.84rem' }}>
                    <span style={{ fontWeight: 700 }}>{k.name}</span>
                    <span style={{ color: '#34d399', fontWeight: 800 }}>₹{k.revenue} ({k.orders} orders)</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={cardStyle}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 900, marginBottom: '12px' }}>Best-Selling Dishes</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {(analytics?.topDishes || []).slice(0, 6).map((d) => (
                  <div key={d.name} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 12px', borderRadius: '10px', background: '#182032', fontSize: '0.84rem' }}>
                    <span style={{ fontWeight: 700 }}>{d.name} <small style={{ color: '#94a3b8' }}>({d.quantity} sold)</small></span>
                    <span style={{ color: '#fbbf24', fontWeight: 800 }}>₹{d.revenue}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={cardStyle}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 900, marginBottom: '12px' }}>Revenue by Cuisine &amp; Payment</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {(analytics?.cuisineBreakdown || []).slice(0, 5).map((c) => (
                  <div key={c.cuisine} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', borderRadius: '10px', background: '#182032', fontSize: '0.83rem' }}>
                    <span>{c.cuisine}</span>
                    <strong style={{ color: '#c4b5fd' }}>₹{c.revenue}</strong>
                  </div>
                ))}
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', marginTop: '4px', paddingTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {(analytics?.paymentBreakdown || []).map((pm) => (
                    <div key={pm.method} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#94a3b8' }}>
                      <span>{pm.method} ({pm.count}x)</span>
                      <strong style={{ color: '#fff' }}>₹{pm.amount}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MANAGE CUSTOMERS */}
      {activeTab === 'customers' && (
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 900 }}>Manage Customers ({filteredCustomers.length})</h2>
            <div style={{ position: 'relative', width: '260px' }}>
              <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search customer..."
                style={{ ...inputStyle, paddingLeft: '32px' }}
              />
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ textAlign: 'left', color: '#94a3b8', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <th style={{ padding: '10px 8px' }}>Customer</th>
                  <th style={{ padding: '10px 8px' }}>Contact</th>
                  <th style={{ padding: '10px 8px' }}>Orders</th>
                  <th style={{ padding: '10px 8px' }}>Total Spent</th>
                  <th style={{ padding: '10px 8px' }}>Status</th>
                  <th style={{ padding: '10px 8px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((c) => (
                  <tr key={c.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '10px 8px', fontWeight: 800 }}>{c.name}</td>
                    <td style={{ padding: '10px 8px', color: '#cbd5e1' }}>{c.email}<br /><small style={{ color: '#94a3b8' }}>{c.phone || '—'}</small></td>
                    <td style={{ padding: '10px 8px' }}>{c.ordersCount}</td>
                    <td style={{ padding: '10px 8px', color: '#34d399', fontWeight: 800 }}>₹{c.totalSpent}</td>
                    <td style={{ padding: '10px 8px' }}>
                      <span style={{ padding: '3px 9px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 800, background: c.isSuspended ? 'rgba(239,68,68,0.18)' : 'rgba(16,185,129,0.18)', color: c.isSuspended ? '#fca5a5' : '#34d399' }}>
                        {c.isSuspended ? 'SUSPENDED' : 'ACTIVE'}
                      </span>
                    </td>
                    <td style={{ padding: '10px 8px' }}>
                      <button
                        type="button"
                        disabled={busyId === c.id}
                        onClick={() => handleToggleCustomerStatus(c)}
                        style={{
                          padding: '6px 11px',
                          borderRadius: '8px',
                          border: 'none',
                          background: c.isSuspended ? '#10b981' : 'rgba(239,68,68,0.2)',
                          color: c.isSuspended ? '#fff' : '#fca5a5',
                          fontWeight: 800,
                          fontSize: '0.76rem',
                          cursor: 'pointer'
                        }}
                      >
                        {c.isSuspended ? 'Activate' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: MANAGE DELIVERY PARTNERS */}
      {activeTab === 'partners' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={cardStyle}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 900, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Users size={18} color="#ff7a59" /> Manage All Delivery Partners ({partners.length})
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '14px' }}>
              {partners.map((p) => (
                <div key={p.id} style={{ background: '#182032', border: p.isActive ? '1px solid rgba(255,255,255,0.09)' : '1px solid rgba(239,68,68,0.4)', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px', opacity: p.isActive ? 1 : 0.8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img src={p.photo} alt={p.name} style={{ width: '46px', height: '46px', borderRadius: '50%', objectFit: 'cover' }} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: '0.96rem' }}>{p.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{p.displayPhone}</div>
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
                    onClick={() => handleTogglePartnerActivation(p)}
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

          <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <IndianRupee size={18} color="#fbbf24" /> Partner-Wise Delivery History &amp; Earnings Reports
              </h2>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <select value={filterPartner} onChange={(e) => setFilterPartner(e.target.value)} style={{ ...inputStyle, width: 'auto' }}>
                  <option value="all">All 5 Partners</option>
                  {partners.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                <select value={filterPeriod} onChange={(e) => setFilterPeriod(e.target.value)} style={{ ...inputStyle, width: 'auto' }}>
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
              <p style={{ color: '#94a3b8', fontSize: '0.88rem' }}>No delivery records match this filter.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem' }}>
                  <thead>
                    <tr style={{ textAlign: 'left', color: '#94a3b8', borderBottom: '1px solid rgba(255,255,255,0.09)' }}>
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
                    {reportRows.map((row) => (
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
      )}

      {/* TAB 4: MANAGE RESTAURANTS */}
      {activeTab === 'restaurants' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <form onSubmit={handleCreateKitchen} style={cardStyle}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 900, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Plus size={17} color="#34d399" /> Add New Restaurant / Cloud Kitchen
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
              <input required placeholder="Restaurant Name" value={newKitchen.name} onChange={(e) => setNewKitchen({ ...newKitchen, name: e.target.value })} style={inputStyle} />
              <input placeholder="Cuisine (e.g. North Indian)" value={newKitchen.cuisine} onChange={(e) => setNewKitchen({ ...newKitchen, cuisine: e.target.value })} style={inputStyle} />
              <input placeholder="Tagline" value={newKitchen.tagline} onChange={(e) => setNewKitchen({ ...newKitchen, tagline: e.target.value })} style={inputStyle} />
              <input placeholder="Price for Two (e.g. ₹450)" value={newKitchen.priceForTwo} onChange={(e) => setNewKitchen({ ...newKitchen, priceForTwo: e.target.value })} style={inputStyle} />
              <button type="submit" disabled={busyId === 'create-kitchen'} style={{ padding: '9px 14px', borderRadius: '10px', border: 'none', background: '#10b981', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>
                Add Restaurant
              </button>
            </div>
          </form>

          <div style={cardStyle}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 900, marginBottom: '14px' }}>
              Partner Cloud Kitchens &amp; Restaurants ({kitchens.length})
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
              {kitchens.map((k) => (
                <div key={k.id} style={{ background: '#182032', border: '1px solid rgba(255,255,255,0.09)', borderRadius: '14px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                    <div>
                      <div style={{ fontWeight: 900, fontSize: '0.98rem' }}>{k.name}</div>
                      <div style={{ fontSize: '0.76rem', color: '#94a3b8' }}>{k.cuisine} • {k.priceForTwo}</div>
                    </div>
                    <span style={{ padding: '3px 8px', borderRadius: '999px', fontSize: '0.68rem', fontWeight: 800, background: k.isOpen ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)', color: k.isOpen ? '#34d399' : '#fca5a5' }}>
                      {k.isOpen ? 'OPEN' : 'CLOSED'}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#cbd5e1' }}>
                    ★ {k.rating} • Hygiene {k.hygieneScore}% • {k.deliveryTime}
                  </div>
                  <div style={{ display: 'flex', gap: '8px', marginTop: 'auto', paddingTop: '6px' }}>
                    <button type="button" disabled={busyId === k.id} onClick={() => handleToggleKitchenOpen(k)} style={{ flex: 1, padding: '7px 10px', borderRadius: '8px', border: 'none', background: k.isOpen ? 'rgba(245,158,11,0.2)' : 'rgba(16,185,129,0.2)', color: k.isOpen ? '#fbbf24' : '#34d399', fontWeight: 800, fontSize: '0.76rem', cursor: 'pointer' }}>
                      {k.isOpen ? 'Mark Closed' : 'Mark Open'}
                    </button>
                    <button type="button" disabled={busyId === k.id} onClick={() => handleDeleteKitchen(k)} style={{ padding: '7px 10px', borderRadius: '8px', border: 'none', background: 'rgba(239,68,68,0.18)', color: '#fca5a5', fontWeight: 800, fontSize: '0.76rem', cursor: 'pointer' }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: MANAGE FOOD ITEMS */}
      {activeTab === 'foods' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <form onSubmit={handleCreateFood} style={cardStyle}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 900, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Plus size={17} color="#ff7a59" /> Add New Food Item
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '10px' }}>
              <input required placeholder="Dish Name" value={newFood.name} onChange={(e) => setNewFood({ ...newFood, name: e.target.value })} style={inputStyle} />
              <input required type="number" min="1" placeholder="Price (₹)" value={newFood.price} onChange={(e) => setNewFood({ ...newFood, price: e.target.value })} style={inputStyle} />
              <input placeholder="Cuisine" value={newFood.cuisine} onChange={(e) => setNewFood({ ...newFood, cuisine: e.target.value })} style={inputStyle} />
              <select value={newFood.kitchenId} onChange={(e) => setNewFood({ ...newFood, kitchenId: e.target.value })} style={inputStyle}>
                {kitchens.map((k) => (
                  <option key={k.id} value={k.id}>{k.name}</option>
                ))}
              </select>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', fontWeight: 700, color: '#cbd5e1' }}>
                <input type="checkbox" checked={newFood.isVeg} onChange={(e) => setNewFood({ ...newFood, isVeg: e.target.checked })} /> Pure Veg
              </label>
              <button type="submit" disabled={busyId === 'create-food'} style={{ padding: '9px 14px', borderRadius: '10px', border: 'none', background: '#ff4d2e', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>
                Add Food Item
              </button>
            </div>
          </form>

          <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 900 }}>Menu Catalog ({foods.length} total)</h2>
              <div style={{ position: 'relative', width: '260px' }}>
                <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)' }} />
                <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search food, cuisine..." style={{ ...inputStyle, paddingLeft: '32px' }} />
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem' }}>
                <thead>
                  <tr style={{ textAlign: 'left', color: '#94a3b8', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <th style={{ padding: '10px 8px' }}>Dish</th>
                    <th style={{ padding: '10px 8px' }}>Cuisine / Category</th>
                    <th style={{ padding: '10px 8px' }}>Price</th>
                    <th style={{ padding: '10px 8px' }}>Availability</th>
                    <th style={{ padding: '10px 8px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFoods.map((f) => (
                    <tr key={f.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '10px 8px', fontWeight: 800 }}>
                        {f.name} <span style={{ fontSize: '0.72rem', color: f.isVeg ? '#34d399' : '#f87171' }}>({f.isVeg ? 'VEG' : 'NON-VEG'})</span>
                      </td>
                      <td style={{ padding: '10px 8px', color: '#cbd5e1' }}>{f.cuisine} • {f.category}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 800, color: '#fbbf24' }}>₹{f.price}</td>
                      <td style={{ padding: '10px 8px' }}>
                        <span style={{ padding: '3px 8px', borderRadius: '999px', fontSize: '0.7rem', fontWeight: 800, background: f.isAvailable === false ? 'rgba(239,68,68,0.18)' : 'rgba(16,185,129,0.18)', color: f.isAvailable === false ? '#fca5a5' : '#34d399' }}>
                          {f.isAvailable === false ? 'UNAVAILABLE' : 'AVAILABLE'}
                        </span>
                      </td>
                      <td style={{ padding: '10px 8px', display: 'flex', gap: '6px' }}>
                        <button type="button" disabled={busyId === f.id} onClick={() => handleToggleFoodAvailable(f)} style={{ padding: '5px 10px', borderRadius: '8px', border: 'none', background: 'rgba(255,255,255,0.08)', color: '#fff', fontSize: '0.74rem', fontWeight: 700, cursor: 'pointer' }}>
                          {f.isAvailable === false ? 'Enable' : 'Disable'}
                        </button>
                        <button type="button" disabled={busyId === f.id} onClick={() => handleDeleteFood(f)} style={{ padding: '5px 8px', borderRadius: '8px', border: 'none', background: 'rgba(239,68,68,0.18)', color: '#fca5a5', cursor: 'pointer' }}>
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: MANAGE ORDERS */}
      {activeTab === 'orders' && (
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 900 }}>Manage All Orders ({filteredOrders.length})</h2>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <select value={orderFilter} onChange={(e) => setOrderFilter(e.target.value)} style={{ ...inputStyle, width: 'auto' }}>
                <option value="all">All Orders</option>
                <option value="active">Active Only</option>
                <option value="delivered">Delivered Only</option>
              </select>
              <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search order ID / customer..." style={{ ...inputStyle, width: '220px' }} />
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
              <thead>
                <tr style={{ textAlign: 'left', color: '#94a3b8', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <th style={{ padding: '10px 8px' }}>Order</th>
                  <th style={{ padding: '10px 8px' }}>Customer &amp; Kitchen</th>
                  <th style={{ padding: '10px 8px' }}>Total</th>
                  <th style={{ padding: '10px 8px' }}>Assign Partner</th>
                  <th style={{ padding: '10px 8px' }}>Stage Control</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((o) => (
                  <tr key={o.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '10px 8px', fontWeight: 900 }}>
                      #{o.id}
                      <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 500 }}>{o.items?.length || 0} item(s)</div>
                    </td>
                    <td style={{ padding: '10px 8px' }}>
                      <div style={{ fontWeight: 700 }}>{o.customerName}</div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{o.kitchenName}</div>
                    </td>
                    <td style={{ padding: '10px 8px', fontWeight: 800, color: '#34d399' }}>₹{o.totalAmount}</td>
                    <td style={{ padding: '10px 8px' }}>
                      <select
                        value={o.driver?.id || ''}
                        disabled={busyId === o.id}
                        onChange={(e) => handleAssignPartner(o.id, e.target.value)}
                        style={{ ...inputStyle, width: '160px', padding: '6px 8px' }}
                      >
                        <option value="">-- Unassigned --</option>
                        {partners.map((p) => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </td>
                    <td style={{ padding: '10px 8px' }}>
                      <select
                        value={o.stage || 1}
                        disabled={busyId === o.id}
                        onChange={(e) => handleOrderStageChange(o.id, Number(e.target.value))}
                        style={{ ...inputStyle, width: '175px', padding: '6px 8px' }}
                      >
                        <option value={1}>1. Order Placed</option>
                        <option value={2}>2. Partner Assigned</option>
                        <option value={3}>3. Preparing</option>
                        <option value={4}>4. Packed &amp; Ready</option>
                        <option value={5}>5. Picked Up</option>
                        <option value={6}>6. On the Way</option>
                        <option value={7}>7. Delivered</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 7: MONITOR PAYMENTS */}
      {activeTab === 'payments' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
            <div style={cardStyle}>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 800 }}>GROSS PAYMENTS</div>
              <div style={{ fontSize: '1.7rem', fontWeight: 900, color: '#34d399', marginTop: '4px' }}>₹{paymentsData.totals?.grossRevenue || 0}</div>
            </div>
            <div style={cardStyle}>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 800 }}>SETTLED ONLINE</div>
              <div style={{ fontSize: '1.7rem', fontWeight: 900, marginTop: '4px' }}>₹{paymentsData.totals?.settledAmount || 0}</div>
            </div>
            <div style={cardStyle}>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 800 }}>PENDING COD</div>
              <div style={{ fontSize: '1.7rem', fontWeight: 900, color: '#fbbf24', marginTop: '4px' }}>₹{paymentsData.totals?.pendingCodAmount || 0}</div>
            </div>
            <div style={cardStyle}>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 800 }}>TAXES &amp; DISCOUNTS</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 900, marginTop: '6px' }}>₹{paymentsData.totals?.totalTaxes || 0} / -₹{paymentsData.totals?.totalDiscounts || 0}</div>
            </div>
          </div>

          <div style={cardStyle}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 900, marginBottom: '14px' }}>Payment Transactions ({paymentsData.payments?.length || 0})</h2>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem' }}>
                <thead>
                  <tr style={{ textAlign: 'left', color: '#94a3b8', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <th style={{ padding: '10px 8px' }}>Transaction</th>
                    <th style={{ padding: '10px 8px' }}>Customer</th>
                    <th style={{ padding: '10px 8px' }}>Method</th>
                    <th style={{ padding: '10px 8px' }}>Tax / Disc</th>
                    <th style={{ padding: '10px 8px' }}>Amount</th>
                    <th style={{ padding: '10px 8px' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(paymentsData.payments || []).map((p) => (
                    <tr key={p.transactionId} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '10px 8px', fontWeight: 800 }}>{p.transactionId}<div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{p.kitchenName}</div></td>
                      <td style={{ padding: '10px 8px' }}>{p.customerName}</td>
                      <td style={{ padding: '10px 8px' }}>{p.paymentMethod}</td>
                      <td style={{ padding: '10px 8px', color: '#94a3b8' }}>+₹{p.taxes} / -₹{p.discountAmount}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 900, color: '#34d399' }}>₹{p.amount}</td>
                      <td style={{ padding: '10px 8px' }}>
                        <span style={{ padding: '3px 8px', borderRadius: '999px', fontSize: '0.7rem', fontWeight: 800, background: p.status === 'Settled' ? 'rgba(16,185,129,0.18)' : 'rgba(245,158,11,0.18)', color: p.status === 'Settled' ? '#34d399' : '#fbbf24' }}>
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
