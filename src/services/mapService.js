import { MAPBOX_TOKEN, DEFAULT_CENTER, DEFAULT_ZOOM, ROUTE_COLORS, MAPBOX_API, DIRECTIONS_API } from '../utils/constants.js';
import { parseRoutes, generateDummyRoutes } from './routeParser.js';

/**
 * Initialize Mapbox map
 * @param {string} containerRef - Container element for map
 * @returns {mapboxgl.Map} Mapbox map instance
 */
export const initializeMap = (containerRef) => {
  mapboxgl.accessToken = MAPBOX_TOKEN;
  
  const map = new mapboxgl.Map({
    container: containerRef,
    style: 'mapbox://styles/mapbox/streets-v12',
    center: DEFAULT_CENTER,
    zoom: DEFAULT_ZOOM
  });
  
  return map;
};

/**
 * Geocode address string to coordinates
 * @param {string} address - Address or location name
 * @param {string} token - Mapbox API token
 * @returns {Promise<Array>} [lng, lat] coordinates
 */
export const geocodeAddress = async (address, token = MAPBOX_TOKEN) => {
  try {
    const response = await fetch(
      `${MAPBOX_API.GEOCODING}/${encodeURIComponent(address)}.json?access_token=${token}`
    );
    const data = await response.json();
    
    if (!data.features || data.features.length === 0) {
      throw new Error(`Address not found: ${address}`);
    }
    
    return data.features[0].geometry.coordinates;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
};

/**
 * Fetch routes between source and destination
 * Uses Mapbox Directions API for real routes
 * @param {string} source - Source location (address or coordinates)
 * @param {string} destination - Destination location (address or coordinates)
 * @param {string} token - Mapbox API token
 * @returns {Promise<Array>} Array of routes
 */
export const fetchRoutes = async (source, destination, token = MAPBOX_TOKEN) => {
  try {
    // Check if token is playground token
    if (token === 'pk_test_YOUR_TOKEN_HERE' || token.includes('DUMMY')) {
      console.warn('Using dummy routes - add real Mapbox token for live routes');
      return generateDummyRoutes(source, destination);
    }

    // Geocode source and destination
    let sourceCoords = source.split(',').map(Number);
    let destCoords = destination.split(',').map(Number);
    
    if (isNaN(sourceCoords[0])) {
      sourceCoords = await geocodeAddress(source, token);
      if (!sourceCoords) throw new Error(`Could not geocode source: ${source}`);
    }
    
    if (isNaN(destCoords[0])) {
      destCoords = await geocodeAddress(destination, token);
      if (!destCoords) throw new Error(`Could not geocode destination: ${destination}`);
    }

    // Fetch directions
    const query = `${sourceCoords.join(',')};${destCoords.join(',')}`;
    const params = new URLSearchParams({
      alternatives: DIRECTIONS_API.ALTERNATIVES,
      steps: DIRECTIONS_API.STEPS,
      geometries: DIRECTIONS_API.GEOMETRIES,
      overview: DIRECTIONS_API.OVERVIEW,
      access_token: token
    });

    const response = await fetch(
      `${MAPBOX_API.DIRECTIONS}/${query}?${params.toString()}`
    );
    const data = await response.json();

    if (data.code !== 'Ok') {
      throw new Error(`Mapbox API error: ${data.code} - ${data.message}`);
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
  // Remove existing route layers
  routes.forEach((route, index) => {
    const layerId = `route-layer-${route.route_id}`;
    const sourceId = `route-source-${route.route_id}`;
    
    if (map.getLayer(layerId)) {
      map.removeLayer(layerId);
    }
    if (map.getSource(sourceId)) {
      map.removeSource(sourceId);
    }
  });
  
  // Add new routes
  routes.forEach((route, index) => {
    const sourceId = `route-source-${route.route_id}`;
    const layerId = `route-layer-${route.route_id}`;
    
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
    
    // Add hover effects
    map.on('mouseenter', layerId, () => {
      map.setPaintProperty(layerId, 'line-width', 4);
      map.setPaintProperty(layerId, 'line-opacity', 0.9);
    });
    
    map.on('mouseleave', layerId, () => {
      map.setPaintProperty(layerId, 'line-width', index === 0 ? 3 : 2);
      map.setPaintProperty(layerId, 'line-opacity', index === 0 ? 0.8 : 0.6);
    });
  });
  
  // Fit bounds to show all routes
  if (routes.length > 0) {
    fitMapToRoutes(map, routes);
  }
};

/**
 * Fit map view to all routes
 * @param {mapboxgl.Map} map - Mapbox map instance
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
    }, new mapboxgl.LngLatBounds(coordinates[0], coordinates[0]));
    
    map.fitBounds(bounds, { padding: 50 });
  }
};

/**
 * Add markers for source and destination
 * @param {mapboxgl.Map} map - Mapbox map instance
 * @param {Array} sourceCoords - [lng, lat]
 * @param {Array} destCoords - [lng, lat]
 */
export const addMarkers = (map, sourceCoords, destCoords) => {
  // Remove existing markers
  document.querySelectorAll('.mapboxgl-marker').forEach(el => el.remove());
  
  // Add source marker
  const sourceMarker = document.createElement('div');
  sourceMarker.className = 'marker source-marker';
  sourceMarker.textContent = 'A';
  new mapboxgl.Marker(sourceMarker)
    .setLngLat(sourceCoords)
    .addTo(map);
  
  // Add destination marker
  const destMarker = document.createElement('div');
  destMarker.className = 'marker dest-marker';
  destMarker.textContent = 'B';
  new mapboxgl.Marker(destMarker)
    .setLngLat(destCoords)
    .addTo(map);
};
