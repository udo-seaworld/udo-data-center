const page=new URL('review037.html',self.location.href).href, name038='udo-dive-038-1'
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const r=await fetch(page,{cache:'reload'})
 if(!r.ok||!(await r.clone().text()).includes('udo-dive-038-1'))throw Error('incomplete')
 await (await caches.open(name038)).put(page,r);await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||e.request.url.split('?')[0]!==page)return
 e.respondWith((async()=>{
 const cache=await caches.open(name038)
 try{const r=await fetch(e.request,{cache:'no-cache',signal:AbortSignal.timeout(4500)})
 if(r.ok&&(await r.clone().text()).includes('udo-dive-038-1')){await cache.put(page,r.clone());return r}
 }catch{}
 return await cache.match(page)||Response.error()
 })())
})
