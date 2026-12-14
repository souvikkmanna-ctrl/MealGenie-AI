import React from 'react';
import { BrowserRouter, Routes, Route, NavLink, Navigate, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';
import { CustomerLiveChat } from './components/CustomerLiveChat';
import { LiveKitchenCamModal } from './components/LiveKitchenCamModal';
import { VoiceAssistantModal } from './components/VoiceAssistantModal';

// Pages
import { Home } from './pages/Home';
import { Explore } from './pages/Explore';
import { CloudKitchens } from './pages/CloudKitchens';
import { KitchenDetail } from './pages/KitchenDetail';
import { AIGenie } from './pages/AIGenie';
import { FoodDNA } from './pages/FoodDNA';
import { FoodBattle } from './pages/FoodBattle';
import { MealPlanner } from './pages/MealPlanner';
import { GroupOrder } from './pages/GroupOrder';
import { Offers } from './pages/Offers';
import { Favorites } from './pages/Favorites';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { OrderTracking } from './pages/OrderTracking';
import { OrderHistory } from './pages/OrderHistory';
import { Profile } from './pages/Profile';
import { Login } from './pages/Login';
import { LiveKitchenCam } from './pages/LiveKitchenCam';
import { SpinWin } from './pages/SpinWin';
import { GhostKitchen } from './pages/GhostKitchen';
import { FlashSales } from './pages/FlashSales';
import { MealVibe } from './pages/MealVibe';
import { DeliveryPartnerPortal } from './pages/DeliveryPartnerPortal';

import {
  Compass,
  Sparkles,
  ShoppingBag,
  Heart,
  User,
  Home as HomeIcon,
  Building2,
  Camera,
  Mic
} from 'lucide-react';

const MobileBottomNav = () => {
  const { cart, openLiveCam, openVoiceAssistant } = useApp();
  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <nav className="mobile-bottom-nav">
      <NavLink
        to="/"
        className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
      >
        <HomeIcon size={20} />
        <span>Home</span>
      </NavLink>

      <NavLink
        to="/explore"
        className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
      >
        <Compass size={20} />
        <span>Explore</span>
      </NavLink>

      {/* Voice Assistant CTA - center bottom nav */}
      <button
        onClick={() => openVoiceAssistant()}
        className="mobile-nav-item mobile-nav-voice"
        style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        aria-label="Voice Assistant"
      >
        <div
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #ff4d2e, #ff2a00)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 16px rgba(255, 77, 46, 0.55)',
            marginTop: '-14px',
            border: '3px solid rgba(10, 12, 16, 0.95)'
          }}
        >
          <Mic size={20} color="#fff" />
        </div>
        <span style={{ marginTop: '2px', color: '#ff7a59', fontWeight: 700 }}>Voice</span>
      </button>

      <NavLink
        to="/ai-genie"
        className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
        style={{ color: '#c4b5fd' }}
      >
        <Sparkles size={20} />
        <span>AI Genie</span>
      </NavLink>

      <NavLink
        to="/cart"
        className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
      >
        <div style={{ position: 'relative' }}>
          <ShoppingBag size={20} />
          {totalCartCount > 0 && (
            <span className="mobile-nav-badge">{totalCartCount}</span>
          )}
        </div>
        <span>Cart</span>
      </NavLink>

      <NavLink
        to="/profile"
        className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
      >
        <User size={20} />
        <span>Profile</span>
      </NavLink>
    </nav>
  );
};

const AuthLoadingScreen = () => (
  <div
    style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg-primary)',
      color: '#fff',
      gap: '16px'
    }}
  >
    <div
      style={{
        width: '54px',
        height: '54px',
        borderRadius: '16px',
        background: 'linear-gradient(135deg, #ff4d2e, #8b5cf6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 8px 30px rgba(255, 77, 46, 0.4)'
      }}
    >
      <Sparkles size={26} color="#fff" />
    </div>
    <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.15rem' }}>
      Loading MealGenie AI...
    </div>
  </div>
);

const ProtectedRoute = ({ children }) => {
  const { isLoggedIn, isAuthLoading } = useApp();
  const location = useLocation();

  if (isAuthLoading) {
    return <AuthLoadingScreen />;
  }

  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
};

