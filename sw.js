const CACHE_NAME = 'paintplan-v67';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './supabase-config.js',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './vendor/tailwind.min.css?v=67',
  './vendor/lucide.min.js',
  './vendor/supabase-2.121.0.min.js',
  './vendor/fonts/inter-v21-latin.woff2',
  './vendor/fonts/inter-v21-latin-ext.woff2',
  './data/diagrams.json',
  './data/drills.json',
  './data/games.json',
  './data/athletic_workouts.json',
  './data/solo_drills.json'
];

const CDN_ASSETS = [];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(CORE_ASSETS);
      await Promise.allSettled(
        CDN_ASSETS.map(async (url) => {
          try {
            const req = new Request(url, { mode: 'no-cors' });
            const res = await fetch(req);
            if (res && (res.ok || res.type === 'opaque')) {
              await cache.put(url, res);
            }
          } catch (e) {
            // Skip unreachable external CDN during offline install
          }
        })
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Never cache live Supabase Auth / REST / Realtime requests
  if (url.hostname.endsWith('.supabase.co')) return;
  // Only handle http(s)
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Network-first for HTML page navigations so deploys update immediately while staying offline-safe
  const isHtmlNav = req.mode === 'navigate' || (url.origin === self.location.origin && (url.pathname === '/' || url.pathname.endsWith('/index.html')));
  if (isHtmlNav) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Match the full URL so a bumped ?v= fetches the new file; ignore the query only as an offline fallback
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          if (res && (res.status === 200 || res.type === 'opaque')) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(async () => {
          const fallback = url.origin === self.location.origin && await caches.match(req, { ignoreSearch: true });
          return fallback || new Response('Offline', { status: 503, statusText: 'Offline' });
        });
    })
  );
});
