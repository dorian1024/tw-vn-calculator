const prefix = 'tw-vn-pwa:'+self.registration.scope+':';
const cacheName = prefix+'V1.3.24';
const assets = ['./','./index.html','./market.html','./tools.js?v=V1.3.24','./market.js?v=V1.3.24','./money-input.js?v=V1.3.24','./style.css?v=V1.3.24','./app.js?v=V1.3.24','./language.js?v=V1.3.24','./manifest.json','./data.json?v=V1.3.24',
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
      if(event.request.mode==='navigate'){
        const page = new URL(event.request.url);
        page.search = '';
        return await cache.match(page.href) ?? await cache.match('./index.html');
      }
      throw error;
    }
  })());
});
