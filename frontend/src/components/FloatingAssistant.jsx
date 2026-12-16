import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  fetchProductComparison,
  fetchRecommendations,
} from '../services/api';
import './FloatingAssistant.css';

const CATEGORIES = [
  'School Supplies',
  'Electronics',
  'Bags & Accessories',
  'Books & Notebooks',
  'Other',
];

function formatPrice(value) {
  const price = Number(value);
  return Number.isFinite(price)
    ? `₱${price.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : 'Price unavailable';
}

function SparkleIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m12 2 1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2Z" fill="currentColor" />
      <path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" fill="currentColor" />
      <path d="m5 16 .7 1.3L7 18l-1.3.7L5 20l-.7-1.3L3 18l1.3-.7L5 16Z" fill="currentColor" />
    </svg>
  );
}

export default function FloatingAssistant() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [budget, setBudget] = useState(300);
  const [recommendations, setRecommendations] = useState([]);
  const [recommendationNote, setRecommendationNote] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [offers, setOffers] = useState([]);
  const [comparisonNote, setComparisonNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSearch(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setSelectedProduct(null);
    setOffers([]);
    setComparisonNote('');

    try {
      const result = await fetchRecommendations({
        productName: productName.trim(),
        budget: Number(budget),
        category,
      });
      setRecommendations(result.recommendations || []);
      setRecommendationNote(result.note || '');
    } catch (requestError) {
      setError(requestError.message || 'Could not load recommendations. Please try again.');
      setRecommendations([]);
      setRecommendationNote('');
    } finally {
      setLoading(false);
    }
  }

  async function handleCompare(product) {
    setSelectedProduct(product);
    setOffers([]);
    setComparisonNote('');
    setError('');
    setLoading(true);

    try {
      const result = await fetchProductComparison(product.product_name);
      setOffers(result.offers || []);
      setComparisonNote(result.note || '');
    } catch (requestError) {
      setError(requestError.message || 'Could not load price comparisons. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function showStore(storeId) {
    setIsOpen(false);
    navigate(`/stores/${storeId}`);
  }

  return (
    <div className="edu-ai-root">
      {isOpen && (
        <section
          className="edu-ai-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="edu-ai-title"
        >
          <header className="edu-ai-header">
            <div className="edu-ai-brand">
              <span className="edu-ai-brand-icon"><SparkleIcon /></span>
              <div>
                <h2 id="edu-ai-title">EduNex AI Assistant</h2>
                <p>Your Smart Shopping Companion</p>
              </div>
            </div>
            <div className="edu-ai-header-actions">
              <span className="edu-ai-status"><span /> Ready</span>
              <button
                type="button"
                className="edu-ai-close"
                onClick={() => setIsOpen(false)}
                aria-label="Close AI assistant"
              >
                ×
              </button>
            </div>
          </header>

          <div className="edu-ai-content">
            <div className="edu-ai-welcome">
              <span className="edu-ai-welcome-icon"><SparkleIcon /></span>
              <p>
                Hi! I&apos;m EduNex AI. I can help you find affordable school supplies
                and compare prices across stores.
              </p>
            </div>

            <p className="edu-ai-data-note">
              Recommendations use product descriptions and recorded sales. Seed listings are fictional demo data.
            </p>

            <form className="edu-ai-search" onSubmit={handleSearch}>
              <label htmlFor="edu-ai-product">What are you looking for?</label>
              <input
                id="edu-ai-product"
                type="search"
                value={productName}
                onChange={(event) => setProductName(event.target.value)}
                placeholder="e.g. ballpen, notebook, school bag"
                maxLength={120}
                required
              />

              <div className="edu-ai-field-row">
                <div>
                  <label htmlFor="edu-ai-category">Category</label>
                  <select
                    id="edu-ai-category"
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                  >
                    {CATEGORIES.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </div>
                <div className="edu-ai-budget-value">
                  <label htmlFor="edu-ai-budget">Maximum budget</label>
                  <strong>{formatPrice(budget)}</strong>
                </div>
              </div>

              <input
                id="edu-ai-budget"
                className="edu-ai-range"
                type="range"
                min="0"
                max="2000"
                step="25"
                value={budget}
                onChange={(event) => setBudget(Number(event.target.value))}
                aria-label="Maximum budget in Philippine pesos"
              />
              <div className="edu-ai-range-labels"><span>₱0</span><span>₱2,000</span></div>

              <button type="submit" className="edu-ai-submit" disabled={loading}>
                {loading && !selectedProduct
                  ? <span className="edu-ai-spinner" />
                  : <SparkleIcon className="edu-ai-button-icon" />}
                Find Best Deals
              </button>
            </form>

            {error && <div className="edu-ai-error" role="alert">{error}</div>}

            {recommendations.length > 0 && (
              <section className="edu-ai-results" aria-live="polite">
                <div className="edu-ai-section-heading">
                  <h3>Top recommendations</h3>
                  <span>{recommendations.length} matches</span>
                </div>
                {recommendations.map((product) => (
                  <article className="edu-ai-product" key={product.product_id}>
                    <div className="edu-ai-product-image">
                      {product.image_url
                        ? <img src={product.image_url} alt="" />
                        : <span aria-hidden="true">📚</span>}
                    </div>
                    <div className="edu-ai-product-main">
                      <div className="edu-ai-product-title-row">
                        <h4>{product.product_name}</h4>
                        <span className="edu-ai-score">{product.value_score}/100</span>
                      </div>
                      <p className="edu-ai-product-category">{product.category}</p>
                      <strong className="edu-ai-price">{formatPrice(product.price)}</strong>
                      {!product.within_budget && (
                        <span className="edu-ai-over-budget">Over your budget</span>
                      )}
                      <p className="edu-ai-product-meta">
                        Rating: not available
                        {product.available_stores?.length
                          ? ` · ${product.available_stores.length} ${product.available_stores.length === 1 ? 'store' : 'stores'}`
                          : ' · No available stores'}
                      </p>
                      {product.available_stores?.length > 0 && (
                        <div className="edu-ai-available-stores">
                          <span>
                            Available at: {product.available_stores
                              .slice(0, 2)
                              .map((store) => store.store_name)
                              .join(', ')}
                            {product.available_stores.length > 2 ? ', …' : ''}
                          </span>
                          <button
                            type="button"
                            onClick={() => showStore(product.available_stores[0].store_id)}
                          >
                            Find on map
                          </button>
                        </div>
                      )}
                      <p className="edu-ai-reason">{product.recommendation_reason}</p>
                      <button
                        type="button"
                        className="edu-ai-compare-button"
                        onClick={() => handleCompare(product)}
                      >
                        Compare store prices
                      </button>
                    </div>
                  </article>
                ))}
                {recommendationNote && <p className="edu-ai-note">{recommendationNote}</p>}
              </section>
            )}

            {!loading && recommendationNote && recommendations.length === 0 && !error && (
              <div className="edu-ai-empty">{recommendationNote}</div>
            )}

            {selectedProduct && (
              <section className="edu-ai-comparison" aria-live="polite">
                <div className="edu-ai-section-heading">
                  <div>
                    <h3>Price comparison</h3>
                    <p>{selectedProduct.product_name}</p>
                  </div>
                </div>
                {loading && <div className="edu-ai-loading"><span className="edu-ai-spinner" /> Loading store prices…</div>}
                {!loading && offers.length > 0 && offers.map((offer, index) => (
                  <article className={`edu-ai-offer${index === 0 ? ' is-cheapest' : ''}`} key={offer.store_id}>
                    <div className="edu-ai-offer-top">
                      <div>
                        <strong>{offer.store_name}</strong>
                        <p>{offer.address}{offer.city ? `, ${offer.city}` : ''}</p>
                      </div>
                      {index === 0 && <span className="edu-ai-cheapest">PINAKA-BARATO</span>}
                    </div>
                    <div className="edu-ai-offer-prices">
                      <span>Product <strong>{formatPrice(offer.product_price)}</strong></span>
                      <span>Shipping <strong>{offer.shipping_cost === null ? 'Not listed' : formatPrice(offer.shipping_cost)}</strong></span>
                      <span>Pickup total <strong>{formatPrice(offer.total_price)}</strong></span>
                    </div>
                    <div className="edu-ai-offer-footer">
                      <span>Rating: not available · In-store pickup</span>
                      <button type="button" onClick={() => showStore(offer.store_id)}>
                        View store map
                      </button>
                    </div>
                  </article>
                ))}
                {!loading && offers.length === 0 && (
                  <div className="edu-ai-empty">No currently available store listings for this product.</div>
                )}
                {comparisonNote && <p className="edu-ai-note">{comparisonNote}</p>}
              </section>
            )}
          </div>
        </section>
      )}

      <button
        type="button"
        className={`edu-ai-launcher${isOpen ? ' is-open' : ''}`}
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? 'Close EduNex AI assistant' : 'Open EduNex AI assistant'}
        aria-expanded={isOpen}
      >
        {isOpen ? <span aria-hidden="true">×</span> : <SparkleIcon />}
      </button>
    </div>
  );
}
