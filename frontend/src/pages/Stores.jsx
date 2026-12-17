
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Package, Store } from 'lucide-react';

import StoreMap from '../components/StoreMap';
import { fetchStores } from '../services/api';

export default function Stores() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch stores from backend
  useEffect(() => {
    async function loadStores() {
      try {
        const data = await fetchStores();

        setStores(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Failed to load stores:', err);
        setError('Unable to load stores. Please try again later.');
      } finally {
        setLoading(false);
      }
    }

    loadStores();
  }, []);

  // Loading screen
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F4FC] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-cyber border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>

          <p className="text-gray-400">
            Loading store locations...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F4FC] text-[#17134B] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-space text-3xl font-bold">
              Store Locations
            </h1>

            <p className="text-gray-400 mt-2">
              Find school supply stores in Digos City.
            </p>
          </div>

          <Link
            to="/"
            className="btn-cyber text-sm px-6 py-2 text-center"
          >
            ← Back to Home
          </Link>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 mb-6">
            {error}
          </div>
        )}

        {/* Store Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">

          <div className="glass rounded-2xl p-5 border border-border flex items-center gap-4">
            <div className="bg-cyber/10 p-3 rounded-xl">
              <Store size={24} className="text-cyber" />
            </div>

            <div>
              <p className="text-gray-400 text-sm">
                Total Stores
              </p>

              <h2 className="text-2xl font-bold">
                {stores.length}
              </h2>
            </div>
          </div>

          <div className="glass rounded-2xl p-5 border border-border flex items-center gap-4">
            <div className="bg-cyber/10 p-3 rounded-xl">
              <MapPin size={24} className="text-cyber" />
            </div>

            <div>
              <p className="text-gray-400 text-sm">
                City
              </p>

              <h2 className="text-xl font-bold">
                Digos City
              </h2>
            </div>
          </div>

        </div>

        {/* Store Locations Map */}
        <section className="mb-8 glass rounded-2xl p-6 border border-border">

          <div className="flex items-center gap-2 mb-5">
            <MapPin size={22} className="text-cyber" />

            <h2 className="font-space text-xl font-bold">
              Store Locations Map
            </h2>
          </div>

          <StoreMap
            stores={stores}
            height="380px"
          />

          <p className="text-xs text-gray-500 mt-3">
            Map data provided by OpenStreetMap.
          </p>

        </section>

        {/* Store Cards */}
        <section>

          <div className="flex items-center justify-between mb-5">
            <h2 className="font-space text-xl font-bold">
              Available Stores
            </h2>

            <span className="text-sm text-gray-400">
              {stores.length} stores found
            </span>
          </div>

          {stores.length === 0 ? (
            <div className="glass rounded-2xl p-10 text-center border border-border">

              <Store
                size={40}
                className="text-gray-500 mx-auto mb-4"
              />

              <h3 className="text-lg font-bold mb-2">
                No Stores Available
              </h3>

              <p className="text-gray-400 text-sm">
                There are currently no stores to display.
                Please check your backend connection.
              </p>

            </div>
          ) : (

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

              {stores.map((store) => (
                <div
                  key={store.store_id}
                  className="glass rounded-2xl p-6 border border-border hover:border-cyber/50 transition-all flex flex-col"
                >

                  <div className="flex items-center justify-between mb-4">

                    <div>
                      <h3 className="font-medium text-gray-200">
                        {store.store_name}
                      </h3>

                      <span className="text-xs font-mono text-indigo">
                        Store #{store.store_id}
                      </span>
                    </div>

                    <MapPin
                      size={22}
                      className="text-cyber"
                    />

                  </div>

                  <p className="text-sm text-gray-400 mb-4 flex items-start gap-2">

                    <MapPin
                      size={16}
                      className="text-cyber shrink-0 mt-0.5"
                    />

                    {store.address}, {store.city}

                  </p>

                  <div className="mt-auto">

                    <Link
                      to={`/stores/${store.store_id}`}
                      className="btn-cyber text-sm py-2.5 w-full text-center flex items-center justify-center gap-2"
                    >
                      <Package size={16} />
                      View Products
                    </Link>

                  </div>

                </div>
              ))}

            </div>

          )}

        </section>

      </div>
    </div>
  );
}
