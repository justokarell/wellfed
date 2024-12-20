import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import type { DonationLocation } from '../types/types';
import styles from '../styles/Donate.module.css';

// Set your Mapbox token
mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || '';

interface DonateMapProps {
  locations: DonationLocation[];
  selectedLocation: DonationLocation | null;
}

const DonateMap = ({ locations, selectedLocation }: DonateMapProps) => {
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
      center: [-74.0060, 40.7128],
      zoom: 13,
      pitch: 0,
      bearing: 0,
      antialias: true
    });

    // Add navigation controls with a more Google Maps-like position
    map.current.addControl(
      new mapboxgl.NavigationControl({
        showCompass: false
      }),
      'bottom-right'
    );

    // Add custom style adjustments after the map loads
    map.current.on('load', () => {
      if (!map.current) return;

      // Adjust the colors and visibility of different layers
      map.current.setFog({
        'horizon-blend': 0.1,
        color: '#ffffff',
        'high-color': '#245cdf',
        'space-color': '#000000',
        'star-intensity': 0
      });

      // Make water a lighter blue
      map.current.setPaintProperty('water', 'fill-color', '#a5d8ff');

      // Make parks and green areas a lighter green
      map.current.setPaintProperty('landuse', 'fill-color', [
        'match',
        ['get', 'class'],
        'park',
        '#c8e6c9',
        'cemetery',
        '#c8e6c9',
        'hospital',
        '#fff1f0',
        'school',
        '#f5f5f5',
        'industrial',
        '#f5f5f5',
        '#ffffff'
      ]);

      // Adjust road colors
      map.current.setPaintProperty('road-primary', 'line-color', '#ffffff');
      map.current.setPaintProperty('road-secondary', 'line-color', '#ffffff');
      map.current.setPaintProperty('road-street', 'line-color', '#ffffff');

      // Add subtle building shadows
      map.current.setPaintProperty('building', 'fill-opacity', 0.4);
      map.current.setPaintProperty('building', 'fill-color', '#d3d3d3');
    });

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
      const el = document.createElement('div');
      el.className = styles.customMarker;

      // Set marker image based on type
      let markerImage = '/images/marker-icon-2x-blue.png'; // Default for Community Fridge
      if (location.type === 'Food Bank') markerImage = '/images/marker-icon-2x-gold.png';
      if (location.type === 'Donation Center') markerImage = '/images/marker-icon-2x-red.png';

      el.style.backgroundImage = `url(${markerImage})`;

      const marker = new mapboxgl.Marker({
        element: el,
        anchor: 'bottom'
      })
        .setLngLat([location.position[1], location.position[0]])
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
          center: [selectedLocation.position[1], selectedLocation.position[0]],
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