
import { useEffect } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from 'react-leaflet';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet marker icons
const storeIcon = L.icon({
  iconUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Apply default marker icon
L.Marker.prototype.options.icon = storeIcon;

// Automatically adjust map to show all stores
function MapBoundsFitter({ stores }) {
  const map = useMap();

  useEffect(() => {
    if (stores.length > 0) {
      const bounds = L.latLngBounds(
        stores.map((store) => [
          Number(store.latitude),
          Number(store.longitude),
        ])
      );

      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [stores, map]);

  return null;
}

// Main Store Map Component
export default function StoreMap({
  stores = [],
  height = '400px',
}) {
  const validStores = stores.filter(
    (store) =>
      Number.isFinite(Number(store.latitude)) &&
      Number.isFinite(Number(store.longitude)) &&
      store.latitude !== null &&
      store.longitude !== null &&
      store.latitude !== '' &&
      store.longitude !== ''
  );

  // Digos City coordinates
  const defaultCenter = [6.7497, 125.3572];

  return (
    <div
      className="rounded-2xl border border-border overflow-hidden shadow-lg"
      style={{
        height: height,
        width: '100%',
      }}
    >
      <MapContainer
        center={defaultCenter}
        zoom={13}
        scrollWheelZoom={true}
        style={{
          height: '100%',
          width: '100%',
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {validStores.map((store) => (
          <Marker
            key={store.store_id}
            position={[
              Number(store.latitude),
              Number(store.longitude),
            ]}
            icon={storeIcon}
          >
            <Popup>
              <div className="p-2">
                <h3 className="font-bold">
                  {store.store_name}
                </h3>

                <p className="text-sm">
                  {store.address}, {store.city}
                </p>

                <p className="text-xs text-gray-500">
                  Store #{store.store_id}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}

        <MapBoundsFitter stores={validStores} />
      </MapContainer>
    </div>
  );
}
