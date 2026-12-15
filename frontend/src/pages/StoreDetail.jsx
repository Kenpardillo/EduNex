import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import CustomerLayout from '../components/CustomerLayout';

export default function StoreDetail() {
  const { id } = useParams();
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadStore() {
      try {
        setLoading(true);
        setError('');
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

        const res = await fetch(`${apiUrl}/api/stores/${id}`);
        const data = await res.json();

        if (!res.ok || data.success === false) {
          throw new Error(data.message || 'Store not found.');
        }

        const storeData = data.store || data;
        setStore(storeData);
        setProducts(data.products || storeData.products || []);
      } catch (err) {
        console.error('Failed to load store:', err);
        setError(err.message || 'Could not load store details.');
      } finally {
        setLoading(false);
      }
    }
    loadStore();
  }, [id]);

  if (loading) {
    return (
      <CustomerLayout>
        <p className="text-[#6E756D] text-sm">Loading store details...</p>
      </CustomerLayout>
    );
  }

  if (error || !store) {
    return (
      <CustomerLayout>
        <div className="bg-[#E8412C]/10 border border-[#E8412C]/30 text-[#C83220] rounded-xl p-4 text-sm">
          {error || 'Store not found.'}
        </div>
        <Link to="/stores" className="inline-block mt-4 text-sm font-bold text-[#55735A]">
          ← Back to Stores
        </Link>
      </CustomerLayout>
    );
  }

  const mapQuery = encodeURIComponent(
    store.address || store.city
      ? `${store.address || ''}, ${store.city || ''}, Philippines`
      : store.store_name || 'Digos City, Philippines'
  );

  return (
    <CustomerLayout>
      <Link to="/stores" className="text-sm font-bold text-[#55735A] hover:underline">
        ← Back to Stores
      </Link>

      {/* STORE INFO */}
      <div className="bg-white rounded-2xl border border-[#E6E3D8] p-6 mt-4 shadow-sm">
        <h1 className="text-3xl font-extrabold text-[#26332A]">
          {store.store_name || store.name}
        </h1>
        <p className="text-sm text-[#6E756D] mt-1">
          📍 {store.address || store.city || 'Digos City, Philippines'}
        </p>
        {store.description && (
          <p className="text-sm text-[#26332A] mt-3">{store.description}</p>
        )}
      </div>

      {/* MAP */}
      <div className="bg-white rounded-2xl border border-[#E6E3D8] p-4 mt-6 shadow-sm">
        <h2 className="text-sm font-bold text-[#26332A] mb-3">🗺️ Store Location Map</h2>
        <iframe
          title="Store Location"
          width="100%"
          height="300"
          style={{ border: 0, borderRadius: '12px' }}
          loading="lazy"
          allowFullScreen
          src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
        />
      </div>

      {/* PRODUCTS IN STORE */}
      <h2 className="text-lg font-bold text-[#26332A] mt-8 mb-4">
        Products in this Store
      </h2>

      {products.length === 0 ? (
        <div className="bg-white border border-[#E6E3D8] rounded-xl p-8 text-center text-[#6E756D] text-sm">
          No products listed for this store yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <div
              key={p.product_id || p.id}
              className="bg-[#FCFBF9] border border-[#E6E3D8] rounded-xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-[#6B8F71] transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <h3 className="text-base font-bold text-[#26332A]">
                  {p.product_name || p.name}
                </h3>
                <p className="text-sm text-[#6E756D] mt-1">
                  {p.brand ? `${p.brand} · ` : ''}
                  {p.category_name || 'School Supplies'}
                </p>
                <p className="text-sm font-bold text-[#26332A] mt-3">
                  ₱{Number(p.price || p.lowest_price || 0).toFixed(2)}
                </p>
                <p className="text-sm text-[#6E756D] mt-1">
                  Stock: {p.stock ?? p.total_stock ?? 0}
                </p>
              </div>

              <Link
                to={`/products/${p.product_id || p.id}`}
                className="mt-4 inline-flex items-center justify-center w-fit px-4 h-9 text-xs font-bold rounded-lg bg-[#E8412C] hover:bg-[#CC3F31] text-white transition"
              >
                Compare Prices
              </Link>
            </div>
          ))}
        </div>
      )}
    </CustomerLayout>
  );
}