/* كلماتي service worker (own file; scope is only kalimati.html so it never touches other service workers on the site). */
var CACHE='kalimati-v1';
var PAGE='kalimati.html';
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.add(new Request(PAGE,{cache:'reload'}))}).catch(function(){}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('kalimati-')===0&&k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||!/\/kalimati\.html$/.test(u.pathname))return;
  e.respondWith(caches.open(CACHE).then(function(c){
    return c.match(PAGE).then(function(hit){
      var net=fetch(r).then(function(res){if(res&&res.ok)c.put(PAGE,res.clone());return res}).catch(function(){return hit});
      return hit||net;
    });
  }));
});
