import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Loader2,
  MapPin,
  Search,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import ProductImage from './ProductImage';
import {
  fetchPriceComparison,
  fetchProductRecommendations,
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
    ? new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      maximumFractionDigits: 2,
    }).format(price)
    : 'Unavailable';
}

function StoreLocationButton({ store, onOpenStore }) {
  const hasCoordinates = store?.latitude != null && store?.longitude != null;

  if (!store?.store_id) {
    return <span className="edunex-ai-store-unavailable">Store details unavailable</span>;
  }

  return (
    <button
      className="edunex-ai-store-link"
      type="button"
      onClick={() => onOpenStore(store)}
    >
      {hasCoordinates ? <MapPin size={14} /> : <Store size={14} />}
      {hasCoordinates ? 'Find on map' : 'View store details'}
    </button>
  );
}

function RecommendationCard({ product, onCompare, onOpenStore, comparing }) {
  const stores = Array.isArray(product.available_stores) ? product.available_stores : [];
  const category = product.category || product.category_name || 'Other';
  const price = product.price ?? product.lowest_price;
  const bestStore = stores[0];

  return (
    <article className="edunex-ai-product">
      <div className="edunex-ai-product-image">
        <ProductImage product={product} alt={product.product_name} iconSize={34} />
      </div>
      <div className="edunex-ai-product-main">
        <div className="edunex-ai-product-title-row">
          <div>
            <h3>{product.product_name}</h3>
            <p className="edunex-ai-category">{category}</p>
          </div>
          <span className="edunex-ai-score" title="Recommendation value score">
            {product.value_score}/100
          </span>
        </div>

        <div className="edunex-ai-product-details">
          <strong>{formatPrice(price)}</strong>
          <span>
            Rating: {product.rating == null ? 'Not available' : `${product.rating}/5`}
          </span>
          <span className={product.within_budget === false ? 'edunex-ai-over-budget' : ''}>
            {product.within_budget === false ? 'Over budget' : 'Within budget'}
          </span>
        </div>

        <p className="edunex-ai-reason">
          {product.recommendation_reason || 'Recommended from current catalog data.'}
        </p>

        {bestStore ? (
          <div className="edunex-ai-availability">
            <span>
              <Store size={14} />
              {bestStore.store_name}
              {stores.length > 1 ? ` +${stores.length - 1} more` : ''}
            </span>
            <StoreLocationButton store={bestStore} onOpenStore={onOpenStore} />
          </div>
        ) : (
          <p className="edunex-ai-unavailable">No in-stock store listing is available.</p>
        )}

        <button
          className="edunex-ai-compare"
          type="button"
          onClick={() => onCompare(product)}
          disabled={comparing}
        >
          Compare store prices
          <ArrowRight size={15} />
        </button>
      </div>
    </article>
  );
}

