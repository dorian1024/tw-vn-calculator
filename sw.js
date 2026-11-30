const prefix = 'tw-vn-pwa:'+self.registration.scope+':';
const cacheName = prefix+'12';
const assets = ['./','./index.html','./style.css?v=12','./app.js?v=12','./language.js?v=12','./manifest.json','./data.json?v=12',
  './icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png', './icons/flags/tw.png', './icons/flags/vn.png', './icons/flags/us.png'];
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache = await caches.open(cacheName);
    await cache.addAll(assets.map(url => new Request(url, {cache:'reload'})));
    await self.skipWaiting();
  })());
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
