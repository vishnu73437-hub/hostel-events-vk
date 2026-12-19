const CACHE="eventhub-shell-v3";
const SHELL=["/","/index.html","/assets/hostel5.css","/assets/hostel5.js","/assets/qrcode.mjs","/assets/hostel5-mark.svg","/site.webmanifest"];
self.addEventListener("install",event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=="GET"||url.origin!==self.location.origin)return;
 // Never cache authenticated or API responses.
 if(url.pathname.startsWith("/api/")||url.pathname.startsWith("/auth/"))return;
 // Always prefer the current deployed HTML. Fall back to the shell only offline.
 if(url.pathname==="/"||url.pathname==="/index.html"){
  event.respondWith(fetch(request,{cache:"no-store"}).then(response=>{
   if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));}
   return response;
  }).catch(()=>caches.match(request).then(cached=>cached||caches.match("/index.html"))));
  return;
 }
 if(/\.(?:css|js|mjs|svg|webmanifest)$/.test(url.pathname)){
  event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{
   if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));}
   return response;
  })));
 }
});
