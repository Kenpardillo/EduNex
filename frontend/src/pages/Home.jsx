import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Backpack,
  BookOpen,
  GraduationCap,
  Package,
  Paintbrush,
  PenLine,
  Search,
  Sparkles,
} from 'lucide-react';
import { fetchProducts, fetchCategories } from '../services/api';
import FavoriteButton from '../components/FavoriteButton';
import ProductImage from '../components/ProductImage';
import './Home.css';

const categoryOptions = [
  { name: 'Art Supplies', Icon: Paintbrush },
  { name: 'Bags and Accessories', Icon: Backpack },
  { name: 'Classroom Supplies', Icon: GraduationCap },
  { name: 'Notebooks and Papers', Icon: BookOpen },
  { name: 'Writing Supplies', Icon: PenLine },
];

function StoreIllustration() {
  return (
    <svg
      className="home-illustration"
      viewBox="0 0 760 590"
      role="img"
      aria-labelledby="home-illustration-title"
    >
      <title id="home-illustration-title">A school supply price comparison dashboard</title>
      <ellipse cx="388" cy="527" rx="294" ry="25" fill="#6B68D8" opacity=".12" />
      <path d="M92 404c-40-62-14-144 51-182 51-30 91-8 128-45 40-39 99-55 152-40 68 19 92 73 157 85 58 11 96 56 90 114-7 67-67 96-128 113-85 25-127 55-221 43-85-10-190-23-229-88Z" fill="#C7D2FE" opacity=".72" />
      <circle cx="629" cy="133" r="25" fill="#A5B4FC" opacity=".7" />
      <circle cx="110" cy="207" r="12" fill="#818CF8" opacity=".65" />
      <circle cx="642" cy="293" r="8" fill="#6366F1" opacity=".55" />
      <path d="m653 181 7 12 14 2-10 10 2 14-13-7-13 7 2-14-10-10 14-2 7-12Z" fill="#8B88FF" opacity=".85" />

      <path d="M90 432c4-62 19-101 45-137m-34 140c-3-69-27-105-58-128m84 129c17-52 37-77 72-99" fill="none" stroke="#818CF8" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="81" cy="318" rx="10" ry="27" transform="rotate(-34 81 318)" fill="#A5B4FC" />
      <ellipse cx="117" cy="347" rx="10" ry="28" transform="rotate(-48 117 347)" fill="#6366F1" />
      <ellipse cx="151" cy="369" rx="10" ry="27" transform="rotate(42 151 369)" fill="#818CF8" />
      <ellipse cx="116" cy="295" rx="9" ry="25" transform="rotate(27 116 295)" fill="#A5B4FC" />

      <rect x="177" y="89" width="425" height="292" rx="20" fill="#3E3B8E" opacity=".12" />
      <rect x="166" y="76" width="425" height="292" rx="20" fill="#fff" stroke="#DCE3FA" strokeWidth="3" />
      <path d="M186 76h55v292h-55a20 20 0 0 1-20-20V96a20 20 0 0 1 20-20Z" fill="#202554" />
      <circle cx="213" cy="109" r="6" fill="#A5B4FC" />
      <circle cx="213" cy="150" r="5" fill="#C7D2FE" opacity=".9" />
      <circle cx="213" cy="188" r="5" fill="#C7D2FE" opacity=".65" />
      <circle cx="213" cy="226" r="5" fill="#C7D2FE" opacity=".65" />
      <circle cx="213" cy="264" r="5" fill="#C7D2FE" opacity=".65" />
      <rect x="267" y="100" width="120" height="12" rx="6" fill="#202554" />
      <rect x="267" y="121" width="83" height="6" rx="3" fill="#DDD7F5" />
      <rect x="267" y="151" width="120" height="72" rx="10" fill="#F5F6FF" />
      <rect x="279" y="165" width="48" height="6" rx="3" fill="#716C8A" />
      <rect x="279" y="182" width="88" height="7" rx="3.5" fill="#DDE2FF" />
      <rect x="279" y="182" width="61" height="7" rx="3.5" fill="#6366F1" />
      <rect x="279" y="199" width="88" height="7" rx="3.5" fill="#DDE2FF" />
      <rect x="279" y="199" width="42" height="7" rx="3.5" fill="#A5B4FC" />
      <rect x="402" y="151" width="171" height="72" rx="10" fill="#F5F6FF" />
      <path d="M418 203c18-21 27 3 43-15s28 7 44-10 25 0 52-17" stroke="#6366F1" strokeWidth="4" strokeLinecap="round" />
      <path d="M418 210h140" stroke="#D2D7E8" strokeWidth="2" />
      <rect x="267" y="237" width="306" height="112" rx="10" fill="#F5F6FF" />
      <circle cx="326" cy="293" r="34" fill="#6366F1" />
      <path d="M326 259a34 34 0 0 1 30 50l-30-16v-34Z" fill="#A5B4FC" />
      <path d="M326 293l30 16a34 34 0 0 1-51 12l21-28Z" fill="#818CF8" />
      <rect x="383" y="258" width="10" height="66" rx="5" fill="#6366F1" />
      <rect x="402" y="277" width="10" height="47" rx="5" fill="#A5B4FC" />
      <rect x="421" y="266" width="10" height="58" rx="5" fill="#818CF8" />
      <rect x="440" y="285" width="10" height="39" rx="5" fill="#C7D2FE" />
      <rect x="470" y="260" width="77" height="6" rx="3" fill="#AAB3C4" />
      <circle cx="476" cy="283" r="4" fill="#6366F1" />
      <rect x="488" y="280" width="59" height="5" rx="2.5" fill="#D2D7E8" />
      <circle cx="476" cy="302" r="4" fill="#818CF8" />
      <rect x="488" y="299" width="48" height="5" rx="2.5" fill="#D2D7E8" />
      <circle cx="476" cy="320" r="4" fill="#A5B4FC" />
      <rect x="488" y="317" width="54" height="5" rx="2.5" fill="#D2D7E8" />
      <path d="M321 368v28h114v-28" fill="#DBE2FF" />
      <path d="M296 398h165" stroke="#7774F5" strokeWidth="8" strokeLinecap="round" />

      <circle cx="194" cy="357" r="20" fill="#915D4A" />
      <path d="M174 357c1-21 18-28 33-20 8 4 11 12 10 21-7-8-13-14-23-15-5 7-11 12-20 14Z" fill="#25294F" />
      <path d="M169 382c7-8 15-12 25-12 11 0 20 5 26 13l-8 73h-43l-9-53c-1-8 3-16 9-21Z" fill="#7774F5" />
      <path d="m175 392-18 41 13 8 23-32m20-17 17 30-10 8-20-25" fill="none" stroke="#915D4A" strokeWidth="10" strokeLinecap="round" />
      <path d="m176 455-5 66h18l13-62m4 0 3 62h18l-3-68" fill="#25294F" />
      <path d="M166 521h25m-3 0h24" stroke="#202554" strokeWidth="8" strokeLinecap="round" />
      <rect x="134" y="402" width="37" height="48" rx="4" transform="rotate(-8 134 402)" fill="#fff" stroke="#A5B4FC" strokeWidth="2" />
      <rect x="142" y="413" width="7" height="22" rx="2" fill="#6366F1" />
      <rect x="153" y="420" width="7" height="15" rx="2" fill="#818CF8" />
      <rect x="164" y="409" width="4" height="26" rx="2" fill="#A5B4FC" />

      <circle cx="541" cy="357" r="21" fill="#9A624C" />
      <path d="M521 356c1-22 19-29 35-20 7 4 9 11 8 19-8-2-16-8-20-15-5 8-13 13-23 16Z" fill="#25294F" />
      <path d="M517 382c7-9 15-13 25-13 11 0 20 5 26 14l-5 73h-48l-8-51c-1-8 3-17 10-23Z" fill="#5B5BF6" />
      <path d="m525 391-21 27-32-14m98-13 16-30" fill="none" stroke="#9A624C" strokeWidth="10" strokeLinecap="round" />
      <path d="m526 456-8 66h18l16-62m-1 0 5 62h18l-1-67" fill="#25294F" />
      <path d="M515 522h25m12 0h23" stroke="#202554" strokeWidth="8" strokeLinecap="round" />

      <path d="M586 444h42l7 68h-54l5-68Z" fill="#818CF8" />
      <path d="M596 445v-8a11 11 0 0 1 22 0v8" fill="none" stroke="#818CF8" strokeWidth="5" />
      <path d="M600 465h20m-20 8h20m-20 8h20" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <path d="M635 461h38l7 51h-51l6-51Z" fill="#6366F1" />
      <path d="M645 462v-7a9 9 0 0 1 18 0v7" fill="none" stroke="#6366F1" strokeWidth="4" />
      <path d="M648 481h14l4 10h-15l-3-10Z" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [searchDraft, setSearchDraft] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [categoryError, setCategoryError] = useState('');

  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((data) => {
        if (active) setCategories(data || []);
      })
      .catch((err) => {
        if (active) setCategoryError(err.message || 'Unable to load categories.');
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    fetchProducts(searchTerm, selectedCategoryId)
      .then((data) => {
        if (active) setProducts(data || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load products.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [searchTerm, selectedCategoryId]);

  function handleSearch(event) {
    event.preventDefault();
    const nextSearchTerm = searchDraft.trim();
    if (selectedCategoryId || nextSearchTerm !== searchTerm) {
      setLoading(true);
      setError('');
    }
    setSelectedCategoryId('');
    setSearchTerm(nextSearchTerm);
  }

  function handleCategorySelect(categoryName) {
    const category = categories.find((item) => item.category_name === categoryName);
    if (!category) {
      setCategoryError('This category is currently unavailable. Please try again shortly.');
      return;
    }

    setCategoryError('');
    setSearchDraft('');
    if (selectedCategoryId !== category.category_id || searchTerm) {
      setLoading(true);
      setError('');
    }
    setSearchTerm('');
    setSelectedCategoryId(category.category_id);
  }

  function clearFilters() {
    if (searchTerm || selectedCategoryId) {
      setLoading(true);
      setError('');
    }
    setSearchDraft('');
    setSearchTerm('');
    setSelectedCategoryId('');
  }

  const featured = products.slice(0, 4);

  return (
    <main className="home-page">
      <div className="home-page__glow home-page__glow--left" aria-hidden="true" />
      <div className="home-page__glow home-page__glow--right" aria-hidden="true" />

      <section className="home-hero">
        <div className="home-hero__copy">
          <div className="home-eyebrow"><Sparkles size={14} /> LOCAL SCHOOL SHOPPING, MADE SIMPLE</div>
          <h1>
            School Supply
            <span>Price Intelligence</span>
          </h1>
          <p className="home-hero__description">
            Compare prices across local stores in Digos City. Find the lowest offer for every school essential — no checkout, no payments, just smarter local shopping.
          </p>

          <form className="home-search" onSubmit={handleSearch} role="search">
            <Search size={19} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search school supplies..."
              aria-label="Search school supplies"
              value={searchDraft}
              onChange={(event) => setSearchDraft(event.target.value)}
            />
            <button type="submit">Search</button>
          </form>

          <div className="home-category-list" aria-label="Shop by category">
            {categoryOptions.map(({ name, Icon }) => {
              const category = categories.find((item) => item.category_name === name);
              const isSelected = category && selectedCategoryId === category.category_id;
              return (
                <button
                  type="button"
                  key={name}
                  className={`home-category-chip${isSelected ? ' is-selected' : ''}`}
                  onClick={() => handleCategorySelect(name)}
                  aria-pressed={Boolean(isSelected)}
                >
                  <Icon size={15} strokeWidth={1.8} />
                  {name}
                </button>
              );
            })}
          </div>
          {categoryError && <p className="home-inline-error" role="alert">{categoryError}</p>}
        </div>

        <div className="home-hero__art">
          <StoreIllustration />
        </div>
      </section>

      <section className="home-featured" aria-labelledby="featured-heading">
        <div className="home-section-heading">
          <div>
            <h2 id="featured-heading">Featured Products</h2>
            <p>Popular school essentials from stores near you</p>
          </div>
          <Link to="/products">View All Products <ArrowRight size={15} /></Link>
        </div>

        {error && <p className="home-products-message" role="alert">{error}</p>}
        {loading && <p className="home-products-message" role="status">Finding the best local picks...</p>}
        {!loading && !error && featured.length === 0 && (
          <div className="home-empty">
            <Package size={22} />
            <p>No matching products yet. Try another search or category.</p>
            {(searchTerm || selectedCategoryId) && (
              <button type="button" onClick={clearFilters}>Clear filters</button>
            )}
          </div>
        )}

        {!loading && !error && featured.length > 0 && (
          <div className="home-product-grid">
            {featured.map((product) => {
              return (
                <article className="home-product-card" key={product.product_id}>
                  <FavoriteButton product={product} />
                  <Link to={`/products/${product.product_id}`} className="home-product-card__image">
                    <ProductImage product={product} alt={product.product_name} iconSize={42} />
                  </Link>
                  <div className="home-product-card__body">
                    <span>{product.category_name || 'School Supplies'}</span>
                    <h3><Link to={`/products/${product.product_id}`}>{product.product_name}</Link></h3>
                    <div className="home-product-card__meta">
                      <strong>{product.lowest_price == null ? 'Price unavailable' : `₱${Number(product.lowest_price).toFixed(2)}`}</strong>
                      {product.store_count > 0 && <small>{product.store_count} local {product.store_count === 1 ? 'store' : 'stores'}</small>}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
