// App opent ook zonder internet; bekeken kaartdelen blijven bewaard.
const V='boven-6a86f6a5',K='boven-kaart',S=['./','app.js?v=6a86f6a5','app.css?v=6a86f6a5','kaart-worker.mjs','allo.woff2','manifest.webmanifest','data/vloot.bin','data/vloot.json','data/luchthavens.json','data/maatschappijen.json','data/opname.json','icoon/180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(S)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==K).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 if(u.hostname==='tiles.openfreemap.org'){e.respondWith((async()=>{const c=await caches.open(K),h=await c.match(e.request);if(h&&u.pathname!=='/planet')return h;try{const r=await fetch(e.request);if(r.ok){c.put(e.request,r.clone());if(Math.random()<.03){const k=await c.keys();for(const x of k.slice(0,Math.max(0,k.length-700)))c.delete(x)}}return r}catch(f){if(h)return h;throw f}})());return}
 if(u.origin!==location.origin||u.pathname.includes('/api/'))return;
 if(e.request.mode==='navigate')e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(V).then(c=>c.put('./',k)))}return r}).catch(()=>caches.match('./')));else e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request)))});
