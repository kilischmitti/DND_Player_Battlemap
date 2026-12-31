/* Offline-Cache: Dateien werden beim ersten Öffnen gespeichert, online wird immer die neueste Version geladen.
   Bei einer neuen Version hier die Nummer erhöhen, dann lädt das iPad die neuen Dateien. */
var CACHE = 'kriegsrat-v80';
var FILES = ['./', 'index.html', 'style.css', 'manifest.json', 'js/version.js', 'js/dice.js', 'js/orte.js', 'js/spur.js', 'js/kreide.js', 'js/raetsel.js', 'js/gemaelde.js', 'js/model.js', 'js/store.js', 'js/deko.js', 'js/deko2.js', 'js/boden.js', 'js/abenteuer.js', 'js/render.js', 'js/welt.js', 'js/figuren.js', 'js/spellfx.js', 'js/ui.js', 'js/start.js', 'js/uebergang.js', 'js/wetter.js', 'js/online.js', 'js/tp.js', 'js/helden.js', 'js/ziel.js', 'js/urteil.js', 'js/zustand.js', 'js/begleiter.js', 'js/chronik.js', 'js/sitzung.js', 'js/vendor/peerjs.min.js', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return Promise.all(FILES.map(function (f) { return fetch(f, { cache: 'reload' }).then(function (r) { if (!r.ok) throw new Error(f); return c.put(f, r); }); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  /* Der Speicher gilt für die ganze Domain: nur eigene alte Versionen löschen, nicht die anderer Apps */
  e.waitUntil(caches.keys().then(function (keys) { return Promise.all(keys.filter(function (k) { return k.indexOf('kriegsrat-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
/* Online: immer die neueste Datei holen (und für offline merken). Ohne Netz: aus dem Cache. */
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(function (res) {
    if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); }
    return res;
  }).catch(function () { return caches.open(CACHE).then(function (c) { return c.match(e.request, { ignoreSearch: true }); }); }));
});
