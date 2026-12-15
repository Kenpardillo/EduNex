import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CustomerLayout from '../components/CustomerLayout';

export default function Stores() {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadStores() {
      try {
        setLoading(true);
        setError('');
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const res = await fetch(`${apiUrl}/api/stores`);
        const data = await res.json();

        const list = Array.isArray(data) ? data : data.stores || data.data || [];
        setStores(list);
      } catch (err) {
        console.error('Failed to load stores:', err);
        setError('Could not load stores. Make sure backend is running.');
      } finally {
        setLoading(false);
      }
    }
    loadStores();
  }, []);

  const filtered = stores
    .filter((s) => {
      const q = search.toLowerCase();
      const nameMatch = (s.store_name || s.name || '').toLowerCase().includes(q);
      const locMatch = (s.address || s.city || s.location || '').toLowerCase().includes(q);
      return nameMatch || locMatch;
    })
    .sort((a, b) => {
      if (sort === 'most_products') {
        const aCount = Number(a.product_count || a.products_count || 0);
        const bCount = Number(b.product_count || b.products_count || 0);
        return bCount - aCount;
      }
      return 0;
    });

  const mapQuery = encodeURIComponent(
    stores[0]?.address || stores[0]?.city || 'Digos City, Philippines'
  );

  return (
    <CustomerLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-[#26332A]">Explore Stores</h1>
        <p className="text-[#6E756D] text-sm mt-1">
          {filtered.length} store(s) found
        </p>
      </div>

      <div className="flex flex-col md:flex-row md:items-center gap-3 mb-8 w-full">
        <div className="relative flex-1">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6E756D]">
            🔍
          </span>
          <input
            type="text"
            placeholder="Search store name or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 pl-11 pr-4 text-sm rounded-lg border-2 border-[#C9C3B4] bg-white text-[#26332A] placeholder:text-[#8A9289] focus:outline-none focus:border-[#6B8F71] focus:ring-2 focus:ring-[#6B8F71]/20 transition"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSort('all')}
            className={`h-11 px-5 text-sm font-bold rounded-lg transition ${
              sort === 'all'
                ? 'bg-[#E8412C] text-white'
                : 'bg-white text-[#26332A] border border-[#D6D1C4] hover:bg-[#EFECE3]'
            }`}
          >
            All Stores
          </button>

          <button
            type="button"
            onClick={() => setSort('most_products')}
            className={`h-11 px-5 text-sm font-bold rounded-lg transition ${
              sort === 'most_products'
                ? 'bg-[#E8412C] text-white'
                : 'bg-white text-[#26332A] border border-[#D6D1C4] hover:bg-[#EFECE3]'
            }`}
          >
            Most Products
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 bg-[#E8412C]/10 border border-[#E8412C]/30 text-[#C83220] rounded-xl p-3 text-sm">
          {error}
        </div>
      )}

      {/* MAP */}
      <div className="bg-white border border-[#E6E3D8] rounded-2xl p-4 mb-8 shadow-sm">
        <h2 className="text-sm font-bold text-[#26332A] mb-3">
          🗺️ Store Locations Map
        </h2>
        <iframe
          title="Store Locations Map"
          width="100%"
          height="300"
          style={{ border: 0, borderRadius: '12px' }}
          loading="lazy"
          allowFullScreen
          src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
        />
      </div>

      {loading ? (
        <p className="text-[#6E756D] text-sm">Loading stores...</p>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#E6E3D8] rounded-xl p-10 text-center text-[#6E756D]">
          No stores found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((store) => (
            <div
              key={store.store_id || store.id}
              className="bg-[#FCFBF9] border border-[#E6E3D8] rounded-xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-[#6B8F71] transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <h3 className="text-lg font-bold text-[#26332A]">
                  {store.store_name || store.name}
                </h3>
                <p className="text-sm text-[#6E756D] mt-1">
                  {store.address || store.location || store.city || 'Digos City'}
                </p>
                <p className="text-sm text-[#26332A] mt-3">
                  Products:{' '}
                  <span className="font-bold">
                    {store.product_count ?? store.products_count ?? 0}
                  </span>
                </p>
              </div>

              <Link
                to={`/stores/${store.store_id || store.id}`}
                className="mt-5 inline-flex items-center justify-center w-fit px-5 h-10 text-sm font-bold rounded-lg bg-[#E8412C] hover:bg-[#CC3F31] hover:scale-105 active:scale-95 text-white shadow-sm transition-all duration-200"
              >
                View Store
              </Link>
            </div>
          ))}
        </div>
      )}
    </CustomerLayout>
  );
}