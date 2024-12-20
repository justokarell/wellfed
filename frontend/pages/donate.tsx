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
      id: 850600127,
      name: "BROOKLYN NY FOR LIFE INC",
      position: [-73.989306, 40.736786],
      address: "200 PARK AVENUE SOUTH 8TH FLOOR, NEW YORK, NY 10003-1526",
      type: "Food Bank"
    },
    {
      id: 994500148,
      name: "EVERYONE FOODS CORP",
      position: [-73.987897, 40.737186],
      address: "228 PARK AVE S 171944, NEW YORK, NY 10003-1502",
      type: "Food Bank"
    },
    {
      id: 473442650,
      name: "INTEGRATIVE HEALTH PROJECTS INC",
      position: [-73.986489, 40.733691],
      address: "200 EAST 15TH STREET SUITE A, NEW YORK, NY 10003-0000",
      type: "Food Bank"
    },
    {
      id: 473999417,
      name: "ST JOSEPHS SOUP KITCHEN INCORPORATED",
      position: [-73.995067, 40.734552],
      address: "12 W 12TH ST, NEW YORK, NY 10011-8604",
      type: "Food Bank"
    },
    {
      id: 815282890,
      name: "FORAGE FORWARD INC",
      position: [-73.994837, 40.733750],
      address: "41 5TH AVE APT 12C, NEW YORK, NY 10003-4371",
      type: "Food Bank"
    },
    {
      id: 851963684,
      name: "CHEFS FOR IMPACT INC",
      position: [-73.999601, 40.737418],
      address: "152 W 13TH ST, NEW YORK, NY 10011-7802",
      type: "Food Bank"
    },
    {
      id: 800458866,
      name: "ST FRANCIS FOOD PANTRIES AND SHELTERS INC",
      position: [-73.987160, 40.744428],
      address: "450 7TH AVE SUITE 601, NEW YORK, NY 10123-0601",
      type: "Food Bank"
    },
    {
      id: 133842270,
      name: "NEW ECONOMY PROJECT",
      position: [-73.992014, 40.745971],
      address: "121 W 27TH ST STE 804, NEW YORK, NY 10001-6262",
      type: "Food Bank"
    },
    {
      id: 472847445,
      name: "URBAN MANUFACTURING ALLIANCE",
      position: [-73.988381, 40.746323],
      address: "1216 BROADWAY, NEW YORK, NY 10001-4483",
      type: "Food Bank"
    },
    {
      id: 920249347,
      name: "NO HUNGER LEFT BEHIND INC",
      position: [-73.986108, 40.726946],
      address: "111 E 182ST APT E-1, BRONX, NY 10453-2329",
      type: "Food Bank"
    }
  ]
  );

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