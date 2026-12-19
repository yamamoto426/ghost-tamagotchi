const CACHE_NAME = 'monster-co-v7-0';
const ASSETS = ['./', './index.html', './src/css/style.css?v=7.0', './src/js/data.js?v=7.0', './src/js/sprites.js?v=7.0', './src/js/rooms.js?v=7.0', './src/js/app.js?v=7.0', './src/js/extras.js?v=7.0', './manifest.json'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)).catch(() => {}));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
