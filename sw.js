/* Noor service worker v3. Upload next to noor.html. */
var VERSION = 'noor-v3';
var PAGE = './noor.html';

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (c) {
      return fetch(new Request(PAGE, { cache: 'reload' })).then(function (r) {
        if (!r || !r.ok) { throw new Error('page not cached'); }
        return c.put(PAGE, r);
      }).then(function () {
        return fetch(new Request('./noor-icon.jpg', { cache: 'reload' })).then(function (r) {
          if (r && r.ok) { return c.put('./noor-icon.jpg', r); }
        })['catch'](function () {});
      });
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== VERSION && /^noor-/.test(k)) { return caches['delete'](k); }
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') { return; }
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) { return; }
  var isPage = req.mode === 'navigate';
  if (isPage && !/noor(\.html)?$/.test(url.pathname)) { return; }
  if (!isPage && !/noor/.test(url.pathname)) { return; }
  e.respondWith(
    caches.open(VERSION).then(function (c) {
      var key = isPage ? PAGE : req;
      return c.match(key, { ignoreSearch: true }).then(function (hit) {
        if (hit) { return hit; }
        return fetch(req).then(function (r) {
          if (r && r.ok) { c.put(isPage ? PAGE : req, r.clone()); }
          return r;
        })['catch'](function () {
          return c.match(PAGE, { ignoreSearch: true });
        });
      });
    })
  );
});
