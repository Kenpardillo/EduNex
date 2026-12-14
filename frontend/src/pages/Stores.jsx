
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchStores } from '../services/api';
import StoreMap from '../components/StoreMap';

export default function Stores() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedStoreId, setSelectedStoreId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    async function loadStores() {
      try {
        const data = await fetchStores();
        setStores(data);
      } catch (err) {
        setError('Failed to load stores. Please check the backend.');
      } finally {
        setLoading(false);
      }
    }

    loadStores();
  }, []);

  const filteredStores = useMemo(() => {
    let result = stores.filter((store) => {
      const search = searchTerm.toLowerCase();

      return (
        store.store_name?.toLowerCase().includes(search) ||
        store.address?.toLowerCase().includes(search) ||
        store.city?.toLowerCase().includes(search)
      );
    });

    if (filter === 'products') {
      result = [...result].sort(
        (a, b) => Number(b.product_count || 0) - Number(a.product_count || 0)
      );
    }

    return result;
  }, [stores, searchTerm, filter]);

  const handleShowOnMap = (storeId) => {
    setSelectedStoreId(storeId);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-base-200 flex items-center justify-center">
        <p className="text-lg font-semibold">Loading stores...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-base-200 p-6">
        <div className="alert alert-error max-w-4xl mx-auto">
          <span>{error}</span>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-base-200">

      {/* PAGE INTRODUCTION */}
      <section className="bg-base-100 border-b border-base-300">
        <div className="max-w-7xl mx-auto px-4 py-10 md:py-14">

          <div className="max-w-2xl">
            <span className="badge badge-primary badge-outline mb-3">
              EDUNEX STORE LOCATOR
            </span>

            <h1 className="text-3xl md:text-4xl font-extrabold">
              Find School Supply Stores
              <span className="text-primary"> Near You</span>
            </h1>

            <p className="mt-3 text-base-content/70">
              Discover school supply stores in Digos City.
              Explore store locations, compare listed products,
              and find directions to your preferred store.
            </p>
          </div>

          {/* SEARCH BAR */}
          <div className="mt-7 max-w-3xl">
            <label className="input input-bordered flex items-center gap-3 bg-base-100 w-full shadow-sm">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2"
                stroke="currentColor"
                className="w-5 h-5 opacity-50"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m21 21-5.2-5.2m0 0A7.5 7.5 0 1 0 5.2 5.2a7.5 7.5 0 0 0 10.6 10.6Z"
                />
              </svg>

              <input
                type="text"
                placeholder="Search store name or location..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="grow"
              />

              {searchTerm && (
                <button
                  type="button"
                  className="btn btn-ghost btn-xs"
                  onClick={() => setSearchTerm('')}
                >
                  Clear
                </button>
              )}
            </label>
          </div>

        </div>
      </section>

      {/* MAIN STORE LOCATOR */}
      <section className="max-w-7xl mx-auto px-4 py-8">

        {/* SECTION HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">

          <div>
            <h2 className="text-2xl font-bold">
              Explore Stores
            </h2>

            <p className="text-sm text-base-content/60 mt-1">
              {filteredStores.length} store(s) found
            </p>
          </div>

          {/* FILTER BUTTONS */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`btn btn-sm ${
                filter === 'all' ? 'btn-primary' : 'btn-outline'
              }`}
            >
              All Stores
            </button>

            <button
              type="button"
              onClick={() => setFilter('products')}
              className={`btn btn-sm ${
                filter === 'products' ? 'btn-primary' : 'btn-outline'
              }`}
            >
              Most Products
            </button>
          </div>

        </div>

        {/* MAP AND STORE LIST */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* STORE LIST */}
          <div className="lg:col-span-4 order-2 lg:order-1">

            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-lg">
                Available Stores
              </h3>

              <span className="badge badge-outline">
                {filteredStores.length}
              </span>
            </div>

            <div className="space-y-3 lg:max-h-[650px] lg:overflow-y-auto lg:pr-2">

              {filteredStores.length === 0 ? (
                <div className="card bg-base-100 border border-base-300">
                  <div className="card-body text-center">
                    <p className="font-semibold">No stores found</p>
                    <p className="text-sm text-base-content/60">
                      Try another store name or location.
                    </p>
                  </div>
                </div>
              ) : (
                filteredStores.map((store) => {
                  const isSelected =
                    String(selectedStoreId) === String(store.store_id);

                  return (
                    <div
                      key={store.store_id}
                      onClick={() => handleShowOnMap(store.store_id)}
                      className={`card bg-base-100 border cursor-pointer transition-all hover:shadow-md ${
                        isSelected
                          ? 'border-primary border-2 shadow-md'
                          : 'border-base-300'
                      }`}
                    >
                      <div className="card-body p-4">

                        <div className="flex justify-between items-start gap-2">
                          <h4 className="font-bold text-base leading-snug">
                            {store.store_name}
                          </h4>

                          {isSelected && (
                            <span className="badge badge-primary badge-sm">
                              Selected
                            </span>
                          )}
                        </div>

                        <div className="flex gap-2 items-start text-sm text-base-content/70">
                          <span>📍</span>
                          <p>
                            {store.address}, {store.city}
                          </p>
                        </div>

                        {store.description && (
                          <p className="text-sm text-base-content/60 line-clamp-2">
                            {store.description}
                          </p>
                        )}

                        <div className="flex items-center justify-between mt-1">
                          <span className="badge badge-outline">
                            {store.product_count || 0} listed products
                          </span>
                        </div>

                        <div className="card-actions mt-2">

                          <button
                            type="button"
                            className="btn btn-outline btn-sm flex-1"
                            onClick={(event) => {
                              event.stopPropagation();
                              handleShowOnMap(store.store_id);
                            }}
                          >
                            Show on Map
                          </button>

                          <Link
                            to={`/stores/${store.store_id}`}
                            className="btn btn-primary btn-sm flex-1"
                            onClick={(event) => event.stopPropagation()}
                          >
                            View Store
                          </Link>

                        </div>
                      </div>
                    </div>
                  );
                })
              )}

            </div>
          </div>

          {/* MAP */}
          <div className="lg:col-span-8 order-1 lg:order-2">

            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-bold text-lg">
                  Store Locations
                </h3>

                <p className="text-sm text-base-content/60">
                  Select a marker or store card to explore its location.
                </p>
              </div>
            </div>

            <div className="bg-base-100 rounded-2xl p-2 shadow-sm border border-base-300">
              <div className="h-[400px] md:h-[550px] rounded-xl overflow-hidden">
                <StoreMap
                  stores={stores}
                  selectedStoreId={selectedStoreId}
                  onSelectStore={setSelectedStoreId}
                />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-3 text-xs text-base-content/60">
              <span>📍 OpenStreetMap locations</span>
              <span>🚗 Driving directions available</span>
            </div>

          </div>

        </div>
      </section>
    </main>
  );
}
