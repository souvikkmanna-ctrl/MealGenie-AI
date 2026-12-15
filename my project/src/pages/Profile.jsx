import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  User,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  Dna,
  ShieldCheck,
  CheckCircle2,
  Heart,
  ShoppingBag,
  Bell,
  Sparkles,
  Edit2,
  Plus,
  Trash2,
  LogOut,
  LogIn
} from 'lucide-react';

export const Profile = () => {
  const navigate = useNavigate();
  const {
    userProfile,
    setUserProfile,
    addAddress,
    deleteAddress,
    foodDNA,
    orders,
    favoriteFoodIds,
    isLoggedIn,
    logout,
    showToast
  } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: userProfile.name,
    email: userProfile.email,
    phone: userProfile.phone
  });

  // New Address Modal / State
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [newTag, setNewTag] = useState('Other');
  const [newAddressLine, setNewAddressLine] = useState('');

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await setUserProfile({
      name: formData.name,
      email: formData.email,
      phone: formData.phone
    });
    setIsEditing(false);
    showToast('Saved user profile details!', 'success');
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!newAddressLine.trim()) return;

    await addAddress({
      tag: newTag,
      addressLine: newAddressLine.trim(),
      isDefault: false
    });

    setNewAddressLine('');
    setIsAddingAddress(false);
  };

  const handleDeleteAddress = async (id) => {
    if (userProfile.addresses.length <= 1) {
      showToast('You must keep at least one delivery address.', 'error');
      return;
    }
    await deleteAddress(id);
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '30px 20px' }}>
      {/* Profile Header Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(255, 77, 46, 0.2) 0%, rgba(139, 92, 246, 0.2) 100%)',
          border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius-xl)',
          padding: '36px',
          marginBottom: '36px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '24px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <img
            src={userProfile.avatar}
            alt={userProfile.name}
            style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #fff' }}
          />
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#c4b5fd', fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '4px' }}>
              <Sparkles size={14} /> VIP AI TASTE MEMBER
            </div>
            <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#fff' }}>{userProfile.name}</h1>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              {userProfile.email} • {userProfile.phone}
            </div>
          </div>
        </div>

        {/* Action button & Stats */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {isLoggedIn ? (
            <button
              onClick={() => {
                logout();
                navigate('/customer/login');
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                borderRadius: 'var(--radius-lg)',
                color: '#f87171',
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer'
              }}
            >
              <LogOut size={16} /> Logout
            </button>
          ) : (
            <Link
              to="/customer/login"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                background: 'var(--primary)',
                borderRadius: 'var(--radius-lg)',
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.88rem'
              }}
            >
              <LogIn size={16} /> Sign In
            </Link>
          )}

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ background: 'rgba(0, 0, 0, 0.4)', padding: '12px 18px', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--primary)' }}>{orders.length}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Orders Feasted</div>
            </div>

            <div style={{ background: 'rgba(0, 0, 0, 0.4)', padding: '12px 18px', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#ff3366' }}>{favoriteFoodIds.length}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Favorites</div>
            </div>

            <div style={{ background: 'rgba(0, 0, 0, 0.4)', padding: '12px 18px', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#c4b5fd' }}>{foodDNA.score}/100</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>DNA Match</div>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Details & Settings Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        {/* Personal Details & Edit */}
        <div
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-xl)',
            padding: '28px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <User size={18} color="var(--primary)" /> Personal Information
            </h2>
            <button
              onClick={() => setIsEditing(!isEditing)}
              style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <Edit2 size={14} /> {isEditing ? 'Cancel' : 'Edit'}
            </button>
          </div>

          {isEditing ? (
            <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '4px', display: 'block' }}>Full Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{ width: '100%', background: 'rgba(255, 255, 255, 0.08)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '10px 14px', color: '#fff', fontSize: '0.9rem' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '4px', display: 'block' }}>Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  style={{ width: '100%', background: 'rgba(255, 255, 255, 0.08)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '10px 14px', color: '#fff', fontSize: '0.9rem' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '4px', display: 'block' }}>Phone Number</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  style={{ width: '100%', background: 'rgba(255, 255, 255, 0.08)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '10px 14px', color: '#fff', fontSize: '0.9rem' }}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '8px', justifyContent: 'center' }}>
                Save Profile
              </button>
            </form>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--border-light)' }}>
                <span style={{ color: 'var(--text-dim)' }}>Name</span>
                <span style={{ fontWeight: 700, color: '#fff' }}>{userProfile.name}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--border-light)' }}>
                <span style={{ color: 'var(--text-dim)' }}>Email</span>
                <span style={{ color: 'var(--text-main)' }}>{userProfile.email}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--border-light)' }}>
                <span style={{ color: 'var(--text-dim)' }}>Phone</span>
                <span style={{ color: 'var(--text-main)' }}>{userProfile.phone}</span>
              </div>
            </div>
          )}
        </div>

        {/* Saved Addresses */}
        <div
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-xl)',
            padding: '28px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={18} color="#10b981" /> Saved Delivery Addresses
            </h2>
            <button
              onClick={() => setIsAddingAddress(!isAddingAddress)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                color: '#10b981',
                fontSize: '0.82rem',
                fontWeight: 700,
                background: 'rgba(16, 185, 129, 0.12)',
                padding: '4px 10px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(16, 185, 129, 0.3)'
              }}
            >
              <Plus size={14} /> Add New
            </button>
          </div>

          {/* Add Address Form */}
          {isAddingAddress && (
            <form onSubmit={handleAddAddress} style={{ background: 'rgba(255, 255, 255, 0.04)', padding: '16px', borderRadius: 'var(--radius-md)', marginBottom: '16px', border: '1px solid var(--border-light)' }}>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginBottom: '4px', display: 'block' }}>Address Label / Tag</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {['Home', 'Work', 'Friends', 'Gym'].map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setNewTag(t)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        background: newTag === t ? 'var(--primary)' : 'rgba(255, 255, 255, 0.08)',
                        color: '#fff'
                      }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginBottom: '4px', display: 'block' }}>Full Street Address</label>
                <textarea
                  required
                  rows={2}
                  value={newAddressLine}
                  onChange={(e) => setNewAddressLine(e.target.value)}
                  placeholder="Flat / House No, Street name, Locality, Pincode"
                  style={{ width: '100%', background: 'rgba(0, 0, 0, 0.4)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', padding: '8px 10px', color: '#fff', fontSize: '0.85rem' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setIsAddingAddress(false)} style={{ color: 'var(--text-muted)', fontSize: '0.82rem', padding: '6px 12px' }}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" style={{ padding: '6px 14px', fontSize: '0.82rem' }}>
                  Save Address
                </button>
              </div>
            </form>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {userProfile.addresses.map(addr => (
              <div
                key={addr.id}
                style={{
                  padding: '14px',
                  background: 'rgba(255, 255, 255, 0.04)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '12px'
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 800, color: '#fff', fontSize: '0.92rem' }}>{addr.tag}</span>
                    {addr.isDefault && (
                      <span style={{ fontSize: '0.72rem', color: '#10b981', background: 'rgba(16, 185, 129, 0.15)', padding: '2px 8px', borderRadius: 'var(--radius-full)', fontWeight: 700 }}>
                        DEFAULT
                      </span>
                    )}
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', lineHeight: 1.4 }}>
                    {addr.addressLine}
                  </p>
                </div>

                {!addr.isDefault && (
                  <button
                    onClick={() => handleDeleteAddress(addr.id)}
                    style={{ color: 'var(--text-dim)', background: 'none', border: 'none', padding: '4px', cursor: 'pointer' }}
                    title="Delete Address"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* AI & Taste Preferences Shortcut */}
        <div
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-xl)',
            padding: '28px'
          }}
        >
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Dna size={18} color="#8b5cf6" /> Taste & Dietary Profile
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
              <span style={{ color: 'var(--text-dim)' }}>Spice Level Preference</span>
              <strong style={{ color: '#ff4d2e' }}>{foodDNA.spicy}% (Medium-Spicy)</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
              <span style={{ color: 'var(--text-dim)' }}>Healthy / Low-Cal Focus</span>
              <strong style={{ color: '#10b981' }}>{foodDNA.healthy}%</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
              <span style={{ color: 'var(--text-dim)' }}>Top Regional Affinity</span>
              <strong style={{ color: '#f59e0b' }}>Indian ({foodDNA.indianAffinity}%)</strong>
            </div>
          </div>

          <Link to="/customer/food-dna" className="btn-ai" style={{ width: '100%', justifyContent: 'center' }}>
            <Dna size={16} /> Open Full Food DNA Profile
          </Link>
        </div>
      </div>
    </div>
  );
};
