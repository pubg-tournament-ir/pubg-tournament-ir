const C='pubg-ir-v157',A=['./','index.html','faq.html','llms.txt','exact.css?v=157','exact.js?v=157','app.js?v=157','advanced.js?v=157','spec.js?v=157','config.js','manifest.webmanifest','art/hero.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.allSettled(A.map(u=>c.add(u)))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||e.request.url.includes('supabase.co')||e.request.url.includes('version.json')||e.request.url.includes('sw.js'))return;
 const net=fetch(e.request).then(r=>{if(r&&r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c)).catch(()=>{})}return r});
 /* v157: navigations wait for the network (cache only if it fails) so a slow phone never gets the stale cached index and then a version-check refresh; other assets keep the 6s race */
 if(e.request.mode==='navigate'){e.respondWith(net.catch(()=>caches.match(e.request).then(m=>m||caches.match('index.html'))));return}
 const slow=new Promise(res=>setTimeout(()=>res(null),6000));
 e.respondWith(Promise.race([net,slow]).then(r=>r||caches.match(e.request).then(m=>m||net)).catch(()=>caches.match(e.request).then(m=>m||Response.error())));
});
