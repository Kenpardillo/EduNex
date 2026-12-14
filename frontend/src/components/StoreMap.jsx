
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from 'react-leaflet';

import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Default store marker
const storeIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Selected store marker
const selectedStoreIcon = L.divIcon({
  className: '',
  html: `
    <div style="
      width: 34px;
      height: 34px;
      background: #2563eb;
      border: 3px solid white;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      box-shadow: 0 2px 8px rgba(0,0,0,0.4);
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <div style="
        width: 10px;
        height: 10px;
        background: white;
        border-radius: 50%;
      "></div>
    </div>
  `,
  iconSize: [34, 34],
  iconAnchor: [17, 34],
  popupAnchor: [0, -34],
});

// Validate store coordinates
function withCoordinates(stores = []) {
  return stores.filter((store) => {
    const lat = Number(store.latitude);
    const lng = Number(store.longitude);

    return (
      store.latitude !== null &&
      store.latitude !== undefined &&
      store.latitude !== '' &&
      store.longitude !== null &&
      store.longitude !== undefined &&
      store.longitude !== '' &&
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    );
  });
}

// Automatically fit all store markers
function AutoFit({ stores }) {
  const map = useMap();

  useEffect(() => {
    const valid = withCoordinates(stores);

    if (valid.length === 1) {
      map.setView(
        [Number(valid[0].latitude), Number(valid[0].longitude)],
        17
      );
    } else if (valid.length > 1) {
      const bounds = valid.map((store) => [
        Number(store.latitude),
        Number(store.longitude),
      ]);

      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [map, stores]);

  return null;
}

// Focus on selected store
function SelectedStoreFit({ stores, selectedStoreId }) {
  const map = useMap();

  useEffect(() => {
    if (selectedStoreId === null || selectedStoreId === undefined) {
      return;
    }

    const selected = withCoordinates(stores).find(
      (store) =>
        String(store.store_id) === String(selectedStoreId)
    );

    if (selected) {
      map.setView(
        [
          Number(selected.latitude),
          Number(selected.longitude),
        ],
        17,
        { animate: true }
      );
    }
  }, [map, stores, selectedStoreId]);

  return null;
}

// Fit the map to the driving route
function RouteFit({ coordinates }) {
  const map = useMap();

  useEffect(() => {
    if (coordinates.length > 0) {
      map.fitBounds(coordinates, {
        padding: [50, 50],
      });
    }
  }, [map, coordinates]);

  return null;
}

// OSRM driving route
async function getDrivingRoute(start, destination) {
  const url =
    `https://router.project-osrm.org/route/v1/driving/` +
    `${start.lng},${start.lat};${destination.lng},${destination.lat}` +
    `?overview=full&geometries=geojson`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('Unable to connect to the routing service.');
  }

  const data = await response.json();

  if (data.code !== 'Ok' || !data.routes?.length) {
    throw new Error('No driving route found for this store.');
  }

  return data.routes[0];
}

// Main Store Map Component
export default function StoreMap({
  stores = [],
  height = 420,
  selectedStoreId = null,
  onSelectStore,
}) {
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [routeInfo, setRouteInfo] = useState(null);
  const [loadingRoute, setLoadingRoute] = useState(false);
  const [routeError, setRouteError] = useState('');
  const [routeStore, setRouteStore] = useState(null);

  const validStores = withCoordinates(stores);

  // Current selected store
  const activeStore =
    validStores.find(
      (store) =>
        String(store.store_id) === String(selectedStoreId)
    ) || routeStore;

  // Select a store
  function handleSelectStore(store) {
    onSelectStore?.(store.store_id);
    setRouteStore(store);
    setRouteCoordinates([]);
    setRouteInfo(null);
    setRouteError('');
  }

  // Get user's current location and calculate directions
  async function handleGetDirections(store) {
    setRouteStore(store);
    onSelectStore?.(store.store_id);

    setLoadingRoute(true);
    setRouteError('');
    setRouteCoordinates([]);
    setRouteInfo(null);

    if (!navigator.geolocation) {
      setRouteError(
        'Your browser does not support location services.'
      );
      setLoadingRoute(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const userLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };

          const destination = {
            lat: Number(store.latitude),
            lng: Number(store.longitude),
          };

          const route = await getDrivingRoute(
            userLocation,
            destination
          );

          const coordinates = route.geometry.coordinates.map(
            ([lng, lat]) => [lat, lng]
          );

          setRouteCoordinates(coordinates);

          setRouteInfo({
            distance: (route.distance / 1000).toFixed(2),
            duration: Math.round(route.duration / 60),
          });
        } catch (error) {
          setRouteError(
            error.message || 'Unable to calculate the route.'
          );
        } finally {
          setLoadingRoute(false);
        }
      },
      (error) => {
        if (error.code === 1) {
          setRouteError(
            'Location permission denied. Please allow location access.'
          );
        } else if (error.code === 2) {
          setRouteError(
            'Your current location is unavailable.'
          );
        } else {
          setRouteError(
            'Location request timed out. Please try again.'
          );
        }

        setLoadingRoute(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      }
    );
  }

  if (validStores.length === 0) {
    return (
      <div className="alert bg-base-100 shadow">
        <span>No store coordinates available yet.</span>
      </div>
    );
  }

  const first = validStores[0];

  const center = [
    Number(first.latitude),
    Number(first.longitude),
  ];

  return (
    <div className="space-y-4">

      {/* MAP CONTAINER */}
      <div className="rounded-2xl overflow-hidden border border-base-300 shadow bg-base-100">

        <MapContainer
          center={center}
          zoom={validStores.length === 1 ? 17 : 15}
          scrollWheelZoom={true}
          style={{
            height: `${height}px`,
            width: '100%',
          }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <AutoFit stores={stores} />

          <SelectedStoreFit
            stores={stores}
            selectedStoreId={selectedStoreId}
          />

          {/* STORE MARKERS */}
          {validStores.map((store) => {
            const isSelected =
              String(selectedStoreId) === String(store.store_id);

            return (
              <Marker
                key={store.store_id}
                position={[
                  Number(store.latitude),
                  Number(store.longitude),
                ]}
                icon={isSelected ? selectedStoreIcon : storeIcon}
                eventHandlers={{
                  click: () => handleSelectStore(store),
                }}
              >
                <Popup>
                  <div className="text-sm min-w-[180px]">
                    <strong className="text-base">
                      {store.store_name}
                    </strong>

                    <p className="mt-1">
                      {store.address}, {store.city}
                    </p>

                    <p className="mt-1">
                      {store.product_count || 0} listed products
                    </p>

                    <Link
                      to={`/stores/${store.store_id}`}
                      className="link link-primary block mt-2"
                    >
                      View Store
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleGetDirections(store)}
                      disabled={loadingRoute}
                      className="btn btn-primary btn-sm mt-2 w-full"
                    >
                      Get Directions
                    </button>
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* DRIVING ROUTE */}
          {routeCoordinates.length > 0 && (
            <>
              <Polyline
                positions={routeCoordinates}
                pathOptions={{
                  color: '#2563eb',
                  weight: 5,
                  opacity: 0.85,
                }}
              />

              <RouteFit coordinates={routeCoordinates} />
            </>
          )}
        </MapContainer>
      </div>

      {/* SELECTED STORE DETAILS */}
      {activeStore && (
        <div className="card bg-base-100 border border-primary shadow-md">
          <div className="card-body p-4">

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

              {/* STORE INFORMATION */}
              <div className="flex items-start gap-3 flex-1">

                <div className="bg-primary/10 text-primary rounded-xl p-3">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="2"
                    stroke="currentColor"
                    className="w-7 h-7"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 10h18M5 10V6l2-3h10l2 3v4M5 10v10h14V10M9 20v-6h6v6"
                    />
                  </svg>
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-lg">
                      {activeStore.store_name}
                    </h3>

                    <span className="badge badge-primary badge-sm">
                      Selected
                    </span>
                  </div>

                  <p className="text-sm text-base-content/70 mt-1">
                    📍 {activeStore.address}, {activeStore.city}
                  </p>

                  <p className="text-sm text-base-content/70 mt-1">
                    📦 {activeStore.product_count || 0} listed products
                  </p>
                </div>

              </div>

              {/* ROUTE INFORMATION */}
              {routeInfo && (
                <div className="flex gap-5 md:border-l md:pl-5">
                  <div>
                    <p className="text-xs text-base-content/60">
                      Distance
                    </p>
                    <p className="font-bold text-lg">
                      {routeInfo.distance} km
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-base-content/60">
                      Estimated drive
                    </p>
                    <p className="font-bold text-lg">
                      {routeInfo.duration} min
                    </p>
                  </div>
                </div>
              )}

              {/* ACTION BUTTONS */}
              <div className="flex flex-col sm:flex-row gap-2">

                <button
                  type="button"
                  onClick={() => handleGetDirections(activeStore)}
                  disabled={loadingRoute}
                  className="btn btn-primary btn-sm"
                >
                  {loadingRoute ? (
                    <>
                      <span className="loading loading-spinner loading-xs"></span>
                      Finding Route...
                    </>
                  ) : (
                    '🚗 Get Directions'
                  )}
                </button>

                <Link
                  to={`/stores/${activeStore.store_id}`}
                  className="btn btn-outline btn-sm"
                >
                  View Store
                </Link>

              </div>

            </div>

            {routeInfo && (
              <p className="text-xs text-base-content/60 mt-2">
                Route calculated using OSRM. Travel time is an estimate
                and may not reflect live traffic.
              </p>
            )}

          </div>
        </div>
      )}

      {/* LOADING MESSAGE */}
      {loadingRoute && (
        <div className="alert bg-base-100 shadow-sm">
          <span className="loading loading-spinner loading-sm"></span>
          <span>Calculating your driving route...</span>
        </div>
      )}

      {/* ERROR MESSAGE */}
      {routeError && (
        <div className="alert alert-error">
          <span>{routeError}</span>
        </div>
      )}

    </div>
  );
}
