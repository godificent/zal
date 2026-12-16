/* Зал Балю: the whole app lives in the phone's cache, so it opens with no internet.
   V changes with every release; the phone picks up a new version on the next launch with internet.
   cache:'reload' skips the browser's own cache, otherwise a fresh release could be stored with yesterday's files. */
const V='zal-1.0';
const FILES=['./','index.html','manifest.webmanifest','icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('zal-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  if(new URL(r.url).origin!==self.location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(V);
    const hit=await c.match(r,{ignoreSearch:true});if(hit)return hit;
    if(r.mode==='navigate'){const home=(await c.match('./'))||(await c.match('index.html'));if(home)return home;}
    return fetch(r);
  })());
});
