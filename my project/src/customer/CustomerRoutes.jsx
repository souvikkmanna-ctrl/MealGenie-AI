import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from '../context/AppContext';
import { CustomerLayout, CustomerAuthLoadingScreen } from './CustomerLayout';
import { NotFoundPage } from '../components/NotFoundPage';

// Existing Customer Pages
import { Home } from '../pages/Home';
import { Explore } from '../pages/Explore';
import { CloudKitchens } from '../pages/CloudKitchens';
import { KitchenDetail } from '../pages/KitchenDetail';
import { AIGenie } from '../pages/AIGenie';
import { FoodDNA } from '../pages/FoodDNA';
import { FoodBattle } from '../pages/FoodBattle';
import { MealPlanner } from '../pages/MealPlanner';
import { GroupOrder } from '../pages/GroupOrder';
import { Offers } from '../pages/Offers';
import { Favorites } from '../pages/Favorites';
import { Cart } from '../pages/Cart';
import { Checkout } from '../pages/Checkout';
import { OrderTracking } from '../pages/OrderTracking';
import { OrderHistory } from '../pages/OrderHistory';
import { Profile } from '../pages/Profile';
import { Login } from '../pages/Login';
import { LiveKitchenCam } from '../pages/LiveKitchenCam';
import { SpinWin } from '../pages/SpinWin';
import { GhostKitchen } from '../pages/GhostKitchen';
import { FlashSales } from '../pages/FlashSales';
import { MealVibe } from '../pages/MealVibe';

const CustomerProtectedRoute = ({ children }) => {
  const { isLoggedIn, isAuthLoading } = useApp();
  const location = useLocation();

  if (isAuthLoading) {
    return <CustomerAuthLoadingScreen />;
  }

  if (!isLoggedIn) {
    return <Navigate to="/customer/login" replace state={{ from: location.pathname }} />;
  }

  return children;
};

const CustomerPublicOnlyRoute = ({ children }) => {
  const { isLoggedIn, isAuthLoading } = useApp();

  if (isAuthLoading) {
    return <CustomerAuthLoadingScreen />;
  }

  if (isLoggedIn) {
    return <Navigate to="/customer" replace />;
  }

  return children;
};

export const CustomerRoutes = () => (
  <AppProvider>
    <CustomerLayout>
      <Routes>
        {/* Customer Auth Routes */}
        <Route path="login" element={<CustomerPublicOnlyRoute><Login initialMode="otp" /></CustomerPublicOnlyRoute>} />
        <Route path="signin" element={<CustomerPublicOnlyRoute><Login initialMode="otp" /></CustomerPublicOnlyRoute>} />
        <Route path="signup" element={<CustomerPublicOnlyRoute><Login initialMode="signup" /></CustomerPublicOnlyRoute>} />
        <Route path="register" element={<CustomerPublicOnlyRoute><Login initialMode="signup" /></CustomerPublicOnlyRoute>} />

        {/* Protected Customer Application Routes */}
        <Route index element={<CustomerProtectedRoute><Home /></CustomerProtectedRoute>} />
        <Route path="explore" element={<CustomerProtectedRoute><Explore /></CustomerProtectedRoute>} />
        <Route path="food" element={<CustomerProtectedRoute><Explore /></CustomerProtectedRoute>} />
        <Route path="cloud-kitchens" element={<CustomerProtectedRoute><CloudKitchens /></CustomerProtectedRoute>} />
        <Route path="kitchen-cam" element={<CustomerProtectedRoute><LiveKitchenCam /></CustomerProtectedRoute>} />
        <Route path="kitchens/live-cam" element={<CustomerProtectedRoute><LiveKitchenCam /></CustomerProtectedRoute>} />
        <Route path="kitchen/:id" element={<CustomerProtectedRoute><KitchenDetail /></CustomerProtectedRoute>} />
        <Route path="ai-genie" element={<CustomerProtectedRoute><AIGenie /></CustomerProtectedRoute>} />
        <Route path="food-dna" element={<CustomerProtectedRoute><FoodDNA /></CustomerProtectedRoute>} />
        <Route path="food-battle" element={<CustomerProtectedRoute><FoodBattle /></CustomerProtectedRoute>} />
        <Route path="meal-planner" element={<CustomerProtectedRoute><MealPlanner /></CustomerProtectedRoute>} />
        <Route path="group-order" element={<CustomerProtectedRoute><GroupOrder /></CustomerProtectedRoute>} />
        <Route path="offers" element={<CustomerProtectedRoute><Offers /></CustomerProtectedRoute>} />
        <Route path="favorites" element={<CustomerProtectedRoute><Favorites /></CustomerProtectedRoute>} />
        <Route path="cart" element={<CustomerProtectedRoute><Cart /></CustomerProtectedRoute>} />
        <Route path="checkout" element={<CustomerProtectedRoute><Checkout /></CustomerProtectedRoute>} />
        <Route path="order-tracking" element={<CustomerProtectedRoute><OrderTracking /></CustomerProtectedRoute>} />
        <Route path="orders" element={<CustomerProtectedRoute><OrderHistory /></CustomerProtectedRoute>} />
        <Route path="profile" element={<CustomerProtectedRoute><Profile /></CustomerProtectedRoute>} />
        <Route path="spin-win" element={<CustomerProtectedRoute><SpinWin /></CustomerProtectedRoute>} />
        <Route path="ghost-kitchen" element={<CustomerProtectedRoute><GhostKitchen /></CustomerProtectedRoute>} />
        <Route path="flash-sales" element={<CustomerProtectedRoute><FlashSales /></CustomerProtectedRoute>} />
        <Route path="meal-vibe" element={<CustomerProtectedRoute><MealVibe /></CustomerProtectedRoute>} />

        {/* Proper 404 inside /customer/* */}
        <Route path="*" element={<NotFoundPage section="customer" />} />
      </Routes>
    </CustomerLayout>
  </AppProvider>
);
