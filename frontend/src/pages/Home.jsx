
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchHealth,
  fetchProducts,
  fetchStores,
} from '../services/api';

function formatPrice(value) {
  if (value === null || value === undefined || value === '') {
    return 'No price yet';
  }

  const price = Number(value);
  return Number.isFinite(price) ? `₱${price.toFixed(2)}` : 'No price yet';
}

function getProductIcon(name = '') {
  const value = name.toLowerCase();

  if (value.includes('pen')) return '🖊️';
  if (value.includes('pencil')) return '✏️';
  if (value.includes('paper')) return '📄';
  if (value.includes('notebook')) return '📓';
  if (value.includes('bag')) return '🎒';
  if (value.includes('ruler')) return '📏';
  if (value.includes('crayon') || value.includes('color')) return '🖍️';

  return '📚';
}

export default function Home() {
  const [health, setHealth] = useState(null);
  const [stores, setStores] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadHome() {
      try {
        setLoading(true);
        setError('');

        const [healthData, storeData, productData] = await Promise.all([
          fetchHealth(),
          fetchStores(),
          fetchProducts(),
        ]);

        if (!isMounted) return;

        setHealth(healthData);
        setStores(Array.isArray(storeData) ? storeData : []);
        setProducts(
          Array.isArray(productData) ? productData.slice(0, 6) : []
        );
      } catch {
        if (!isMounted) return;
        setError(
          'We could not load the latest information. Please check your backend and database.'
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadHome();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main className="home-page">

      {/* HERO */}
      <section className="home-hero">
        <div className="page-container hero-grid">
          <div className="hero-content">
            <div className="hero-label">
              <span>✦</span> SMARTER SCHOOL SUPPLY DISCOVERY
            </div>

            <h1 className="hero-title ink-free-heading">
              Find what you need.
              <br />
              <span>Save more every day.</span>
            </h1>

            <p className="hero-description">
              Discover school supply stores in Digos City, compare prices,
              and find affordable options before visiting a store.
              Make smarter shopping decisions with EduStore Connect AI.
            </p>

            <div className="hero-actions">
              <Link to="/products" className="primary-btn">
                Explore Products <span>→</span>
              </Link>

              <Link to="/stores" className="secondary-btn">
                Discover Stores
              </Link>
            </div>

            <div className="hero-trust">
              <span>✓</span> Compare local store prices
              <span>✓</span> Find nearby school supplies
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-decoration hero-decoration-one"></div>
            <div className="hero-decoration hero-decoration-two"></div>

            <div className="hero-illustration">
              <div className="hero-card-top">
                <span>YOUR SCHOOL ESSENTIALS</span>
                <span>✦</span>
              </div>

              <div className="hero-product-icon">🎒</div>

              <div className="illustration-item">
                <span className="illustration-icon">📚</span>
                <div>
                  <strong>School essentials</strong>
                  <small>Everything in one place</small>
                </div>
              </div>

              <div className="illustration-item">
                <span className="illustration-icon">🏷️</span>
                <div>
                  <strong>Compare prices</strong>
                  <small>Find affordable options</small>
                </div>
              </div>

              <div className="illustration-item">
                <span className="illustration-icon">📍</span>
                <div>
                  <strong>Discover stores</strong>
                  <small>Explore local shops</small>
                </div>
              </div>

              <div className="hero-card-footer">
                <span>Study smarter.</span>
                <strong>Spend wiser. ♥</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="page-container home-stats">
        <div className="stats-grid">
          <article className="stat-card">
            <div className="stat-icon">🏬</div>
            <strong className="ink-free">
              {loading ? '...' : stores.length}
            </strong>
            <span>Registered Stores</span>
            <small>Explore local shops</small>
          </article>

          <article className="stat-card">
            <div className="stat-icon">📦</div>
            <strong className="ink-free">
              {loading ? '...' : products.length ? 'Available' : 'Explore'}
            </strong>
            <span>Featured Products</span>
            <small>School supply listings</small>
          </article>

          <article className="stat-card">
            <div className="stat-icon">🔗</div>
            <strong className="ink-free">
              {health?.database || (loading ? 'Checking...' : '—')}
            </strong>
            <span>Database Status</span>
            <small>System connection</small>
          </article>
        </div>
      </section>

      {/* ERROR */}
      {error && (
        <section className="page-container">
          <div className="status-message">{error}</div>
        </section>
      )}

      {/* FEATURED PRODUCTS */}
      <section className="section featured-section">
        <div className="page-container">
          <div className="section-heading home-section-heading">
            <div>
              <span className="section-eyebrow">OUR COLLECTION</span>
              <h2 className="ink-free-heading">
                Featured School Supplies
              </h2>
              <p>
                Find your essentials and compare prices from local stores.
              </p>
            </div>

            <Link to="/products" className="text-link">
              View all products →
            </Link>
          </div>

          {loading ? (
            <div className="empty-message">
              Loading products from the database...
            </div>
          ) : products.length === 0 ? (
            <div className="empty-message">
              No products are available yet. Please check back later.
            </div>
          ) : (
            <div className="product-grid">
              {products.map((product) => (
                <article
                  key={product.product_id}
                  className="product-card"
                  style={{
                    transition:
                      'transform 0.3s ease, box-shadow 0.3s ease',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-10px)';
                    e.currentTarget.style.boxShadow =
                      '0 15px 35px rgba(52, 59, 50, 0.20)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '';
                  }}
                >
                  <div className="product-placeholder">
                    <span>{getProductIcon(product.product_name)}</span>
                    <span className="product-tag">
                      School Essential
                    </span>
                  </div>

                  <div className="product-card-body">
                    <p className="product-category">
                      {product.category_name || 'School Supply'}
                    </p>

                    <h3 className="ink-free-heading">
                      {product.product_name}
                    </h3>

                    <div className="product-price ink-free">
                      {formatPrice(product.lowest_price)}
                    </div>

                    <Link
                      to={`/products/${product.product_id}`}
                      className="primary-btn product-action"
                    >
                      Compare Prices <span>→</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="mobile-view-all">
            <Link to="/products" className="secondary-btn">
              View All Products →
            </Link>
          </div>
        </div>
      </section>

      {/* STORE DISCOVERY */}
      <section className="store-promo-section">
        <div className="page-container">
          <div className="store-promo">
            <div className="store-promo-content">
              <span className="section-eyebrow">
                SHOP SMARTER, LOCALLY
              </span>

              <h2 className="ink-free-heading">
                Your next school essential is closer than you think.
              </h2>

              <p>
                Explore participating school supply stores around Digos City.
                Check their locations and compare products before visiting.
              </p>

              <Link to="/stores" className="coral-btn">
                Explore Local Stores →
              </Link>
            </div>

            <div className="store-promo-visual">
              <div className="promo-circle">📍</div>

              <div className="promo-mini-card">
                <span>🏬</span>
                <div>
                  <strong>Local Stores</strong>
                  <small>Discover shops near you</small>
                </div>
              </div>

              <div className="promo-mini-card second">
                <span>🛍️</span>
                <div>
                  <strong>Better Choices</strong>
                  <small>Compare before you visit</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section how-section">
        <div className="page-container">
          <div className="section-heading home-section-heading centered-heading">
            <div>
              <span className="section-eyebrow">SIMPLE AND EASY</span>
              <h2 className="ink-free-heading">How EduStore Works</h2>
              <p>
                Three simple steps to make smarter school supply decisions.
              </p>
            </div>
          </div>

          <div className="product-grid how-grid">
            <article className="product-card how-card">
              <div className="how-icon">🔎</div>
              <span className="how-number">01</span>
              <h3 className="ink-free-heading">Discover</h3>
              <p>
                Search for school supplies and explore registered stores.
              </p>
            </article>

            <article className="product-card how-card">
              <div className="how-icon">⚖️</div>
              <span className="how-number">02</span>
              <h3 className="ink-free-heading">Compare</h3>
              <p>
                Check product prices and availability across different stores.
              </p>
            </article>

            <article className="product-card how-card">
              <div className="how-icon">📍</div>
              <span className="how-number">03</span>
              <h3 className="ink-free-heading">Visit</h3>
              <p>
                Choose a store and visit in person to purchase your supplies.
              </p>
            </article>
          </div>
        </div>
      </section>

    </main>
  );
}
