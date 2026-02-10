import React, { useState } from 'react';

/**
 * RouteInput Component
 * Allows user to enter source and destination locations
 */
const RouteInput = ({ onSearch, isLoading }) => {
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (source.trim() && destination.trim()) {
      onSearch(source, destination);
    }
  };

  return (
    <div className="route-input-container">
      <h1>Route Review & Suggestion MVP</h1>
      <form onSubmit={handleSubmit} className="route-form">
        <div className="form-group">
          <label htmlFor="source">From (Source)</label>
          <input
            id="source"
            type="text"
            placeholder="Enter source location"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            disabled={isLoading}
            className="form-input"
          />
        </div>
        <div className="form-group">
          <label htmlFor="destination">To (Destination)</label>
          <input
            id="destination"
            type="text"
            placeholder="Enter destination location"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            disabled={isLoading}
            className="form-input"
          />
        </div>
        <button 
          type="submit" 
          disabled={isLoading || !source.trim() || !destination.trim()}
          className="search-btn"
        >
          {isLoading ? 'Finding Routes...' : 'Find Routes'}
        </button>
      </form>
    </div>
  );
};

export default RouteInput;
