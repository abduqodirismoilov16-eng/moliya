// Moliya ilovasi: fayllarni telefonda saqlaydi. 5.4: avval telefondagi nusxa (bir zumda ochiladi),
// yangi versiya fonda yuklanadi va keyingi ochilishda ishlaydi. Ma'lumotlar (server so'rovlari) har doim internetdan.
var CACHE = 'moliya-5.4.0';
var FILES = ['./', 'index.html', 'manifest.webmanifest', 'inter.woff2', 'icon-192.png', 'icon-512.png', 'maskable-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n !== CACHE; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); }));
});
function put(r, res) { if (res && (res.ok || res.type === 'opaque')) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, cp); }); } return res; }
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.origin === location.origin) {
    // Sahifa (?api=…&p=… bilan ham): telefondagi nusxa darhol, internetdan yangisi fonda
    var key = r.mode === 'navigate' ? 'index.html' : r;
    e.respondWith(caches.match(key, { ignoreSearch: true }).then(function (m) {
      var net = fetch(r).then(function (res) { return put(r.mode === 'navigate' ? new Request('index.html') : r, res); }).catch(function () { return m; });
      return m || net;
    }));
  } else if (/(^|\.)telegram\.org$|fonts\.(googleapis|gstatic)\.com/.test(u.host)) {
    // Telegram skripti va shrift: saqlangan nusxa darhol, fonda yangilanadi
    e.respondWith(caches.match(r).then(function (m) { var net = fetch(r).then(function (res) { return put(r, res); }).catch(function () { return m; }); return m || net; }));
  }
});
