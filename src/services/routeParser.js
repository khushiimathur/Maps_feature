/**
 * Parses raw route data from OSRM API into structured format
 * @param {Array} routes - Array of route objects from OSRM API
 * @param {string} source - Source location name
 * @param {string} destination - Destination location name
 * @returns {Array} Structured routes with required format
 */
export const parseRoutes = (routes, source = 'Source', destination = 'Destination') => {
  console.log('Raw routes from API:', routes);
  
  return routes.map((route, index) => {
    // Handle both OSRM format (geometry.coordinates) and fallback
    const coordinates = route.geometry?.coordinates || route.polyline || [];
    
    const parsedRoute = {
      route_id: `route_${index + 1}_${Date.now()}`,
      polyline: coordinates,
      duration: Math.round(route.duration / 60), // Convert to minutes
      distance: Math.round(route.distance / 1000 * 10) / 10, // Convert to km
      name: index === 0 ? 'Fastest Route' : `Route ${index + 1}`,
      description: getRouteDescription(index, route),
      legs: route.legs,
      waypoints: route.waypoints,
      source,
      destination
    };
    
    console.log(`Route ${index}:`, parsedRoute);
    return parsedRoute;
  });
};

/**
 * Generate descriptive text for a route based on its properties
 * @param {number} index - Route index
 * @param {Object} route - Route object from API
 * @returns {string} Description text
 */
const getRouteDescription = (index, route) => {
  const descriptions = [
    'Fastest route with minimal traffic',
    'Scenic alternative route',
    'Less congested bypass route'
  ];
  return descriptions[index] || `Alternative route option ${index + 1}`;
};

/**
 * Dummy routes for frontend-only testing
 * @param {string} source - Source location string
 * @param {string} destination - Destination location string
 * @returns {Array} Array of dummy routes
 */
export const generateDummyRoutes = (source, destination) => {
  // Base coordinates (NYC example)
  const sourceCoords = [-74.006, 40.7128];
  const destCoords = [-73.935, 40.7614];
  
  const routes = [
    {
      route_id: `route_1_${Date.now()}`,
      polyline: [
        sourceCoords,
        [-74.004, 40.715],
        [-73.98, 40.74],
        [-73.96, 40.755],
        destCoords
      ],
      duration: 28,
      distance: 8.5,
      name: 'Fastest Route',
      description: 'Via FDR Drive - Fastest route with minimal traffic',
      source,
      destination
    },
    {
      route_id: `route_2_${Date.now()}`,
      polyline: [
        sourceCoords,
        [-74.008, 40.72],
        [-74.0, 40.745],
        [-73.985, 40.76],
        destCoords
      ],
      duration: 34,
      distance: 9.2,
      name: 'Scenic Route',
      description: 'Via Manhattan streets - Scenic alternative route',
      source,
      destination
    },
    {
      route_id: `route_3_${Date.now()}`,
      polyline: [
        sourceCoords,
        [-74.01, 40.7],
        [-74.002, 40.735],
        [-73.99, 40.77],
        destCoords
      ],
      duration: 32,
      distance: 8.9,
      name: 'Alternative Route',
      description: 'Via West Side - Less congested bypass route',
      source,
      destination
    }
  ];
  
  return routes;
};
