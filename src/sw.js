const CACHE = 'plum-__VERSION__';
const FILES = [/* files */];

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('plum-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
));

self.addEventListener('fetch', (e) => {
  const { request } = e;
  const url = new URL(request.url);
  // Room changes are never served from here, so the page always knows how old its copy is.
  if (request.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('/live.json')) return;
  const keep = async (response) => {
    if (response.ok) (await caches.open(CACHE)).put(request, response.clone());
    return response;
  };
  // Some servers send "Vary: Origin", which would make scripts miss their own stored copy.
  const stored = () => caches.match(request, { ignoreSearch: true, ignoreVary: true });
  if (request.mode === 'navigate')
    e.respondWith(fetch(request).catch(async () => (await stored()) ?? (await caches.match('__BASE__/404.html')) ?? Response.error()));
  else e.respondWith(stored().then((hit) => hit ?? fetch(request).then(keep)));
});
