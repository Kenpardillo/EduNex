
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Stores() {
  const [search, setSearch] = useState('');
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    async function loadStores() {
      try {
        setLoading(true);
        setError('');

        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const res = await fetch(`${apiUrl}/api/stores`);
        const data = await res.json();

        if (!res.ok || data.success === false) {
          throw new Error(data.message || 'Failed to load stores.');
        }

        setStores(data.stores || []);
      } catch (err) {
        console.error('Failed to load stores:', err);
        setError(err.message || 'Could not load stores.');
      } finally {
        setLoading(false);
      }
    }

    loadStores();
  }, []);

  const filtered = stores.filter((store) =>
    `${store.store_name} ${store.address} ${store.city}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  if (loading) {
    return <p className="text-sm text-[#6E756D]">Loading stores...</p>;
  }

  if (error) {
    return (
      <div className="bg-[#E8412C]/10 border border-[#E8412C]/30 text-[#C83220] rounded-xl p-4 text-sm">
        {error}
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-extrabold text-[#26332A] mb-1">
        Explore Stores
      </h1>

      <p className="text-sm text-[#6E756D] mb-6">
        Discover local school supply stores in Digos City.
      </p>

      <input
        type="text"
        placeholder="Search store name or location..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-md px-4 py-3 rounded-xl border border-[#D6D1C4] bg-white text-sm mb-6 outline-none focus:border-[#71845F]"
      />

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E6E3D8] rounded-xl p-8 text-center text-sm text-[#6E756D]">
          No stores found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((store) => (
            <div
              key={store.store_id}
              className="bg-white rounded-2xl border border-[#E6E3D8] p-6 shadow-sm hover:shadow-lg transition-all duration-300"
            >
              <h2 className="font-extrabold text-lg text-[#26332A] mb-2">
                🏪 {store.store_name}
              </h2>

              <p className="text-sm text-[#6E756D] mb-4">
                📍 {store.address || 'Address not provided'}
                {store.city ? `, ${store.city}` : ''}
              </p>

              <p className="text-sm text-[#4B5563] mb-2">
                Products available: {store.product_count ?? 0}
              </p>

              <p className="text-sm text-[#4B5563] mb-5">
                Owner: {store.owner_name || 'Not provided'}
              </p>

              <button
                type="button"
                onClick={() => navigate(`/stores/${store.store_id}`)}
                className="w-full px-4 py-3 rounded-lg bg-[#E8412C] hover:bg-[#C83220] text-white font-bold text-sm transition-colors"
              >
                View Store →
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
