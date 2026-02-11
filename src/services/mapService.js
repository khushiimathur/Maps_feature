import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { DEFAULT_CENTER, DEFAULT_ZOOM, ROUTE_COLORS, MAPLIBRE_API, MAPLIBRE_STYLE, DIRECTIONS_API } from '../utils/constants.js';
import { parseRoutes, generateDummyRoutes } from './routeParser.js';

/**
 * Initialize Maplibre GL map
 * @param {string} containerRef - Container element for map
 * @returns {maplibregl.Map} Maplibre GL map instance
 */
export const initializeMap = (containerRef) => {
  const map = new maplibregl.Map({
    container: containerRef,
    style: MAPLIBRE_STYLE,
    center: DEFAULT_CENTER,
    zoom: DEFAULT_ZOOM
  });
  
  return map;
};

/**
 * Geocode address string to coordinates using Nominatim (OpenStreetMap)
 * @param {string} address - Address or location name
 * @returns {Promise<Array>} [lng, lat] coordinates
 */
export const geocodeAddress = async (address) => {
  try {
    const response = await fetch(
      `${MAPLIBRE_API.GEOCODING}?q=${encodeURIComponent(address)}&format=json&limit=1`
    );
    const data = await response.json();
    
    if (!data || data.length === 0) {
      throw new Error(`Address not found: ${address}`);
    }
    
    return [parseFloat(data[0].lon), parseFloat(data[0].lat)];
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
};

/**
 * Fetch routes between source and destination using OSRM (Open Source Routing Machine)
 * @param {string} source - Source location (address or coordinates)
 * @param {string} destination - Destination location (address or coordinates)
 * @returns {Promise<Array>} Array of routes
 */
export const fetchRoutes = async (source, destination) => {
  try {
    // Geocode source and destination
    let sourceCoords = source.split(',').map(Number);
    let destCoords = destination.split(',').map(Number);
    
    if (isNaN(sourceCoords[0])) {
      sourceCoords = await geocodeAddress(source);
      if (!sourceCoords) throw new Error(`Could not geocode source: ${source}`);
    }
    
    if (isNaN(destCoords[0])) {
      destCoords = await geocodeAddress(destination);
      if (!destCoords) throw new Error(`Could not geocode destination: ${destination}`);
    }

    // Fetch directions from OSRM
    const query = `${sourceCoords.join(',')};${destCoords.join(',')}`;
    const params = new URLSearchParams({
      alternatives: 'true',
      steps: 'true',
      geometries: 'geojson',
      overview: 'full'
    });

    const response = await fetch(
      `${MAPLIBRE_API.ROUTING}/${query}?${params.toString()}`
    );
    const data = await response.json();

    if (data.code !== 'Ok') {
      throw new Error(`Routing error: ${data.code} - ${data.message}`);
    }

    return parseRoutes(data.routes, source, destination);
  } catch (error) {
    console.error('Error fetching routes:', error);
    // Fallback to dummy routes on error
    return generateDummyRoutes(source, destination);
  }
};

/**
 * Draw routes on map with polylines
 * @param {mapboxgl.Map} map - Mapbox map instance
 * @param {Array} routes - Array of route objects
 */
export const drawRoutes = (map, routes) => {
  console.log('🗺️ Drawing routes on map:', routes);
  console.log('Map loaded:', map.loaded());
  console.log('Style loaded:', map.isStyleLoaded());
  
  try {
    // Remove existing route layers
    routes.forEach((route) => {
      const layerId = `route-layer-${route.route_id}`;
      const sourceId = `route-source-${route.route_id}`;
      
      try {
        if (map.getLayer(layerId)) {
          map.removeLayer(layerId);
          console.log(`Removed layer: ${layerId}`);
        }
      } catch (e) {
        console.log(`Layer doesn't exist yet: ${layerId}`);
      }
      
      try {
        if (map.getSource(sourceId)) {
          map.removeSource(sourceId);
          console.log(`Removed source: ${sourceId}`);
        }
      } catch (e) {
        console.log(`Source doesn't exist yet: ${sourceId}`);
      }
    });
    
    // Add new routes
    routes.forEach((route, index) => {
      const sourceId = `route-source-${route.route_id}`;
      const layerId = `route-layer-${route.route_id}`;
      
      console.log(`Adding route ${index} with ${route.polyline.length} coordinates`);
      
      try {
        // Add source
        map.addSource(sourceId, {
          type: 'geojson',
          data: {
            type: 'Feature',
            geometry: {
              type: 'LineString',
              coordinates: route.polyline
            }
          }
        });
        console.log(`✅ Source added: ${sourceId}`);
        
        // Add line layer
        map.addLayer({
          id: layerId,
          type: 'line',
          source: sourceId,
          paint: {
            'line-color': ROUTE_COLORS[index % ROUTE_COLORS.length],
            'line-width': index === 0 ? 3 : 2,
            'line-opacity': index === 0 ? 0.8 : 0.6
          }
        });
        console.log(`✅ Layer added: ${layerId}`);
        
        // Add hover effects
        map.on('mouseenter', layerId, () => {
          map.setPaintProperty(layerId, 'line-width', 4);
          map.setPaintProperty(layerId, 'line-opacity', 0.9);
        });
        
        map.on('mouseleave', layerId, () => {
          map.setPaintProperty(layerId, 'line-width', index === 0 ? 3 : 2);
          map.setPaintProperty(layerId, 'line-opacity', index === 0 ? 0.8 : 0.6);
        });
      } catch (err) {
        console.error(`❌ Error adding route ${index}:`, err);
      }
    });
    
    // Fit bounds to show all routes
    if (routes.length > 0) {
      console.log('Fitting map bounds to routes...');
      fitMapToRoutes(map, routes);
    }
  } catch (err) {
    console.error('❌ Error in drawRoutes:', err);
  }
};

/**
 * Fit map view to all routes
 * @param {maplibregl.Map} map - Maplibre GL map instance
 * @param {Array} routes - Array of routes
 */
export const fitMapToRoutes = (map, routes) => {
  const coordinates = [];
  routes.forEach(route => {
    coordinates.push(...route.polyline);
  });
  
  if (coordinates.length > 0) {
    const bounds = coordinates.reduce((bounds, coord) => {
      return bounds.extend(coord);
    }, new maplibregl.LngLatBounds(coordinates[0], coordinates[0]));
    
    map.fitBounds(bounds, { padding: 50 });
  }
};

/**
 * Add markers for source and destination
 * @param {maplibregl.Map} map - Maplibre GL map instance
 * @param {Array} sourceCoords - [lng, lat]
 * @param {Array} destCoords - [lng, lat]
 */
export const addMarkers = (map, sourceCoords, destCoords) => {
  // Remove existing markers
  document.querySelectorAll('.maplibregl-marker').forEach(el => el.remove());
  
  // Add source marker
  const sourceMarker = document.createElement('div');
  sourceMarker.className = 'marker source-marker';
  sourceMarker.textContent = 'A';
  new maplibregl.Marker(sourceMarker)
    .setLngLat(sourceCoords)
    .addTo(map);
  
  // Add destination marker
  const destMarker = document.createElement('div');
  destMarker.className = 'marker dest-marker';
  destMarker.textContent = 'B';
  new maplibregl.Marker(destMarker)
    .setLngLat(destCoords)
    .addTo(map);
};
