// Cache do app para abrir sem internet (mapa e busca de endereços precisam de internet).
const CACHE = 'rotadf-v3';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg', './apple-touch-icon.png',
  './vendor/leaflet.css', './vendor/leaflet.js', './vendor/maplibre-gl.css', './vendor/maplibre-gl.js', './vendor/leaflet-maplibre-gl.js', './vendor/zxing.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isShell = url.origin === self.location.origin || url.hostname === 'unpkg.com';
  if (!isShell) return; // APIs e mapa: direto na rede
  // Rede primeiro (pega atualizações), cache se estiver offline
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, {ignoreSearch: true}).then(r => r || caches.match('./index.html')))
  );
});
