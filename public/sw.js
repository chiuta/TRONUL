/* TRONUL — service worker. Apache-2.0 — Alexio.
 * index.html: network-first (cade pe cache dacă nu e rețea).
 * Fișiere proprii + Leaflet (cdnjs): cache, reîmprospătate în fundal.
 * /api/*, tile-uri OSM și orice altceva: doar rețea (niciodată din cache).
 * La schimbarea versiunii, cache-urile vechi ale aplicației sunt șterse; datele rămân. */
'use strict';
const VERSION = '1.8.0';
const CACHE = 'tronul-' + VERSION + '-1';
const DATA_CACHE = 'tronul-data'; // datele descărcate rămân și la schimbarea versiunii
const isData = path => /\/(osm\/[^/]+\.json|reports\.json|surse(-eu)?\.json|overture\.json)$/.test(path);
const isLang = path => /\/i18n\/[a-z]{2}\.json$/.test(path);
const CORE = ['./', './index.html', './manifest.webmanifest', './icon.svg', './nostr.js', './icon-192.png', './apple-touch-icon.png', './osm/index.json', './osm/B.json', './reports.json', './surse.json', './surse-eu.json',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css', 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'];
const cacheFor = url => isData(new URL(url, self.location.href).pathname) ? DATA_CACHE : CACHE;
const oldCaches = async () => (await caches.keys()).filter(k => k.startsWith('tronul-') && k !== CACHE && k !== DATA_CACHE);

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    await Promise.allSettled(CORE.map(async u => (await caches.open(cacheFor(u))).add(u)));
    // limbile folosite cu versiunea veche se descarcă din nou în cache-ul nou
    for (const k of await oldCaches()) for (const req of await (await caches.open(k)).keys())
      if (isLang(new URL(req.url).pathname)) await (await caches.open(CACHE)).add(req.url).catch(() => {});
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const data = await caches.open(DATA_CACHE);
    for (const k of await oldCaches()) {
      const old = await caches.open(k);
      for (const req of await old.keys()) if (isData(new URL(req.url).pathname) && !await data.match(req)) await data.put(req, await old.match(req));
      await caches.delete(k);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('message', e => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
  const lang = e.data?.cacheLang;
  if (/^[a-z]{2}$/.test(lang)) e.waitUntil(caches.open(CACHE).then(async c => { const u = `./i18n/${lang}.json`; if (!await c.match(u)) await c.add(u); }).catch(() => {}));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.includes('/api/') || url.pathname === '/health' || url.pathname.endsWith('/version.json')) return; // doar rețea
  const own = url.origin === self.location.origin;
  const isApp = own && (req.mode === 'navigate' || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/'));
  if (isApp) {
    e.respondWith(fetch(req).then(r => {
      if (r.ok) { const c = r.clone(); caches.open(CACHE).then(ca => ca.put(req, c)); }
      return r;
    }).catch(() => caches.match(req).then(m => m || caches.match('./index.html'))));
    return;
  }
  if (own || url.hostname === 'cdnjs.cloudflare.com') {
    const name = cacheFor(req.url);
    e.respondWith(caches.open(name).then(ca => ca.match(req)).then(cached => {
      const net = fetch(req).then(r => {
        if (r.ok) { const c = r.clone(); caches.open(name).then(ca => ca.put(req, c)); }
        return r;
      }).catch(() => cached || Response.error());
      return cached || net;
    }));
  }
});