export default function FloatingAssistant() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [budget, setBudget] = useState('500');
  const [recommendations, setRecommendations] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState('');
  const [comparisonError, setComparisonError] = useState('');

  async function handleSearch(event) {
    event.preventDefault();
    setError('');
    setComparisonError('');
    setComparison(null);
    setRecommendations(null);
    setSelectedProduct(null);

    const trimmedProduct = productName.trim();
    const numericBudget = Number(budget);
    if (!trimmedProduct) {
      setError('Enter a product name to get recommendations.');
      return;
    }
    if (budget.trim() === '' || !Number.isFinite(numericBudget) || numericBudget < 0 || numericBudget > 1_000_000) {
      setError('Enter a budget from ₱0 to ₱1,000,000.');
      return;
    }

    setLoading(true);
    try {
      const result = await fetchProductRecommendations({
        productName: trimmedProduct,
        budget: numericBudget,
        category,
      });
      setRecommendations(result);
    } catch (requestError) {
      setRecommendations(null);
      setError(requestError.message || 'Recommendations could not be loaded.');
    } finally {
      setLoading(false);
    }
  }

  async function handleCompare(product) {
    setSelectedProduct(product);
    setComparison(null);
    setComparisonError('');
    setComparing(true);
    try {
      const result = await fetchPriceComparison(product.product_name, product.product_id);
      setComparison(result);
    } catch (requestError) {
      setComparisonError(requestError.message || 'Price comparison could not be loaded.');
    } finally {
      setComparing(false);
    }
  }

  function openStore(store) {
    setIsOpen(false);
    navigate(`/stores/${store.store_id}`);
  }

  const products = recommendations?.recommendations || [];
  const comparisons = comparison?.comparisons || [];
  const lowestPrice = comparisons.length
    ? Math.min(...comparisons.map((item) => Number(item.total_price)).filter(Number.isFinite))
    : null;

  return (
    <div className="edunex-ai-root">
      {isOpen ? (
        <section
          aria-label="EduNex AI product recommendation assistant"
          className="edunex-ai-panel"
          id="edunex-ai-panel"
          role="dialog"
          aria-modal="false"
        >
          <header className="edunex-ai-header">
            <div className="edunex-ai-brand">
              <span className="edunex-ai-brand-icon"><Sparkles size={20} /></span>
              <div>
                <h2>EduNex AI Assistant</h2>
                <p>Your Smart Shopping Companion</p>
                <span className="edunex-ai-status"><i /> Live store listings</span>
              </div>
            </div>
            <button
              aria-label="Close AI assistant"
              className="edunex-ai-close"
              onClick={() => setIsOpen(false)}
              type="button"
            >
              <X size={19} />
            </button>
          </header>

          <div className="edunex-ai-body">
            <div className="edunex-ai-welcome">
              <span className="edunex-ai-welcome-icon"><Sparkles size={16} /></span>
              <p>
                Hi! I&apos;m EduNex AI. I can help you find affordable school supplies
                and compare prices across stores.
              </p>
            </div>

            <form className="edunex-ai-form" onSubmit={handleSearch}>
              <label htmlFor="edunex-ai-product">What are you looking for?</label>
              <div className="edunex-ai-input-wrap">
                <Search size={17} aria-hidden="true" />
                <input
                  autoComplete="off"
                  id="edunex-ai-product"
                  maxLength={150}
                  onChange={(event) => setProductName(event.target.value)}
                  placeholder={'Try "blue ballpen"'}
                  value={productName}
                />
              </div>

              <div className="edunex-ai-fields">
                <div>
                  <label htmlFor="edunex-ai-category">Category</label>
                  <select
                    id="edunex-ai-category"
                    onChange={(event) => setCategory(event.target.value)}
                    value={category}
                  >
                    {CATEGORIES.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="edunex-ai-budget">Maximum budget (₱)</label>
                  <input
                    id="edunex-ai-budget"
                    max="1000000"
                    min="0"
                    onChange={(event) => setBudget(event.target.value)}
                    type="number"
                    value={budget}
                  />
                </div>
              </div>

              {error && <p className="edunex-ai-error" role="alert">{error}</p>}

              <button className="edunex-ai-submit" disabled={loading} type="submit">
                {loading ? <Loader2 className="edunex-ai-spinner" size={17} /> : <Sparkles size={17} />}
                {loading ? 'Finding recommendations...' : 'Find Best Deals'}
              </button>
            </form>

            {loading && (
              <div className="edunex-ai-loading" role="status">
                <Loader2 className="edunex-ai-spinner" size={20} />
                Matching products with current listings...
              </div>
            )}

            {recommendations && (
              <section className="edunex-ai-results" aria-live="polite">
                <div className="edunex-ai-section-heading">
                  <div>
                    <h3>Recommended for you</h3>
                    <p>{products.length ? `${products.length} catalog matches` : 'No matches found'}</p>
                  </div>
                  <Sparkles size={18} />
                </div>

                {products.length ? (
                  <div className="edunex-ai-product-list">
                    {products.map((product) => (
                      <RecommendationCard
                        key={product.product_id}
                        comparing={comparing}
                        onCompare={handleCompare}
                        onOpenStore={openStore}
                        product={product}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="edunex-ai-empty">
                    {recommendations.note || 'Try another product name or category.'}
                  </p>
                )}

                <p className="edunex-ai-disclosure">
                  {recommendations.note} {recommendations.rating_note}
                </p>
              </section>
            )}

            {(comparison || comparisonError) && (
              <section className="edunex-ai-comparison" aria-live="polite">
                <div className="edunex-ai-section-heading">
                  <div>
                    <h3>Price comparison</h3>
                    <p>{comparison?.product?.product_name || selectedProduct?.product_name}</p>
                  </div>
                  <Store size={18} />
                </div>

                {comparisonError ? (
                  <p className="edunex-ai-error" role="alert">{comparisonError}</p>
                ) : comparisons.length ? (
                  <div className="edunex-ai-table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Store</th>
                          <th>Product</th>
                          <th>Shipping</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {comparisons.map((item) => (
                          <tr key={item.store_id}>
                            <td>
                              <strong>{item.store_name}</strong>
                              <StoreLocationButton store={item} onOpenStore={openStore} />
                            </td>
                            <td>{formatPrice(item.product_price)}</td>
                            <td>Not listed</td>
                            <td>
                              <strong>{formatPrice(item.total_price)}</strong>
                              {Number(item.total_price) === lowestPrice && (
                                <span className="edunex-ai-lowest">PINAKA-BARATO</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="edunex-ai-empty">
                    {comparison?.message || 'No available store listings were found.'}
                  </p>
                )}

                {comparison?.note && <p className="edunex-ai-disclosure">{comparison.note}</p>}
              </section>
            )}
          </div>
        </section>
      ) : (
        <button
          aria-controls="edunex-ai-panel"
          aria-expanded={false}
          aria-label="Open EduNex AI shopping assistant"
          className="edunex-ai-launcher"
          onClick={() => setIsOpen(true)}
          type="button"
        >
          <Sparkles size={23} />
          <span className="edunex-ai-launcher-label">Ask EduNex AI</span>
        </button>
      )}
    </div>
  );
}
