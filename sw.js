const CACHE = 'postmortem-v1';
const FILES = ['./', 'index.html', 'styles.css', 'main.js', 'ui.js', 'board.js', 'engine.js', 'analysis.js', 'parser.js', 'image.js',
  'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'stockfish-19-lite-single.js', 'stockfish-19-lite-single.wasm',
  'https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FILES.map(f => c.add(f)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('postmortem-') && k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim()));
});

// Own app files: network first, so updates arrive. Engine and libraries: cache first.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith('http')) return;
  const url = new URL(req.url);
  const fresh = url.origin === location.origin && !url.pathname.includes('stockfish');
  const network = async () => {
    const res = await fetch(req);
    if (res.ok || res.type === 'opaque') (await caches.open(CACHE)).put(req, res.clone());
    return res;
  };
  e.respondWith(fresh
    ? network().catch(async () => (await caches.match(req, { ignoreSearch: true })) || Response.error())
    : caches.match(req).then(hit => hit || network()));
});
