import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { getStoredUser, clearSession } from '../services/auth';

export default function Navbar() {
  const [user, setUser] = useState(getStoredUser());
  const navigate = useNavigate();

  useEffect(() => {
    function refresh() {
      setUser(getStoredUser());
    }

    window.addEventListener('edustore-auth-changed', refresh);
    return () => window.removeEventListener('edustore-auth-changed', refresh);
  }, []);

  function handleLogout() {
    clearSession();
    navigate('/');
  }

  // A session only counts as logged in if it has token AND role.
  // Corrupted or incomplete sessions safely fall back to logged-out view.
  const hasValidSession = Boolean(user && user.token && user.role);

  const firstName = hasValidSession
    ? String(user.full_name || '').split(' ')[0]
    : '';

  const dashboardLink =
    hasValidSession && user.role === 'seller'
      ? '/dashboard/seller'
      : hasValidSession && user.role === 'admin'
        ? '/dashboard/admin'
        : null;

  return (
    <div className="navbar bg-primary text-primary-content sticky top-0 z-50">
      <div className="flex-1">
        <Link to="/" className="flex items-center gap-2">
    <span className="bg-primary text-primary-content w-10 h-10 rounded-box grid place-items-center text-xl font-bold">E</span>
    <span className="text-xl font-bold">EduStore</span>
        </Link>
      </div>

      <div className="flex-none gap-1">
        <NavLink to="/" className="btn btn-ghost">Home</NavLink>
        <NavLink to="/stores" className="btn btn-ghost">Stores</NavLink>
        <NavLink to="/products" className="btn btn-ghost">Products</NavLink>
        <NavLink to="/analytics" className="btn btn-ghost">Analytics</NavLink>

        {dashboardLink && (
          <NavLink to={dashboardLink} className="btn btn-ghost">Dashboard</NavLink>
        )}

        {!hasValidSession ? (
          <>
            <NavLink to="/login" className="btn btn-ghost">Login</NavLink>
            <NavLink to="/register" className="btn btn-sm btn-accent">Register</NavLink>
          </>
        ) : (
          <>
            <span className="hidden md:inline text-sm opacity-80">
              Hi, {firstName} ({user.role})
            </span>
            <button onClick={handleLogout} className="btn btn-sm btn-error">
              Logout
            </button>
          </>
        )}
      </div>
    </div>
  );
}