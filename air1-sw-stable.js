/* CA Final AIR-1 Command Study OS — GitHub Pages install-ready stable service worker */
const AIR1_CACHE = 'air1-github-pwa-cache-github-pwa-ca-shield-20260616-v1';
const AIR1_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './manifest.webmanifest',
  './favicon.ico',
  './favicon-32.png',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png'
];
self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(AIR1_CACHE).then(cache => cache.addAll(AIR1_ASSETS.map(url => new Request(url, {cache: 'reload'})))).catch(() => null)
  );
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map(key => key === AIR1_CACHE ? null : caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req, {cache: 'no-store'});
        const cache = await caches.open(AIR1_CACHE);
        cache.put('./index.html', fresh.clone()).catch(() => null);
        return fresh;
      } catch (e) {
        return (await caches.match('./index.html')) || Response.error();
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const cached = await caches.match(req);
    const fetchPromise = fetch(req).then(res => {
      if (res && res.ok) caches.open(AIR1_CACHE).then(cache => cache.put(req, res.clone())).catch(() => null);
      return res;
    }).catch(() => cached);
    return cached || fetchPromise;
  })());
});
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(clients.matchAll({type:'window', includeUncontrolled:true}).then(list => {
    for (const client of list) { if ('focus' in client) return client.focus(); }
    if (clients.openWindow) return clients.openWindow('./index.html');
  }));
});
