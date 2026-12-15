import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AdminAuthProvider, useAdminAuth } from './AdminAuthContext';
import { AdminLayout, AdminLoadingScreen } from './AdminLayout';
import { AdminLogin } from './AdminLogin';
import { AdminDashboard } from './AdminDashboard';
import { NotFoundPage } from '../components/NotFoundPage';

const AdminProtectedRoute = ({ children }) => {
  const { isAdminLoggedIn, isAuthLoading } = useAdminAuth();
  const location = useLocation();

  if (isAuthLoading) {
    return <AdminLoadingScreen />;
  }

  if (!isAdminLoggedIn) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return children;
};

const AdminPublicOnlyRoute = ({ children }) => {
  const { isAdminLoggedIn, isAuthLoading } = useAdminAuth();

  if (isAuthLoading) {
    return <AdminLoadingScreen />;
  }

  if (isAdminLoggedIn) {
    return <Navigate to="/admin" replace />;
  }

  return children;
};

export const AdminRoutes = () => (
  <AdminAuthProvider>
    <AdminLayout>
      <Routes>
        <Route path="login" element={<AdminPublicOnlyRoute><AdminLogin /></AdminPublicOnlyRoute>} />
        <Route index element={<AdminProtectedRoute><AdminDashboard initialTab="overview" /></AdminProtectedRoute>} />
        <Route path="analytics" element={<AdminProtectedRoute><AdminDashboard initialTab="analytics" /></AdminProtectedRoute>} />
        <Route path="customers" element={<AdminProtectedRoute><AdminDashboard initialTab="customers" /></AdminProtectedRoute>} />
        <Route path="partners" element={<AdminProtectedRoute><AdminDashboard initialTab="partners" /></AdminProtectedRoute>} />
        <Route path="restaurants" element={<AdminProtectedRoute><AdminDashboard initialTab="restaurants" /></AdminProtectedRoute>} />
        <Route path="foods" element={<AdminProtectedRoute><AdminDashboard initialTab="foods" /></AdminProtectedRoute>} />
        <Route path="orders" element={<AdminProtectedRoute><AdminDashboard initialTab="orders" /></AdminProtectedRoute>} />
        <Route path="payments" element={<AdminProtectedRoute><AdminDashboard initialTab="payments" /></AdminProtectedRoute>} />
        {/* Proper 404 inside /admin/* */}
        <Route path="*" element={<NotFoundPage section="admin" />} />
      </Routes>
    </AdminLayout>
  </AdminAuthProvider>
);
