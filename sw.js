// Service worker : rend l'application installable et garde l'interface
// disponible si le réseau coupe. Les données viennent toujours de Supabase.
// Réseau d'abord, pour que chaque mise à jour arrive tout de suite.
// À chaque publication : changer CACHE et les ?v= (ici et dans index.html).
const CACHE = 'restos-v3';
const FILES = [
  './',
  'index.html',
  'styles.css?v=3',
  'app.js?v=3',
  'config.js?v=3',
  'manifest.webmanifest',
  'icons/logo.svg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('index.html')))
  );
});
