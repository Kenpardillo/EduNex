
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import StoreMap from '../components/StoreMap';
import FavoriteButton from '../components/FavoriteButton';
import ProductImage from '../components/ProductImage';
import { MapPin } from 'lucide-react';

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
    return <p className="text-[#716C8A] text-sm">Loading store details...</p>;
  }

  if (error || !store) {
    return (
      <div>
        <div className="bg-[#E9E6FA] border border-[#DDD7F5] text-[#17134B] rounded-xl p-4 text-sm">
          {error || 'Store not found.'}
        </div>

        <Link
          to="/stores"
          className="inline-block mt-4 text-sm font-bold text-[#8174E8]"
        >
          ← Back to Stores
        </Link>
      </div>
    );
  }

  const mapQuery = encodeURIComponent(
    `${store.address || ''}, ${store.city || 'Digos City'}, Philippines`
  );

  return (
    <div>
      <Link
        to="/stores"
        className="text-sm font-bold text-[#8174E8] hover:underline"
      >
        ← Back to Stores
      </Link>

      <div className="bg-white rounded-2xl border border-[#DDD7F5] p-6 mt-4 shadow-sm">
        <h1 className="text-3xl font-extrabold text-[#17134B]">
          {store.store_name || store.name}
        </h1>

        <p className="text-sm text-[#716C8A] mt-1">
          📍 {store.address || store.city || 'Digos City, Philippines'}
        </p>

        {store.description && (
          <p className="text-sm text-[#17134B] mt-3">
            {store.description}
          </p>
        )}
      </div>

        <section className="rounded-2xl glass p-6 border border-border mt-8">
  <h2 className="font-space text-xl font-bold mb-4">
    <MapPin size={20} className="text-cyber mr-2" /> Store Location
  </h2>
  <StoreMap stores={[store]} height="320px" />
</section>

      <div className="bg-white rounded-2xl border border-[#DDD7F5] p-4 mt-6 shadow-sm">
        <h2 className="text-sm font-bold text-[#17134B] mb-3">
          🗺️ Store Location Map
        </h2>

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

      <h2 className="text-lg font-bold text-[#17134B] mt-8 mb-4">
        Products in this Store
      </h2>

      {products.length === 0 ? (
        <div className="bg-white border border-[#DDD7F5] rounded-xl p-8 text-center text-[#716C8A] text-sm">
          No products listed for this store yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <div
              key={p.product_id || p.id}
              className="bg-[#FAF9FF] border border-[#DDD7F5] rounded-xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-[#8174E8] transition-all duration-300 flex flex-col justify-between relative"
            >
              <FavoriteButton product={p} />
              <div className="h-36 bg-white rounded-xl mb-4 flex items-center justify-center overflow-hidden">
                <ProductImage product={p} alt={p.product_name || p.name} className="w-full h-full object-contain" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#17134B]">
                  {p.product_name || p.name}
                </h3>

                <p className="text-sm text-[#716C8A] mt-1">
                  {p.brand ? `${p.brand} · ` : ''}
                  {p.category_name || 'School Supplies'}
                </p>

                <p className="text-sm font-bold text-[#17134B] mt-3">
                  ₱{Number(p.price || p.lowest_price || 0).toFixed(2)}
                </p>

                <p className="text-sm text-[#716C8A] mt-1">
                  Stock: {p.stock ?? p.total_stock ?? 0}
                </p>
              </div>

              <Link
                to={`/products/${p.product_id || p.id}`}
                className="mt-4 inline-flex items-center justify-center w-fit px-4 h-9 text-xs font-bold rounded-lg bg-[#8174E8] hover:bg-[#6D61D0] text-white transition"
              >
                Compare Prices
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
