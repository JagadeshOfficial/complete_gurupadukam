// Production API Interceptor (CORS-Bypassing Direct Render Bridge)
(function() {
  const originalFetch = window.fetch;
  window.fetch = async function(url, options) {
    let requestUrl = '';
    if (typeof url === 'string') {
      requestUrl = url;
    } else if (url && typeof url === 'object' && 'url' in url) {
      requestUrl = url.url;
    }

    if (requestUrl.startsWith('/api') && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      const remoteBackendUrl = import.meta.env.VITE_API_URL || 'https://gurupadukam-com-backend.vercel.app';
      const targetUrl = remoteBackendUrl + requestUrl;
      if (typeof url === 'string') {
        return originalFetch(targetUrl, options);
      } else {
        const newRequest = new Request(targetUrl, options || url);
        return originalFetch(newRequest);
      }
    }
    return originalFetch.apply(this, arguments);
  };
})();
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
