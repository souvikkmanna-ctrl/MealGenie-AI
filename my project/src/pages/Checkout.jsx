import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  MapPin,
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  Clock,
  ArrowRight,
  Phone,
  User,
  ShoppingBag,
  Sparkles,
  ChevronLeft
} from 'lucide-react';

export const Checkout = () => {
  const navigate = useNavigate();
  const {
    cart,
    subtotal,
    deliveryFee,
    taxes,
    tipAmount,
    discountAmount,
    totalAmount,
    appliedCoupon,
    userProfile,
    placeOrder,
    showToast
  } = useApp();

  const [selectedAddressId, setSelectedAddressId] = useState(userProfile.addresses[0]?.id || 'addr-1');
  const [selectedPayment, setSelectedPayment] = useState('upi'); // upi | card | netbanking | cod
  const [deliveryNote, setDeliveryNote] = useState('Leave with security / ring bell');
  const [isProcessing, setIsProcessing] = useState(false);

  // Form Fields
  const [upiId, setUpiId] = useState('alex.roy@okaxis');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8842');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('842');

  const selectedAddress = userProfile.addresses.find(a => a.id === selectedAddressId) || userProfile.addresses[0];

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      navigate('/customer/explore');
      return;
    }

    setIsProcessing(true);
    showToast('Validating payment and dispatching order to cloud kitchen...', 'info', 2000);

    try {
      const paymentStr = selectedPayment === 'upi'
        ? `UPI (${upiId})`
        : selectedPayment === 'card'
        ? 'Credit Card (Ending 8842)'
        : selectedPayment.toUpperCase();

      const newOrder = await placeOrder(
        paymentStr,
        selectedAddress?.addressLine || 'Selected Delivery Address'
      );

      setIsProcessing(false);
      navigate('/customer/order-tracking');
    } catch (err) {
      console.error('Order checkout error:', err);
      setIsProcessing(false);
      showToast('Error placing order. Please try again.', 'error');
    }
  };

  if (cart.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
        <h2>Your cart is empty</h2>
        <Link to="/customer/explore" className="btn-primary" style={{ marginTop: '20px' }}>
          Back to Food Discovery
        </Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '24px 20px' }}>
      {/* Back Button */}
      <Link
        to="/customer/cart"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          color: 'var(--text-muted)',
          fontSize: '0.88rem',
          fontWeight: 600,
          marginBottom: '20px'
        }}
      >
        <ChevronLeft size={18} /> Back to Cart
      </Link>

      <h1 style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fff', marginBottom: '28px' }}>
        Final Checkout & Payment
      </h1>

      {/* 2-Column Grid */}
      <form onSubmit={handlePlaceOrder} style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '30px' }} className="checkout-layout-grid">
        {/* Left Column: Address, Instructions, Payment Methods */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* 1. Delivery Address Card */}
          <div
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-xl)',
              padding: '24px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <MapPin size={20} color="var(--primary)" />
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff' }}>1. Delivery Address</h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {userProfile.addresses.map(addr => (
                <label
                  key={addr.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                    padding: '14px',
                    background: selectedAddressId === addr.id ? 'rgba(255, 77, 46, 0.1)' : 'rgba(255, 255, 255, 0.04)',
                    border: selectedAddressId === addr.id ? '1px solid var(--border-active)' : '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="radio"
                    name="deliveryAddress"
                    checked={selectedAddressId === addr.id}
                    onChange={() => setSelectedAddressId(addr.id)}
                    style={{ accentColor: 'var(--primary)', marginTop: '4px' }}
                  />
                  <div>
                    <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.92rem' }}>
                      {addr.tag}
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.4, marginTop: '2px' }}>
                      {addr.addressLine}
                    </div>
                  </div>
                </label>
              ))}
            </div>

            {/* Delivery Instructions */}
            <div style={{ marginTop: '16px' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-dim)', marginBottom: '6px', display: 'block' }}>
                Delivery Instructions (Optional)
              </label>
              <input
                type="text"
                value={deliveryNote}
                onChange={(e) => setDeliveryNote(e.target.value)}
                placeholder="e.g. Ring bell, leave at security, avoid horn..."
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-md)',
                  padding: '10px 14px',
                  color: '#fff',
                  fontSize: '0.88rem'
                }}
              />
            </div>
          </div>

          {/* 2. Payment Method Selector */}
          <div
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-xl)',
              padding: '24px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <CreditCard size={20} color="#10b981" />
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff' }}>2. Payment Architecture</h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
              {/* UPI Option */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '14px',
                  background: selectedPayment === 'upi' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 255, 255, 0.04)',
                  border: selectedPayment === 'upi' ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer'
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={selectedPayment === 'upi'}
                  onChange={() => setSelectedPayment('upi')}
                  style={{ accentColor: '#10b981' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.95rem' }}>Instant UPI (Google Pay, PhonePe, Paytm)</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>Zero convenience fees • Instant confirmation</div>
                </div>
              </label>

              {/* Credit / Debit Card Option */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '14px',
                  background: selectedPayment === 'card' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 255, 255, 0.04)',
                  border: selectedPayment === 'card' ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer'
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={selectedPayment === 'card'}
                  onChange={() => setSelectedPayment('card')}
                  style={{ accentColor: '#10b981' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.95rem' }}>Credit / Debit Card</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>Visa, MasterCard, RuPay, Amex</div>
                </div>
              </label>

              {/* Net Banking */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '14px',
                  background: selectedPayment === 'netbanking' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 255, 255, 0.04)',
                  border: selectedPayment === 'netbanking' ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer'
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={selectedPayment === 'netbanking'}
                  onChange={() => setSelectedPayment('netbanking')}
                  style={{ accentColor: '#10b981' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.95rem' }}>Net Banking</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>HDFC, ICICI, SBI, Axis & all major banks</div>
                </div>
              </label>

              {/* Cash On Delivery */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '14px',
                  background: selectedPayment === 'cod' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 255, 255, 0.04)',
                  border: selectedPayment === 'cod' ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer'
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={selectedPayment === 'cod'}
                  onChange={() => setSelectedPayment('cod')}
                  style={{ accentColor: '#10b981' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.95rem' }}>Cash on Delivery</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>Pay cash or scan QR upon doorstep arrival</div>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary & Place Order */}
        <div>
          <div
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-xl)',
              padding: '24px',
              position: 'sticky',
              top: '90px'
            }}
          >
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff', marginBottom: '16px' }}>
              Order Review ({cart.length} Dishes)
            </h3>

            {/* Items Mini List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '200px', overflowY: 'auto', marginBottom: '20px' }}>
              {cart.map(item => (
                <div key={item.food.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                  <span style={{ color: 'var(--text-main)' }}>
                    {item.quantity}x {item.food.name}
                  </span>
                  <strong style={{ color: '#fff' }}>₹{item.food.price * item.quantity}</strong>
                </div>
              ))}
            </div>

            {/* Price Details */}
            <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '16px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                <span>Delivery</span>
                <span>{deliveryFee === 0 ? <strong style={{ color: '#10b981' }}>FREE</strong> : `₹${deliveryFee}`}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                <span>GST (5%)</span>
                <span>₹{taxes}</span>
              </div>
              {discountAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.88rem', color: '#10b981', fontWeight: 700 }}>
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span>-₹{discountAmount}</span>
                </div>
              )}
              {tipAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  <span>Driver Tip</span>
                  <span>₹{tipAmount}</span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.35rem', fontWeight: 900, color: '#fff', paddingTop: '14px', borderTop: '1px dashed var(--border-light)', marginTop: '8px' }}>
                <span>Total Amount</span>
                <span style={{ color: 'var(--primary)' }}>₹{totalAmount}</span>
              </div>
            </div>

            {/* Place Order CTA */}
            <button
              type="submit"
              disabled={isProcessing}
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '16px', fontSize: '1.05rem' }}
            >
              {isProcessing ? (
                <>
                  <Sparkles size={18} className="spin-anim" /> Dispatching Order...
                </>
              ) : (
                <>
                  <CheckCircle2 size={18} /> Confirm & Place Order • ₹{totalAmount}
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      <style>{`
        @media (max-width: 850px) {
          .checkout-layout-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
