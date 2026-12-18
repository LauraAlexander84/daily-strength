const CACHE='daily-strength-v6.1';
const ASSETS=['./','./index.html','./manifest.webmanifest','./manifest.webmanifest?v=6.1','./icon-192.png','./icon-512.png','./icon-192.png?v=6.1','./icon-512.png?v=6.1'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'}))))));
self.addEventListener('message',e=>{if(e.data?.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('daily-strength-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 const scope=new URL(self.registration.scope);
 if(!new URL(e.request.url).pathname.startsWith(scope.pathname))return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const response=await fetch(e.request);
   if(response.ok)await cache.put(e.request,response.clone());
   return response;
  }catch{
   return (await cache.match(e.request))||(e.request.mode==='navigate'?await cache.match('./index.html'):undefined)||Response.error();
  }
 })());
});
