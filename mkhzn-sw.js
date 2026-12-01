var CACHE="mkhzn-v1";
self.addEventListener("install",function(e){self.skipWaiting();e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(["mkhzn.html"])}))});
self.addEventListener("activate",function(e){e.waitUntil(self.clients.claim())});
self.addEventListener("fetch",function(e){var u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin||!/mkhzn\.html$/.test(u.pathname))return;
e.respondWith(fetch(e.request).then(function(r){var cp=r.clone();caches.open(CACHE).then(function(c){c.put("mkhzn.html",cp)});return r})["catch"](function(){return caches.match("mkhzn.html")}))});
