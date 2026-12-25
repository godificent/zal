/* Зал Балю. Приложение живёт в телефоне: страница и картинки лежат в кэше.
   При выпуске меняй V (страница) и AV (картинки, только если они поменялись). */
const V='zal-2.0',AV='zal-a-24eab5b7';
const MARK="VER='2.0'";
const CORE=["a/adj_legpress.webp", "a/climb_a.pack", "a/climb_b.pack", "a/find_legpress.webp", "a/legpress.pack", "a/meta.json", "a/pin.webp", "a/stack_sky.webp", "a/wall.webp", "a/wally.webp", "f/com.woff2", "f/nsd.woff2"];          /* без этого приложение не откроется */
const LEGACY=['zal-1.0'];     /* версии, которые не умеют обновлять себя сами */
const fresh=async(f,o)=>{const r=await fetch(f,o||{});if(!r.ok)throw new Error(f+' '+r.status);return r;};
async function install(){
  /* половинчатый выпуск не ставим: страница должна быть той же версии */
  const h=await (await fresh('index.html?v='+V,{cache:'reload'})).text();if(!h.includes(MARK))throw new Error('page is not '+V+' yet');
  const c=await caches.open(V),page=()=>new Response(h,{headers:{'content-type':'text/html; charset=utf-8'}});
  await c.put('./',page());await c.put('index.html',page());await c.put('manifest.webmanifest',await fresh('manifest.webmanifest?v='+V,{cache:'reload'}));await c.put('icon.png',await fresh('icon.png?v='+V,{cache:'reload'}));
  const a=await caches.open(AV);await Promise.all(CORE.map(async f=>{if(!(await a.match(f)))await a.put(f,await fresh(f+'?v='+AV));}));
  await self.skipWaiting();
}
async function activate(){
  const old=(await caches.keys()).filter(k=>k.startsWith('zal-')&&k!==V&&k!==AV);await Promise.all(old.map(k=>caches.delete(k)));await self.clients.claim();
  if(old.some(k=>LEGACY.includes(k)))for(const w of await self.clients.matchAll({type:'window'})){if(w.navigate)w.navigate(w.url).catch(()=>{});}
}
async function answer(req){
  const u=new URL(req.url),nav=req.mode==='navigate';
  if(nav){const c=await caches.open(V),p=await c.match('index.html');if(p)return p;}
  const key=u.pathname.slice(new URL(self.registration.scope).pathname.length)||'./';
  for(const n of [V,AV]){const m=await (await caches.open(n)).match(key);if(m)return m;}
  const r=await fetch(req);if(r.ok&&/^(a|f)\//.test(key)){const k=r.clone();caches.open(AV).then(c=>c.put(key,k)).catch(()=>{});}return r;
}
self.addEventListener('install',e=>e.waitUntil(install()));
self.addEventListener('activate',e=>e.waitUntil(activate()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(answer(e.request));});
