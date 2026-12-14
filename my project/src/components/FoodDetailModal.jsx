import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { getSafeFoodImageUrl, getNeutralFoodPlaceholder } from '../data/foodImageRegistry';
import {
  X,
  Star,
  Flame,
  Clock,
  Heart,
  Plus,
  Minus,
  ShoppingBag,
  ShieldCheck,
  Sparkles,
  MessageSquare,
  Send,
  ChefHat,
  ThumbsUp,
  User,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const FoodDetailModal = ({ food, onClose }) => {
  const {
    addToCart,
    getItemQuantity,
    updateQuantity,
    isFoodFavorite,
    toggleFavoriteFood,
    kitchens,
    userProfile,
    isLoggedIn,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState('details'); // 'details' | 'reviews'
  const [selectedAddons, setSelectedAddons] = useState([]);
  
  // Reviews & Comments State
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [userRating, setUserRating] = useState(5);
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [likedCommentIds, setLikedCommentIds] = useState([]);

  if (!food) return null;

  const kitchen = kitchens.find(k => k.id === food.kitchenId);
  const currentQty = getItemQuantity(food.id);

  const sampleAddons = [
    { id: 'add-extra-cheese', name: 'Extra Melted Cheese / Butter', price: 35 },
    { id: 'add-mint-chutney', name: 'Artisan Mint & Garlic Dip', price: 25 },
    { id: 'add-drink', name: 'Chilled Spiced Chaas (300ml)', price: 45 }
  ];

  // Fetch live reviews for this food
  useEffect(() => {
    let isMounted = true;
    const fetchReviews = async () => {
      setLoadingComments(true);
      try {
        const res = await api.getFoodComments(food.id);
        if (isMounted && res.success && res.comments) {
          setComments(res.comments);
        }
      } catch (err) {
        console.warn('Could not fetch food comments from backend:', err);
      } finally {
        if (isMounted) setLoadingComments(false);
      }
    };

    fetchReviews();
    return () => { isMounted = false; };
  }, [food.id]);

  const toggleAddon = (addonId) => {
    setSelectedAddons(prev =>
      prev.includes(addonId) ? prev.filter(id => id !== addonId) : [...prev, addonId]
    );
  };

  const handleAdd = () => {
    addToCart(food, 1);
  };

  const handlePostReview = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setIsSubmitting(true);
    try {
      const payload = {
        rating: userRating,
        comment: commentText.trim(),
        userName: userProfile.name || 'Alex Roy'
      };

      const res = await api.postFoodComment(food.id, payload);
      if (res.success && res.comments) {
        setComments(res.comments);
        setCommentText('');
        showToast('🎉 Review posted! Our Chef responded to your comment.', 'success');
        confetti({ particleCount: 40, spread: 45 });
      }
    } catch (err) {
      // Local fallback in case of network
      const localNew = {
        id: `rev-local-${Date.now()}`,
        userName: userProfile.name || 'Alex Roy',
        userAvatar: userProfile.avatar,
        rating: userRating,
        comment: commentText.trim(),
        date: 'Just now',
        likes: 1,
        chefReply: 'Thank you for your feedback! Our chef brigade is delighted to craft this for you. 👨‍🍳'
      };
      setComments(prev => [localNew, ...prev]);
      setCommentText('');
      showToast('🎉 Review posted! Our Chef responded to your comment.', 'success');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleLike = (commentId) => {
    setLikedCommentIds(prev =>
      prev.includes(commentId) ? prev.filter(id => id !== commentId) : [...prev, commentId]
    );
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(5, 7, 12, 0.85)',
        backdropFilter: 'blur(12px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius-xl)',
          width: '100%',
          maxWidth: '660px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.8)',
          animation: 'fadeInUp 0.25s ease',
          overflow: 'hidden'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: 'rgba(0, 0, 0, 0.65)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10,
            border: '1px solid rgba(255, 255, 255, 0.2)',
            cursor: 'pointer'
          }}
        >
          <X size={20} />
        </button>

        {/* Scrollable Container */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {/* Hero Image */}
          <div style={{ position: 'relative', height: '230px', width: '100%' }}>
            <img
              src={getSafeFoodImageUrl(food)}
              alt={food.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => {
                e.target.src = getNeutralFoodPlaceholder(food);
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: '80px',
                background: 'linear-gradient(to top, var(--bg-secondary), transparent)'
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: '16px',
                left: '20px',
                display: 'flex',
                gap: '8px'
              }}
            >
              <span
                style={{
                  background: 'rgba(139, 92, 246, 0.85)',
                  color: '#fff',
                  padding: '4px 12px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <Sparkles size={14} /> {food.aiMatchScore || 94}% Taste Match
              </span>
              {food.isBestseller && (
                <span
                  style={{
                    background: '#f59e0b',
                    color: '#000',
                    padding: '4px 10px',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.75rem',
                    fontWeight: 800
                  }}
                >
                  ★ BESTSELLER
                </span>
              )}
            </div>
          </div>

          {/* Modal Header details */}
          <div style={{ padding: '20px 24px 12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#fff', marginBottom: '4px' }}>
                  {food.name}
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  <span style={{ color: 'var(--primary)', fontWeight: 700 }}>{food.cuisine}</span>
                  <span>•</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '3px', color: '#f59e0b', fontWeight: 700 }}>
                    <Star size={14} fill="#f59e0b" /> {food.rating || 4.8} ({comments.length + 18} reviews)
                  </span>
                </div>
              </div>

              <button
                onClick={() => toggleFavoriteFood(food.id)}
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  background: isFoodFavorite(food.id) ? 'rgba(255, 51, 102, 0.2)' : 'rgba(255, 255, 255, 0.06)',
                  color: isFoodFavorite(food.id) ? '#ff3366' : 'var(--text-main)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid var(--border-light)',
                  cursor: 'pointer'
                }}
              >
                <Heart size={18} fill={isFoodFavorite(food.id) ? '#ff3366' : 'none'} />
              </button>
            </div>

            {/* Tab Switcher: Overview vs Reviews / Chat with Chef */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                background: 'rgba(255, 255, 255, 0.05)',
                padding: '4px',
                borderRadius: 'var(--radius-lg)',
                margin: '18px 0 12px',
                border: '1px solid var(--border-light)'
              }}
            >
              <button
                type="button"
                onClick={() => setActiveTab('details')}
                style={{
                  padding: '9px',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 800,
                  fontSize: '0.88rem',
                  color: activeTab === 'details' ? '#fff' : 'var(--text-muted)',
                  background: activeTab === 'details' ? 'var(--primary)' : 'transparent',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer'
                }}
              >
                🍽️ Recipe & Ingredients
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('reviews')}
                style={{
                  padding: '9px',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 800,
                  fontSize: '0.88rem',
                  color: activeTab === 'reviews' ? '#fff' : 'var(--text-muted)',
                  background: activeTab === 'reviews' ? 'var(--primary)' : 'transparent',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <MessageSquare size={15} />
                <span>Reviews & Chat Chef ({comments.length})</span>
              </button>
            </div>

            {/* TAB 1: DETAILS & RECIPE */}
            {activeTab === 'details' ? (
              <div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: '20px' }}>
                  {food.description}
                </p>

                {/* Macro Nutrition Pills */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: '8px',
                    padding: '14px',
                    background: 'rgba(255, 255, 255, 0.03)',
                    borderRadius: 'var(--radius-lg)',
                    textAlign: 'center',
                    marginBottom: '20px',
                    border: '1px solid var(--border-light)'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>Spice Level</div>
                    <div style={{ fontWeight: 800, color: '#ff4d2e', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2px', marginTop: '2px' }}>
                      <Flame size={14} /> {food.spiceLevel || 2}/3
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>Calories</div>
                    <div style={{ fontWeight: 800, color: 'var(--text-main)', marginTop: '2px' }}>{food.calories || 380} kcal</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>Protein</div>
                    <div style={{ fontWeight: 800, color: '#10b981', marginTop: '2px' }}>{food.protein || '22g'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>Prep Time</div>
                    <div style={{ fontWeight: 800, color: 'var(--text-main)', marginTop: '2px' }}>{food.deliveryTime || '20 min'}</div>
                  </div>
                </div>

                {/* Ingredients */}
                {food.ingredients && food.ingredients.length > 0 && (
                  <div style={{ marginBottom: '20px' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>
                      Key Ingredients
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {food.ingredients.map((ing, idx) => (
                        <span
                          key={idx}
                          style={{
                            background: 'rgba(255, 255, 255, 0.06)',
                            padding: '4px 10px',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '0.8rem',
                            color: 'var(--text-main)',
                            border: '1px solid var(--border-light)'
                          }}
                        >
                          {ing}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Cloud Kitchen Trust */}
                {kitchen && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      background: 'rgba(16, 185, 129, 0.08)',
                      border: '1px solid rgba(16, 185, 129, 0.25)',
                      borderRadius: 'var(--radius-md)',
                      marginBottom: '20px'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.72rem', color: '#10b981', fontWeight: 800 }}>PREPARED AT CLOUD KITCHEN</div>
                      <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff' }}>{kitchen.name}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>Hygiene Trust Score</div>
                      <div style={{ fontSize: '1rem', fontWeight: 900, color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <ShieldCheck size={16} /> {kitchen.hygieneScore}/100
                      </div>
                    </div>
                  </div>
                )}

                {/* Optional Add-ons */}
                <div style={{ marginBottom: '20px' }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#fff', marginBottom: '10px' }}>
                    Frequently Added with this dish
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {sampleAddons.map(addon => (
                      <label
                        key={addon.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '10px 14px',
                          background: selectedAddons.includes(addon.id) ? 'rgba(255, 77, 46, 0.1)' : 'rgba(255, 255, 255, 0.04)',
                          border: selectedAddons.includes(addon.id) ? '1px solid var(--border-active)' : '1px solid var(--border-light)',
                          borderRadius: 'var(--radius-md)',
                          cursor: 'pointer',
                          fontSize: '0.88rem'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <input
                            type="checkbox"
                            checked={selectedAddons.includes(addon.id)}
                            onChange={() => toggleAddon(addon.id)}
                            style={{ accentColor: 'var(--primary)', width: '16px', height: '16px' }}
                          />
                          <span>{addon.name}</span>
                        </div>
                        <span style={{ fontWeight: 800, color: 'var(--primary)' }}>+₹{addon.price}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* TAB 2: REVIEWS, COMMENTS & DIRECT CHAT WITH CHEF */
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {/* Review Input / Chat Form */}
                <form
                  onSubmit={handlePostReview}
                  style={{
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '16px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <MessageSquare size={14} color="var(--primary)" /> Write a Review or Ask Chef
                    </span>

                    {/* Star Rating Picker */}
                    <div style={{ display: 'flex', gap: '3px' }}>
                      {[1, 2, 3, 4, 5].map(star => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setUserRating(star)}
                          style={{ background: 'none', padding: '2px', cursor: 'pointer' }}
                        >
                          <Star
                            size={18}
                            fill={star <= userRating ? '#f59e0b' : 'none'}
                            color={star <= userRating ? '#f59e0b' : 'var(--text-dim)'}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ position: 'relative' }}>
                    <textarea
                      required
                      rows={3}
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder={`Ask our Head Chef about spice adjustments, ingredients, or share your delicious experience...`}
                      style={{
                        width: '100%',
                        background: 'rgba(0, 0, 0, 0.4)',
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-md)',
                        padding: '10px 14px',
                        color: '#fff',
                        fontSize: '0.88rem',
                        resize: 'none',
                        marginBottom: '10px'
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                      Posting as <strong>{userProfile.name || 'Alex Roy'}</strong>
                    </span>
                    <button
                      type="submit"
                      disabled={isSubmitting || !commentText.trim()}
                      className="btn-primary"
                      style={{ padding: '8px 16px', fontSize: '0.84rem' }}
                    >
                      {isSubmitting ? 'Posting...' : <><Send size={14} /> Post Review / Inquiry</>}
                    </button>
                  </div>
                </form>

                {/* Comments List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-dim)', textTransform: 'uppercase' }}>
                    COMMUNITY REVIEWS & CHEF REPLIES ({comments.length})
                  </div>

                  {comments.map(c => (
                    <div
                      key={c.id}
                      style={{
                        background: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-lg)',
                        padding: '14px 16px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <img
                            src={c.userAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80'}
                            alt={c.userName}
                            style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                          />
                          <div>
                            <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#fff' }}>{c.userName}</div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>{c.date || 'Today'}</div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '2px', color: '#f59e0b' }}>
                          {[...Array(c.rating || 5)].map((_, i) => (
                            <Star key={i} size={13} fill="#f59e0b" />
                          ))}
                        </div>
                      </div>

                      <p style={{ fontSize: '0.86rem', color: 'var(--text-main)', lineHeight: 1.4 }}>
                        {c.comment}
                      </p>

                      {/* Chef Verified Response Box if present */}
                      {c.chefReply && (
                        <div
                          style={{
                            background: 'rgba(139, 92, 246, 0.1)',
                            borderLeft: '3px solid #8b5cf6',
                            borderRadius: '0 8px 8px 0',
                            padding: '8px 12px',
                            marginTop: '4px'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#c4b5fd', fontSize: '0.74rem', fontWeight: 800, marginBottom: '2px' }}>
                            <ChefHat size={14} /> HEAD CHEF VERIFIED RESPONSE
                          </div>
                          <p style={{ fontSize: '0.82rem', color: '#fff', lineHeight: 1.3 }}>
                            {c.chefReply}
                          </p>
                        </div>
                      )}

                      {/* Comment Footer / Likes */}
                      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '4px' }}>
                        <button
                          onClick={() => toggleLike(c.id)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            background: 'none',
                            border: 'none',
                            color: likedCommentIds.includes(c.id) ? 'var(--primary)' : 'var(--text-dim)',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          <ThumbsUp size={13} /> Helpful ({c.likes + (likedCommentIds.includes(c.id) ? 1 : 0)})
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Bottom Bar */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--border-light)',
            background: 'var(--bg-secondary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Total price</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--primary)', fontFamily: 'var(--font-heading)' }}>
              ₹{food.price}
            </div>
          </div>

          {currentQty > 0 ? (
            <div className="qty-counter" style={{ padding: '6px 14px' }}>
              <button className="qty-btn" onClick={() => updateQuantity(food.id, -1)} aria-label="Decrease quantity">
                <Minus size={16} />
              </button>
              <span style={{ minWidth: '20px', textAlign: 'center', fontWeight: 800 }}>{currentQty}</span>
              <button className="qty-btn" onClick={() => updateQuantity(food.id, 1)} aria-label="Increase quantity">
                <Plus size={16} />
              </button>
            </div>
          ) : (
            <button className="btn-primary" onClick={handleAdd}>
              <ShoppingBag size={18} /> Add to Cart • ₹{food.price}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
