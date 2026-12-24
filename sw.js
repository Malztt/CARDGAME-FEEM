/* Service Worker for modern iOS / Android / Desktop PWA offline play
   (iPad Gen 2 / iOS 9.3.5 uses cache.appcache automatically and ignores sw.js) */
var CACHE_NAME = 'phasomsip-grandma-v4.6.8';
var PRECACHE_URLS = [
  './',
  './index.html',
  './style.css?v=468',
  './game.js?v=468',
  './multiplayer.js?v=468',
  './manifest.json',
  './assets/icon-152.png',
  './assets/icon-180.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/deck1.jpg',
  './assets/deck2.jpg',
  './assets/deck3.jpg',
  './assets/deck4.jpg',
  './assets/deck5.jpg',
  './assets/deck6.jpg',
  './assets/deck7.jpg',
  './assets/deck8.jpg',
  './assets/deck9.jpg',
  './assets/deck10.jpg',
  './assets/deck11.jpg',
  './assets/deck12.jpg',
  './assets/deck13.jpg',
  './assets/deck14.jpg',
  './assets/backs.jpg',
  './assets/backs2.jpg',
  './assets/back_brick.jpg',
  './assets/back_beach.jpg',
  './assets/back_got7.jpg',
  './assets/back_got.jpg',
  './assets/money/note_20.png',
  './assets/money/note_50.png',
  './assets/money/note_100.png',
  './assets/money/note_500.png',
  './assets/money/note_1000.png',
  './assets/money/nstack_20.png',
  './assets/money/nstack_50.png',
  './assets/money/nstack_100.png',
  './assets/money/nstack_500.png',
  './assets/money/nstack_1000.png',
  './assets/money/coin_1.png',
  './assets/money/coin_2.png',
  './assets/money/coin_5.png',
  './assets/money/coin_10.png',
  './assets/money/cstack_1.png',
  './assets/money/cstack_2.png',
  './assets/money/cstack_5.png',
  './assets/money/cstack_10.png',
  './assets/money/pouch.png',
  './assets/money/sack.png',
  './assets/money/cashstack.png',
  './assets/money/chest.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(PRECACHE_URLS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) {
          return k !== CACHE_NAME;
        }).map(function (k) {
          return caches.delete(k);
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') { return; }

  var url = new URL(req.url);
  if (url.origin !== self.location.origin) { return; }
  // NEVER cache multiplayer API requests!
  if (url.pathname.indexOf('/api/') !== -1) { return; }

  var isAppShell = (
    req.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.css') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.json')
  );

  if (isAppShell) {
    // Network-first for HTML/CSS/JS so updates arrive immediately when online, offline fallback to cache
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(req, copy);
          });
        }
        return res;
      }).catch(function () {
        return caches.match(req).then(function (cached) {
          return cached || caches.match('./index.html');
        });
      })
    );
    return;
  }

  // Cache-first for static image assets (instant offline loading!)
  event.respondWith(
    caches.match(req).then(function (cached) {
      if (cached) { return cached; }
      return fetch(req).then(function (res) {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(req, copy);
          });
        }
        return res;
      });
    })
  );
});
