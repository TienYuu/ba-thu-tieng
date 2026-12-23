// Lưu toàn bộ app để chạy offline. Khi có mạng, bản mới được tải ngầm và dùng ở lần mở sau.
const CACHE = 'ba-thu-tieng';
const FILES = ['./', 'index.html', 'app.js', 'content.js', 'radicals.js', 'phrases.js', 'vocab.js', 'grammar.js', 'hanzi-writer.min.js', 'write.js', 'strokes.json', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'fonts/unbounded-latin-wght-normal.woff2', 'fonts/unbounded-vietnamese-wght-normal.woff2', 'fonts/unbounded-cyrillic-wght-normal.woff2', 'fonts/marck-script-cyrillic-400-normal.woff2'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const fresh = fetch(e.request.url, { cache: 'no-cache' }).then(async r => { if (r.ok) await (await caches.open(CACHE)).put(e.request, r.clone()); return r; });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.match(e.request, { ignoreSearch: true, ignoreVary: true }).then(r => r || fresh));
});
