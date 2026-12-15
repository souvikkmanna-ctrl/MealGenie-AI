import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { DeliveryAuthProvider, useDeliveryAuth } from './DeliveryAuthContext';
import { DeliveryLayout, DeliveryLoadingScreen } from './DeliveryLayout';
import { DeliveryLogin } from './DeliveryLogin';
import { DeliveryDashboard } from './DeliveryDashboard';
import { DeliveryAcceptOffer } from './DeliveryAcceptOffer';
import { NotFoundPage } from '../components/NotFoundPage';

const DeliveryProtectedRoute = ({ children }) => {
  const { isPartnerLoggedIn, isAuthLoading } = useDeliveryAuth();
  const location = useLocation();

  if (isAuthLoading) {
    return <DeliveryLoadingScreen />;
  }

  if (!isPartnerLoggedIn) {
    return <Navigate to="/delivery/login" replace state={{ from: location.pathname }} />;
  }

  return children;
};

const DeliveryPublicOnlyRoute = ({ children }) => {
  const { isPartnerLoggedIn, isAuthLoading } = useDeliveryAuth();

  if (isAuthLoading) {
    return <DeliveryLoadingScreen />;
  }

  if (isPartnerLoggedIn) {
    return <Navigate to="/delivery" replace />;
  }

  return children;
};

export const DeliveryRoutes = () => (
  <DeliveryAuthProvider>
    <DeliveryLayout>
      <Routes>
        <Route path="login" element={<DeliveryPublicOnlyRoute><DeliveryLogin /></DeliveryPublicOnlyRoute>} />
        <Route index element={<DeliveryProtectedRoute><DeliveryDashboard /></DeliveryProtectedRoute>} />
        <Route path="partner/:partnerId" element={<DeliveryProtectedRoute><DeliveryDashboard /></DeliveryProtectedRoute>} />
        {/* Tokenized SMS Offer Link */}
        <Route path="accept/:token" element={<DeliveryAcceptOffer />} />
        {/* Proper 404 inside /delivery/* */}
        <Route path="*" element={<NotFoundPage section="delivery" />} />
      </Routes>
    </DeliveryLayout>
  </DeliveryAuthProvider>
);
