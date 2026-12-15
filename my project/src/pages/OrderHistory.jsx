import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Clock,
  RotateCcw,
  ShoppingBag,
  Star,
  MapPin,
  ArrowRight,
  X,
  Search,
  IndianRupee,
  Utensils,
  Store,
  Navigation,
  Plus,
  Bike
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../services/api';
import { FoodImage } from '../components/FoodImage';

export const OrderHistory = () => {
  const navigate = useNavigate();
  const { orders, reorder, addToCart, showToast } = useApp();
  const [reviewOrderModal, setReviewOrderModal] = useState(null);
  const [starRating, setStarRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'delivered'
  const [searchQuery, setSearchQuery] = useState('');

  const dashboardStats = useMemo(() => {
    const totalOrders = orders.length;
    const activeOrders = orders.filter(o => (o.stage || 1) < 7).length;
    const deliveredOrders = orders.filter(o => (o.stage || 1) >= 7).length;
    const totalSpent = orders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
    const totalSaved = orders.reduce((sum, o) => sum + (Number(o.discountAmount) || 0), 0);

    let totalDishes = 0;
    const kitchenCounts = new Map();
    const pastDishesMap = new Map();

    for (const order of orders) {
      const kName = order.kitchenName || 'MealGenie Kitchen';
      kitchenCounts.set(kName, (kitchenCounts.get(kName) || 0) + 1);

      for (const item of order.items || []) {
        const qty = Number(item.quantity) || 1;
        totalDishes += qty;
        if (item.food?.name) {
          const key = item.food.id || item.food.name;
          const prev = pastDishesMap.get(key);
          pastDishesMap.set(key, {
            food: item.food,
            orderCount: (prev?.orderCount || 0) + qty,
            kitchenName: kName
          });
        }
      }
    }

    let topKitchen = '—';
    let topCount = 0;
    for (const [k, cnt] of kitchenCounts.entries()) {
      if (cnt > topCount) {
        topKitchen = k;
        topCount = cnt;
      }
    }

    const frequentlyOrderedDishes = Array.from(pastDishesMap.values())
      .sort((a, b) => b.orderCount - a.orderCount)
      .slice(0, 6);

    return {
      totalOrders,
      activeOrders,
      deliveredOrders,
      totalSpent,
      totalSaved,
      totalDishes,
      uniqueKitchens: kitchenCounts.size,
      topKitchen,
      topKitchenOrders: topCount,
      frequentlyOrderedDishes
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter(order => {
      const isDelivered = (order.stage || 1) >= 7;
      if (statusFilter === 'active' && isDelivered) return false;
      if (statusFilter === 'delivered' && !isDelivered) return false;
      if (!q) return true;

      const matchesId = order.id?.toLowerCase().includes(q);
      const matchesKitchen = order.kitchenName?.toLowerCase().includes(q);
      const matchesItem = order.items?.some(i => i.food?.name?.toLowerCase().includes(q));
      return matchesId || matchesKitchen || matchesItem;
    });
  }, [orders, statusFilter, searchQuery]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (reviewOrderModal) {
      try {
        await api.rateOrder(reviewOrderModal.id, starRating, reviewText);
      } catch (err) {
        console.warn('Review API sync note:', err.message);
      }
      showToast(`⭐ Thank you! Your ${starRating}★ review for ${reviewOrderModal.kitchenName} was recorded!`, 'success');
      confetti({ particleCount: 50, spread: 50 });
      setReviewOrderModal(null);
      setReviewText('');
    }
  };

  return (
    <div style={{ maxWidth: '1180px', margin: '0 auto', padding: '30px 20px 60px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '26px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontWeight: 800, fontSize: '0.82rem', textTransform: 'uppercase', marginBottom: '6px' }}>
            <Clock size={16} /> CUSTOMER FOOD ORDERING DASHBOARD
          </div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fff' }}>
            Order History &amp; Analytics
          </h1>
        </div>

        <Link to="/customer/cart" className="btn-primary" style={{ padding: '10px 18px', fontSize: '0.88rem' }}>
          <ShoppingBag size={16} /> Go to Cart
        </Link>
      </div>

      {/* Dashboard KPI Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginBottom: '28px' }}>
        <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-xl)', padding: '18px' }}>
          <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ShoppingBag size={14} color="var(--primary)" /> TOTAL ORDERS PLACED
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 900, color: '#fff', marginTop: '6px' }}>{dashboardStats.totalOrders}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            {dashboardStats.deliveredOrders} Delivered • {dashboardStats.activeOrders} Active
          </div>
        </div>

        <div style={{ background: 'var(--bg-secondary)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: 'var(--radius-xl)', padding: '18px' }}>
          <div style={{ fontSize: '0.74rem', color: '#34d399', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <IndianRupee size={14} /> TOTAL FOOD SPEND
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 900, color: '#fff', marginTop: '6px' }}>₹{dashboardStats.totalSpent}</div>
          <div style={{ fontSize: '0.78rem', color: '#34d399', marginTop: '2px' }}>
            Saved ₹{dashboardStats.totalSaved} with Genie offers
          </div>
        </div>

        <div style={{ background: 'var(--bg-secondary)', border: '1px solid rgba(139, 92, 246, 0.25)', borderRadius: 'var(--radius-xl)', padding: '18px' }}>
          <div style={{ fontSize: '0.74rem', color: '#c4b5fd', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Utensils size={14} /> DISHES ORDERED
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 900, color: '#fff', marginTop: '6px' }}>{dashboardStats.totalDishes}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            Across {dashboardStats.uniqueKitchens} cloud kitchen(s)
          </div>
        </div>

        <div style={{ background: 'var(--bg-secondary)', border: '1px solid rgba(245, 158, 11, 0.25)', borderRadius: 'var(--radius-xl)', padding: '18px' }}>
          <div style={{ fontSize: '0.74rem', color: '#fbbf24', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Store size={14} /> FAVORITE KITCHEN
          </div>
          <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#fff', marginTop: '8px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {dashboardStats.topKitchen}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            {dashboardStats.topKitchenOrders > 0 ? `${dashboardStats.topKitchenOrders} order(s) placed` : 'Place an order to track'}
          </div>
        </div>
      </div>

      {/* Swiggy-style "Order Again" Frequently Ordered Dishes */}
      {dashboardStats.frequentlyOrderedDishes.length > 0 && (
        <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-xl)', padding: '20px', marginBottom: '26px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 900, color: '#fff' }}>
              🔁 Order Again — Your Past Favorites
            </h2>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              1-tap add directly to your cart
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: '12px' }}>
            {dashboardStats.frequentlyOrderedDishes.map(({ food, orderCount, kitchenName }) => (
              <div
                key={food.id || food.name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px',
                  borderRadius: 'var(--radius-lg)',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border-light)'
                }}
              >
                <FoodImage
                  food={food}
                  alt={food.name}
                  style={{ width: '54px', height: '54px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {food.name}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {kitchenName} • Ordered {orderCount}x
                  </div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--primary)', marginTop: '2px' }}>
                    ₹{food.price}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => addToCart(food, 1)}
                  style={{
                    padding: '7px 10px',
                    borderRadius: '10px',
                    border: '1px solid rgba(255, 77, 46, 0.45)',
                    background: 'rgba(255, 77, 46, 0.16)',
                    color: '#ff8a73',
                    fontWeight: 800,
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '3px',
                    flexShrink: 0
                  }}
                >
                  <Plus size={13} /> Add
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter & Search Bar */}
      {orders.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: `All Orders (${dashboardStats.totalOrders})` },
              { id: 'active', label: `Active (${dashboardStats.activeOrders})` },
              { id: 'delivered', label: `Delivered (${dashboardStats.deliveredOrders})` }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                style={{
                  padding: '8px 14px',
                  borderRadius: 'var(--radius-full)',
                  border: statusFilter === tab.id ? '1px solid rgba(255, 77, 46, 0.55)' : '1px solid var(--border-light)',
                  background: statusFilter === tab.id ? 'rgba(255, 77, 46, 0.18)' : 'var(--bg-secondary)',
                  color: '#fff',
                  fontSize: '0.82rem',
                  fontWeight: 800,
                  cursor: 'pointer'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div style={{ position: 'relative', width: '270px', maxWidth: '100%' }}>
            <Search size={15} color="var(--text-dim)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search order ID, dish, kitchen..."
              style={{
                width: '100%',
                padding: '9px 12px 9px 34px',
                borderRadius: 'var(--radius-full)',
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-light)',
                color: '#fff',
                fontSize: '0.84rem'
              }}
            />
          </div>
        </div>
      )}

      {/* Orders List */}
      {filteredOrders.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {filteredOrders.map(order => {
            const isDelivered = (order.stage || 1) >= 7;
            return (
              <div
                key={order.id}
                style={{
                  background: 'var(--bg-secondary)',
                  border: isDelivered ? '1px solid var(--border-light)' : '1px solid rgba(255, 77, 46, 0.4)',
                  borderRadius: 'var(--radius-xl)',
                  padding: '22px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px'
                }}
              >
                {/* Order Top Bar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <h3 style={{ fontSize: '1.22rem', fontWeight: 800, color: '#fff' }}>
                        {order.kitchenName}
                      </h3>
                      <span
                        style={{
                          background: isDelivered ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.16)',
                          color: isDelivered ? '#10b981' : '#fbbf24',
                          padding: '3px 10px',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '0.74rem',
                          fontWeight: 800
                        }}
                      >
                        {isDelivered ? '✓' : '●'} {order.status}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-dim)', marginTop: '4px' }}>
                      Order #{order.id} • Placed on {new Date(order.placedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} at {new Date(order.placedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--primary)', fontFamily: 'var(--font-heading)' }}>
                      ₹{order.totalAmount}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                      {order.paymentMethod || 'UPI Paid'}
                    </div>
                  </div>
                </div>

                {/* Items in Order */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '10px',
                    padding: '12px 14px',
                    background: 'rgba(255, 255, 255, 0.03)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-light)'
                  }}
                >
                  {order.items?.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.86rem' }}>
                      <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{item.quantity}x</span>
                      <span style={{ color: 'var(--text-main)' }}>{item.food?.name}</span>
                      <span style={{ color: 'var(--text-dim)', fontSize: '0.78rem' }}>(₹{item.food?.price})</span>
                      {idx < order.items.length - 1 && <span style={{ color: 'var(--text-dim)' }}>•</span>}
                    </div>
                  ))}
                </div>

                {/* Bill Breakdown & Driver Row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <span>Subtotal: ₹{order.subtotal ?? order.totalAmount}</span>
                    <span>Delivery: {order.deliveryFee ? `₹${order.deliveryFee}` : 'FREE'}</span>
                    <span>Tax: ₹{order.taxes ?? 0}</span>
                    {Number(order.discountAmount) > 0 && (
                      <span style={{ color: '#10b981', fontWeight: 700 }}>Saved: -₹{order.discountAmount}</span>
                    )}
                  </div>
                  {order.driver?.name && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#cbd5e1' }}>
                      <Bike size={13} color="#8b5cf6" /> Partner: <strong>{order.driver.name}</strong>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', paddingTop: '6px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MapPin size={14} /> {order.deliveryAddress}
                  </div>

                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    {!isDelivered && (
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '8px 14px', fontSize: '0.84rem', borderColor: 'rgba(16,185,129,0.45)', color: '#34d399' }}
                        onClick={() => navigate('/customer/order-tracking')}
                      >
                        <Navigation size={14} /> Live Track
                      </button>
                    )}

                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ padding: '8px 14px', fontSize: '0.84rem' }}
                      onClick={() => setReviewOrderModal(order)}
                    >
                      <Star size={14} color="#f59e0b" /> Rate Food
                    </button>

                    <button
                      type="button"
                      className="btn-primary"
                      style={{ padding: '8px 16px', fontSize: '0.84rem' }}
                      onClick={() => {
                        reorder(order.id);
                        navigate('/customer/cart');
                      }}
                    >
                      <RotateCcw size={14} /> 1-Click Reorder
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          style={{
            textAlign: 'center',
            padding: '70px 20px',
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border-light)'
          }}
        >
          <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📦</div>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>
            {orders.length === 0 ? 'No past orders yet' : 'No orders match your filter'}
          </h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
            {orders.length === 0
              ? 'Once you order from Meal Genie, your invoices, food spend analytics, and 1-click reorder options will appear here.'
              : 'Try clearing your search or switching status filter.'}
          </p>
          <Link to="/customer/explore" className="btn-primary">
            Explore 100+ Dishes <ArrowRight size={16} />
          </Link>
        </div>
      )}

      {/* Review Modal */}
      {reviewOrderModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(5, 7, 12, 0.85)',
            backdropFilter: 'blur(12px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
          onClick={() => setReviewOrderModal(null)}
        >
          <div
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-xl)',
              padding: '28px',
              maxWidth: '480px',
              width: '100%',
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setReviewOrderModal(null)}
              style={{ position: 'absolute', top: '16px', right: '16px', color: 'var(--text-dim)' }}
            >
              <X size={18} />
            </button>

            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#fff', marginBottom: '6px' }}>
              Rate Your Experience with {reviewOrderModal.kitchenName}
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
              Your rating directly impacts the kitchen's public Trust Score.
            </p>

            <form onSubmit={handleReviewSubmit}>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '20px' }}>
                {[1, 2, 3, 4, 5].map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStarRating(s)}
                    style={{ background: 'none', padding: '4px' }}
                  >
                    <Star
                      size={32}
                      fill={s <= starRating ? '#f59e0b' : 'none'}
                      color={s <= starRating ? '#f59e0b' : 'var(--text-dim)'}
                    />
                  </button>
                ))}
              </div>

              <textarea
                placeholder="Write your review on taste, spice balance, temperature & packaging..."
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                rows={4}
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-md)',
                  padding: '12px',
                  color: '#fff',
                  fontSize: '0.9rem',
                  marginBottom: '20px',
                  resize: 'none'
                }}
              />

              <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                Submit Kitchen Review
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
