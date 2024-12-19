import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import styles from '../styles/Donate.module.css';
import { Icon } from 'leaflet';
import dynamic from 'next/dynamic';
import L from 'leaflet';

// Define the type for donation locations
interface DonationLocation {
  id: number;
  name: string;
  position: [number, number]; // [latitude, longitude]
  address: string;
  type: string;
}

const Donate = () => {
  // Sample donation locations - replace with your actual data
  const [locations, setLocations] = useState<DonationLocation[]>([
    {
      id: 1,
      name: "Community Fridge Downtown",
      position: [40.7128, -74.0060], // NYC coordinates
      address: "123 Main St, New York, NY",
      type: "Community Fridge"
    },
    // Add more locations as needed
  ]);

  // Custom icon for markers
  const customIcon = new Icon({
    iconUrl: "/images/marker-icon.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });

  // Fix for leaflet marker icons
  useEffect(() => {
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: '/images/marker-icon-2x.png',
      iconUrl: '/images/marker-icon.png',
      shadowUrl: '/images/marker-shadow.png',
    });
  }, []);

  return (
    <div className={styles.container}>
      <div className={styles.sidebar}>
        <h1>Donate Food</h1>
        <p>Find nearby locations to donate food</p>
        
        <div className={styles.locationList}>
          {locations.map(location => (
            <div key={location.id} className={styles.locationCard}>
              <h3>{location.name}</h3>
              <p>{location.address}</p>
              <span className={styles.locationType}>{location.type}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.mapContainer}>
        <MapContainer
          center={[40.7128, -74.0060]} // Default center (NYC)
          zoom={13}
          scrollWheelZoom={true}
          className={styles.map}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {locations.map(location => (
            <Marker
              key={location.id}
              position={location.position}
              icon={customIcon}
            >
              <Popup>
                <div className={styles.popup}>
                  <h3>{location.name}</h3>
                  <p>{location.address}</p>
                  <p>Type: {location.type}</p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
};

// Use dynamic import to prevent SSR issues with Leaflet
export default dynamic(() => Promise.resolve(Donate), {
  ssr: false
}); 