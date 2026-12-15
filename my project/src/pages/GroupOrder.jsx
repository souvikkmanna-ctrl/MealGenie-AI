import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { resolveCanonicalFood } from '../data/foodImageRegistry';
import {
  Users,
  Copy,
  Plus,
  Trash2,
  CheckCircle2,
  DollarSign,
  Share2,
  ShoppingBag,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const GroupOrder = () => {
  const navigate = useNavigate();
  const { foods, addToCart, showToast } = useApp();

  const [roomCode] = useState('GENIE-CORP-948');
  const [participants, setParticipants] = useState([
    {
      id: 'p-1',
      name: 'Alex (Host)',
      items: [{ food: resolveCanonicalFood('f-chicken-biryani', foods) || resolveCanonicalFood('f-hyd-chicken-dum-biryani', foods), qty: 1 }]
    },
    {
      id: 'p-2',
      name: 'Priya',
      items: [
        { food: resolveCanonicalFood('f-paneer-butter-masala', foods) || resolveCanonicalFood('f-ni-paneer-butter-masala', foods), qty: 1 },
        { food: resolveCanonicalFood('f-garlic-naan', foods) || resolveCanonicalFood('f-ni-garlic-naan-combo', foods), qty: 2 }
      ]
    },
    {
      id: 'p-3',
      name: 'Rahul',
      items: [{ food: resolveCanonicalFood('f-hakka-noodles', foods) || resolveCanonicalFood('f-as-hakka-noodles', foods), qty: 1 }]
    }
  ]);

  const [newMemberName, setNewMemberName] = useState('');
  const [selectedFoodId, setSelectedFoodId] = useState(foods[0]?.id || '');
  const [selectedParticipantId, setSelectedParticipantId] = useState('p-1');

  // Add new friend to room
  const handleAddMember = (e) => {
    e.preventDefault();
    if (!newMemberName.trim()) return;
    const newP = {
      id: `p-${Date.now()}`,
      name: newMemberName.trim(),
      items: []
    };
    setParticipants(prev => [...prev, newP]);
    setNewMemberName('');
    showToast(`Added ${newMemberName} to the group room!`, 'success');
  };

  // Add dish to specific participant
  const handleAddItemToParticipant = () => {
    const foodToAdd = foods.find(f => f.id === selectedFoodId);
    if (!foodToAdd) return;

    setParticipants(prev =>
      prev.map(p => {
        if (p.id === selectedParticipantId) {
          const existing = p.items.find(i => i.food.id === foodToAdd.id);
          if (existing) {
            return {
              ...p,
              items: p.items.map(i => i.food.id === foodToAdd.id ? { ...i, qty: i.qty + 1 } : i)
            };
          }
          return { ...p, items: [...p.items, { food: foodToAdd, qty: 1 }] };
        }
        return p;
      })
    );
    showToast(`Added ${foodToAdd.name} for participant!`, 'success');
  };

  // Remove dish from participant
  const handleRemoveItem = (pId, foodId) => {
    setParticipants(prev =>
      prev.map(p => {
        if (p.id === pId) {
          return { ...p, items: p.items.filter(i => i.food.id !== foodId) };
        }
        return p;
      })
    );
  };

  // Calculations
  const groupSubtotal = participants.reduce((sum, p) => {
    return sum + p.items.reduce((pSum, item) => pSum + (item.food.price * item.qty), 0);
  }, 0);

  const sharedDelivery = groupSubtotal > 499 ? 0 : 40;
  const sharedTax = Math.round(groupSubtotal * 0.05);
  const groupTotal = groupSubtotal + sharedDelivery + sharedTax;
  const splitSharePerPerson = participants.length > 0 ? (sharedDelivery + sharedTax) / participants.length : 0;

  // Transfer all group items to main cart & proceed
  const handleCheckoutGroup = () => {
    participants.forEach(p => {
      p.items.forEach(item => {
        addToCart(item.food, item.qty);
      });
    });
    confetti({ particleCount: 90, spread: 60 });
    showToast(`Merged all ${participants.length} members' items into cart!`, 'success');
    navigate('/customer/cart');
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '30px 20px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', padding: '6px 16px', borderRadius: 'var(--radius-full)', fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '14px' }}>
          <Users size={16} /> COLLABORATIVE GROUP ORDERING & SPLIT BILL
        </div>
        <h1 style={{ fontSize: 'clamp(2.2rem, 4vw, 3rem)', fontWeight: 900, color: '#fff', marginBottom: '10px' }}>
          Group Feast Mode
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: '600px', margin: '0 auto' }}>
          Order together from certified cloud kitchens without passing the phone around. Split taxes and delivery fees seamlessly.
        </p>
      </div>

      {/* Share Room Banner */}
      <div
        style={{
          background: 'var(--bg-glass-heavy)',
          border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius-xl)',
          padding: '20px 30px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '36px'
        }}
      >
        <div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>
            LIVE GROUP ROOM
          </div>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-code)' }}>
            #{roomCode}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            className="btn-secondary"
            onClick={() => {
              navigator.clipboard?.writeText(`https://mealgenie.ai/group/${roomCode}`);
              showToast('Copied room invite link to clipboard!', 'success');
            }}
          >
            <Copy size={16} /> Copy Invite Link
          </button>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '30px' }} className="group-layout-grid">
        {/* Left: Participant Cards & Item Adder */}
        <div>
          {/* Quick Add Food to Member Bar */}
          <div
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-lg)',
              padding: '20px',
              marginBottom: '24px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              alignItems: 'center'
            }}
          >
            <select
              value={selectedParticipantId}
              onChange={(e) => setSelectedParticipantId(e.target.value)}
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                color: '#fff',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-md)',
                padding: '10px 14px',
                fontSize: '0.9rem',
                fontWeight: 700,
                flex: 1
              }}
            >
              {participants.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            <select
              value={selectedFoodId}
              onChange={(e) => setSelectedFoodId(e.target.value)}
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                color: '#fff',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-md)',
                padding: '10px 14px',
                fontSize: '0.9rem',
                flex: 2
              }}
            >
              {foods.map(f => (
                <option key={f.id} value={f.id}>{f.name} (₹{f.price})</option>
              ))}
            </select>

            <button className="btn-primary" onClick={handleAddItemToParticipant} style={{ padding: '10px 18px' }}>
              <Plus size={16} /> Add Item
            </button>
          </div>

          {/* Participants List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
            {participants.map(p => {
              const pTotal = p.items.reduce((s, i) => s + (i.food.price * i.qty), 0);
              return (
                <div
                  key={p.id}
                  style={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '20px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, #ff4d2e, #8b5cf6)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem' }}>
                        {p.name[0]}
                      </div>
                      <span style={{ fontWeight: 800, fontSize: '1.1rem', color: '#fff' }}>{p.name}</span>
                    </div>
                    <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.1rem' }}>₹{pTotal}</span>
                  </div>

                  {p.items.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {p.items.map((item, idx) => (
                        <div
                          key={idx}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '8px 12px',
                            background: 'rgba(255, 255, 255, 0.04)',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: '0.88rem'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{item.qty}x</span>
                            <span>{item.food.name}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span>₹{item.food.price * item.qty}</span>
                            <button onClick={() => handleRemoveItem(p.id, item.food.id)} style={{ color: 'var(--text-dim)' }}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-dim)', fontStyle: 'italic' }}>
                      No items chosen yet
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Add New Participant Form */}
          <form onSubmit={handleAddMember} style={{ display: 'flex', gap: '10px' }}>
            <input
              type="text"
              placeholder="Add friend name (e.g. Sneha, Karthik)..."
              value={newMemberName}
              onChange={(e) => setNewMemberName(e.target.value)}
              style={{
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-full)',
                padding: '10px 18px',
                color: '#fff',
                fontSize: '0.9rem',
                flex: 1
              }}
            />
            <button type="submit" className="btn-secondary">
              <Plus size={16} /> Add Member
            </button>
          </form>
        </div>

        {/* Right: Live Split Bill Calculation Summary */}
        <div>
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
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff', marginBottom: '20px' }}>
              Split Bill Summary
            </h3>

            {/* Individual Breakdown */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
              {participants.map(p => {
                const pSub = p.items.reduce((s, i) => s + (i.food.price * i.qty), 0);
                const pTotalDue = Math.round(pSub + splitSharePerPerson);
                return (
                  <div
                    key={p.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '10px 14px',
                      background: 'rgba(255, 255, 255, 0.04)',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.88rem'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, color: '#fff' }}>{p.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                        Items: ₹{pSub} + Shared fees: ₹{Math.round(splitSharePerPerson)}
                      </div>
                    </div>
                    <div style={{ fontWeight: 800, color: '#10b981', fontSize: '1rem' }}>
                      ₹{pTotalDue}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Total Math */}
            <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '16px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                <span>Group Subtotal</span>
                <span>₹{groupSubtotal}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                <span>Delivery & GST</span>
                <span>₹{sharedDelivery + sharedTax}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.3rem', fontWeight: 900, color: '#fff', marginTop: '12px' }}>
                <span>Total Group Feast</span>
                <span style={{ color: 'var(--primary)' }}>₹{groupTotal}</span>
              </div>
            </div>

            <button
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '14px' }}
              onClick={handleCheckoutGroup}
              disabled={groupSubtotal === 0}
            >
              <ShoppingBag size={18} /> Merge into Cart & Checkout (₹{groupTotal})
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 850px) {
          .group-layout-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
