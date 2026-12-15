import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShieldCheck, LogOut, UtensilsCrossed, Bike } from 'lucide-react';
import { useAdminAuth } from './AdminAuthContext';

export const AdminLoadingScreen = () => (
  <div
    style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#080b12',
      color: '#f8fafc',
      gap: '14px'
    }}
  >
    <div
      style={{
        width: '54px',
        height: '54px',
        borderRadius: '16px',
        background: 'linear-gradient(135deg, #10b981, #059669)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 8px 28px rgba(16, 185, 129, 0.35)'
      }}
    >
      <ShieldCheck size={26} color="#fff" />
    </div>
    <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>Loading Admin Control Center...</div>
  </div>
);

export const AdminLayout = ({ children }) => {
  const { admin, isAdminLoggedIn, logout } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div style={{ minHeight: '100vh', background: '#080b12', color: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: 'rgba(8, 11, 18, 0.94)',
          backdropFilter: 'blur(14px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.09)'
        }}
      >
        <div
          style={{
            maxWidth: '1380px',
            margin: '0 auto',
            padding: '12px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px'
          }}
        >
          <Link to="/admin" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', color: 'inherit' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '11px',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <ShieldCheck size={20} color="#fff" />
            </div>
            <div>
              <div style={{ fontWeight: 900, fontSize: '1.02rem', letterSpacing: '-0.02em' }}>
                MEALGENIE <span style={{ color: '#34d399' }}>ADMIN OPS</span>
              </div>
              <div style={{ fontSize: '0.68rem', color: '#94a3b8', fontWeight: 700 }}>
                Platform Management, Orders, Payments &amp; Analytics
              </div>
            </div>
          </Link>

          <nav style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {isAdminLoggedIn && (
              <>
                <NavLink
                  to="/admin"
                  end
                  style={({ isActive }) => ({
                    padding: '7px 13px',
                    borderRadius: '999px',
                    fontSize: '0.8rem',
                    fontWeight: 800,
                    background: isActive ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                    border: isActive ? '1px solid rgba(16, 185, 129, 0.5)' : '1px solid rgba(255, 255, 255, 0.09)',
                    color: '#fff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  })}
                >
                  <ShieldCheck size={14} /> {admin?.name || 'Admin'}
                </NavLink>

                <button
                  type="button"
                  onClick={handleLogout}
                  style={{
                    padding: '7px 13px',
                    borderRadius: '999px',
                    fontSize: '0.8rem',
                    fontWeight: 800,
                    background: 'rgba(239, 68, 68, 0.14)',
                    border: '1px solid rgba(239, 68, 68, 0.35)',
                    color: '#fca5a5',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer'
                  }}
                >
                  <LogOut size={14} /> Logout
                </button>
              </>
            )}

            <Link
              to="/customer"
              style={{
                padding: '7px 12px',
                borderRadius: '999px',
                fontSize: '0.78rem',
                fontWeight: 700,
                background: 'rgba(139, 92, 246, 0.12)',
                border: '1px solid rgba(139, 92, 246, 0.3)',
                color: '#c4b5fd',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <UtensilsCrossed size={13} /> Customer
            </Link>

            <Link
              to="/delivery"
              style={{
                padding: '7px 12px',
                borderRadius: '999px',
                fontSize: '0.78rem',
                fontWeight: 700,
                background: 'rgba(255, 77, 46, 0.12)',
                border: '1px solid rgba(255, 77, 46, 0.3)',
                color: '#ff9b87',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <Bike size={13} /> Delivery
            </Link>
          </nav>
        </div>
      </header>

      <main style={{ flex: 1 }}>{children}</main>
    </div>
  );
};
