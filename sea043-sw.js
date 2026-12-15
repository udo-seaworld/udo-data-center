const page=new URL('guest043.html',location.href).href,cache='udo-guest-059'
self.oninstall=e=>e.waitUntil((async()=>{const r=await fetch(page,{cache:'reload'});if(!r.ok||!(await r.clone().text()).includes('udo-guest-059'))throw Error();await(await caches.open(cache)).put(page,r);await self.skipWaiting()})())
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{if(e.request.mode==='navigate'&&e.request.url.split('?')[0]===page)e.respondWith((async()=>{const c=await caches.open(cache);try{const r=await fetch(e.request,{signal:AbortSignal.timeout(3500)});if(r.ok&&(await r.clone().text()).includes('udo-guest-059')){await c.put(page,r.clone());return r}}catch{}return await c.match(page)||Response.error()})())}
