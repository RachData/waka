// Garde l'application entière sur le téléphone. Les données (billets, listes) sont gardées par l'application elle-même.
const APP = 'waka-134d3ca87dc2', TILES = 'waka-carte', FILES = ["assets/index-Co6bA_Em.js","assets/index-DgB5vPeH.css","assets/jsQR-Vm20fACB.js","assets/layers-2x-Bpkbi35X.png","assets/layers-BWBAp2CZ.png","assets/map-DQ9lH1IL.css","assets/map-Iz-4gVGO.js","assets/marker-icon-hN30_KVU.png","assets/sofia-sans-extra-condensed-latin-wght-normal-CF4o1LBE.woff2","assets/sofia-sans-latin-ext-wght-normal-WAXdtJoO.woff2","assets/sofia-sans-latin-wght-normal-B9fg0t1U.woff2","icone-180.png","icone-192.png","icone-512.png","icone-masque-512.png","index.html","manifest.webmanifest"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(APP).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('waka-') && k !== APP && k !== TILES) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('message', (e) => { if (e.data === 'maintenant') self.skipWaiting(); });

self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.origin === location.origin && url.href.startsWith(self.registration.scope)) {
    e.respondWith((async () => {
      const cache = await caches.open(APP);
      const hit = req.mode === 'navigate' ? await cache.match('index.html', { ignoreVary: true }) : await cache.match(req, { ignoreSearch: true, ignoreVary: true });
      return hit || fetch(req);
    })());
  } else if (url.hostname === 'tile.openstreetmap.org') {
    e.respondWith((async () => {
      const cache = await caches.open(TILES), hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) {
        cache.put(req, res.clone()).then(async () => { const k = await cache.keys(); for (let i = 0; i < k.length - 300; i++) cache.delete(k[i]); }).catch(() => {});
      }
      return res;
    })());
  }
});
