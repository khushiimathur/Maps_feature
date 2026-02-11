import React, { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { MAPLIBRE_STYLE } from '../utils/constants.js';
import { fetchRoutes, drawRoutes, addMarkers, geocodeAddress } from '../services/mapService.js';
import RouteInput from './RouteInput.jsx';
import RouteDisplay from './RouteDisplay.jsx';

/**
 * MapContainer Component
 * Main component that manages map state and route fetching
 */
const MapContainer = () => {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const timeoutRef = useRef(null);
  const [routes, setRoutes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [sourceCoords, setSourceCoords] = useState(null);
  const [destCoords, setDestCoords] = useState(null);
  const [error, setError] = useState(null);
  const [mapReady, setMapReady] = useState(false);

  // Initialize map on component mount
  useEffect(() => {
    if (map.current) return; // Initialize map only once

    if (!mapContainer.current) {
      console.error('❌ Map container not available');
      return;
    }

    // Check container dimensions
    const { width, height } = mapContainer.current.getBoundingClientRect();
    console.log(`📐 Container dimensions: ${width}x${height}`);
    
    if (width === 0 || height === 0) {
      console.warn('⚠️ Container has zero dimensions, waiting...');
      setTimeout(() => {
        window.location.reload();
      }, 1000);
      return;
    }

    try {
      console.log('🚀 Initializing map with container:', mapContainer.current);
      
      // Create a minimal working style with proper raster configuration
      const style = {
        version: 8,
        name: 'OSM',
        sources: {
          'osm-tiles': {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            minzoom: 0,
            maxzoom: 19,
            attribution: '© OpenStreetMap contributors'
          }
        },
        layers: [
          {
            id: 'osm-layer',
            type: 'raster',
            source: 'osm-tiles',
            paint: {
              'raster-opacity': 1
            }
          }
        ]
      };
      
      map.current = new maplibregl.Map({
        container: mapContainer.current,
        style: style,
        center: [-74.006, 40.7128],
        zoom: 12,
        attributionControl: true
      });
      
      console.log('✅ Map instance created');

      // Add navigation control
      map.current.addControl(new maplibregl.NavigationControl(), 'top-right');
      
      // Add fullscreen control
      map.current.addControl(new maplibregl.FullscreenControl());
      
      console.log('⏳ Waiting for map load event...');

      // Load event handler
      const handleLoad = () => {
        console.log('✅ Map loaded successfully!');
        setMapReady(true);
      };

      const handleStyleLoad = () => {
        console.log('✅ Map style loaded!');
        // Force a resize to ensure tiles render
        map.current.resize();
      };
      
      map.current.on('load', handleLoad);
      map.current.on('style.load', handleStyleLoad);
      
      // Fallback: Force map ready after 1 second if load event doesn't fire
      timeoutRef.current = setTimeout(() => {
        console.log('⚠️ Load event timeout - forcing map ready and resizing');
        map.current.resize();
        setMapReady(true);
      }, 1000);

      map.current.on('error', (e) => {
        console.error('❌ Map error:', e);
      });
    } catch (error) {
      console.error('❌ Error initializing map:', error);
      setError('Failed to initialize map: ' + error.message);
    }

    return () => {
      // Cleanup on unmount
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, []);

  // Draw routes when they're available and map is ready
  useEffect(() => {
    console.log('🔄 useEffect triggered:', { mapReady, hasRoutes: routes.length > 0, hasCoords: !!(sourceCoords && destCoords) });
    
    if (map.current && routes.length > 0 && sourceCoords && destCoords) {
      console.log('✅ Conditions met, attempting to draw routes immediately');
      try {
        drawRoutes(map.current, routes);
        addMarkers(map.current, sourceCoords, destCoords);
      } catch (error) {
        console.error('❌ Error drawing routes:', error);
      }
    }
  }, [routes, sourceCoords, destCoords]);

  // Handle route search
  const handleSearch = async (source, destination) => {
    setIsLoading(true);
    setError(null);
    setSelectedRoute(null);

    try {
      // Geocode addresses to get coordinates
      let srcCoords, destCoords;

      // Try to parse as coordinates first
      const srcParts = source.split(',').map(s => Number(s.trim()));
      const destParts = destination.split(',').map(s => Number(s.trim()));

      if (srcParts.length === 2 && !isNaN(srcParts[0]) && !isNaN(srcParts[1])) {
        srcCoords = srcParts;
      } else {
        srcCoords = await geocodeAddress(source);
        if (!srcCoords) {
          throw new Error(`Could not find location: ${source}`);
        }
      }

      if (destParts.length === 2 && !isNaN(destParts[0]) && !isNaN(destParts[1])) {
        destCoords = destParts;
      } else {
        destCoords = await geocodeAddress(destination);
        if (!destCoords) {
          throw new Error(`Could not find location: ${destination}`);
        }
      }

      setSourceCoords(srcCoords);
      setDestCoords(destCoords);

      // Fetch routes
      const fetchedRoutes = await fetchRoutes(source, destination);
      
      if (fetchedRoutes.length === 0) {
        throw new Error('No routes found. Check your locations and try again.');
      }

      setRoutes(fetchedRoutes);
    } catch (error) {
      console.error('Error during search:', error);
      setError(error.message);
      setRoutes([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle route hover
  const handleRouteHover = (routeId) => {
    setSelectedRoute(routeId);
  };

  return (
    <div className="app-container">
      <div className="sidebar">
        <RouteInput onSearch={handleSearch} isLoading={isLoading} />
        {error && <div className="error-message">{error}</div>}
        <RouteDisplay 
          routes={routes} 
          onRouteHover={handleRouteHover}
          selectedRoute={selectedRoute}
        />
      </div>
      <div className="map-wrapper">
        <div ref={mapContainer} className="map-container" />
      </div>
    </div>
  );
};

export default MapContainer;
