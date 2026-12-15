const EDUSITE_CACHE_PREFIX = 'edusite-studio-';
const CURRENT_CACHE_NAME = 'edusite-studio-shell-v2';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) => key.startsWith(EDUSITE_CACHE_PREFIX) && key !== CURRENT_CACHE_NAME
            )
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

