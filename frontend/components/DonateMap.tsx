import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import type { DonationLocation } from '../types/types';
import { useTheme } from '../context/ThemeContext';
import darkStyles from '../styles/DonateDark.module.css';
import lightStyles from '../styles/DonateLight.module.css';

// Set your Mapbox token
mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || '';

interface DonateMapProps {
  locations: DonationLocation[];
  selectedLocation: DonationLocation | null;
}

const DonateMap = ({ locations, selectedLocation }: DonateMapProps) => {
  const { isDarkMode } = useTheme();
  const styles = isDarkMode ? darkStyles : lightStyles;
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markers = useRef<{ [key: number]: mapboxgl.Marker }>({});
  const popups = useRef<{ [key: number]: mapboxgl.Popup }>({});

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [-74.0060, 40.7128], // Mapbox requires coordinates in [longitude, latitude] order
      zoom: 13,
      pitch: 0,
      bearing: 0,
      antialias: true
    });

    // Add navigation controls
    map.current.addControl(
      new mapboxgl.NavigationControl({
        showCompass: false
      }),
      'bottom-right'
    );

    return () => {
      map.current?.remove();
    };
  }, []);

  // Handle markers and popups
  useEffect(() => {
    const currentMap = map.current;
    if (!currentMap) return;

    // Clear existing markers and popups
    Object.values(markers.current).forEach(marker => marker.remove());
    Object.values(popups.current).forEach(popup => popup.remove());
    markers.current = {};
    popups.current = {};

    // Add new markers and popups
    locations.forEach(location => {
      const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(`
        <div class="${styles.popup}">
          <h3>${location.name}</h3>
          <p>${location.address}</p>
          <p>Type: ${location.type}</p>
        </div>
      `);

      popups.current[location.id] = popup;

      // Create custom marker element
      const markerContainer = document.createElement('div');
      markerContainer.className = styles.markerContainer;

      const el = document.createElement('div');
      el.className = styles.customMarker;

      // Add text label
      const label = document.createElement('div');
      label.className = styles.markerLabel;
      label.textContent = location.name;

      markerContainer.appendChild(el);
      markerContainer.appendChild(label);

      // Set marker image based on type
      let markerImage = '/images/marker-icon-2x-blue.png'; // Default for Community Fridge
      if (location.type === 'Food Bank') markerImage = '/images/marker-icon-2x-gold.png';
      if (location.type === 'Donation Center') markerImage = '/images/marker-icon-2x-red.png';

      el.style.backgroundImage = `url(${markerImage})`;

      const marker = new mapboxgl.Marker({
        element: markerContainer,
        anchor: 'bottom'
      })
        .setLngLat(location.position) // Mapbox requires coordinates in [longitude, latitude] order
        .setPopup(popup)
        .addTo(currentMap);

      markers.current[location.id] = marker;
    });
  }, [locations]);

  // Handle selected location
  useEffect(() => {
    const currentMap = map.current;
    if (!currentMap) return;

    // Close all popups first
    Object.values(markers.current).forEach(marker => {
      marker.getPopup()?.remove();
    });

    if (selectedLocation) {
      const marker = markers.current[selectedLocation.id];
      if (marker) {
        // Open the popup for the selected marker
        marker.getPopup()?.addTo(currentMap);

        currentMap.flyTo({
          center: selectedLocation.position, // Mapbox requires coordinates in [longitude, latitude] order
          zoom: 15,
          essential: true
        });
      }
    }
  }, [selectedLocation]);

  return (
    <div className={styles.mapWrapper}>
      <div ref={mapContainer} className={styles.map} />
    </div>
  );
};

export default DonateMap; 