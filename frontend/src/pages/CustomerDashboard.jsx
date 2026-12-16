// frontend/src/pages/CustomerDashboard.jsx

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStoredUser } from '../services/auth';

export default function CustomerDashboard() {
  const navigate = useNavigate();
  const user = getStoredUser();
  const [query, setQuery] = useState('');

  const userName =
    user?.name ||
    `${user?.firstName || ''} ${user?.lastName || ''}`.trim() ||
    'Althea Mabangis';

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/products?search=${encodeURIComponent(query.trim())}`);
    } else {
      navigate('/products');
    }
  };

  return (
    <div>
      <div style={{ fontSize: '12px', fontWeight: 700, color: '#E8412C', letterSpacing: '0.05em' }}>
        WELCOME BACK!
      </div>
      <h1 style={{ fontSize: '32px', fontWeight: 800, margin: '6px 0 4px', color: '#1F2937' }}>
        Welcome, {userName}! 👋
      </h1>
      <p style={{ color: '#6B7280', fontSize: '15px', marginBottom: '24px' }}>
        Discover affordable school supplies near you.
      </p>

      <div
        style={{
          background: '#fff',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
          marginBottom: '28px',
        }}
      >
        <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '12px', color: '#1F2937' }}>
          What school supplies are you looking for?
        </div>
        <form
          onSubmit={handleSearch}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            background: '#F3F1EB',
            borderRadius: '12px',
            padding: '12px 16px',
          }}
        >
          <span>🔍</span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notebooks, pens, bags, calculators..."
            style={{
              flex: 1,
              border: 'none',
              background: 'transparent',
              outline: 'none',
              fontSize: '14px',
              color: '#1F2937',
            }}
          />
          <button
            type="submit"
            style={{
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              fontSize: '18px',
              color: '#1F2937',
            }}
          >
            →
          </button>
        </form>
      </div>

      <h2 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '16px', color: '#1F2937' }}>
        Quick Access
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
        <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#E3ECE1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', marginBottom: '16px' }}>
            📚
          </div>
          <div style={{ fontWeight: 800, fontSize: '16px', color: '#1F2937', marginBottom: '6px' }}>
            Find Products
          </div>
          <div style={{ fontSize: '13px', color: '#6B7280', marginBottom: '16px' }}>
            Discover school essentials.
          </div>
          <button
            onClick={() => navigate('/products')}
            style={{ border: 'none', background: 'transparent', color: '#E8412C', fontWeight: 700, fontSize: '13px', cursor: 'pointer', padding: 0 }}
          >
            Explore →
          </button>
        </div>

        <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#F5E6DF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', marginBottom: '16px' }}>
            💰
          </div>
          <div style={{ fontWeight: 800, fontSize: '16px', color: '#1F2937', marginBottom: '6px' }}>
            Compare Prices
          </div>
          <div style={{ fontSize: '13px', color: '#6B7280', marginBottom: '16px' }}>
            Find affordable prices.
          </div>
          <button
            onClick={() => navigate('/products')}
            style={{ border: 'none', background: 'transparent', color: '#E8412C', fontWeight: 700, fontSize: '13px', cursor: 'pointer', padding: 0 }}
          >
            Explore →
          </button>
        </div>

        <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#EDE9FE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', marginBottom: '16px' }}>
            🏪
          </div>
          <div style={{ fontWeight: 800, fontSize: '16px', color: '#1F2937', marginBottom: '6px' }}>
            Explore Stores
          </div>
          <div style={{ fontSize: '13px', color: '#6B7280', marginBottom: '16px' }}>
            Discover nearby stores.
          </div>
          <button
            onClick={() => navigate('/stores')}
            style={{ border: 'none', background: 'transparent', color: '#E8412C', fontWeight: 700, fontSize: '13px', cursor: 'pointer', padding: 0 }}
          >
            Explore →
          </button>
        </div>
      </div>
    </div>
  );
}