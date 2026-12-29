const C='pubg-ir-v93',A=['./','index.html','exact.css?v=93','exact.js?v=93','app.js?v=93','advanced.js?v=93','spec.js?v=93','config.js','manifest.webmanifest','art/hero.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.allSettled(A.map(u=>c.add(u)))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||e.request.url.includes('supabase.co')||e.request.url.includes('version.json')||e.request.url.includes('api.open-meteo.com')||e.request.url.includes('sw.js'))return;
 const net=fetch(e.request).then(r=>{if(r&&r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c)).catch(()=>{})}return r});
 const slow=new Promise(res=>setTimeout(()=>res(null),6000));
 e.respondWith(Promise.race([net,slow]).then(r=>r||caches.match(e.request).then(m=>m||net)).catch(()=>caches.match(e.request).then(m=>m||(e.request.mode==='navigate'?caches.match('index.html'):Response.error()))));
});
