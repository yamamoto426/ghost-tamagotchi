const CACHE_NAME = 'monster-co-v8-1';
const ASSETS = ['./', './index.html', './src/css/style.css?v=8.1', './src/js/data.js?v=8.1', './src/js/sprites.js?v=8.1', './src/js/rooms.js?v=8.1', './src/js/accessories.js?v=8.1', './src/js/games.js?v=8.1', './src/js/app.js?v=8.1', './src/js/extras.js?v=8.1', './manifest.json'];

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
