// Maplibre GL Configuration (No API key needed - uses free APIs)

// Map defaults
export const DEFAULT_CENTER = [-74.006, 40.7128]; // NYC
export const DEFAULT_ZOOM = 12;

// Dummy route colors
export const ROUTE_COLORS = [
  '#FF6B6B', // Red
  '#4ECDC4', // Teal
  '#45B7D1'  // Blue
];

// Free API endpoints
export const MAPLIBRE_API = {
  GEOCODING: 'https://nominatim.openstreetmap.org/search',
  ROUTING: 'https://router.project-osrm.org/route/v1/driving'
};

// Maplibre style - using OpenStreetMap tiles
export const MAPLIBRE_STYLE = {
  version: 8,
  sources: {
    'osm': {
      type: 'raster',
      url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      tileSize: 256
    }
  },
  layers: [
    {
      id: 'osm',
      type: 'raster',
      source: 'osm'
    }
  ]
};

// API options
export const DIRECTIONS_API = {
  ALTERNATIVES: true,
  STEPS: true,
  GEOMETRIES: 'geojson',
  OVERVIEW: 'full'
};
