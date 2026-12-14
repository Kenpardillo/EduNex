import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchCategories, fetchProducts } from '../services/api';

function formatPrice(value) {
  if (value === null || value === undefined) return 'No price yet';
  return `₱${Number(value).toFixed(2)}`;
}

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadProducts(search = '', category = '') {
    setLoading(true);
    setError('');

    try {
      const data = await fetchProducts(search, category);
      setProducts(data);
    } catch (err) {
      setError('Failed to load products. Check the backend.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();

    fetchCategories()
      .then(setCategories)
      .catch(() => setError('Failed to load categories.'));
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    loadProducts(searchInput, categoryId);
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Products</h1>
      <p className="mt-1 text-sm opacity-70">Search a product, then compare its prices across stores.</p>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3 md:flex-row">
        <input
          className="input input-bordered w-full"
          placeholder="Search product name..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <select
          className="select select-bordered w-full md:w-64"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category.category_id} value={category.category_id}>
              {category.category_name}
            </option>
          ))}
        </select>
        <button className="btn btn-primary" type="submit">Search</button>
      </form>

      {error && <div className="alert alert-error mt-6"><span>{error}</span></div>}
      {loading && <p className="mt-6">Loading products...</p>}

      {!loading && products.length === 0 && (
        <div className="alert mt-6"><span>No products found.</span></div>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <div key={product.product_id} className="card bg-base-100 shadow">
            <div className="card-body">
              <h2 className="card-title">{product.product_name}</h2>
              <p className="text-sm opacity-70">{product.brand} · {product.category_name}</p>
              <p>Lowest price: <strong>{formatPrice(product.lowest_price)}</strong></p>
              <p className="text-sm">Total stock: {product.total_stock || 0}</p>
              <div className="card-actions mt-3">
                <Link to={`/products/${product.product_id}`} className="btn btn-primary btn-sm">
                  Compare Prices
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
