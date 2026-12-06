import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchHealth, fetchProducts, fetchStores } from '../services/api';

function formatPrice(value) {
  if (value === null || value === undefined) return 'No price yet';
  return `₱${Number(value).toFixed(2)}`;
}

export default function Home() {
  const [health, setHealth] = useState(null);
  const [stores, setStores] = useState([]);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadHome() {
      try {
        const [healthData, storeData, productData] = await Promise.all([
          fetchHealth(),
          fetchStores(),
          fetchProducts(),
        ]);

        setHealth(healthData);
        setStores(storeData);
        setProducts(productData.slice(0, 6));
      } catch (err) {
        setError('Backend not connected. Start the backend first.');
      }
    }

    loadHome();
  }, []);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h1 className="text-4xl font-bold">Find school supplies. Compare prices.</h1>
          <p className="mt-2">
            EduStore Connect AI helps customers browse Digos City school supply stores
            and compare prices across fictional demo listings.
          </p>
          <p className="text-sm opacity-70">
            Scope: Digos City, Davao del Sur · Fictional/synthetic data only
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            <span className="badge badge-success">
              Database: {health?.database || 'checking...'}
            </span>
            <span className="badge badge-outline">{stores.length} stores</span>
            <span className="badge badge-outline">Price comparison ready</span>
          </div>

          {error && (
            <div className="alert alert-error mt-4">
              <span>{error}</span>
            </div>
          )}

          <div className="card-actions mt-6">
            <Link to="/products" className="btn btn-primary">Browse Products</Link>
            <Link to="/stores" className="btn btn-outline">View Stores</Link>
          </div>
        </div>
      </div>

      <h2 className="mt-10 text-2xl font-bold">Featured Products</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <div key={product.product_id} className="card bg-base-100 shadow">
            <div className="card-body">
              <h3 className="card-title">{product.product_name}</h3>
              <p className="text-sm opacity-70">{product.category_name}</p>
              <p>
                Lowest price:{' '}
                <strong>{formatPrice(product.lowest_price)}</strong>
              </p>
              <div className="card-actions mt-3">
                <Link to={`/products/${product.product_id}`} className="btn btn-sm btn-primary">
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