const PublicOnlyRoute = ({ children }) => {
  const { isLoggedIn, isAuthLoading } = useApp();

  if (isAuthLoading) {
    return <AuthLoadingScreen />;
  }

  if (isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const AppContent = () => {
  const {
    isLoggedIn,
    isAuthLoading,
    isLiveCamOpen,
    closeLiveCam,
    liveCamKitchen,
    isVoiceAssistantOpen,
    closeVoiceAssistant
  } = useApp();

  if (isAuthLoading) {
    return <AuthLoadingScreen />;
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {isLoggedIn && <Navbar />}

      <main style={{ flex: 1 }}>
        <Routes>
          {/* Public Delivery Partner SMS Link Portal (no customer login required) */}
          <Route path="/driver/accept/:token" element={<DeliveryPartnerPortal />} />

          {/* Public Auth Routes (redirect to Home if already authenticated) */}
          <Route path="/login" element={<PublicOnlyRoute><Login initialMode="otp" /></PublicOnlyRoute>} />
          <Route path="/signin" element={<PublicOnlyRoute><Login initialMode="otp" /></PublicOnlyRoute>} />
          <Route path="/signup" element={<PublicOnlyRoute><Login initialMode="signup" /></PublicOnlyRoute>} />
          <Route path="/register" element={<PublicOnlyRoute><Login initialMode="signup" /></PublicOnlyRoute>} />

          {/* Protected Application Routes */}
          <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/explore" element={<ProtectedRoute><Explore /></ProtectedRoute>} />
          <Route path="/food" element={<ProtectedRoute><Explore /></ProtectedRoute>} />
          <Route path="/cloud-kitchens" element={<ProtectedRoute><CloudKitchens /></ProtectedRoute>} />
          <Route path="/kitchen-cam" element={<ProtectedRoute><LiveKitchenCam /></ProtectedRoute>} />
          <Route path="/kitchens/live-cam" element={<ProtectedRoute><LiveKitchenCam /></ProtectedRoute>} />
          <Route path="/kitchen/:id" element={<ProtectedRoute><KitchenDetail /></ProtectedRoute>} />
          <Route path="/ai-genie" element={<ProtectedRoute><AIGenie /></ProtectedRoute>} />
          <Route path="/food-dna" element={<ProtectedRoute><FoodDNA /></ProtectedRoute>} />
          <Route path="/food-battle" element={<ProtectedRoute><FoodBattle /></ProtectedRoute>} />
          <Route path="/meal-planner" element={<ProtectedRoute><MealPlanner /></ProtectedRoute>} />
          <Route path="/group-order" element={<ProtectedRoute><GroupOrder /></ProtectedRoute>} />
          <Route path="/offers" element={<ProtectedRoute><Offers /></ProtectedRoute>} />
          <Route path="/favorites" element={<ProtectedRoute><Favorites /></ProtectedRoute>} />
          <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
          <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="/order-tracking" element={<ProtectedRoute><OrderTracking /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute><OrderHistory /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/spin-win" element={<ProtectedRoute><SpinWin /></ProtectedRoute>} />
          <Route path="/ghost-kitchen" element={<ProtectedRoute><GhostKitchen /></ProtectedRoute>} />
          <Route path="/flash-sales" element={<ProtectedRoute><FlashSales /></ProtectedRoute>} />
          <Route path="/meal-vibe" element={<ProtectedRoute><MealVibe /></ProtectedRoute>} />
          <Route path="*" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        </Routes>
      </main>

      {isLoggedIn && <Footer />}
      {isLoggedIn && <MobileBottomNav />}
      {isLoggedIn && <CustomerLiveChat />}
      <ToastContainer />

      {/* Global 360° Live Kitchen Cam Modal - Accessible anywhere when authenticated */}
      {isLoggedIn && (
        <LiveKitchenCamModal
          isOpen={isLiveCamOpen}
          onClose={closeLiveCam}
          kitchenName={liveCamKitchen?.name || "Spice Lab Cloud Kitchen #04"}
          kitchenId={liveCamKitchen?.id || "k-spice-lab"}
        />
      )}

      {/* Global Voice Assistant Modal - Accessible anywhere in the app when authenticated */}
      {isLoggedIn && (
        <VoiceAssistantModal
          isOpen={isVoiceAssistantOpen}
          onClose={closeVoiceAssistant}
        />
      )}
    </div>
  );
};

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
