const CACHE='udo-ticket-v0942';const FILES=['test-ticket.html','coupon-design-config.js?v=062','coupon-barcode.js?v=03','config.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==self.location.origin||e.request.method!=='GET')return;const base=new URL('./',self.location.href);const path=u.pathname.slice(base.pathname.length);if(!FILES.some(f=>f.split('?')[0]===path))return;e.respondWith(fetch(e.request).catch(()=>caches.open(CACHE).then(c=>c.match(path==='test-ticket.html'?'test-ticket.html':path+u.search)).then(r=>r||Response.error())));});
