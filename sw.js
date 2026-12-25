// Сонячна система 2.0 — офлайн-кеш.
// Сторінка береться з мережі (щоб оновлення з GitHub Pages приходили одразу), а коли мережі немає — з кешу.
// Текстури й дані — з кешу. Відсутній файл ніколи не підмінюється сторінкою index.html.
const PREFIX = 'sonyachna-';
const CACHE = 'sonyachna-v2-1a2ac1e7dbe';
const FILES = ['./', 'apple-touch-icon-v2.png', 'callisto.jpg', 'charon.jpg', 'deimos.jpg', 'earth_data.jpg', 'earth_day.jpg', 'earth_night.jpg', 'europa.jpg', 'ganymede.jpg', 'icon-v2-192.png', 'icon-v2-512.png', 'icon-v2-maskable.png', 'index.html', 'io.jpg', 'jupiter.jpg', 'jupiter_4k.jpg', 'manifest.webmanifest', 'mars.jpg', 'mars_normal.jpg', 'mercury.jpg', 'mercury_normal.jpg', 'milkyway.jpg', 'moon.jpg', 'moon_normal.jpg', 'neptune.jpg', 'phobos.jpg', 'pluto.jpg', 'saturn.jpg', 'saturn_4k.jpg', 'saturn_ring.png', 'splash-earth.webp', 'stars.json', 'sun.jpg', 'tour-asteroids.webp', 'tour-earth.webp', 'tour-europa.webp', 'tour-home.webp', 'tour-jupiter.webp', 'tour-mars.webp', 'tour-moon.webp', 'tour-neptune.webp', 'tour-saturn.webp', 'tour-sun.webp', 'triton.jpg', 'uranus.jpg', 'venus.jpg'];
self.addEventListener('install', (e) => {
  // file by file and past the HTTP cache: one missing file must not stop the rest
  e.waitUntil(caches.open(CACHE)
    .then((c) => Promise.all(FILES.map((f) => fetch(new Request(f, { cache: 'reload' })).then((r) => (r.ok ? c.put(f, r) : null)).catch(() => null))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  // only this app's old caches: other apps on the same GitHub Pages domain keep theirs
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.searchParams.has('check')) return;
  const page = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
  if (page) {
    // revalidate with GitHub Pages every time, so a new upload shows up at the next start
    const net = fetch(url.href, { cache: 'no-cache', credentials: 'same-origin' }).then((r) => (r.redirected ? fetch(req) : r));
    e.respondWith(net.then((r) => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put('index.html', copy)); }
      return r;
    }).catch(() => caches.match('index.html').then((hit) => hit || caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return r;                                   // 404 stays a 404
  }).catch(() => new Response('', { status: 504, statusText: 'Offline' }))));
});
