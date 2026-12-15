import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { getStoredUser, clearSession } from '../services/auth';

export default function Navbar() {
  const [user, setUser] = useState(getStoredUser());
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    function refresh() {
      setUser(getStoredUser());
    }

    window.addEventListener('edustore-auth-changed', refresh);

    return () => {
      window.removeEventListener('edustore-auth-changed', refresh);
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [navigate]);

  function handleLogout() {
    const confirmLogout = window.confirm(
      'Are you sure you want to log out of your EduStore account?'
    );

    if (!confirmLogout) return;

    clearSession();
    setUser(null);
    setMenuOpen(false);
    navigate('/');
  }

  const hasValidSession = Boolean(user?.token && user?.role);

  const firstName = hasValidSession
    ? String(user.full_name || '').split(' ')[0]
    : '';

  const dashboardLink =
    user?.role === 'seller'
      ? '/dashboard/seller'
      : user?.role === 'admin'
        ? '/dashboard/admin'
        : user?.role === 'customer'
          ? '/dashboard/customer'
          : null;

  const navClass = ({ isActive }) =>
    `nav-link ${isActive ? 'active' : ''}`;

  return (
    <header className="site-navbar">
      <div className="navbar-inner">

        {/* BRAND */}
        <Link to="/" className="brand" aria-label="EduStore homepage">
          <span className="brand-mark">E</span>
          <span>
            EduStore<span style={{ color: '#E8412C' }}>.</span>
          </span>
        </Link>

        {/* MOBILE MENU */}
        <button
          type="button"
          className="nav-mobile-toggle"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        {/* NAVIGATION LINKS */}
        <nav className={`nav-links ${menuOpen ? 'mobile-open' : ''}`}>
          {hasValidSession && (
            <>
              <NavLink to="/products" className={navClass}>
                Products
              </NavLink>

              <NavLink to="/stores" className={navClass}>
                Stores
              </NavLink>

              {user.role === 'admin' && (
                <NavLink to="/analytics" className={navClass}>
                  Analytics
                </NavLink>
              )}

              {dashboardLink && (
                <NavLink to={dashboardLink} className={navClass}>
                  Dashboard
                </NavLink>
              )}
            </>
          )}
        </nav>

        {/* ACCOUNT ACTIONS - WALA NA ANG LOGIN/REGISTER BUTTONS */}
        <div className="nav-actions">
          {hasValidSession && (
            <>
              <span className="nav-user">
                Hi, {firstName} ({user.role})
              </span>

              <button
                type="button"
                onClick={handleLogout}
                className="coral-btn"
              >
                Logout
              </button>
            </>
          )}
        </div>

      </div>
    </header>
  );
}