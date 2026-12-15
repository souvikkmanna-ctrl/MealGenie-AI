import { NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { ToastContainer } from '../components/ToastContainer';
import { CustomerLiveChat } from '../components/CustomerLiveChat';
import { LiveKitchenCamModal } from '../components/LiveKitchenCamModal';
import { VoiceAssistantModal } from '../components/VoiceAssistantModal';
import {
  Compass,
  Sparkles,
  ShoppingBag,
  User,
  Home as HomeIcon,
  Mic
} from 'lucide-react';

export const CustomerAuthLoadingScreen = () => (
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

const MobileBottomNav = () => {
  const { cart, openVoiceAssistant } = useApp();
  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <nav className="mobile-bottom-nav">
      <NavLink
        to="/customer"
        end
        className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
      >
        <HomeIcon size={20} />
        <span>Home</span>
      </NavLink>

      <NavLink
        to="/customer/explore"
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
        to="/customer/ai-genie"
        className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
        style={{ color: '#c4b5fd' }}
      >
        <Sparkles size={20} />
        <span>AI Genie</span>
      </NavLink>

      <NavLink
        to="/customer/cart"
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
        to="/customer/profile"
        className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
      >
        <User size={20} />
        <span>Profile</span>
      </NavLink>
    </nav>
  );
};

export const CustomerLayout = ({ children }) => {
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
    return <CustomerAuthLoadingScreen />;
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {isLoggedIn && <Navbar />}

      <main style={{ flex: 1 }}>
        {children}
      </main>

      {isLoggedIn && <Footer />}
      {isLoggedIn && <MobileBottomNav />}
      {isLoggedIn && <CustomerLiveChat />}
      <ToastContainer />

      {isLoggedIn && (
        <LiveKitchenCamModal
          isOpen={isLiveCamOpen}
          onClose={closeLiveCam}
          kitchenName={liveCamKitchen?.name || 'Spice Lab Cloud Kitchen #04'}
          kitchenId={liveCamKitchen?.id || 'k-spice-lab'}
        />
      )}

      {isLoggedIn && (
        <VoiceAssistantModal
          isOpen={isVoiceAssistantOpen}
          onClose={closeVoiceAssistant}
        />
      )}
    </div>
  );
};
