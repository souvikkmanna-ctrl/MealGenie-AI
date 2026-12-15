import { useMemo, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  CheckCircle2,
  MapPin,
  Phone,
  Sparkles,
  ShoppingBag,
  ChefHat,
  Bike,
  Package,
  Home as HomeIcon,
  Shuffle,
  KeyRound,
  ExternalLink,
  Copy,
  Radio,
  ShieldCheck
} from 'lucide-react';
import { LiveDeliveryMap } from '../components/LiveDeliveryMap';
import { api } from '../services/api';
import confetti from 'canvas-confetti';

const DEMO_DELIVERY_PARTNERS = [
  {
    name: 'Sujay Bhunia',
    phone: '+917384424220',
    displayPhone: '+91 73844 24220',
    rating: 5.0,
    vehicleNumber: 'WB-34-BZ-5521',
    photo: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
  },
  {
    name: 'Souvik Manna',
    phone: '+918617021429',
    displayPhone: '+91 86170 21429',
    rating: 4.9,
    vehicleNumber: 'WB-26-AK-1042',
    photo: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80'
  }
];

export const OrderTracking = () => {
  const { activeOrder, setActiveOrder, orders, showToast } = useApp();
  const [showSmsLinks, setShowSmsLinks] = useState(true);

  // Use active order or most recent order from history
  const order = activeOrder || orders[0];

  // Subscribe to real-time SSE + fallback polling for live driver accept, GPS & OTP delivery
  useEffect(() => {
    if (!order?.id) return;

    const applyLiveOrderPatch = (incoming) => {
      if (!incoming) return;
      setActiveOrder(prev => {
        const base = prev && prev.id === order.id ? prev : order;
        const merged = { ...base, ...incoming };
        localStorage.setItem('mealgenie_active_order', JSON.stringify(merged));
        return merged;
      });
    };

    // Initial sync fetch
    api.getOrderById(order.id)
      .then(res => {
        if (res?.success && res.order) applyLiveOrderPatch(res.order);
      })
      .catch(() => {});

    let eventSource;
    try {
      eventSource = new EventSource(`/api/delivery/stream/${order.id}`);

      const handleEvent = (e) => {
        try {
          const payload = JSON.parse(e.data);
          applyLiveOrderPatch(payload);
        } catch {}
      };

      eventSource.addEventListener('order_accepted', (e) => {
        handleEvent(e);
        try {
          const p = JSON.parse(e.data);
          if (p?.driver?.name) {
            showToast(`🛵 ${p.driver.name} accepted your order!`, 'success');
          }
        } catch {}
      });
      eventSource.addEventListener('location_updated', handleEvent);
      eventSource.addEventListener('status_updated', handleEvent);
      eventSource.addEventListener('order_delivered', (e) => {
        handleEvent(e);
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
        showToast('🎉 OTP Verified! Your order has been delivered.', 'success');
      });
    } catch {}

    // Fallback poll every 5s in case SSE reconnects
    const pollId = setInterval(() => {
      api.getOrderById(order.id)
        .then(res => {
          if (res?.success && res.order) applyLiveOrderPatch(res.order);
        })
        .catch(() => {});
    }, 5000);

    return () => {
      if (eventSource) eventSource.close();
      clearInterval(pollId);
    };
  }, [order?.id]);

  const isPendingPartner = order?.assignmentStatus === 'pending_acceptance' && !order?.driver;

  // Resolve assigned driver (or legacy fallback)
  const currentDriver = useMemo(() => {
    if (isPendingPartner) return null;
    if (!order?.driver) {
      return DEMO_DELIVERY_PARTNERS[0];
    }
    return order.driver;
  }, [order?.driver, isPendingPartner]);

  const cleanPhone = (currentDriver?.phone || '+917384424220').replace(/[^+\d]/g, '');

  const handleShufflePartner = () => {
    if (!order) return;
    const currentName = currentDriver.name;
    const nextPartner = DEMO_DELIVERY_PARTNERS.find(p => p.name !== currentName) || DEMO_DELIVERY_PARTNERS[0];
    const updated = {
      ...order,
      driver: nextPartner
    };
    setActiveOrder(updated);
    localStorage.setItem('mealgenie_active_order', JSON.stringify(updated));
    showToast(`Assigned Delivery Partner: ${nextPartner.name} (${nextPartner.displayPhone || nextPartner.phone})`, 'info');
  };

  const handleCallDriver = (e) => {
    e.stopPropagation();
    const telUri = `tel:${cleanPhone}`;
    console.log(`[Call Driver] Calling ${currentDriver.name} at ${cleanPhone}`);
    if (showToast) {
      showToast(`📞 Dialing ${currentDriver.name} (${currentDriver.displayPhone || cleanPhone})...`, 'info');
    }
    try {
      window.location.href = telUri;
    } catch (err) {
      console.warn('Direct dialer trigger notice:', err);
    }
  };

  const handleUpdateStage = async (newStage) => {
    if (!order) return;
    const stageNum = Number(newStage);
    const updated = {
      ...order,
      stage: stageNum,
      etaMinutes: Math.max(0, 24 - (stageNum - 1) * 4)
    };

    setActiveOrder(updated);
    localStorage.setItem('mealgenie_active_order', JSON.stringify(updated));

    try {
      await api.updateOrderStage(order.id, stageNum);
    } catch (err) {
      console.warn('Stage API sync note:', err.message);
    }

    if (stageNum === 7) {
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
      showToast('🎉 Order Marked as Delivered! Feast is served.', 'success');
    } else {
      showToast(`Switched tracking simulator to Stage ${stageNum}`, 'info');
    }
  };

  const stages = [
    { num: 1, title: 'Order Placed', desc: 'Received by Meal Genie AI Cloud', icon: ShoppingBag },
    { num: 2, title: 'Kitchen Accepted', desc: 'Verified by Head Chef', icon: ChefHat },
    { num: 3, title: 'Preparing Food', desc: 'Simmering & Charring Fresh', icon: Sparkles },
    { num: 4, title: 'Order Packed', desc: 'Hygiene & Temp Seal Inspected', icon: Package },
    { num: 5, title: 'Driver Picked Up', desc: 'Loaded into Thermal Bag', icon: Bike },
    { num: 6, title: 'On the Way', desc: 'Rider is 1.2 km away', icon: MapPin },
    { num: 7, title: 'Delivered', desc: 'Enjoy your delicious feast!', icon: HomeIcon }
  ];

  if (!order) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 20px' }}>
        <h2>No active orders found</h2>
        <Link to="/customer/explore" className="btn-primary" style={{ marginTop: '20px' }}>
          Start an Order
        </Link>
      </div>
    );
  }

  const currentStage = order.stage || 6;

  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto', padding: '30px 20px' }}>
      {/* Top Header Card */}
      <div
        style={{
          background: 'var(--bg-glass-heavy)',
          border: '1px solid var(--border-ai)',
          borderRadius: 'var(--radius-xl)',
          padding: '32px',
          marginBottom: '32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)'
        }}
      >
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#10b981', fontWeight: 800, fontSize: '0.82rem', textTransform: 'uppercase', marginBottom: '8px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', display: 'inline-block', animation: 'pulseWave 1.5s infinite' }} />
            LIVE ORDER TRACKING
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#fff', marginBottom: '6px' }}>
            Order #{order.id}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            From <strong>{order.kitchenName}</strong> • Placed on {new Date(order.placedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>

        {/* ETA Widget */}
        <div
          style={{
            background: 'rgba(255, 77, 46, 0.15)',
            border: '1px solid rgba(255, 77, 46, 0.4)',
            borderRadius: 'var(--radius-lg)',
            padding: '16px 28px',
            textAlign: 'center'
          }}
        >
          <div style={{ fontSize: '0.78rem', color: 'var(--primary)', fontWeight: 800, textTransform: 'uppercase' }}>
            ESTIMATED DELIVERY
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fff', fontFamily: 'var(--font-heading)' }}>
            {currentStage === 7 ? 'Delivered 🎉' : `${order.etaMinutes || 18} Mins`}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
            {currentStage === 7 ? 'Delivered to Doorstep' : 'On-Time AI Guarantee'}
          </div>
        </div>
      </div>

      {/* Live GPS Delivery Radar Map */}
      <LiveDeliveryMap
        order={order}
        currentStage={currentStage}
        onUpdateStage={handleUpdateStage}
      />

      {/* 7-Stage Status Stepper */}
      <div
        style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius-xl)',
          padding: '36px',
          marginBottom: '32px'
        }}
      >
        <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#fff', marginBottom: '28px' }}>
          Live Order Status Journey
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', position: 'relative' }}>
          {stages.map((stage) => {
            const isCompleted = stage.num < currentStage;
            const isCurrent = stage.num === currentStage;
            const isPending = stage.num > currentStage;
            const StageIcon = stage.icon;

            return (
              <div
                key={stage.num}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '20px',
                  position: 'relative',
                  opacity: isPending ? 0.4 : 1
                }}
              >
                {/* Stepper Icon */}
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '50%',
                    background: isCompleted
                      ? '#10b981'
                      : isCurrent
                      ? 'linear-gradient(135deg, #ff4d2e, #ff2a00)'
                      : 'rgba(255, 255, 255, 0.08)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: isCurrent ? '0 0 20px var(--primary-glow)' : 'none',
                    zIndex: 2
                  }}
                >
                  {isCompleted ? <CheckCircle2 size={22} /> : <StageIcon size={20} />}
                </div>

                {/* Stepper Text */}
                <div style={{ paddingTop: '8px', flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: isCurrent ? 'var(--primary)' : '#fff' }}>
                      {stage.title}
                    </div>
                    {isCurrent && (
                      <span
                        style={{
                          background: 'var(--primary-light)',
                          color: 'var(--primary)',
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '0.72rem',
                          fontWeight: 800
                        }}
                      >
                        ACTIVE NOW
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {stage.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Driver & Order Details Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        {/* Driver Section */}
        <div
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-xl)',
            padding: '28px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', fontWeight: 800, textTransform: 'uppercase' }}>
              DELIVERY GENIE PARTNER
            </div>
            {!order.assignmentStatus && (
              <button
                onClick={handleShufflePartner}
                title="Shuffle Demo Delivery Partner"
                style={{
                  background: 'rgba(255, 77, 46, 0.1)',
                  border: '1px solid rgba(255, 77, 46, 0.25)',
                  color: 'var(--primary)',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-sm)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <Shuffle size={12} />
                <span>Shuffle Partner</span>
              </button>
            )}
          </div>

          {isPendingPartner || !currentDriver ? (
            <div style={{ padding: '16px', borderRadius: 'var(--radius-lg)', background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.3)', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fbbf24', fontWeight: 800, fontSize: '0.92rem', marginBottom: '4px' }}>
                <Radio size={16} />
                <span>Waiting for First Partner to Accept...</span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
                SMS dispatch links sent to all 5 Genie partners. The first partner to tap Accept will be assigned immediately.
              </p>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                <img
                  src={currentDriver.photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'}
                  alt={currentDriver.name}
                  style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover' }}
                />
                <div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff' }}>
                    {currentDriver.name}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#f59e0b', fontWeight: 700 }}>
                    ★ {currentDriver.rating || 4.9} Rating • {currentDriver.vehicleNumber || 'EV Bike'}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, marginTop: '3px' }}>
                    📞 {currentDriver.displayPhone || currentDriver.phone}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginBottom: order.demoSmsLinks?.length ? '16px' : '0' }}>
                <a
                  href={`tel:${cleanPhone}`}
                  onClick={handleCallDriver}
                  className="btn-primary"
                  style={{
                    flex: 1,
                    justifyContent: 'center',
                    padding: '12px 16px',
                    textDecoration: 'none',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '0.95rem',
                    fontWeight: 700
                  }}
                  title={`Call ${currentDriver.name} (${cleanPhone})`}
                >
                  <Phone size={18} style={{ flexShrink: 0 }} />
                  <span>Call Driver ({currentDriver.displayPhone || cleanPhone})</span>
                </a>
              </div>
            </>
          )}

          {/* Demo SMS Links Inbox (for free testing across all 5 partners) */}
          {Array.isArray(order.demoSmsLinks) && order.demoSmsLinks.length > 0 && (
            <div style={{ marginTop: '12px', borderTop: '1px solid var(--border-light)', paddingTop: '14px' }}>
              <button
                type="button"
                onClick={() => setShowSmsLinks(v => !v)}
                style={{ background: 'none', border: 'none', color: '#c4b5fd', fontSize: '0.78rem', fontWeight: 800, cursor: 'pointer', padding: 0, marginBottom: showSmsLinks ? '10px' : 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}
              >
                <span>📱 Demo SMS Dispatch Links (5 Partners)</span>
                <span>{showSmsLinks ? 'Hide ▲' : 'Show ▼'}</span>
              </button>

              {showSmsLinks && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {order.demoSmsLinks.map((link) => {
                    const relativePath = link.acceptUrl.replace(/^https?:\/\/[^/]+/, '');
                    return (
                      <div
                        key={link.partnerId}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          padding: '8px 10px',
                          borderRadius: '10px',
                          background: link.offerStatus === 'accepted' ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.03)',
                          border: link.offerStatus === 'accepted' ? '1px solid rgba(16,185,129,0.35)' : '1px solid rgba(255,255,255,0.08)',
                          fontSize: '0.78rem'
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {link.partnerName}
                          </div>
                          <div style={{ fontSize: '0.68rem', color: link.offerStatus === 'accepted' ? '#10b981' : link.offerStatus === 'expired' ? '#f87171' : '#fbbf24', fontWeight: 800, textTransform: 'uppercase' }}>
                            {link.offerStatus} • {link.displayPhone}
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(link.acceptUrl);
                              showToast(`Copied SMS link for ${link.partnerName}`, 'info');
                            }}
                            title="Copy SMS Link"
                            style={{ background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: '6px', padding: '5px 7px', color: '#cbd5e1', cursor: 'pointer' }}
                          >
                            <Copy size={12} />
                          </button>
                          <a
                            href={relativePath}
                            target="_blank"
                            rel="noreferrer"
                            style={{ background: 'var(--primary)', color: '#fff', borderRadius: '6px', padding: '5px 9px', fontSize: '0.72rem', fontWeight: 800, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                          >
                            <span>Open</span> <ExternalLink size={11} />
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Order Summary & Destination */}
        <div
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-xl)',
            padding: '28px'
          }}
        >
          <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', fontWeight: 800, textTransform: 'uppercase', marginBottom: '12px' }}>
            DELIVERY DESTINATION
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '20px' }}>
            <MapPin size={18} color="var(--primary)" style={{ marginTop: '2px', flexShrink: 0 }} />
            <div style={{ fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: 1.4 }}>
              {order.deliveryAddress}
            </div>
          </div>

          <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', fontWeight: 800, textTransform: 'uppercase', marginBottom: '8px' }}>
            ORDERED ITEMS
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.88rem' }}>
            {order.items?.map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>{item.quantity}x {item.food?.name || 'Dish'}</span>
                <strong>₹{(item.food?.price || 0) * item.quantity}</strong>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-light)', paddingTop: '12px', marginTop: '14px', fontWeight: 800, fontSize: '1.05rem', color: '#fff' }}>
            <span>Total Paid</span>
            <span style={{ color: 'var(--primary)' }}>₹{order.totalAmount}</span>
          </div>

          {/* Customer Delivery Confirmation OTP */}
          {order.deliveryOtp && (
            <div
              style={{
                marginTop: '16px',
                padding: '14px 16px',
                borderRadius: 'var(--radius-lg)',
                background: order.otpVerified ? 'rgba(16, 185, 129, 0.14)' : 'rgba(139, 92, 246, 0.12)',
                border: order.otpVerified ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid rgba(139, 92, 246, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {order.otpVerified ? <ShieldCheck size={20} color="#10b981" /> : <KeyRound size={20} color="#c4b5fd" />}
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, color: order.otpVerified ? '#10b981' : '#c4b5fd', textTransform: 'uppercase' }}>
                    {order.otpVerified ? 'DELIVERY OTP VERIFIED ✓' : 'YOUR DELIVERY OTP'}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    {order.otpVerified ? 'Order handed over safely.' : 'Share this 4-digit PIN with your partner at delivery.'}
                  </div>
                </div>
              </div>
              <div style={{ fontSize: '1.45rem', fontWeight: 900, letterSpacing: '0.18em', color: '#fff', fontFamily: 'monospace' }}>
                {order.deliveryOtp}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
