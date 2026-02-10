import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import { MAPBOX_TOKEN } from '../utils/constants.js';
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
  const [routes, setRoutes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [sourceCoords, setSourceCoords] = useState(null);
  const [destCoords, setDestCoords] = useState(null);
  const [error, setError] = useState(null);

  // Initialize map on component mount
  useEffect(() => {
    if (map.current) return; // Initialize map only once

    if (!mapContainer.current) return;

    try {
      mapboxgl.accessToken = MAPBOX_TOKEN;
      
      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/mapbox/streets-v12',
        center: [-74.006, 40.7128], // NYC
        zoom: 12
      });

      // Add navigation control
      map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

      map.current.on('load', () => {
        console.log('Map loaded successfully!');
      });

      map.current.on('error', (e) => {
        console.error('Map error:', e);
      });
    } catch (error) {
      console.error('Error initializing map:', error);
      setError('Failed to initialize map. Check your Mapbox token.');
    }

    return () => {
      // Cleanup on unmount
      if (map.current) map.current.remove();
    };
  }, []);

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
        srcCoords = await geocodeAddress(source, MAPBOX_TOKEN);
        if (!srcCoords) {
          throw new Error(`Could not find location: ${source}`);
        }
      }

      if (destParts.length === 2 && !isNaN(destParts[0]) && !isNaN(destParts[1])) {
        destCoords = destParts;
      } else {
        destCoords = await geocodeAddress(destination, MAPBOX_TOKEN);
        if (!destCoords) {
          throw new Error(`Could not find location: ${destination}`);
        }
      }

      setSourceCoords(srcCoords);
      setDestCoords(destCoords);

      // Fetch routes
      const fetchedRoutes = await fetchRoutes(source, destination, MAPBOX_TOKEN);
      
      if (fetchedRoutes.length === 0) {
        throw new Error('No routes found. Check your locations and try again.');
      }

      setRoutes(fetchedRoutes);

      // Draw on map if ready
      if (map.current && map.current.loaded()) {
        drawRoutes(map.current, fetchedRoutes);
        addMarkers(map.current, srcCoords, destCoords);
      }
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
