import React, { useState } from 'react';
import { ROUTE_COLORS } from '../utils/constants.js';
import { getHazardsByRoute } from '../services/hazardService';
import { calculateRouteRisk } from '../services/riskEngine';
import ReportHazard from './ReportHazard';

const RouteDisplay = ({ routes, onRouteHover, selectedRoute }) => {

  const [refresh, setRefresh] = useState(false);
  const [activeRoute, setActiveRoute] = useState(null); // controls popup

  // Auto time detection
  const currentHour = new Date().getHours();
  const currentTime =
    currentHour >= 18 || currentHour <= 5 ? "night" : "day";

  if (routes.length === 0) {
    return (
      <div className="route-display-container empty">
        <p>Enter source and destination to see available routes</p>
      </div>
    );
  }

  // Pre-calc risks
  const routesWithRisk = routes.map(route => {
    const hazards = getHazardsByRoute(route.route_id);
    const risk = calculateRouteRisk(hazards, currentTime);

    return { ...route, hazards, risk };
  });

  // IMPORTANT: copy before sort to avoid mutating original
  const sortedRoutes = [...routesWithRisk].sort((a, b) => a.risk - b.risk);

  const getRiskLabel = (risk) => {
    if (risk <= 4) return { text: "Low Risk", className: "risk-low" };
    if (risk <= 10) return { text: "Moderate Risk", className: "risk-medium" };
    return { text: "High Risk", className: "risk-high" };
  };

  return (
    <div className="route-display-container">
      <h2>Available Routes ({routes.length})</h2>

      <div className="routes-list">
        {sortedRoutes.map((route, index) => {

          const { hazards, risk } = route;
          const isSafest = index === 0;
          const riskInfo = getRiskLabel(risk);

          return (
            <div
              key={route.route_id}
              className={`route-card ${selectedRoute === route.route_id ? 'selected' : ''}`}
              onMouseEnter={() => onRouteHover(route.route_id)}
              onMouseLeave={() => onRouteHover(null)}
              style={{
                borderLeftColor: ROUTE_COLORS[index % ROUTE_COLORS.length]
              }}
            >
              {/* Header */}
              <div className="route-header">
                <h3>
                  {route.name || `Route ${index + 1}`}
                  {isSafest && (
                    <span className="safest-badge">
                      🏆 Safest Recommended
                    </span>
                  )}
                </h3>

                <div
                  className="route-color-indicator"
                  style={{
                    backgroundColor: ROUTE_COLORS[index % ROUTE_COLORS.length]
                  }}
                />
              </div>

              <p className="route-description">{route.description}</p>

              {/* Route Stats */}
              <div className="route-details">
                <div className="route-stat">
                  <span className="label">Duration</span>
                  <span className="value">{route.duration} min</span>
                </div>
                <div className="route-stat">
                  <span className="label">Distance</span>
                  <span className="value">{route.distance} km</span>
                </div>
              </div>

              {/* Safety Section */}
              <div className="route-safety">
                <div className="risk-line">
                  🛡 <span className="risk-score">{risk}</span>
                  <span className={`risk-label ${riskInfo.className}`}>
                    ({riskInfo.text})
                  </span>
                </div>

                <div className="route-issues">
                  ⚠ {hazards.length} reported issues
                </div>

                {riskInfo.text === "High Risk" && (
                  <div className="risk-warning">
                    ⚠ Multiple safety concerns detected.
                  </div>
                )}

              </div>

              {/* Clean Report Button */}
              <button
                className="report-btn"
                onClick={() => setActiveRoute(route.route_id)}
              >
                Report Issue
              </button>

            </div>
          );
        })}
      </div>

      {/* Popup Modal */}
      {activeRoute && (
        <ReportHazard
          routeId={activeRoute}
          onClose={() => setActiveRoute(null)}
          onReported={() => {
            setRefresh(!refresh);
            setActiveRoute(null);
          }}
        />
      )}
    </div>
  );
};

export default RouteDisplay;



