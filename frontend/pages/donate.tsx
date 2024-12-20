import { useState } from 'react';
import darkStyles from '../styles/DonateDark.module.css';
import lightStyles from '../styles/DonateLight.module.css';
import dynamic from 'next/dynamic';
import type { DonationLocation } from '../types/types';
import NavBar from '../components/NavBar';
import Footer from '../components/Footer';
import { useTheme } from '../context/ThemeContext';

const DonateMap = dynamic(
  () => import('../components/DonateMap'),
  {
    ssr: false,
    loading: () => <div>Loading map...</div>
  }
);

const Donate = () => {
  const { isDarkMode } = useTheme();
  const styles = isDarkMode ? darkStyles : lightStyles;
  const [selectedLocation, setSelectedLocation] = useState<DonationLocation | null>(null);

  const [locations] = useState<DonationLocation[]>([
    {
      id: 1,
      name: "Community Fridge Downtown",
      position: [40.7128, -74.0060],
      address: "123 Main St, New York, NY",
      type: "Community Fridge"
    },
    {
      id: 2,
      name: "NYC Food Bank",
      position: [40.7589, -73.9851],
      address: "456 Park Ave, New York, NY",
      type: "Food Bank"
    },
    {
      id: 3,
      name: "Manhattan Donation Center",
      position: [40.7505, -73.9934],
      address: "789 Broadway, New York, NY",
      type: "Donation Center"
    }
  ]);

  return (
    <div className={styles.pageContainer}>
      <NavBar />
      <div className={styles.container}>
        <div className={styles.sidebar}>
          <h1>Donate Food</h1>
          <p>Find nearby locations to donate food</p>

          <div className={styles.locationList}>
            {locations.map(location => (
              <div
                key={location.id}
                className={styles.locationCard}
                onClick={() => setSelectedLocation(location)}
                style={{ cursor: 'pointer' }}
              >
                <h3>{location.name}</h3>
                <p>{location.address}</p>
                <span className={`${styles.locationType} ${styles[location.type.toLowerCase().replace(' ', '-')]}`}>
                  {location.type}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.mapContainer}>
          <DonateMap
            locations={locations}
            selectedLocation={selectedLocation}
          />
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Donate; 