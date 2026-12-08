/* عامل الخدمة لتطبيق نور التقوى: يخلي الصفحة نفسها تفتح بدون إنترنت.
   النطاق محدود على صفحة nour-taqwa.html فقط، فمش بيأثر على أي صفحة تانية على نفس الموقع. */
const PAGE_CACHE='nour-page-v1';

self.addEventListener('install',()=>{ self.skipWaiting(); });
self.addEventListener('activate',e=>{ e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);
  if(url.origin!==location.origin) return;
  if(req.mode!=='navigate') return;
  e.respondWith((async()=>{
    try{
      const res=await fetch(req);
      if(res && res.ok){
        const c=await caches.open(PAGE_CACHE);
        c.put(req,res.clone()).catch(()=>{});
      }
      return res;
    }catch(err){
      const hit=await caches.match(req,{ignoreSearch:true});
      if(hit) return hit;
      for(const alt of ['/nour-taqwa.html',new URL('/nour-taqwa.html',location.origin).href]){
        const r=await caches.match(alt,{ignoreSearch:true});
        if(r) return r;
      }
      throw err;
    }
  })());
});
