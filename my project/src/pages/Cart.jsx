import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { resolveCanonicalFood } from '../data/foodImageRegistry';
import { FoodImage } from '../components/FoodImage';
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Tag,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Percent,
  X,
  Clock,
  RotateCcw
} from 'lucide-react';

export const Cart = () => {
  const navigate = useNavigate();
  const {
    cart,
    orders,
    reorder,
    removeFromCart,
    updateQuantity,
    clearCart,
    subtotal,
    deliveryFee,
    taxes,
    discountAmount,
    totalAmount,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    tipAmount,
    setTipAmount,
    foods,
    addToCart
  } = useApp();

  const [couponInput, setCouponInput] = useState('');

  // Smart Cross-sell suggestions (items not in cart)
  const cartFoodIds = cart.map(i => i.food.id);
  const crossSellList = [
    resolveCanonicalFood('f-cheese-garlic-bread', foods) || resolveCanonicalFood('f-it-garlic-bread', foods),
    resolveCanonicalFood('f-mango-lassi', foods) || resolveCanonicalFood('f-bev-mango-lassi', foods),
    resolveCanonicalFood('f-sizzling-brownie', foods) || resolveCanonicalFood('f-sw-walnut-brownie', foods),
    resolveCanonicalFood('f-sirka-pyaz', foods) || resolveCanonicalFood('f-side-sirka-pyaz', foods)
  ].filter(f => f && !cartFoodIds.includes(f.id)).slice(0, 3);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (couponInput.trim()) {
      applyCoupon(couponInput.trim());
      setCouponInput('');
    }
  };

  if (cart.length === 0) {
    return (
      <div style={{ maxWidth: '800px', margin: '60px auto', padding: '0 20px', textAlign: 'center' }}>
        <div
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-xl)',
            padding: '60px 30px'
          }}
        >
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
            <ShoppingBag size={40} />
          </div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 900, color: '#fff', marginBottom: '10px' }}>
            Your Cart is Empty
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '28px', maxWidth: '420px', margin: '0 auto 28px' }}>
            Looks like you haven't added any AI-curated delicious dishes yet. Let's find something you'll love!
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <Link to="/customer/explore" className="btn-primary">
              Explore 100+ Foods <ArrowRight size={16} />
            </Link>
            <Link to="/customer/ai-genie" className="btn-ai">
              <Sparkles size={16} /> Ask AI Genie
            </Link>
            <Link to="/customer/orders" className="btn-secondary">
              <Clock size={16} /> Order History ({orders?.length || 0})
            </Link>
          </div>
        </div>

        {orders?.length > 0 && (
          <div style={{ marginTop: '28px', textAlign: 'left', background: 'var(--bg-secondary)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-xl)', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={18} color="var(--primary)" /> Order Again from Your History
              </h3>
              <Link to="/customer/orders" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.85rem' }}>
                View Full History Dashboard →
              </Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
              {orders.slice(0, 3).map(order => (
                <div key={order.id} style={{ padding: '14px', borderRadius: 'var(--radius-lg)', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '0.92rem', color: '#fff' }}>
                    <span>{order.kitchenName}</span>
                    <span style={{ color: 'var(--primary)' }}>₹{order.totalAmount}</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {order.items?.map(i => `${i.quantity}x ${i.food?.name}`).join(', ')}
                  </div>
                  <button
                    type="button"
                    onClick={() => reorder(order.id)}
                    className="btn-secondary"
                    style={{ marginTop: 'auto', padding: '7px 12px', fontSize: '0.78rem', justifyContent: 'center' }}
                  >
                    <RotateCcw size={13} /> 1-Click Reorder
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '30px 20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fff' }}>
            Your Order Cart
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            {cart.length} unique dishes from certified cloud kitchens
          </p>
        </div>

        <button
          onClick={clearCart}
          style={{
            color: 'var(--text-dim)',
            fontSize: '0.85rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Trash2 size={15} /> Clear Cart
        </button>
      </div>

      {/* 2-Column Layout: Items List & Order Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '30px' }} className="cart-layout-grid">
        {/* Left Column: Cart Items List & Cross-Sells */}
        <div>
          {/* Cart Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '32px' }}>
            {cart.map(item => (
              <div
                key={item.food.id}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px'
                }}
              >
                <FoodImage
                  food={item.food}
                  alt={item.food.name}
                  style={{ width: '70px', height: '70px', borderRadius: '12px', objectFit: 'cover', flexShrink: 0 }}
                />

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                    <span className={item.food.isVeg ? 'veg-indicator' : 'non-veg-indicator'} style={{ width: '12px', height: '12px' }}>
                      <span className="dot" style={{ width: '6px', height: '6px' }} />
                    </span>
                    <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.food.name}
                    </h3>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                    ₹{item.food.price} per portion • {item.food.calories} cal
                  </div>
                </div>

                {/* Quantity Counter */}
                <div className="qty-counter">
                  <button className="qty-btn" onClick={() => updateQuantity(item.food.id, -1)}>
                    <Minus size={14} />
                  </button>
                  <span style={{ minWidth: '16px', textAlign: 'center' }}>{item.quantity}</span>
                  <button className="qty-btn" onClick={() => updateQuantity(item.food.id, 1)}>
                    <Plus size={14} />
                  </button>
                </div>

                {/* Item Total Price & Delete */}
                <div style={{ textAlign: 'right', minWidth: '70px' }}>
                  <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#fff' }}>
                    ₹{item.food.price * item.quantity}
                  </div>
                  <button
                    onClick={() => removeFromCart(item.food.id)}
                    style={{ color: 'var(--text-dim)', marginTop: '4px' }}
                    title="Remove item"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Smart Cross-Sell: "Complete Your Meal" */}
          {crossSellList.length > 0 && (
            <div
              style={{
                background: 'var(--bg-glass)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-xl)',
                padding: '24px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f59e0b', fontWeight: 800, fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '6px' }}>
                <Sparkles size={16} /> COMPLETE YOUR MEAL
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff', marginBottom: '16px' }}>
                Frequently Ordered Additions
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {crossSellList.map(extra => (
                  <div
                    key={extra.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      background: 'rgba(255, 255, 255, 0.04)',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.9rem'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <FoodImage
                        food={extra}
                        alt={extra.name}
                        style={{ width: '42px', height: '42px', borderRadius: '8px', objectFit: 'cover' }}
                      />
                      <div>
                        <div style={{ fontWeight: 700, color: '#fff' }}>{extra.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>{extra.cuisine}</div>
                      </div>
                    </div>

                    <button
                      className="btn-add-cart"
                      style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                      onClick={() => addToCart(extra, 1)}
                    >
                      + Add for ₹{extra.price}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Free Delivery, Promo Code, Tip, Bill Summary & Proceed */}
        <div>
          {/* Free Delivery Incentive Tracker (Swiggy/Zomato style) */}
          <div
            style={{
              background: subtotal >= 199 ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 77, 46, 0.10)',
              border: subtotal >= 199 ? '1px solid rgba(16, 185, 129, 0.35)' : '1px solid rgba(255, 77, 46, 0.3)',
              borderRadius: 'var(--radius-lg)',
              padding: '12px 16px',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={16} color={subtotal >= 199 ? '#10b981' : 'var(--primary)'} />
              <div>
                <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#fff' }}>
                  {subtotal >= 199 ? '🎉 You unlocked FREE Delivery!' : `Add ₹${Math.max(0, 199 - subtotal)} more for FREE Delivery!`}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  Standard delivery charge ₹35 waived on orders above ₹199
                </div>
              </div>
            </div>
            {subtotal < 199 && (
              <Link to="/customer/explore" style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)', textDecoration: 'none' }}>
                + Add Items
              </Link>
            )}
          </div>

          <div
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-xl)',
              padding: '28px',
              position: 'sticky',
              top: '90px'
            }}
          >
            {/* Promo Code Box */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '8px', display: 'block' }}>
                Apply Promo Code / Coupon
              </label>

              {appliedCoupon ? (
                <div
                  style={{
                    background: 'rgba(16, 185, 129, 0.12)',
                    border: '1px solid rgba(16, 185, 129, 0.4)',
                    borderRadius: 'var(--radius-md)',
                    padding: '10px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={16} color="#10b981" />
                    <div>
                      <strong style={{ color: '#10b981', fontFamily: 'var(--font-code)' }}>{appliedCoupon.code}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Saved ₹{discountAmount} on this order
                      </div>
                    </div>
                  </div>
                  <button onClick={removeCoupon} style={{ color: 'var(--text-dim)', background: 'none', border: 'none', cursor: 'pointer' }}>
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <>
                  <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                    <input
                      type="text"
                      placeholder="Try MEALMAGIC or FREEDEL..."
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      style={{
                        background: 'rgba(255, 255, 255, 0.06)',
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-md)',
                        padding: '10px 14px',
                        color: '#fff',
                        fontSize: '0.88rem',
                        fontFamily: 'var(--font-code)',
                        flex: 1,
                        textTransform: 'uppercase'
                      }}
                    />
                    <button
                      type="submit"
                      style={{
                        background: 'var(--primary)',
                        color: '#fff',
                        padding: '10px 16px',
                        borderRadius: 'var(--radius-md)',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        border: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      Apply
                    </button>
                  </form>

                  {/* 1-Tap Coupon Chips */}
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {[
                      { code: 'MEALMAGIC', desc: '50% OFF' },
                      { code: 'FREEDEL', desc: 'Free Delivery' },
                      { code: 'SPICY20', desc: '₹50 Flat Off' }
                    ].map(c => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => applyCoupon(c.code)}
                        style={{
                          background: 'rgba(255, 255, 255, 0.05)',
                          border: '1px dashed var(--border-active)',
                          color: 'var(--primary)',
                          padding: '4px 10px',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '0.74rem',
                          fontWeight: 800,
                          cursor: 'pointer'
                        }}
                      >
                        ⚡ {c.code} ({c.desc})
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Delivery Partner Tip with Heart Badge */}
            <div style={{ marginBottom: '22px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  Delivery Partner Tip
                </label>
                <span style={{ fontSize: '0.70rem', color: '#10b981', fontWeight: 700 }}>
                  ❤️ 100% goes to your rider
                </span>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {[0, 20, 30, 50].map(tip => (
                  <button
                    key={tip}
                    onClick={() => setTipAmount(tip)}
                    style={{
                      flex: 1,
                      padding: '8px',
                      borderRadius: 'var(--radius-sm)',
                      fontWeight: 700,
                      fontSize: '0.82rem',
                      background: tipAmount === tip ? 'var(--primary)' : 'rgba(255, 255, 255, 0.05)',
                      color: tipAmount === tip ? '#fff' : 'var(--text-dim)',
                      border: tipAmount === tip ? '1px solid var(--primary)' : '1px solid var(--border-light)',
                      cursor: 'pointer'
                    }}
                  >
                    {tip === 0 ? 'No tip' : `₹${tip}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Bill Details */}
            <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '16px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                <span>Item Subtotal</span>
                <span>₹{subtotal}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                <span>Delivery Fee (Certified Kitchen)</span>
                <span>{deliveryFee === 0 ? <strong style={{ color: '#10b981' }}>FREE</strong> : `₹${deliveryFee}`}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                <span>Govt Taxes & Food Safety (5% GST)</span>
                <span>₹{taxes}</span>
              </div>

              {tipAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  <span>Delivery Partner Tip</span>
                  <span>₹{tipAmount}</span>
                </div>
              )}

              {discountAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.95rem', color: '#10b981', fontWeight: 700 }}>
                  <span>Promo Discount ({appliedCoupon?.code})</span>
                  <span>-₹{discountAmount}</span>
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '1.35rem',
                  fontWeight: 900,
                  color: '#fff',
                  paddingTop: '14px',
                  borderTop: '1px dashed var(--border-light)',
                  marginTop: '10px'
                }}
              >
                <span>To Pay</span>
                <span style={{ color: 'var(--primary)' }}>₹{totalAmount}</span>
              </div>
            </div>

            {/* Checkout Action */}
            <button
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '1.05rem' }}
              onClick={() => navigate('/customer/checkout')}
            >
              Proceed to Checkout • ₹{totalAmount} <ArrowRight size={18} />
            </button>

            <Link
              to="/customer/orders"
              style={{
                marginTop: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '10px',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid var(--border-light)',
                color: 'var(--text-muted)',
                fontSize: '0.82rem',
                fontWeight: 700
              }}
            >
              <Clock size={14} color="#f59e0b" /> View Past Orders &amp; History ({orders?.length || 0})
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 850px) {
          .cart-layout-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
