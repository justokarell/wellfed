import {forwardRef, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import type {BoundingBox, DonationLocation} from '@/src/types/api/types';
import {useTheme} from '@/src/context/ThemeContext';
import styles from '@/src/styles/Donate.module.css';
import {getDonationLocationsInBounds} from '@/src/app/donate/services/DonateMapApi';
import {FaSync} from 'react-icons/fa';

// Set your Mapbox token
mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || '';

export interface DonateMapRef {
  flyToUser: () => void;
}

interface DonateMapProps {
  locations: DonationLocation[];
  selectedLocation: DonationLocation | null;
  setLocations: (locations: DonationLocation[]) => void;
  setSelectedLocation: (location: DonationLocation | null) => void;
  initialBounds: BoundingBox | null;
  userLocation: [number, number] | null;
  onFlyToUser: (fn: () => void) => void;
}

const DonateMapComponent = forwardRef<DonateMapRef, DonateMapProps>((props, ref) => {
  const { isDarkMode } = useTheme();
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const currentPopup = useRef<mapboxgl.Popup | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const userMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const [isMobile, setIsMobile] = useState(false);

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

  // Extract click handler into a reusable function
  const handlePointClick = useCallback((e: mapboxgl.MapMouseEvent & { features?: mapboxgl.MapboxGeoJSONFeature[] }) => {
    if (!e.features?.length) return;

    const coordinates = (e.features[0].geometry as any).coordinates.slice();
    const properties = e.features[0].properties;

    // Get the locations directly from the source data
    const source = map.current?.getSource('donations') as mapboxgl.GeoJSONSource;
    const data = source?.serialize()?.data as any;
    const features = data?.features || [];

    const clickedFeature = features.find((f: any) => f.properties.id === properties?.id);
    const clickedLocation = props.locations.find(loc =>
      loc.ein === properties?.id &&
      loc.longitude === clickedFeature?.geometry.coordinates[0] &&
      loc.latitude === clickedFeature?.geometry.coordinates[1]
    );

    if (clickedLocation) {
      props.setSelectedLocation(clickedLocation);
    }

    while (Math.abs(e.lngLat.lng - coordinates[0]) > 180) {
      coordinates[0] += e.lngLat.lng > coordinates[0] ? 360 : -360;
    }

    if (currentPopup.current) {
      currentPopup.current.remove();
    }

    currentPopup.current = new mapboxgl.Popup()
      .setLngLat(coordinates)
      .setHTML(`
        <div class="${styles.popup}">
          <h3>${properties?.name}</h3>
          <p>${properties?.address}</p>
          <p>EIN: ${properties?.id}</p>
          <p>${properties?.type} - ${properties?.description}</p>
        </div>
      `)
      .addTo(map.current!);
  }, [props.locations, props.setSelectedLocation]);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current || !props.initialBounds) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      bounds: [
        [props.initialBounds.west, props.initialBounds.south],
        [props.initialBounds.east, props.initialBounds.north]
      ],
      fitBoundsOptions: { padding: 50 },
      pitch: 0,
      bearing: 0,
      antialias: true,
      maxZoom: 20,
      localIdeographFontFamily: "'Noto Sans', 'Noto Sans CJK SC', sans-serif",
      transformRequest: (url, resourceType) => {
        if (resourceType === 'Tile' && url.startsWith('mapbox://')) {
          return {
            url: url,
            headers: {
              'Cache-Control': 'max-age=86400'
            },
            credentials: 'same-origin'
          };
        }
        return { url };
      }
    });

    const currentMap = map.current;

    // Wait for the map to load before adding controls
    currentMap.on('load', () => {
      // Add navigation control here instead
      currentMap.addControl(
        new mapboxgl.NavigationControl({
          showCompass: false
        }),
        'bottom-right'
      );

      // Only set up initial source and layers, don't fetch new data
      currentMap.addSource('donations', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: props.locations.map(location => ({
            type: 'Feature',
            properties: {
              id: location.ein,
              name: location.name,
              address: location.address,
              type: location.nteeCdDescription.split(' - ')[0],
              description: location.nteeCdDescription.split(' - ')[1] || '',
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
              'B94', '#ef500b',      // matches .locationType.b94
              'G12', '#983ab1',      // matches .locationType.g12
              'K30', '#2563eb',      // matches .locationType.k30
              'K31', '#22c55e',      // matches .locationType.k31
              'K35', '#dc2626',      // matches .locationType.k35 (was purple, fixing to red)
              'K36', '#7c3aed',      // matches .locationType.k36
              'L41', '#279983',      // matches .locationType.l41
              'X19', '#eab308',      // matches .locationType.x19-x99
            'X20', '#eab308',
            'X21', '#eab308',
            'X22', '#eab308',
            'X30', '#eab308',
            'X40', '#eab308',
            'X50', '#eab308',
            'X70', '#eab308',
            'X90', '#eab308',
            'X99', '#eab308',
              'Y40', '#ec4899',      // matches .locationType.y40-y42
            'Y41', '#ec4899',
            'Y42', '#ec4899',
              '#eab308'              // default to yellow if no match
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
      currentMap.on('click', 'unclustered-point', handlePointClick);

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

    // After map initialization, add this code to enable offline support
    if (mapboxgl.supported() && 'serviceWorker' in navigator) {
      // Create a unique cache name for this user/session
      const cacheName = `mapbox-tiles-${Date.now()}`;

      // Register a service worker for caching tiles
      navigator.serviceWorker.register('/mapbox-sw.js')
    }

    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, [mapContainer, props.initialBounds]);

  // Add this function to handle manual refresh
  const handleRefresh = async () => {
    const currentMap = map.current;
    if (!currentMap || isUpdating) return;

    // Close any existing popup
    if (currentPopup.current) {
      currentPopup.current.remove();
    }

    // Clear the current selection
    props.setSelectedLocation(null);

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

      props.setLocations(newLocations);
    } catch (err) {
    } finally {
      setIsUpdating(false);
    }
  };

  // Add this effect back for handling selected location
  useEffect(() => {
    const currentMap = map.current;
    if (!currentMap || !props.selectedLocation) return;

    // Close existing popup if there is one
    if (currentPopup.current) {
      currentPopup.current.remove();
    }

    // First fly to the location
    currentMap.flyTo({
      center: [props.selectedLocation.longitude, props.selectedLocation.latitude],
      zoom: 15,
      essential: true
    });

    // Then create and store the new popup with EIN
    currentPopup.current = new mapboxgl.Popup()
      .setLngLat([props.selectedLocation.longitude, props.selectedLocation.latitude])
      .setHTML(`
        <div class="${styles.popup}">
          <h3>${props.selectedLocation.name}</h3>
          <p>${props.selectedLocation.address}</p>
          <p>EIN: ${props.selectedLocation.ein}</p>
          <p>${props.selectedLocation.nteeCdDescription}</p>
        </div>
      `)
      .addTo(currentMap);

  }, [props.selectedLocation]);

  // Add this effect for updating map data when locations change
  useEffect(() => {
    const currentMap = map.current;
    if (!currentMap || !currentMap.loaded()) return;

    const source = currentMap.getSource('donations') as mapboxgl.GeoJSONSource;
    if (source) {
      // Remove existing click handler before updating data
      currentMap.off('click', 'unclustered-point', handlePointClick);

      source.setData({
        type: 'FeatureCollection',
        features: props.locations.map(location => ({
          type: 'Feature',
          properties: {
            id: location.ein,
            name: location.name,
            address: location.address,
            type: location.nteeCdDescription.split(' - ')[0],
            description: location.nteeCdDescription.split(' - ')[1] || '',
          },
          geometry: {
            type: 'Point',
            coordinates: [location.longitude, location.latitude]
          }
        }))
      });

      // Re-add click handler after data update
      currentMap.on('click', 'unclustered-point', handlePointClick);
    }
  }, [props.locations]);

  // Add user marker
  useEffect(() => {
    if (!map.current || !props.userLocation) return;

    // Ensure the map is loaded before adding the marker
    if (!map.current.loaded()) {
      map.current.on('load', () => {
        addUserMarker();
      });
    } else {
      addUserMarker();
    }

    function addUserMarker() {
      // Early return if either value is null
      if (!map.current || !props.userLocation) return;

      if (userMarkerRef.current) {
        userMarkerRef.current.remove();
      }

      const el = document.createElement('div');
      el.className = styles.userMarker;
      el.innerHTML = '★';

      // TypeScript now knows these can't be null
      userMarkerRef.current = new mapboxgl.Marker(el)
        .setLngLat(props.userLocation as [number, number])
        .addTo(map.current);
    }

    return () => {
      if (userMarkerRef.current) {
        userMarkerRef.current.remove();
        userMarkerRef.current = null;
      }
    };
  }, [props.userLocation]);

  const flyToUser = useCallback(() => {
    if (!map.current || !props.userLocation) return;
    map.current.flyTo({
      center: props.userLocation,
      zoom: 15,
      essential: true
    });
  }, [props.userLocation]);

  // Use useEffect to set the callback
  useEffect(() => {
    props.onFlyToUser(flyToUser);
  }, [flyToUser, props.onFlyToUser]);

  // Popup cleanup
  useEffect(() => {
    return () => {
      if (currentPopup.current) {
        currentPopup.current.remove();
        currentPopup.current = null;
      }
    };
  }, [props.selectedLocation]);

  // Add useEffect to detect mobile
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkIfMobile();
    window.addEventListener('resize', checkIfMobile);
    
    return () => {
      window.removeEventListener('resize', checkIfMobile);
    };
  }, []);

  return (
    <div className={styles.mapWrapper}>
      <button
        className={styles.refreshButton}
        onClick={handleRefresh}
        disabled={isUpdating}
      >
        {isMobile ? (
          <FaSync />
        ) : (
          isUpdating ? 'Updating...' : 'Refresh Locations'
        )}
      </button>
      <div ref={mapContainer} className={styles.map} />
    </div>
  );
});

(DonateMapComponent as any).displayName = 'DonateMapComponent';

export default DonateMapComponent;