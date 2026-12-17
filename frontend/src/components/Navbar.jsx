import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getStoredUser, logout, userHasRole } from '../services/auth';
import NotificationBell from './NotificationBell';
import {
  MapPin,
  Store,
  TrendingUp,
  Sparkles,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  ShoppingBag,
  UserRound,
} from 'lucide-react';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState(() => getStoredUser());
  const location = useLocation();
  const isHome = location.pathname === '/';
  const canViewAnalytics = userHasRole(user, 'admin') || userHasRole(user, 'seller');

  useEffect(() => {
    const updateUser = () => setUser(getStoredUser());
    window.addEventListener('edustore-session-update', updateUser);
    return () => window.removeEventListener('edustore-session-update', updateUser);
  }, []);

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + '/');

  const roleLinks = () => {
    if (!user) return null;
    return (
      <>
        {userHasRole(user, 'admin') && (
          <Link to="/dashboard/admin" className="nav-link">
            <LayoutDashboard size={18} /> Admin
          </Link>
        )}
        {userHasRole(user, 'seller') && (
          <Link to="/dashboard/seller" className="nav-link">
            <Store size={18} /> Seller
          </Link>
        )}
        {!userHasRole(user, 'admin') && !userHasRole(user, 'seller') && (
          <Link to="/dashboard/customer" className="nav-link">
            <LayoutDashboard size={18} /> Dashboard
          </Link>
        )}
      </>
    );
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <nav className={isHome ? 'home-navbar' : 'fixed top-0 z-50 w-full glass app-header'}>
      <div className={isHome ? 'home-navbar__inner' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'}>
        <div className={isHome ? 'home-navbar__row' : 'flex items-center justify-between h-16'}>
          <Link to="/" className={isHome ? 'home-brand' : 'flex items-center gap-2 font-space text-xl font-bold tracking-tight'}>
            {isHome ? (
              <>
                <span className="home-brand__icon" aria-hidden="true">
                  <ShoppingBag size={21} strokeWidth={2.2} />
                  <span>•ᴗ•</span>
                </span>
                <span className="home-brand__text">
                  <strong>EduStore</strong>
                  <small>Connect AI</small>
                </span>
              </>
            ) : (
              <>
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-xs shadow-[0_0_10px_rgba(129,116,232,0.25)]">
                  E
                </div>
                <span className="text-cyber">EduStore</span>
                <span className="text-[#17134B] opacity-80">Connect AI</span>
              </>
            )}
          </Link>

          <div className={isHome ? 'home-navbar__links' : 'hidden md:flex items-center gap-6'}>
            <Link
              to="/"
              className={isHome ? `home-nav-link${isActive('/') ? ' is-active' : ''}` : isActive('/') ? 'nav-link-active' : 'nav-link'}
            >
              <Sparkles size={18} /> <span>Explore</span>
            </Link>
            <Link
              to="/stores"
              className={isHome ? `home-nav-link${isActive('/stores') ? ' is-active' : ''}` : isActive('/stores') ? 'nav-link-active' : 'nav-link'}
            >
              <MapPin size={18} /> <span>Stores Map</span>
            </Link>
            {canViewAnalytics && (
              <Link
                to="/analytics"
                className={isHome ? `home-nav-link${isActive('/analytics') ? ' is-active' : ''}` : isActive('/analytics') ? 'nav-link-active' : 'nav-link'}
              >
                <TrendingUp size={18} /> <span>AI Analytics</span>
              </Link>
            )}
            {!isHome && roleLinks()}
          </div>

          <div className={isHome ? 'home-navbar__actions' : 'flex items-center gap-3'}>
            {!user ? (
              <Link to="/login" className={isHome ? 'home-login-button' : 'btn-cyber text-sm px-4 py-2'}>
                {isHome && <UserRound size={15} />}
                Login
              </Link>
            ) : (
              <div className={isHome ? 'home-user-actions' : 'flex items-center gap-2'}>
                <NotificationBell />
                <div className={isHome ? 'home-user-name' : 'text-sm font-mono text-emerald'}>{user.name || user.email}</div>
                <button
                  onClick={handleLogout}
                  className={isHome ? 'home-signout' : 'text-sm text-[#716C8A] hover:text-[#17134B] transition flex items-center gap-1'}
                >
                  <LogOut size={16} /> Sign out
                </button>
              </div>
            )}
            <button
              className={isHome ? 'home-menu-toggle' : 'md:hidden flex items-center p-2 text-[#17134B]'}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className={isHome ? 'home-mobile-menu' : 'md:hidden glass border-t border-[#DDD7F5] p-4 space-y-3'}>
          <Link to="/" onClick={() => setMobileOpen(false)} className={isHome ? 'home-mobile-link' : 'nav-link'}>
            <Sparkles size={18} /> Explore
          </Link>
          <Link to="/stores" onClick={() => setMobileOpen(false)} className={isHome ? 'home-mobile-link' : 'nav-link'}>
            <MapPin size={18} /> Stores Map
          </Link>
          {canViewAnalytics && (
            <Link to="/analytics" onClick={() => setMobileOpen(false)} className={isHome ? 'home-mobile-link' : 'nav-link'}>
              <TrendingUp size={18} /> AI Analytics
            </Link>
          )}
          {!isHome && roleLinks()}
          {!user ? (
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className={isHome ? 'home-login-button home-login-button--mobile' : 'btn-cyber text-sm block w-fit px-4 py-2'}
            >
              {isHome && <UserRound size={15} />}
              Login
            </Link>
          ) : (
            <button
              onClick={() => {
                setMobileOpen(false);
                handleLogout();
              }}
              className={isHome ? 'home-mobile-link' : 'text-sm text-[#716C8A] hover:text-[#17134B] flex items-center gap-2'}
            >
              <LogOut size={16} /> Sign out
            </button>
          )}
        </div>
      )}
    </nav>
  );
}