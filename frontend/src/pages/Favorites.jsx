// frontend/src/pages/Favorites.jsx

import { useFavorites } from '../context/FavoritesContext';

export default function Favorites() {
  const { favorites, removeFavorite } = useFavorites();

  return (
    <div>
      <h1 style={{ fontSize: '32px', fontWeight: 800, color: '#1F2937', marginBottom: '4px' }}>
        Favorites
      </h1>
      <p style={{ color: '#6B7280', fontSize: '15px', marginBottom: '24px' }}>
        Products you saved for price updates and quick comparison.
      </p>

      {favorites.length === 0 ? (
        <div
          style={{
            background: '#fff',
            borderRadius: '16px',
            padding: '40px',
            textAlign: 'center',
            color: '#6B7280',
            boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
          }}
        >
          No favorites yet. Click the heart icon on any product to add it here.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {favorites.map((product) => (
            <div
              key={product.id ?? product.name}
              style={{
                background: '#fff',
                borderRadius: '16px',
                padding: '22px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
              }}
            >
              <div style={{ fontWeight: 800, fontSize: '17px', color: '#1F2937', marginBottom: '6px' }}>
                {product.name}
              </div>
              <div style={{ fontSize: '13px', color: '#6B7280', marginBottom: '10px' }}>
                {product.store || 'EduBasic'} {product.category ? `· ${product.category}` : ''}
              </div>
              {product.price !== undefined && (
                <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '14px' }}>
                  Lowest price: ₱{Number(product.price).toFixed(2)}
                </div>
              )}
              <button
                type="button"
                onClick={() => removeFavorite(product.id ?? product.name)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: '1px solid #F5C2C0',
                  background: '#FDECEA',
                  color: '#D93025',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}