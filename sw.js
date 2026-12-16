// Офлайн-кеш: усі файли застосунку зберігаються після першого відкриття
const CACHE = 'sonyachna-1a28027a000';
const FILES = ['./', 'apple-touch-icon.png', 'callisto.jpg', 'charon.jpg', 'deimos.jpg', 'earth_data.jpg', 'earth_day.jpg', 'earth_night.jpg', 'europa.jpg', 'ganymede.jpg', 'icon-192.png', 'icon-512.png', 'index.html', 'io.jpg', 'jupiter.jpg', 'jupiter_4k.jpg', 'manifest.webmanifest', 'mars.jpg', 'mars_normal.jpg', 'mercury.jpg', 'mercury_normal.jpg', 'milkyway.jpg', 'moon.jpg', 'moon_normal.jpg', 'neptune.jpg', 'phobos.jpg', 'pluto.jpg', 'saturn.jpg', 'saturn_4k.jpg', 'saturn_ring.png', 'stars.json', 'sun.jpg', 'triton.jpg', 'uranus.jpg', 'venus.jpg'];
self.addEventListener('install', (e) => {
  // file by file: one missing file must not stop the rest from being saved for offline use
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map((f) => c.add(f).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).searchParams.has('check')) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((resp) => {
    if (resp.ok && new URL(e.request.url).origin === self.location.origin) {
      const copy = resp.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy));
    }
    return resp;
  }).catch(() => caches.match('index.html'))));
});
