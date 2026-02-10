import React from 'react';
import { ROUTE_COLORS } from '../utils/constants.js';

/**
 * RouteDisplay Component
 * Shows all available routes with details
 */
const RouteDisplay = ({ routes, onRouteHover, selectedRoute }) => {
  if (routes.length === 0) {
    return (
      <div className="route-display-container empty">
        <p>Enter source and destination to see available routes</p>
      </div>
    );
  }

  return (
    <div className="route-display-container">
      <h2>Available Routes ({routes.length})</h2>
      <div className="routes-list">
        {routes.map((route, index) => (
          <div 
            key={route.route_id}
            className={`route-card ${selectedRoute === route.route_id ? 'selected' : ''}`}
            onMouseEnter={() => onRouteHover(route.route_id)}
            onMouseLeave={() => onRouteHover(null)}
            style={{
              borderLeftColor: ROUTE_COLORS[index % ROUTE_COLORS.length]
            }}
          >
            <div className="route-header">
              <h3>{route.name || `Route ${index + 1}`}</h3>
              <div 
                className="route-color-indicator"
                style={{
                  backgroundColor: ROUTE_COLORS[index % ROUTE_COLORS.length]
                }}
              />
            </div>
            <p className="route-description">{route.description}</p>
            <div className="route-details">
              <div className="route-stat">
                <span className="label">Duration</span>
                <span className="value">{route.duration} min</span>
              </div>
              <div className="route-stat">
                <span className="label">Distance</span>
                <span className="value">{route.distance} km</span>
              </div>
              <div className="route-stat">
                <span className="label">Route ID</span>
                <span className="value route-id">{route.route_id}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RouteDisplay;
