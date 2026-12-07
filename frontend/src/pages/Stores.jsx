import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchStores } from '../services/api';
import StoreMap from '../components/StoreMap';

export default function Stores() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadStores() {
      try {
        const data = await fetchStores();
        setStores(data);
      } catch (err) {
        setError('Failed to load stores. Check the backend.');
      } finally {
        setLoading(false);
      }
    }

    loadStores();
  }, []);

  if (loading) {
    return <main className="mx-auto max-w-6xl px-4 py-10">Loading stores...</main>;
  }

  if (error) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="alert alert-error"><span>{error}</span></div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Stores in Digos City</h1>
      <p className="mt-1 text-sm opacity-70">
        Browse school supply stores in Digos City. Map background uses real OpenStreetMap tiles.
      </p>

      <div className="mt-6">
        <StoreMap stores={stores} />
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {stores.map((store) => (
          <div key={store.store_id} className="card bg-base-100 shadow">
            <div className="card-body">
              <h2 className="card-title">{store.store_name}</h2>
              <p className="text-sm">{store.address}, {store.city}</p>
              <p className="text-sm opacity-70">{store.description}</p>
              <div className="badge badge-outline w-fit">{store.product_count} listed products</div>
              <div className="card-actions mt-3">
                <Link to={`/stores/${store.store_id}`} className="btn btn-primary btn-sm">
                  View Store
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}