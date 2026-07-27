const originalFetch = window.fetch;
window.fetch = function (input, init) {
  const apiUrl = import.meta.env.VITE_API_URL || 'https://gurupadukam.com';
  const isVercelDashboard = apiUrl && (apiUrl.includes('vercel.com/projects') || apiUrl.includes('vercel.com/gurupadukam'));
  
  if (!import.meta.env.DEV && apiUrl && !isVercelDashboard && typeof input === 'string' && input.startsWith('/api')) {
    const base = apiUrl.endsWith('/') ? apiUrl.slice(0, -1) : apiUrl;
    return originalFetch(base + input, init);
  }
  return originalFetch(input, init);
};

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
