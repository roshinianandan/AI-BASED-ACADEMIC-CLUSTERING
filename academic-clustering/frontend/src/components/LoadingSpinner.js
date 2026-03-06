import React from 'react';

const LoadingSpinner = ({ message = 'Loading...' }) => (
  <div className="loading-container">
    <div className="spinner-brand"></div>
    <p style={{ color: '#6b7280', fontSize: '0.9rem', margin: 0 }}>{message}</p>
  </div>
);

export default LoadingSpinner;
