// The Last Arcade: offline shell.
// Pages come from the network first, so a new version shows up the first time
// you open the app; the cache answers only when you are offline or the network
// is slow. Everything else has a content hash in its name (or never changes),
// so it is served from cache and filled in as it is used.
const CACHE = 'retro-survival-shell-v5';

const pages = ['./', 'sky-cutter.html', 'b-side.html', 'card.html'];
const shell = [...pages, 'manifest.webmanifest', 'icons/favicon-32.png', 'icons/apple-touch-icon.png',
  'icons/icon-192.png', 'icons/icon-512.png', "assets/ahead.worker-ChSIP313.js","assets/audio-DeekL4fr.js","assets/b-side-D_n-UQm5.css","assets/b-side-H4fAUl9o.js","assets/bside-DioXdF46.js","assets/cabinet-DV201YkG.js","assets/card-DmpcL2xN.js","assets/card-Ikg6cf36.css","assets/cards-D9P9UvRs.js","assets/chirp-Dlg3u09P.css","assets/chirp-t-922Kw5.js","assets/ear-C8lWVaid.js","assets/heroes-DyIBTkrF.js","assets/index-DeiEdCyW.js","assets/index-KN9BS-SJ.css","assets/items-D4on-4Na.js","assets/jersey-10-latin-400-normal-B8YT2i2g.woff","assets/jersey-10-latin-400-normal-DrL73VYW.woff2","assets/jersey-15-latin-400-normal-4mtCZV7-.woff","assets/jersey-15-latin-400-normal-C8Nlw5JP.woff2","assets/loops-D9WwmCtq.js","assets/mali-latin-400-normal--z-67evx.woff2","assets/mali-thai-400-normal-Bq8V8tp6.woff2","assets/pattaya-latin-400-normal-DXNkru3k.woff2","assets/pattaya-thai-400-normal-CmGCLo75.woff2","assets/pocket-CyA9EvhH.js","assets/sky-DXp9Vzpx.css","assets/sky-DrLQ5Hvm.js","assets/sky-cutter-coPPv6Hy.js","assets/song-DXiZsneg.js","assets/special-elite-latin-400-normal-DFDtNFVh.woff2","assets/sprites-DHdIohDL.js","assets/sprites-vikQowbY.css","assets/town-Bj33SmxK.js","assets/under-DOgBs_Na.js","assets/under-QOqYC_BR.css","music/menu.mp3?v=40","music/hium.mp3?v=39.725669","music/rewind.mp3?v=37.171156","music/signal.mp3?v=41.330454","music/sky.mp3?v=38.4"];
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Refresh the page with its hashed bundle in one operation. Keep the
    // last working shell intact if a phone loses its connection mid-update.
    const missing = await Promise.all(shell.map(async path =>
      pages.includes(path) || !(await cache.match(path, { ignoreVary: true })) ? new Request(path, { cache: 'reload' }) : null));
    await cache.addAll(missing.filter(Boolean));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('retro-survival-shell-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const store = (req, res) => {
  if (res && res.status === 200) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
  return res;
};

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  // All resources in this scope are static. A module request can carry a
  // different Origin header than the install fetch of the same file.
  const cached = (key) => caches.match(key, { cacheName: CACHE, ignoreVary: true });

  if (req.mode === 'navigate') {
    const live = fetch(req, { cache: 'no-cache' }).then((r) => store(req, r));
    const slow = new Promise((resolve) => setTimeout(resolve, 3500)).then(() => cached(req));
    e.respondWith(
      Promise.race([live, slow])
        .then((r) => r || live)
        .catch(() => cached(req).then((r) => r || cached(/\/card-[\d-]+\.html/.test(req.url) ? 'card.html' : './'))),
    );
    return;
  }
  if (/\/(assets|music)\//.test(req.url)) {
    e.respondWith(cached(req).then((hit) => hit || fetch(req).then((r) => store(req, r))));
    return;
  }
  // icons, manifest: quick from cache, refreshed behind the scenes
  e.respondWith(cached(req).then((hit) => {
    const net = fetch(req).then((r) => store(req, r)).catch(() => hit);
    return hit || net;
  }));
});
