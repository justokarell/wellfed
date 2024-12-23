import { useEffect, useRef, useState, useMemo } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import type { DonationLocation } from '../types/types';
import { useTheme } from '../context/ThemeContext';
import styles from '../styles/Donate.module.css';

// Set your Mapbox token
mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || '';

interface DonateMapProps {
  locations: DonationLocation[];
  selectedLocation: DonationLocation | null;
}

const DonateMap = ({ locations, selectedLocation }: DonateMapProps) => {
  const { isDarkMode } = useTheme();
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const currentPopup = useRef<mapboxgl.Popup | null>(null);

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

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [-74.0060, 40.7128],
      zoom: 13,
      pitch: 0,
      bearing: 0,
      antialias: true
    });

    map.current.addControl(
      new mapboxgl.NavigationControl({
        showCompass: false
      }),
      'bottom-right'
    );

    map.current.on('load', () => {
      const currentMap = map.current;
      if (!currentMap) return;

      // Add a source with cluster properties
      currentMap.addSource('donations', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: locations.map(location => ({
            type: 'Feature',
            properties: {
              id: location.id,
              name: location.name,
              address: location.address,
              type: location.type,
            },
            geometry: {
              type: 'Point',
              coordinates: location.position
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
            '#ff6b6b',
            5,
            '#ff4040',
            10,
            '#ff0000'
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
            'Community Fridge', '#2563eb',
            'Food Bank', '#22c55e',
            'Donation Center', '#dc2626',
            '#ff4040'  // default color if no match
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
  }, [locations]);

  // Handle selected location
  useEffect(() => {
    const currentMap = map.current;
    if (!currentMap || !selectedLocation) return;

    // Close existing popup if there is one
    if (currentPopup.current) {
      currentPopup.current.remove();
    }

    // First fly to the location
    currentMap.flyTo({
      center: selectedLocation.position,
      zoom: 15,
      essential: true
    });

    // Then create and store the new popup
    currentPopup.current = new mapboxgl.Popup()
      .setLngLat(selectedLocation.position)
      .setHTML(`
        <div class="${styles.popup}">
          <h3>${selectedLocation.name}</h3>
          <p>${selectedLocation.address}</p>
          <p>Type: ${selectedLocation.type}</p>
        </div>
      `)
      .addTo(currentMap);

  }, [selectedLocation]);

  return (
    <div className={styles.mapWrapper}>
      <div ref={mapContainer} className={styles.map} />
    </div>
  );
};

export default DonateMap; 