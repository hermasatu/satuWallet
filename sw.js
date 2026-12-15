/* rekapharta.id · sw.js — Standar App Hermawan F14. Versi: rekapharta v1.4.0 (diisi build.mjs = APP_VERSION).
   - Navigasi (index.html): jaringan dulu maks 3,5 dtk → salinan terakhir → offline.html.
   - Aset (ikon, gambar Dita, font, skrip & CSS CDN): stale-while-revalidate.
   - POST & API Supabase TIDAK PERNAH di-cache. Data tetap dari server. */
const CACHE = 'rekapharta-__APP_VERSION__'.replace(/\s+/g, '-');
const CORE = ['./', 'index.html', 'offline.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/favicon-32.png', 'icons/favicon-16.png']; // v1.4.0: ikon tab ikut tersimpan offline
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^(rekapharta-|booq-|rh-)/.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const API = u => /supabase\.co|\/functions\/v1\/|googleapis\.com\/(?!css)|accounts\.google\.com|generativelanguage/.test(u);
const ASSET_DEST = ['script', 'style', 'font', 'image', 'manifest'];
function timeout(ms, p) { return new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('timeout')), ms); p.then(v => { clearTimeout(t); res(v); }, x => { clearTimeout(t); rej(x); }); }); }
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || API(r.url)) return;
  const u = new URL(r.url);
  if (r.mode === 'navigate') {
    e.respondWith(timeout(3500, fetch(r)).then(res => { if (res && res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put('index.html', cp)); } return res; })
      .catch(() => caches.match('index.html').then(m => m || caches.match('offline.html'))));
    return;
  }
  const same = u.origin === location.origin;
  if (!(ASSET_DEST.includes(r.destination) || (same && /\.(png|webp|svg|ico|json|webmanifest|css|js)$/.test(u.pathname)))) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(r).then(hit => {
    const net = fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  })));
});
