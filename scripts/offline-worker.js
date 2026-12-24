const scope = self.registration.scope;
const prefix = `robot-rescue:${scope}:`;
const cacheName = `${prefix}__VERSION__`;
const files = /*__FILES__*/ [];
const known = new Set(files.map((file) => new URL(file, scope).href));
const entry = new URL('index.html', scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    // Bypass the HTTP cache so a new version cannot install with stale files.
    await cache.addAll([...known].map((url) => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  const target = url.href === scope && event.request.mode === 'navigate' ? entry : url.href;
  if (!known.has(target)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(target)) || fetch(event.request);
  })());
});
