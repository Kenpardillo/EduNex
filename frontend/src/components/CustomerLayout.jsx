// frontend/src/components/CustomerLayout.jsx

import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import { useFavorites } from '../context/FavoritesContext';

export default function CustomerLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { count } = useFavorites();

  const isActive = (path) => location.pathname === path;

  const btnStyle = (path) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    width: '100%',
    textAlign: 'left',
    padding: '12px 14px',
    borderRadius: '10px',
    border: 'none',
    background: isActive(path) ? '#5B7A56' : 'transparent',
    color: isActive(path) ? '#fff' : '#1F2937',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '14px',
  });

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F7F5EF' }}>
      <aside
        style={{
          width: '240px',
          background: '#E9EFE6',
          borderRight: '1px solid #D6D1C4',
          padding: '20px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: '#4F6F52',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
            }}
          >
            🎓
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '15px', color: '#1F2937' }}>
              EduStore
            </div>
            <div style={{ fontSize: '11px', color: '#55735A', fontWeight: 700 }}>
              CONNECT AI
            </div>
          </div>
        </div>

        <div>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#7A7A7A', marginBottom: '8px' }}>
            MAIN MENU
          </div>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <button style={btnStyle('/dashboard/customer')} onClick={() => navigate('/dashboard/customer')}>
              🏠 Dashboard
            </button>
            <button style={btnStyle('/products')} onClick={() => navigate('/products')}>
              🔍 Find Products
            </button>
            <button style={btnStyle('/stores')} onClick={() => navigate('/stores')}>
              🏪 Explore Stores
            </button>
            <button style={btnStyle('/favorites')} onClick={() => navigate('/favorites')}>
              ❤️ Favorites ({count})
            </button>
          </nav>
        </div>

        <div>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#7A7A7A', marginBottom: '8px' }}>
            ACCOUNT
          </div>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <button style={btnStyle('/profile')} onClick={() => navigate('/profile')}>
              👤 My Profile
            </button>
            <button style={btnStyle('/settings')} onClick={() => navigate('/settings')}>
              ⚙️ Settings
            </button>
          </nav>
        </div>
      </aside>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Navbar />
        <main style={{ flex: 1, padding: '28px', overflowY: 'auto' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}