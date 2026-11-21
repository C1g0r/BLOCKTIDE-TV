/*! BLOCKTIDE TV — © 2026 Igor Serrano. Todos os direitos reservados. */
// Guarda a aplicação para abrir depressa (e sem rede mostra o ecrã inicial). Os vídeos vêm sempre do YouTube.
const CACHE = 'btv-0.5.5';
const SHELL = ['./', './index.html', './styles.css', './theme.css', './app.js', './catalog.json', './manifest.webmanifest',
  './icons/icon-192.png', './icons/logo-96.png', './fonts/lilita-one-400.woff2', './fonts/nunito-700.woff2', './fonts/nunito-800.woff2', './fonts/nunito-900.woff2'];
self.addEventListener('install', (e) => { e.waitUntil((async () => { const c = await caches.open(CACHE); await c.addAll(SHELL); await self.skipWaiting(); })()); });
self.addEventListener('activate', (e) => { e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()); });
// HTML, aplicação e catálogo: tentar sempre a rede, mantendo a cópia offline.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const liveFirst = e.request.mode === 'navigate' || /\/(?:index\.html|app\.js|catalog\.json)$/.test(url.pathname);
    if (liveFirst) {
      try {
        const fresh = await fetch(e.request, { cache: 'no-store' });
        if (fresh.ok) { await cache.put(e.request, fresh.clone()); return fresh; }
      } catch (_) { /* sem rede: usar a última cópia */ }
      return (await cache.match(e.request, { ignoreSearch: true })) ||
        (e.request.mode === 'navigate' ? await cache.match('./index.html') : null) || Response.error();
    }
    const hit = await cache.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const fresh = await fetch(e.request);
      if (fresh.ok) await cache.put(e.request, fresh.clone());
      return fresh;
    } catch (_) { return Response.error(); }
  })());
});
