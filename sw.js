// Keeps a copy of the app on the phone so it opens with no signal. Fresh copy from the Mac when it can reach it.
// Satellite picture squares are kept once seen, so an area viewed with signal still shows without it.
const CACHE = 'penetrometer-5', TILES = 'tiles-1', FILES = ['./', 'index.html', 'manifest.json', 'icon.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
// throw away copies kept by earlier versions, so an old page can never be served again
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== TILES).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.hostname === 'server.arcgisonline.com') {
    e.respondWith(caches.open(TILES).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (u.origin !== location.origin) return;
  const plain = u.origin + u.pathname;                    // one kept copy per file, whatever is after the ? in the address
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(plain, copy)); } return r; })
    .catch(() => caches.open(CACHE).then(c => c.match(plain).then(r => r || c.match('index.html')))));
});
