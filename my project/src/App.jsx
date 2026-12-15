import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CustomerRoutes } from './customer/CustomerRoutes';
import { DeliveryRoutes } from './delivery/DeliveryRoutes';
import { AdminRoutes } from './admin/AdminRoutes';
import { DeliveryAuthProvider } from './delivery/DeliveryAuthContext';
import { DeliveryLayout } from './delivery/DeliveryLayout';
import { DeliveryAcceptOffer } from './delivery/DeliveryAcceptOffer';
import { NotFoundPage } from './components/NotFoundPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Default entry redirects to Customer Website */}
        <Route path="/" element={<Navigate to="/customer" replace />} />

        {/* 1. Independent Customer Website */}
        <Route path="/customer/*" element={<CustomerRoutes />} />

        {/* 2. Independent Delivery Partner Application */}
        <Route path="/delivery/*" element={<DeliveryRoutes />} />

        {/* Legacy SMS Offer Link Compatibility */}
        <Route
          path="/driver/accept/:token"
          element={
            <DeliveryAuthProvider>
              <DeliveryLayout>
                <DeliveryAcceptOffer />
              </DeliveryLayout>
            </DeliveryAuthProvider>
          }
        />

        {/* 3. Independent Admin Dashboard */}
        <Route path="/admin/*" element={<AdminRoutes />} />

        {/* 404 Handler for Invalid Routes */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
