const root=self.registration.scope,base='study-'+new URL(root).pathname+'-core-',cache=base+'0a3877c150f5',core=["00.bin","icon-180.png","icon-192.png","icon-512.png","index.html","manifest.webmanifest","room.js"];
self.addEventListener('install',e=>e.waitUntil((async()=>{let c=await caches.open(cache);await c.addAll(core.map(n=>new Request(root+n,{cache:'reload'})))})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(let k of await caches.keys())if(k.startsWith(base)&&k!==cache)await caches.delete(k);
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 let r=e.request;if(r.method!=='GET'||!r.url.startsWith(root))return;
 const p=new URL(r.url).pathname.slice(new URL(root).pathname.length)||'index.html';
 if(core.includes(p))e.respondWith((async()=>await (await caches.open(cache)).match(root+p)||fetch(r))())
})
