const scope = self.registration.scope;
const prefix = `robot-rescue:${scope}:`;
const cacheName = `${prefix}__VERSION__`;
const files = /*__FILES__*/ [];
const hashes = /*__HASHES__*/ [];
const known = new Set(files.map((file) => new URL(file, scope).href));
const entry = new URL('index.html', scope).href;

const integrity = new Map([...known].map((url, i) => [url, hashes[i]]));

async function populate(cache, urls) {
  const queue = urls.values();
  let failure;
  async function download() {
    for (const url of queue) {
      if (failure) return;
      const options = { integrity: integrity.get(url) };
      try {
        // Reuse a matching HTTP response, then bypass stale or invalid entries.
        const response = await fetch(url, { ...options, cache: 'force-cache' })
          .catch(() => fetch(url, { ...options, cache: 'reload' }));
        if (!response.ok) throw new Error(url);
        await cache.put(url, response);
      } catch (error) {
        failure = error;
      }
    }
  }
  await Promise.all(Array.from({length: 6}, download));
  if (failure) throw failure;
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    try {
      await populate(cache, known);
    } catch (error) {
      await caches.delete(cacheName);
      throw error;
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    await self.clients.claim();
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
  })());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  const target = url.href === scope && event.request.mode === 'navigate' ? entry : url.href;
  if (!known.has(target)) return;
  event.respondWith((async () => {
    return (await caches.match(target, {cacheName})) || fetch(event.request);
  })());
});


// Only the controlling worker can certify its own manifest.
self.addEventListener('message', (event) => {
  if (event.data?.type !== 'classroom-cache') return;
  const port = event.ports[0];
  event.waitUntil((async () => {
    try {
      if (!event.data.repair && !(await caches.has(cacheName))) return port.postMessage(false);
      const cache = await caches.open(cacheName);
      const present = new Set((await cache.keys()).map(request => request.url));
      const missing = [...known].filter(url => !present.has(url));
      if (missing.length && event.data.repair) {
        await populate(cache, missing);
      }
      port.postMessage(!missing.length || event.data.repair);
    } catch {
      port.postMessage(false);
    }
  })());
});
