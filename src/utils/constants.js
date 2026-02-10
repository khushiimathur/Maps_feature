// Mapbox API Configuration
// IMPORTANT: Replace with your actual Mapbox token from https://account.mapbox.com/tokens/
export const MAPBOX_TOKEN = process.env.VITE_MAPBOX_TOKEN || 'pk_test_YOUR_TOKEN_HERE';

// Map defaults
export const DEFAULT_CENTER = [-74.006, 40.7128]; // NYC
export const DEFAULT_ZOOM = 12;

// Dummy route colors
export const ROUTE_COLORS = [
  '#FF6B6B', // Red
  '#4ECDC4', // Teal
  '#45B7D1'  // Blue
];

// Mapbox API endpoints
export const MAPBOX_API = {
  DIRECTIONS: 'https://api.mapbox.com/directions/v5/mapbox/driving',
  GEOCODING: 'https://api.mapbox.com/geocoding/v5/mapbox.places'
};

// API options
export const DIRECTIONS_API = {
  ALTERNATIVES: true,
  STEPS: true,
  GEOMETRIES: 'geojson',
  OVERVIEW: 'full'
};
