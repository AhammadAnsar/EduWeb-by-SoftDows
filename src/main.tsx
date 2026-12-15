// Ensure window.fetch has both getter and setter for third-party extensions/interceptors
(function ensureWritableFetch() {
  try {
    const origFetch = window.fetch;
    if (origFetch) {
      let activeFetch = origFetch.bind(window);
      const desc: PropertyDescriptor = {
        get() {
          return activeFetch;
        },
        set(v) {
          activeFetch = v;
        },
        configurable: true,
        enumerable: true
      };
      try {
        Object.defineProperty(window, 'fetch', desc);
      } catch {}
      try {
        Object.defineProperty(Window.prototype, 'fetch', desc);
      } catch {}
    }
  } catch {}
})();

import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .getRegistrations()
    .then((registrations) => {
      for (const reg of registrations) {
        reg.unregister();
      }
    })
    .catch(() => {});
  if ('caches' in window) {
    caches
      .keys()
      .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
      .catch(() => {});
  }
}

createRoot(document.getElementById('root')!).render(<App />);

