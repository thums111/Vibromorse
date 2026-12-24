// Service worker – uloží aplikaci do mobilu, aby fungovala i bez internetu.
// Při nové verzi aplikace zvyš číslo (v1 -> v2), aby si mobil stáhl novinky.
const CACHE = 'vibromorse-v3';
const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.url.includes('?kontrola=')) return;   // dotaz na novou verzi jde vždy přímo na web
  if (new URL(e.request.url).origin !== location.origin) return;   // zprávy z ntfy.sh nechat projít přímo
  e.respondWith(
    // nejdřív web (vždy nejnovější verze), bez internetu uložená kopie
    fetch(e.request, { cache: 'no-cache' }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || caches.match('./index.html')))
  );
});
