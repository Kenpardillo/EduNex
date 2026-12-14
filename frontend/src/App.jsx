
import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Stores from './pages/Stores';
import StoreDetail from './pages/StoreDetail';

import SellerDashboard from './pages/SellerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import Analytics from './pages/Analytics';

import { getStoredUser } from './services/auth';

function RequireRole({ role, children }) {
  const user = getStoredUser();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== role) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default function App() {
  return (
    <div className="min-h-screen bg-base-200">
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/stores" element={<Stores />} />
        <Route path="/stores/:id" element={<StoreDetail />} />

        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetail />} />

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

        <Route 
          path="/dashboard/customer" 
          element={
            <RequireRole role="customer">
              <CustomerDashboard />
            </RequireRole>
          } 
        />

        <Route
          path="/analytics"
          element={
            <RequireRole role="admin">
              <Analytics />
            </RequireRole>
          }
        />
      </Routes>

      <footer className="py-6 text-center text-sm opacity-70">
        EduStore Connect AI — Solo BSIT Mini-Capstone · Digos City · Capstone Project Demo
      </footer>
    </div>
  );
}
