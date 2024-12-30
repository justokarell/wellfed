import { useEffect, useRef, useState, useMemo } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import type { DonationLocation } from '../types/types';
import { useTheme } from '../context/ThemeContext';
import styles from '../styles/Donate.module.css';
import { getDonationLocationsInBounds } from '../services/donationApi';

// Set your Mapbox token
mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || '';

interface DonateMapProps {
  locations: DonationLocation[];
  selectedLocation: DonationLocation | null;
  setLocations: (locations: DonationLocation[]) => void;
  initialCenter: [number, number] | null;
}

const DonateMap = ({ locations, selectedLocation, setLocations, initialCenter }: DonateMapProps) => {
  const { isDarkMode } = useTheme();
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const currentPopup = useRef<mapboxgl.Popup | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Create a temporary div to extract computed styles
  const getTypeColor = useMemo(() => {
    if (typeof document === 'undefined') return {};

    const div = document.createElement('div');
    div.style.display = 'none';
    document.body.appendChild(div);

    const colors: { [key: string]: string } = {};

    ['community-fridge', 'food-bank', 'donation-center'].forEach(type => {
      div.className = `${styles.locationType} ${styles[type]}`;
      document.body.appendChild(div);
      colors[type] = window.getComputedStyle(div).backgroundColor;
    });

    document.body.removeChild(div);
    return colors;
  }, []);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    console.log('Initializing map with center:', initialCenter);
    console.log('Mapbox token exists:', !!mapboxgl.accessToken);
    console.log('Locations available:', locations.length);

    if (!mapboxgl.accessToken) {
      console.error('Mapbox token is missing!');
      return;
    }

    // Wait for initialCenter to be available
    if (!initialCenter) {
      console.log('Waiting for initial center to be available...');
      return;
    }

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: initialCenter,
      zoom: 12,
      pitch: 0,
      bearing: 0,
      antialias: true
    });

    const currentMap = map.current;

    // Add error handling
    currentMap.on('error', (e) => {
      console.error('Mapbox error:', e);
    });

    // Add load handler
    currentMap.on('load', () => {
      console.log('Map loaded successfully');
      // Only set up initial source and layers, don't fetch new data
      currentMap.addSource('donations', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: locations.map(location => ({
            type: 'Feature',
            properties: {
              id: location.ein,
              name: location.name,
              address: location.address,
              type: location.nteeCdDescription.split(' - ')[0],
            },
            geometry: {
              type: 'Point',
              coordinates: [location.longitude, location.latitude]
            }
          }))
        },
        cluster: true,
        clusterMaxZoom: 14,
        clusterRadius: 50
      });

      // Add cluster circles
      currentMap.addLayer({
        id: 'clusters',
        type: 'circle',
        source: 'donations',
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': [
            'step',
            ['get', 'point_count'],
            '#fca5a5',  // Light red for small clusters
            5,
            '#ef4444',  // Medium red for medium clusters
            10,
            '#dc2626'   // Dark red for large clusters
          ],
          'circle-radius': [
            'step',
            ['get', 'point_count'],
            20,
            5,
            30,
            10,
            40
          ]
        }
      });

      // Add cluster count labels
      currentMap.addLayer({
        id: 'cluster-count',
        type: 'symbol',
        source: 'donations',
        filter: ['has', 'point_count'],
        layout: {
          'text-field': '{point_count_abbreviated}',
          'text-font': ['DIN Offc Pro Medium', 'Arial Unicode MS Bold'],
          'text-size': 12
        }
      });

      // Add individual point markers
      currentMap.addLayer({
        id: 'unclustered-point',
        type: 'circle',
        source: 'donations',
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-color': [
            'match',
            ['get', 'type'],
            'Food Programs', '#2563eb',  // blue
            'Food Bank', '#22c55e',      // green
            'Soup Kitchen', '#dc2626',   // red
            'Meals on Wheels', '#7c3aed', // purple
            'K30', '#2563eb',            // blue
            'K31', '#22c55e',            // green
            'K35', '#7c3aed',            // purple (changed from red)
            'K36', '#7c3aed',            // purple
            'X19', '#eab308',            // yellow
            'X20', '#eab308',
            'X21', '#eab308',
            'X22', '#eab308',
            'X30', '#eab308',
            'X40', '#eab308',
            'X50', '#eab308',
            'X70', '#eab308',
            'X90', '#eab308',
            'X99', '#eab308',
            'Y40', '#ec4899',            // pink
            'Y41', '#ec4899',
            'Y42', '#ec4899',
            '#eab308'  // default to yellow if no match
          ],
          'circle-radius': 12,
          'circle-stroke-width': 1,
          'circle-stroke-color': '#fff'
        }
      });

      // Handle clicks on clusters
      currentMap.on('click', 'clusters', (e) => {
        const features = currentMap.queryRenderedFeatures(e.point, {
          layers: ['clusters']
        });

        if (!features.length) return;

        const clusterId = features[0].properties?.cluster_id;
        if (typeof clusterId !== 'number') return;

        (currentMap.getSource('donations') as mapboxgl.GeoJSONSource).getClusterExpansionZoom(
          clusterId,
          (err, zoom) => {
            if (err) return;

            currentMap.easeTo({
              center: (features[0].geometry as any).coordinates,
              zoom: zoom as number,
              essential: true
            });
          }
        );
      });

      // Handle clicks on individual points
      currentMap.on('click', 'unclustered-point', (e) => {
        const coordinates = (e.features?.[0].geometry as any).coordinates.slice();
        const properties = e.features?.[0].properties;

        while (Math.abs(e.lngLat.lng - coordinates[0]) > 180) {
          coordinates[0] += e.lngLat.lng > coordinates[0] ? 360 : -360;
        }

        // Close existing popup if there is one
        if (currentPopup.current) {
          currentPopup.current.remove();
        }

        // Create and store the new popup
        currentPopup.current = new mapboxgl.Popup()
          .setLngLat(coordinates)
          .setHTML(`
            <div class="${styles.popup}">
              <h3>${properties?.name}</h3>
              <p>${properties?.address}</p>
              <p>Type: ${properties?.type}</p>
            </div>
          `)
          .addTo(currentMap);
      });

      // Change cursor on hover
      currentMap.on('mouseenter', 'clusters', () => {
        currentMap.getCanvas().style.cursor = 'pointer';
      });
      currentMap.on('mouseleave', 'clusters', () => {
        currentMap.getCanvas().style.cursor = '';
      });
      currentMap.on('mouseenter', 'unclustered-point', () => {
        currentMap.getCanvas().style.cursor = 'pointer';
      });
      currentMap.on('mouseleave', 'unclustered-point', () => {
        currentMap.getCanvas().style.cursor = '';
      });
    });

    return () => {
      map.current?.remove();
    };
  }, [mapContainer, initialCenter, locations]);

  // Add this function to handle manual refresh
  const handleRefresh = async () => {
    const currentMap = map.current;
    if (!currentMap || isUpdating) return;

    const bounds = currentMap.getBounds();
    if (!bounds) return;

    try {
      setIsUpdating(true);
      const newLocations = await getDonationLocationsInBounds({
        north: bounds.getNorth(),
        south: bounds.getSouth(),
        east: bounds.getEast(),
        west: bounds.getWest()
      });
      setLocations(newLocations);
    } catch (err) {
      console.error('Error updating locations:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  // Add this effect back for handling selected location
  useEffect(() => {
    const currentMap = map.current;
    if (!currentMap || !selectedLocation) return;

    // Close existing popup if there is one
    if (currentPopup.current) {
      currentPopup.current.remove();
    }

    // First fly to the location
    currentMap.flyTo({
      center: [selectedLocation.longitude, selectedLocation.latitude],
      zoom: 15,
      essential: true
    });

    // Then create and store the new popup
    currentPopup.current = new mapboxgl.Popup()
      .setLngLat([selectedLocation.longitude, selectedLocation.latitude])
      .setHTML(`
        <div class="${styles.popup}">
          <h3>${selectedLocation.name}</h3>
          <p>${selectedLocation.address}</p>
          <p>${selectedLocation.nteeCdDescription}</p>
        </div>
      `)
      .addTo(currentMap);

  }, [selectedLocation]);

  // Add this effect for updating map data when locations change
  useEffect(() => {
    const currentMap = map.current;
    if (!currentMap || !currentMap.loaded()) return;

    const source = currentMap.getSource('donations') as mapboxgl.GeoJSONSource;
    if (source) {
      source.setData({
        type: 'FeatureCollection',
        features: locations.map(location => ({
          type: 'Feature',
          properties: {
            id: location.ein,
            name: location.name,
            address: location.address,
            type: location.nteeCdDescription.split(' - ')[0],
          },
          geometry: {
            type: 'Point',
            coordinates: [location.longitude, location.latitude]
          }
        }))
      });
    }
  }, [locations]);

  return (
    <div className={styles.mapWrapper}>
      <button
        className={styles.refreshButton}
        onClick={handleRefresh}
        disabled={isUpdating}
      >
        {isUpdating ? 'Updating...' : 'Refresh Locations'}
      </button>
      <div ref={mapContainer} className={styles.map} />
    </div>
  );
};

export default DonateMap; 