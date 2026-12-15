import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Stores from './pages/Stores';
import StoreDetail from './pages/StoreDetail';
import Favorites from './pages/Favorites';

import SellerDashboard from './pages/SellerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import Analytics from './pages/Analytics';

import { getStoredUser } from './services/auth';

function RequireLogin({ children }) {
  const user = getStoredUser();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function RequireRole({ role, children }) {
  const user = getStoredUser();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const location = useLocation();
  const user = getStoredUser();

  const isCustomerPortal =
    Boolean(user) &&
    user.role === 'customer' &&
    (location.pathname.startsWith('/dashboard/customer') ||
      location.pathname.startsWith('/products') ||
      location.pathname.startsWith('/stores') ||
      location.pathname.startsWith('/favorites'));

  const isDashboard =
    location.pathname.startsWith('/dashboard/') || isCustomerPortal;

  return (
    <div className="min-h-screen bg-base-200">
      {!isDashboard && <Navbar />}

      <Routes>
        <Route
          path="/"
          element={
            user?.role === 'customer' ? (
              <Navigate to="/dashboard/customer" replace />
            ) : (
              <Home />
            )
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/favorites" element={<RequireLogin><Favorites /></RequireLogin>} />
        <Route path="/products" element={<RequireLogin><Products /></RequireLogin>} />
        <Route path="/products/:id" element={<RequireLogin><ProductDetail /></RequireLogin>} />
        <Route path="/stores" element={<RequireLogin><Stores /></RequireLogin>} />
        <Route path="/stores/:id" element={<RequireLogin><StoreDetail /></RequireLogin>} />

        <Route
          path="/dashboard/admin"
          element={<RequireRole role="admin"><AdminDashboard /></RequireRole>}
        />
        <Route
          path="/dashboard/seller"
          element={<RequireRole role="seller"><SellerDashboard /></RequireRole>}
        />
        <Route
          path="/dashboard/customer"
          element={<RequireRole role="customer"><CustomerDashboard /></RequireRole>}
        />
        <Route
          path="/analytics"
          element={<RequireRole role="admin"><Analytics /></RequireRole>}
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {!isDashboard && (
        <footer className="py-6 text-center text-sm opacity-70">
          EduStore Connect AI — Digos City, Philippines. All rights reserved.
        </footer>
      )}
    </div>
  );
}