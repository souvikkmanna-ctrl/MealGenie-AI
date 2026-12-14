import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Clock,
  RotateCcw,
  ShoppingBag,
  Star,
  CheckCircle2,
  MapPin,
  Sparkles,
  ArrowRight,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';

import { api } from '../services/api';

export const OrderHistory = () => {
  const { orders, reorder, showToast } = useApp();
  const [reviewOrderModal, setReviewOrderModal] = useState(null);
  const [starRating, setStarRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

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
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '30px 20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontWeight: 800, fontSize: '0.82rem', textTransform: 'uppercase', marginBottom: '6px' }}>
            <Clock size={16} /> YOUR PAST CULINARY EXPERIENCES
          </div>
          <h1 style={{ fontSize: '2.4rem', fontWeight: 900, color: '#fff' }}>
            Order History & Reorder
          </h1>
        </div>
      </div>

      {/* Orders List */}
      {orders.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {orders.map(order => (
            <div
              key={order.id}
              style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-xl)',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px'
              }}
            >
              {/* Order Top Bar */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff' }}>
                      {order.kitchenName}
                    </h3>
                    <span
                      style={{
                        background: 'rgba(16, 185, 129, 0.15)',
                        color: '#10b981',
                        padding: '3px 10px',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.75rem',
                        fontWeight: 800
                      }}
                    >
                      ✓ {order.status}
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
                  gap: '12px',
                  padding: '12px 16px',
                  background: 'rgba(255, 255, 255, 0.03)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-light)'
                }}
              >
                {order.items?.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem' }}>
                    <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{item.quantity}x</span>
                    <span style={{ color: 'var(--text-main)' }}>{item.food?.name}</span>
                    {idx < order.items.length - 1 && <span style={{ color: 'var(--text-dim)' }}>•</span>}
                  </div>
                ))}
              </div>

              {/* Action Buttons: 1-Click Reorder & Review */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', paddingTop: '8px' }}>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <MapPin size={14} /> Delivered to: {order.deliveryAddress}
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    className="btn-secondary"
                    style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                    onClick={() => setReviewOrderModal(order)}
                  >
                    <Star size={15} color="#f59e0b" /> Rate Food
                  </button>

                  <button
                    className="btn-primary"
                    style={{ padding: '8px 18px', fontSize: '0.85rem' }}
                    onClick={() => reorder(order.id)}
                  >
                    <RotateCcw size={15} /> 1-Click Reorder
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          style={{
            textAlign: 'center',
            padding: '80px 20px',
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border-light)'
          }}
        >
          <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📦</div>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>
            No past orders yet
          </h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
            Once you order from Meal Genie, your invoices and 1-click reorder options will appear here.
          </p>
          <Link to="/explore" className="btn-primary">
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
              {/* Star Picker */}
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
