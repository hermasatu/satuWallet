/* rekapharta.id service worker — navigasi jaringan dulu (≤3,5 dtk) lalu salinan; aset stale-while-revalidate; API tidak pernah di-cache */
const VERSION = '2026.12.10-s1';
const CACHE = 'rh-' + VERSION;
const SHELL = ['./', 'index.html', 'offline.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'favicon.ico'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('rh-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;           // API (Edge Function) & POST: langsung ke jaringan
  if (r.mode === 'navigate') {
    e.respondWith((async () => {
      try { const res = await Promise.race([fetch(r), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 3500))]); const c = await caches.open(CACHE); c.put('index.html', res.clone()); return res; }
      catch { return (await caches.match('index.html')) || (await caches.match('offline.html')); }
    })());
    return;
  }
  e.respondWith(caches.match(r).then(hit => { const net = fetch(r).then(res => { if (res.ok) caches.open(CACHE).then(c => c.put(r, res.clone())); return res; }).catch(() => hit); return hit || net; }));
});
