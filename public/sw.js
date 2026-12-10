// Increase the version whenever a file in the release changes.
const CACHE_PREFIX = 'kw-app-';
const CACHE = CACHE_PREFIX + 'v4';
const APP_PAGES = new Map([
  ['/', '/landing.html'],
  ['/index', '/index.html'],
  ['/index.html', '/index.html'],
  ['/landing', '/landing.html'],
  ['/landing.html', '/landing.html'],
]);
const SUBJECTS = ['math', 'russian', 'physics', 'english', 'ege_math', 'python'];
const ASSETS = [
  '/styles/landing.css', '/styles/style.css', '/styles/install.css', '/styles/online.css', '/styles/campaign.css',
  '/art/expedition.png',
  '/icon.svg', '/manifest.webmanifest',
  '/icons/icon-192.png', '/icons/icon-512.png', '/icons/maskable-512.png',
  '/scripts/main.js', '/scripts/views.js', '/scripts/ui.js', '/scripts/install.js',
  '/scripts/online.js', '/scripts/landing.js',
  '/scripts/store.js', '/scripts/storage.js', '/scripts/data.js', '/scripts/duels.js',
  '/data/topics.json', '/data/banks/format.js', '/data/theories/index.js',
  ...SUBJECTS.flatMap((id) => ['/data/banks/' + id + '.js', '/data/theories/' + id + '.js']),
];
const STATIC_PATHS = new Set(ASSETS);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS.map((path) => new Request(path, { cache: 'reload' })));
    for (const page of new Set(APP_PAGES.values())) {
      const response = await fetch(page, { cache: 'reload' });
      if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) {
        throw new Error('Could not cache Knowledge Wars page: ' + page);
      }
      // Some hosts redirect *.html to extensionless URLs. Cache the document
      // body so it can also serve a navigation with redirect mode "manual".
      await cache.put(page, new Response(response.body, {
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      }));
    }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const path = event.request.mode === 'navigate'
    ? APP_PAGES.get(url.pathname)
    : STATIC_PATHS.has(url.pathname) && url.pathname;
  if (!path) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(path)) || fetch(event.request);
  })());
});
