import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchStoreById } from '../services/api';
import StoreMap from '../components/StoreMap';

function formatPrice(value) {
  return `₱${Number(value).toFixed(2)}`;
}

export default function StoreDetail() {
  const { id } = useParams();
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadStore() {
      try {
        const data = await fetchStoreById(id);
        setStore(data);
      } catch (err) {
        setError(err.message || 'Failed to load store.');
      } finally {
        setLoading(false);
      }
    }

    loadStore();
  }, [id]);

  if (loading) return <main className="mx-auto max-w-6xl px-4 py-10">Loading store...</main>;
  if (error || !store) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="alert alert-error"><span>{error || 'Store not found.'}</span></div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <Link to="/stores" className="btn btn-ghost btn-sm">← Back to stores</Link>

      <div className="card bg-base-100 shadow mt-4">
        <div className="card-body">
          <h1 className="text-3xl font-bold">{store.store_name}</h1>
          <p>{store.address}, {store.city}</p>
          <p className="opacity-70">{store.description}</p>
          <p className="text-sm">Latitude: {store.latitude} · Longitude: {store.longitude}</p>
        </div>
      </div>

      <h2 className="mt-8 text-2xl font-bold">Store Location</h2>
      <div className="mt-4">
        <StoreMap stores={[store]} height={350} />
      </div>

      <h2 className="mt-8 text-2xl font-bold">Products in this store</h2>

      <div className="overflow-x-auto bg-base-100 shadow rounded-box mt-4">
        <table className="table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {store.products.map((item) => (
              <tr key={item.listing_id}>
                <td>
                  <Link className="link" to={`/products/${item.product_id}`}>
                    {item.product_name}
                  </Link>
                </td>
                <td>{item.category_name || '-'}</td>
                <td>{formatPrice(item.price)}</td>
                <td>{item.stock_quantity}</td>
                <td>
                  {item.is_available && item.stock_quantity > 0 ? (
                    <span className="badge badge-success">Available</span>
                  ) : (
                    <span className="badge badge-error">Out of Stock</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}