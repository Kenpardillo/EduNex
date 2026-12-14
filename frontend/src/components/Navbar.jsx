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
    clearSession();
    setUser(null);
    setMenuOpen(false);
    navigate('/');
  }

  const hasValidSession = Boolean(user && user.token && user.role);

  const firstName = hasValidSession
    ? String(user.full_name || '').split(' ')[0]
    : '';

  const dashboardLink =
    user?.role === 'seller'
      ? '/dashboard/seller'
      : user?.role === 'admin'
        ? '/dashboard/admin'
        : null;

  const navClass = ({ isActive }) =>
    `nav-link ${isActive ? 'active' : ''}`;

  return (
    <header className="site-navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand" aria-label="EduStore homepage">
          <span className="brand-mark">E</span>
          <span>EduStore<span style={{ color: '#71845f' }}>.</span></span>
        </Link>

        <button
          type="button"
          className="nav-mobile-toggle"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <nav className={`nav-links ${menuOpen ? 'mobile-open' : ''}`}>
          <NavLink to="/" end className={navClass}>Home</NavLink>
          <NavLink to="/products" className={navClass}>Products</NavLink>
          <NavLink to="/stores" className={navClass}>Stores</NavLink>
          <NavLink to="/analytics" className={navClass}>Analytics</NavLink>

          {dashboardLink && (
            <NavLink to={dashboardLink} className={navClass}>
              Dashboard
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {!hasValidSession ? (
            <>
              <Link to="/login" className="secondary-btn">
                Login
              </Link>
              <Link to="/register" className="primary-btn">
                Register
              </Link>
            </>
          ) : (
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