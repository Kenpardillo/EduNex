// frontend/src/pages/Favorites.jsx

import { useFavorites } from '../context/FavoritesContext';
import ProductImage from '../components/ProductImage';
import { Link } from 'react-router-dom';

export default function Favorites() {
  const { favorites, removeFavorite } = useFavorites();

  return (
    <div>
      <h1 style={{ fontSize: '32px', fontWeight: 800, color: '#17134B', marginBottom: '4px' }}>
        Favorites
      </h1>
      <p style={{ color: '#716C8A', fontSize: '15px', marginBottom: '24px' }}>
        Products you saved for price updates and quick comparison.
      </p>

      {favorites.length === 0 ? (
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #DDD7F5',
            borderRadius: '16px',
            padding: '40px',
            textAlign: 'center',
            color: '#716C8A',
            boxShadow: '0 1px 3px rgba(23,19,75,0.06)',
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
                background: '#FFFFFF',
                border: '1px solid #DDD7F5',
                borderRadius: '16px',
                padding: '22px',
                boxShadow: '0 1px 3px rgba(23,19,75,0.06)',
              }}
            >
              <Link
                to={`/products/${product.id}`}
                aria-label={`View ${product.name}`}
                style={{
                  height: '150px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  overflow: 'hidden',
                  background: '#FAF9FF',
                  borderRadius: '12px',
                  marginBottom: '16px',
                }}
              >
                <ProductImage product={{ product_name: product.name, image_url: product.image_url }} alt={product.name} className="w-full h-full object-contain" />
              </Link>
              <div style={{ fontWeight: 800, fontSize: '17px', color: '#17134B', marginBottom: '6px' }}>
                {product.name}
              </div>
              <div style={{ fontSize: '13px', color: '#716C8A', marginBottom: '10px' }}>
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
                  border: '1px solid #DDD7F5',
                  background: '#E9E6FA',
                  color: '#8174E8',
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