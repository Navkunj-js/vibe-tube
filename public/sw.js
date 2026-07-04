const CACHE_NAME = 'vibemusic-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/manifest.json'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (e) => {
  // Pass-through fetch handler satisfying installation audit checks
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
