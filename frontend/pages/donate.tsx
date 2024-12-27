import { useState } from 'react';
import dynamic from 'next/dynamic';
import type { DonationLocation } from '../types/types';
import NavBar from '../components/NavBar';
import Footer from '../components/Footer';
import { useTheme } from '../context/ThemeContext';
import styles from '../styles/Donate.module.css';

const DonateMap = dynamic(
  () => import('../components/DonateMap'),
  {
    ssr: false,
    loading: () => <div>Loading map...</div>
  }
);

const Donate = () => {
  const { isDarkMode } = useTheme();
  const [selectedLocation, setSelectedLocation] = useState<DonationLocation | null>(null);

  const [locations] = useState<DonationLocation[]>([
    {
      id: 850600127,
      name: "BROOKLYN NY FOR LIFE INC",
      position: [-73.989046, 40.736635],
      address: "200 PARK AVE S, NEW YORK, NY 10003",
      type: "Food Bank"
    },
    {
      id: 994500148,
      name: "EVERYONE FOODS CORP",
      position: [-73.988400, 40.737519],
      address: "228 PARK AVE S, NEW YORK, NY 10003",
      type: "Food Bank"
    },
    {
      id: 473442650,
      name: "INTEGRATIVE HEALTH PROJECTS INC",
      position: [-73.986652, 40.733896],
      address: "200 E 15TH ST, NEW YORK, NY 10003",
      type: "Food Bank"
    },
    {
      id: 473999417,
      name: "ST JOSEPHS SOUP KITCHEN INCORPORATED",
      position: [-73.995008, 40.734789],
      address: "12 W 12TH ST, NEW YORK, NY 10011",
      type: "Food Bank"
    },
    {
      id: 815282890,
      name: "FORAGE FORWARD INC",
      position: [-73.995021, 40.733959],
      address: "41 5TH AVE APT 12C, NEW YORK, NY 10003",
      type: "Food Bank"
    },
    {
      id: 851963684,
      name: "CHEFS FOR IMPACT INC",
      position: [-73.999196, 40.737382],
      address: "152 W 13TH ST, NEW YORK, NY 10011",
      type: "Food Bank"
    },
    {
      id: 133842270,
      name: "NEW ECONOMY PROJECT",
      position: [-73.991637, 40.745768],
      address: "121 W 27TH ST, NEW YORK, NY 10001",
      type: "Food Bank"
    },
    {
      id: 472847445,
      name: "URBAN MANUFACTURING ALLIANCE",
      position: [-73.988403, 40.746654],
      address: "1216 BROADWAY, NEW YORK, NY 10001",
      type: "Food Bank"
    },
    {
      id: 522228170,
      name: "POSITIVE PLANET US CORP",
      position: [-73.984321, 40.746014],
      address: "136 MADISON AVE, NEW YORK, NY 10016",
      type: "Food Bank"
    },
    {
      id: 133304172,
      name: "INTERNATIONAL MULTIRACIAL SHARED CULTURAL ORGANIZATION",
      position: [-73.981869, 40.746498],
      address: "4 PARK AVE, NEW YORK, NY 10016",
      type: "Food Bank"
    }
  ]
  );

  return (
    <div className={`${styles.pageContainer} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
      <NavBar />
      <div className={styles.mainContent}>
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
        <div className={styles.disclaimer}>
          This product uses the Census Bureau Data API but is not endorsed or certified by the Census Bureau.
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Donate; 