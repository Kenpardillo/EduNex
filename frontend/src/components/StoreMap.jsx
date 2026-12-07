import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Fix Leaflet's default marker icons so they work with bundlers like Vite.
const storeIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Keep only stores that actually have coordinates.
function withCoordinates(stores) {
  return stores.filter((store) => {
    const lat = Number(store.latitude);
    const lng = Number(store.longitude);
    return Number.isFinite(lat) && Number.isFinite(lng);
  });
}

// Inner helper: zoom the map to fit all store markers.
function AutoFit({ stores }) {
  const map = useMap();

  useEffect(() => {
    const valid = withCoordinates(stores);

    if (valid.length === 1) {
      map.setView([Number(valid[0].latitude), Number(valid[0].longitude)], 17);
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

export default function StoreMap({ stores, height = 420 }) {
  const validStores = withCoordinates(stores);

  if (validStores.length === 0) {
    return (
      <div className="alert bg-base-100 shadow">
        <span>No store coordinates available yet.</span>
      </div>
    );
  }

  const first = validStores[0];
  const center = [Number(first.latitude), Number(first.longitude)];

  return (
    <div className="rounded-box overflow-hidden shadow bg-base-100">
      <MapContainer
        center={center}
        zoom={validStores.length === 1 ? 17 : 15}
        scrollWheelZoom={true}
        style={{ height: `${height}px`, width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <AutoFit stores={stores} />

        {validStores.map((store) => (
          <Marker
            key={store.store_id}
            position={[Number(store.latitude), Number(store.longitude)]}
            icon={storeIcon}
          >
            <Popup>
              <div className="text-sm">
                <strong>{store.store_name}</strong>
                <br />
                {store.address}, {store.city}
                <br />
                <Link to={`/stores/${store.store_id}`} className="link link-primary">
                  View store page
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}