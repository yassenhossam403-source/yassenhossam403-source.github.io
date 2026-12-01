/* pay-sw.js — عامل الخدمة لصفحة كود الدفع (ياسين كريتڤ)
   يخزّن الصفحة محليًا عشان تفتح بدون نت.
   النطاق: pay.html فقط */
var CACHE = 'pay-cache-v2';
var ASSETS = [
  './pay.html'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k.indexOf('pay-') === 0 && k !== CACHE) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // صفحات التنقل: جرّب الشبكة الأول عشان التحديثات، ولو مفيش نت افتح من الكاش
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put('./pay.html', copy); });
        return res;
      }).catch(function () {
        return caches.match('./pay.html').then(function (r) { return r || caches.match(req); });
      })
    );
    return;
  }

  // باقي الطلبات: كاش أول ثم شبكة
  e.respondWith(
    caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
    })
  );
});
