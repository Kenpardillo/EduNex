// frontend/src/App.jsx

import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

import Navbar from './components/Navbar';
import CustomerLayout from './components/CustomerLayout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Stores from './pages/Stores';
import StoreDetail from './pages/StoreDetail';
import Favorites from './pages/Favorites';
import Profile from './pages/Profile';
import Settings from './pages/Settings';

import SellerDashboard from './pages/SellerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import Analytics from './pages/Analytics';
import SellerApplication from './pages/SellerApplication';
import FloatingAssistant from './components/FloatingAssistant';

import { getStoredUser, userHasRole } from './services/auth';

function RequireLogin({ children }) {
  const user = getStoredUser();
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

function RequireRole({ role, children }) {
  const user = getStoredUser();
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (!userHasRole(user, role) && !(role === 'customer' && user.role === 'student')) {
    if (role === 'seller') {
      return <Navigate to="/seller/apply" state={{ sellerAccessDenied: true }} replace />;
    }
    return <Navigate to="/" replace />;
  }
  return children;
}

function RequireAnalyticsAccess({ children }) {
  const user = getStoredUser();
  if (!user) return <Navigate to="/login" replace />;
  if (!userHasRole(user, 'admin') && !userHasRole(user, 'seller')) {
    return <Navigate to="/dashboard/customer" replace />;
  }
  return children;
}

export default function App() {
  return (
    <div className="min-h-screen bg-base-200">
      <Routes>
        <Route
          path="/"
          element={
            <>
              <Navbar />
              <Home />
            </>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/seller/apply"
          element={
            <RequireLogin>
              <SellerApplication />
            </RequireLogin>
          }
        />
        <Route
          path="/analytics"
          element={
            <RequireAnalyticsAccess>
              <Analytics />
            </RequireAnalyticsAccess>
          }
        />

        <Route
          element={
            <RequireLogin>
              <CustomerLayout />
            </RequireLogin>
          }
        >
          <Route path="/dashboard/customer" element={<CustomerDashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/stores" element={<Stores />} />
          <Route path="/stores/:id" element={<StoreDetail />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        <Route
          path="/dashboard/admin"
          element={
            <RequireRole role="admin">
              <AdminDashboard />
            </RequireRole>
          }
        />
        <Route
          path="/dashboard/seller"
          element={
            <RequireRole role="seller">
              <SellerDashboard />
            </RequireRole>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <FloatingAssistant />
    </div>
  );
}