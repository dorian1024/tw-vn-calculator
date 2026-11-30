const prefix = 'tw-vn-pwa:'+self.registration.scope+':';
const cacheName = prefix+'10';
const assets = ['./','./index.html','./style.css','./app.js','./language.js','./manifest.json','./data.json',
  './icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png', './icons/flags/tw.png', './icons/flags/vn.png', './icons/flags/us.png'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(assets)));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()) if(key.startsWith(prefix)&&key!==cacheName) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    const cached=await cache.match(event.request);
    if(cached) return cached;
    try{return await fetch(event.request);}
    catch(error){
      if(event.request.mode==='navigate') return await cache.match('./index.html');
      throw error;
    }
  })());
});
