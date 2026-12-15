import { Link, useLocation } from 'react-router-dom';
import { AlertTriangle, UtensilsCrossed, Bike, ShieldCheck } from 'lucide-react';

export const NotFoundPage = ({ section = 'root' }) => {
  const location = useLocation();

  const homeTarget =
    section === 'delivery'
      ? '/delivery'
      : section === 'admin'
      ? '/admin'
      : '/customer';

  const homeLabel =
    section === 'delivery'
      ? 'Go to Delivery App'
      : section === 'admin'
      ? 'Go to Admin Dashboard'
      : 'Go to Customer Website';

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#080b12',
        color: '#f8fafc',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px'
      }}
    >
      <div
        style={{
          maxWidth: '540px',
          width: '100%',
          background: 'rgba(18, 23, 35, 0.92)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '24px',
          padding: '38px 30px',
          textAlign: 'center',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.6)'
        }}
      >
        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '18px',
            background: 'rgba(255, 77, 46, 0.15)',
            border: '1px solid rgba(255, 77, 46, 0.35)',
            color: '#ff7a59',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 18px'
          }}
        >
          <AlertTriangle size={30} />
        </div>

        <div
          style={{
            fontSize: '0.78rem',
            fontWeight: 800,
            color: '#ff7a59',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            marginBottom: '6px'
          }}
        >
          Error 404 • Route Not Found
        </div>

        <h1 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '10px' }}>
          Page Does Not Exist
        </h1>

        <p style={{ color: '#94a3b8', fontSize: '0.92rem', marginBottom: '24px', lineHeight: 1.6 }}>
          No route matched <code style={{ color: '#f8fafc', background: 'rgba(255,255,255,0.08)', padding: '2px 7px', borderRadius: '6px' }}>{location.pathname}</code>.
          Choose one of the MealGenie AI portals below.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <Link
            to={homeTarget}
            style={{
              padding: '12px 18px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #ff4d2e, #ff2a00)',
              color: '#fff',
              fontWeight: 800,
              fontSize: '0.92rem',
              textDecoration: 'none'
            }}
          >
            {homeLabel}
          </Link>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginTop: '8px' }}>
            <Link
              to="/customer"
              style={{
                padding: '10px 8px',
                borderRadius: '10px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#cbd5e1',
                fontSize: '0.78rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '5px',
                textDecoration: 'none'
              }}
            >
              <UtensilsCrossed size={14} color="#ff7a59" /> Customer
            </Link>
            <Link
              to="/delivery"
              style={{
                padding: '10px 8px',
                borderRadius: '10px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#cbd5e1',
                fontSize: '0.78rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '5px',
                textDecoration: 'none'
              }}
            >
              <Bike size={14} color="#10b981" /> Delivery
            </Link>
            <Link
              to="/admin"
              style={{
                padding: '10px 8px',
                borderRadius: '10px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#cbd5e1',
                fontSize: '0.78rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '5px',
                textDecoration: 'none'
              }}
            >
              <ShieldCheck size={14} color="#8b5cf6" /> Admin
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
