import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { FOODS_DATA } from '../data/foodsData';
import { CLOUD_KITCHENS } from '../data/kitchensData';
import { OFFERS_DATA } from '../data/offersData';
import { api, setToken, getToken } from '../services/api';
import confetti from 'canvas-confetti';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // 0. AUTH STATE & DYNAMIC CATALOG
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [foods, setFoods] = useState(FOODS_DATA);
  const [kitchens, setKitchens] = useState(CLOUD_KITCHENS);

  // 1. CART STATE
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('mealgenie_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // 2. FAVORITES STATE
  const [favoriteFoodIds, setFavoriteFoodIds] = useState(() => {
    try {
      const saved = localStorage.getItem('mealgenie_fav_foods');
      return saved ? JSON.parse(saved) : ['f-ni-butter-chicken', 'f-bg-kosha-mangsho', 'f-ff-crispy-chicken-burger'];
    } catch {
      return ['f-ni-butter-chicken', 'f-bg-kosha-mangsho'];
    }
  });

  const [favoriteKitchenIds, setFavoriteKitchenIds] = useState(() => {
    try {
      const saved = localStorage.getItem('mealgenie_fav_kitchens');
      return saved ? JSON.parse(saved) : ['k-spice-lab', 'k-bengal-bowl'];
    } catch {
      return ['k-spice-lab'];
    }
  });

  // 3. COUPONS & DISCOUNTS
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [tipAmount, setTipAmount] = useState(20);

  // 4. FOOD DNA STATE
  const [foodDNA, setFoodDNA] = useState(() => {
    try {
      const saved = localStorage.getItem('mealgenie_food_dna');
      return saved ? JSON.parse(saved) : {
        score: 91,
        spicy: 86,
        sweet: 61,
        healthy: 78,
        indianAffinity: 94,
        chineseAffinity: 72,
        dessertAffinity: 66,
        proteinFocus: 82,
        budgetPref: 'mid',
        exploredCuisines: ['North Indian', 'Bengali', 'Chinese', 'Fast Food', 'Healthy']
      };
    } catch {
      return {
        score: 91,
        spicy: 86,
        sweet: 61,
        healthy: 78,
        indianAffinity: 94,
        chineseAffinity: 72,
        dessertAffinity: 66,
        proteinFocus: 82,
        budgetPref: 'mid',
        exploredCuisines: ['North Indian', 'Bengali', 'Chinese', 'Fast Food']
      };
    }
  });

  // 5. USER PROFILE STATE
  const [userProfile, setUserProfile] = useState({
    name: 'Alex Roy',
    email: 'alex.roy@mealgenie.ai',
    phone: '+91 98765 43210',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    addresses: [
      {
        id: 'addr-1',
        tag: 'Home',
        addressLine: 'Flat 402, Quantum Towers, 80 Feet Road, Koramangala 4th Block, Bengaluru, 560034',
        isDefault: true
      },
      {
        id: 'addr-2',
        tag: 'Work',
        addressLine: 'Level 5, AI Tech Hub, Outer Ring Road, Bellandur, Bengaluru, 560103',
        isDefault: false
      }
    ],
    selectedAddressId: 'addr-1',
    preferences: {
      isVegetarianOnly: false,
      spiceLevelPref: 'Medium-Spicy',
      deliveryInstructions: 'Leave package on doorstep and ring bell'
    }
  });

  // 6. LOCATION STATE
  const [selectedLocation, setSelectedLocation] = useState('Koramangala, Bengaluru');

  // 7. TOAST NOTIFICATIONS
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'success', duration = 3200) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // 8. ORDERS & LIVE TRACKING
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('mealgenie_orders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeOrder, setActiveOrder] = useState(() => {
    try {
      const saved = localStorage.getItem('mealgenie_active_order');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // 9. GLOBAL 360° LIVE KITCHEN CAM STATE
  const [isLiveCamOpen, setIsLiveCamOpen] = useState(false);
  const [liveCamKitchen, setLiveCamKitchen] = useState(null);

  // 10. GLOBAL VOICE ASSISTANT STATE
  const [isVoiceAssistantOpen, setIsVoiceAssistantOpen] = useState(false);

  const openVoiceAssistant = () => setIsVoiceAssistantOpen(true);
  const closeVoiceAssistant = () => setIsVoiceAssistantOpen(false);

  const openLiveCam = (kitchen = null) => {
    setLiveCamKitchen(kitchen || CLOUD_KITCHENS[0]);
    setIsLiveCamOpen(true);
  };

  const closeLiveCam = () => {
    setIsLiveCamOpen(false);
  };

  // INITIALIZE / HYDRATE FROM BACKEND (uses HTTP-only cookie and/or Bearer token)
  const hydrateFromBackend = useCallback(async () => {
    try {
      const meRes = await api.getMe();
      if (meRes.success && meRes.user) {
        setCurrentUser(meRes.user);
        setUserProfile(prev => ({
          ...prev,
          name: meRes.user.name,
          email: meRes.user.email,
          phone: meRes.user.phone,
          avatar: meRes.user.avatar || prev.avatar,
          addresses: meRes.addresses?.length ? meRes.addresses : prev.addresses
        }));

        if (meRes.foodDNA) {
          setFoodDNA(meRes.foodDNA);
        }

        // Fetch Orders
        try {
          const ordersRes = await api.getOrders();
          if (ordersRes.success && ordersRes.orders) {
            setOrders(ordersRes.orders);
            const active = ordersRes.orders.find(o => o.stage < 7);
            if (active) {
              setActiveOrder(active);
            }
          }
        } catch (e) {
          console.warn('Could not sync orders from backend:', e.message);
        }

        // Fetch Favorites
        try {
          const favsRes = await api.getFavorites();
          if (favsRes.success) {
            if (favsRes.favoriteFoodIds) setFavoriteFoodIds(favsRes.favoriteFoodIds);
            if (favsRes.favoriteKitchenIds) setFavoriteKitchenIds(favsRes.favoriteKitchenIds);
          }
        } catch (e) {
          console.warn('Could not sync favorites from backend:', e.message);
        }

        // Fetch Cart
        try {
          const cartRes = await api.getCart();
          if (cartRes.success && Array.isArray(cartRes.cart) && cartRes.cart.length > 0) {
            setCart(cartRes.cart);
          }
        } catch (e) {
          console.warn('Could not sync cart from backend:', e.message);
        }
      }
    } catch (err) {
      // Unauthenticated (401) or backend offline: clear stale local session
      if (err.message?.includes('401') || err.message?.includes('Authentication required') || err.message?.includes('expired') || err.message?.includes('invalid')) {
        setToken(null);
        setCurrentUser(null);
      } else {
        console.warn('Backend session check failed:', err.message);
      }
    } finally {
      setIsAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrateFromBackend();
    api.getCatalog()
      .then((res) => {
        if (res?.success) {
          if (Array.isArray(res.foods) && res.foods.length > 0) setFoods(res.foods);
          if (Array.isArray(res.kitchens) && res.kitchens.length > 0) setKitchens(res.kitchens);
        }
      })
      .catch(() => { });
  }, [hydrateFromBackend]);

  // AUTH ACTIONS
  const sendOTP = async (email) => {
    try {
      const res = await api.sendOTP(email);
      return res;
    } catch (err) {
      throw err;
    }
  };

  const verifyOTP = async (email, enteredOTP) => {
    try {
      const res = await api.verifyOTP(email, enteredOTP);
      if (res.success && res.token && !res.isNewUser) {
        // Existing user logged in
        setToken(res.token);
        setCurrentUser(res.user);
        setUserProfile(prev => ({
          ...prev,
          name: res.user.name,
          email: res.user.email,
          phone: res.user.phone || prev.phone,
          avatar: res.user.avatar || prev.avatar
        }));
        await hydrateFromBackend();
      }
      return res;
    } catch (err) {
      throw err;
    }
  };

  const completeSignup = async ({ name, signupToken, phone }) => {
    try {
      const res = await api.completeSignup({ name, signupToken, phone });
      if (res.success && res.token) {
        setToken(res.token);
        setCurrentUser(res.user);
        setUserProfile(prev => ({
          ...prev,
          name: res.user.name,
          email: res.user.email,
          phone: res.user.phone || prev.phone,
          avatar: res.user.avatar || prev.avatar
        }));
        await hydrateFromBackend();
      }
      return res;
    } catch (err) {
      throw err;
    }
  };

  const login = async (email, password) => {
    const res = await api.login(email, password);
    if (res.success && res.user) {
      if (res.token) setToken(res.token);
      setCurrentUser(res.user);
      setUserProfile(prev => ({
        ...prev,
        name: res.user.name,
        email: res.user.email,
        phone: res.user.phone || prev.phone,
        avatar: res.user.avatar || prev.avatar
      }));
      await hydrateFromBackend();
    }
    return res;
  };

  const register = async (userData) => {
    const res = await api.register(userData);
    if (res.success && res.user) {
      if (res.token) setToken(res.token);
      setCurrentUser(res.user);
      setUserProfile(prev => ({
        ...prev,
        name: res.user.name,
        email: res.user.email,
        phone: res.user.phone || prev.phone,
        avatar: res.user.avatar || prev.avatar
      }));
      await hydrateFromBackend();
    }
    return res;
  };

  const forgotPassword = async (email) => {
    return api.forgotPassword(email);
  };

  const resetPassword = async (payload) => {
    return api.resetPassword(payload);
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch {
      // Ignore network errors on logout
    }
    setToken(null);
    setCurrentUser(null);
    setOrders([]);
    setActiveOrder(null);
    localStorage.removeItem('mealgenie_active_order');
    showToast('Logged out successfully', 'info');
  };

  // Track active order stage automatically only for legacy offline simulation orders
  useEffect(() => {
    if (!activeOrder || activeOrder.stage >= 7 || activeOrder.assignmentStatus) return;

    const interval = setInterval(() => {
      setActiveOrder(prev => {
        if (!prev || prev.stage >= 7) return prev;
        const nextStage = prev.stage + 1;
        const updated = {
          ...prev,
          stage: nextStage,
          status: getStageTitle(nextStage),
          etaMinutes: Math.max(0, prev.etaMinutes - 4)
        };

        // Update Backend DB in background
        api.updateOrderStage(prev.id, nextStage).catch(() => { });

        localStorage.setItem('mealgenie_active_order', JSON.stringify(updated));
        if (nextStage === 7) {
          showToast('🎉 Your Genie meal has been delivered! Enjoy your feast.', 'success', 5000);
          confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
        }
        return updated;
      });
    }, 12000); // Progress stage every 12 seconds in live simulation

    return () => clearInterval(interval);
  }, [activeOrder?.stage, activeOrder?.id]);

  const getStageTitle = (stage) => {
    switch (stage) {
      case 1: return 'Order Placed';
      case 2: return 'Kitchen Accepted';
      case 3: return 'Preparing in Kitchen';
      case 4: return 'Order Packed & Ready';
      case 5: return 'Driver Picked Up';
      case 6: return 'Genie Rider on the Way';
      case 7: return 'Delivered';
      default: return 'Processing';
    }
  };

  // Sync state to local storage & backend
  useEffect(() => {
    localStorage.setItem('mealgenie_cart', JSON.stringify(cart));
    if (currentUser) {
      api.syncCart(cart).catch(() => { });
    }
  }, [cart, currentUser]);

  useEffect(() => {
    localStorage.setItem('mealgenie_fav_foods', JSON.stringify(favoriteFoodIds));
  }, [favoriteFoodIds]);

  useEffect(() => {
    localStorage.setItem('mealgenie_fav_kitchens', JSON.stringify(favoriteKitchenIds));
  }, [favoriteKitchenIds]);

  useEffect(() => {
    localStorage.setItem('mealgenie_food_dna', JSON.stringify(foodDNA));
  }, [foodDNA]);

  useEffect(() => {
    localStorage.setItem('mealgenie_orders', JSON.stringify(orders));
  }, [orders]);

  // Cart Operations
  const addToCart = (food, quantity = 1) => {
    if (!food) return;
    setCart(prev => {
      const existing = prev.find(item => item.food.id === food.id);
      if (existing) {
        return prev.map(item =>
          item.food.id === food.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { food, quantity, addedAt: Date.now() }];
    });
    showToast(`Added ${food.name} to cart`, 'success');
  };

  const removeFromCart = (foodId) => {
    setCart(prev => prev.filter(item => item.food.id !== foodId));
    showToast('Removed item from cart', 'info');
  };

  const updateQuantity = (foodId, delta) => {
    setCart(prev => {
      return prev
        .map(item => {
          if (item.food.id === foodId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean);
    });
  };

  const getItemQuantity = (foodId) => {
    const item = cart.find(i => i.food.id === foodId);
    return item ? item.quantity : 0;
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
    api.clearCart().catch(() => { });
  };

  // Calculations
  const subtotal = cart.reduce((sum, item) => sum + (item.food.price * item.quantity), 0);

  let deliveryFee = subtotal === 0 ? 0 : 35;
  if (appliedCoupon?.isFreeDelivery || subtotal > 499) {
    deliveryFee = 0;
  }

  const taxes = Math.round(subtotal * 0.05); // 5% GST

  let discountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountPercent) {
      discountAmount = Math.min(
        Math.round((subtotal * appliedCoupon.discountPercent) / 100),
        appliedCoupon.maxDiscount || Infinity
      );
    } else if (appliedCoupon.discountFlat) {
      discountAmount = appliedCoupon.discountFlat;
    }
  }

  const totalAmount = Math.max(0, subtotal + deliveryFee + taxes + tipAmount - discountAmount);

  // Apply Coupon
  const applyCoupon = (code) => {
    const offer = OFFERS_DATA.find(o => o.code.toUpperCase() === code.trim().toUpperCase());
    if (!offer) {
      showToast(`Invalid promo code "${code}"`, 'error');
      return false;
    }
    if (subtotal < offer.minOrder) {
      showToast(`Minimum order of ₹${offer.minOrder} required for ${offer.code}`, 'error');
      return false;
    }
    setAppliedCoupon(offer);
    showToast(`🎉 Code ${offer.code} applied! Saved ₹${offer.discountPercent ? Math.min(Math.round((subtotal * offer.discountPercent) / 100), offer.maxDiscount) : offer.discountFlat}`, 'success');
    confetti({ particleCount: 50, spread: 50 });
    return true;
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    showToast('Promo code removed', 'info');
  };

  // Favorites
  const toggleFavoriteFood = async (foodId) => {
    setFavoriteFoodIds(prev => {
      const exists = prev.includes(foodId);
      if (exists) {
        showToast('Removed from favorites', 'info');
        return prev.filter(id => id !== foodId);
      } else {
        showToast('❤️ Added to favorites', 'success');
        return [...prev, foodId];
      }
    });

    if (currentUser) {
      try {
        await api.toggleFavoriteFood(foodId);
      } catch (err) {
        console.warn('Favorite sync error:', err);
      }
    }
  };

  const isFoodFavorite = (foodId) => favoriteFoodIds.includes(foodId);

  const toggleFavoriteKitchen = async (kitchenId) => {
    setFavoriteKitchenIds(prev => {
      const exists = prev.includes(kitchenId);
      if (exists) {
        showToast('Removed kitchen from saved', 'info');
        return prev.filter(id => id !== kitchenId);
      } else {
        showToast('⭐ Saved kitchen to favorites', 'success');
        return [...prev, kitchenId];
      }
    });

    if (currentUser) {
      try {
        await api.toggleFavoriteKitchen(kitchenId);
      } catch (err) {
        console.warn('Kitchen favorite sync error:', err);
      }
    }
  };

  const isKitchenFavorite = (kitchenId) => favoriteKitchenIds.includes(kitchenId);

  // Reorder
  const reorder = (orderId) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    order.items.forEach(item => {
      addToCart(item.food, item.quantity);
    });
    showToast(`Reordered ${order.items.length} items from ${order.kitchenName}!`, 'success');
  };

  // Place Order with Backend integration
  const placeOrder = async (paymentMethod, deliveryAddress) => {
    if (cart.length === 0) return null;

    const kitchenName = cart[0]?.food.kitchenId ? (CLOUD_KITCHENS.find(k => k.id === cart[0].food.kitchenId)?.name || 'Meal Genie Kitchen') : 'Meal Genie Kitchen';
    const kitchenId = cart[0]?.food.kitchenId || 'k-spice-lab';

    const orderPayload = {
      kitchenName,
      kitchenId,
      items: [...cart],
      subtotal,
      deliveryFee,
      taxes,
      tipAmount,
      discountAmount,
      totalAmount,
      appliedCoupon: appliedCoupon?.code || null,
      paymentMethod,
      deliveryAddress: deliveryAddress || userProfile.addresses[0]?.addressLine || 'Selected Address'
    };

    try {
      // Send to Backend API
      const res = await api.placeOrder(orderPayload);
      if (res.success && res.order) {
        setOrders(prev => [res.order, ...prev]);
        setActiveOrder(res.order);
        localStorage.setItem('mealgenie_active_order', JSON.stringify(res.order));
        clearCart();
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        return res.order;
      }
    } catch (err) {
      console.warn('Backend order placement failed, falling back to local simulation:', err);
    }

    // Fallback local placement
    const fallbackOrder = {
      id: `MG-${Math.floor(10000 + Math.random() * 90000)}`,
      placedAt: new Date().toISOString(),
      kitchenName,
      kitchenId,
      items: [...cart],
      subtotal,
      deliveryFee,
      taxes,
      tipAmount,
      discountAmount,
      totalAmount,
      appliedCoupon: appliedCoupon?.code || null,
      paymentMethod,
      deliveryAddress: deliveryAddress || userProfile.addresses[0]?.addressLine,
      status: 'Order Placed',
      stage: 1,
      etaMinutes: 24,
      driver: Math.random() > 0.5 ? {
        name: 'Sujay Bhunia',
        phone: '+917384424220',
        displayPhone: '+91 73844 24220',
        rating: 5.0,
        vehicleNumber: 'WB-34-BZ-5521',
        photo: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
      } : {
        name: 'Souvik Manna',
        phone: '+918617021429',
        displayPhone: '+91 86170 21429',
        rating: 4.9,
        vehicleNumber: 'WB-26-AK-1042',
        photo: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80'
      }
    };

    setOrders(prev => [fallbackOrder, ...prev]);
    setActiveOrder(fallbackOrder);
    localStorage.setItem('mealgenie_active_order', JSON.stringify(fallbackOrder));
    clearCart();
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    return fallbackOrder;
  };

  // Dynamic Food DNA recalculation
  const updateDNA = async (field, value) => {
    const updated = { ...foodDNA, [field]: value };
    const score = Math.round(
      (updated.spicy * 0.25) +
      (updated.healthy * 0.3) +
      (updated.indianAffinity * 0.25) +
      (updated.proteinFocus * 0.2)
    );
    updated.score = Math.min(99, Math.max(70, score));

    setFoodDNA(updated);
    showToast('Updated your Food DNA profile ✨', 'success');

    if (currentUser) {
      try {
        await api.updateDNA(updated);
      } catch (err) {
        console.warn('DNA sync error:', err);
      }
    }
  };

  // Update user profile
  const updateUserProfile = async (profileData) => {
    setUserProfile(prev => ({ ...prev, ...profileData }));
    if (currentUser) {
      try {
        await api.updateProfile(profileData);
      } catch (err) {
        console.warn('Profile update sync error:', err);
      }
    }
  };

  // Add Address
  const addAddress = async (newAddr) => {
    const addrWithId = {
      id: `addr-${Date.now()}`,
      ...newAddr
    };

    setUserProfile(prev => ({
      ...prev,
      addresses: [...prev.addresses, addrWithId]
    }));

    if (currentUser) {
      try {
        const res = await api.addAddress(newAddr);
        if (res.success && res.addresses) {
          setUserProfile(prev => ({ ...prev, addresses: res.addresses }));
        }
      } catch (err) {
        console.warn('Address add error:', err);
      }
    }
    showToast('Saved new delivery address!', 'success');
  };

  // Delete Address
  const deleteAddress = async (addressId) => {
    setUserProfile(prev => ({
      ...prev,
      addresses: prev.addresses.filter(a => a.id !== addressId)
    }));

    if (currentUser) {
      try {
        const res = await api.deleteAddress(addressId);
        if (res.success && res.addresses) {
          setUserProfile(prev => ({ ...prev, addresses: res.addresses }));
        }
      } catch (err) {
        console.warn('Address delete error:', err);
      }
    }
    showToast('Address removed', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        foods,
        kitchens,
        offers: OFFERS_DATA,
        currentUser,
        isLoggedIn: !!currentUser,
        isAuthLoading,
        login,
        register,
        logout,
        sendOTP,
        verifyOTP,
        completeSignup,
        forgotPassword,
        resetPassword,
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        getItemQuantity,
        clearCart,
        subtotal,
        deliveryFee,
        taxes,
        tipAmount,
        setTipAmount,
        discountAmount,
        totalAmount,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        favoriteFoodIds,
        favoriteKitchenIds,
        toggleFavoriteFood,
        isFoodFavorite,
        toggleFavoriteKitchen,
        isKitchenFavorite,
        foodDNA,
        updateDNA,
        userProfile,
        setUserProfile: updateUserProfile,
        addAddress,
        deleteAddress,
        selectedLocation,
        setSelectedLocation,
        toasts,
        showToast,
        removeToast,
        orders,
        activeOrder,
        setActiveOrder,
        placeOrder,
        reorder,
        isLiveCamOpen,
        liveCamKitchen,
        openLiveCam,
        closeLiveCam,
        isVoiceAssistantOpen,
        openVoiceAssistant,
        closeVoiceAssistant
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
