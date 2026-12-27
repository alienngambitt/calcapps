const C='calc-v5';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','social.js','theme.js','theme.css','manifest.json','icon-192.png','icon-512.png']))));
self.addEventListener('fetch',e=>e.respondWith(fetch(e.request).then(r=>{const x=r.clone();if(r.ok&&e.request.method=='GET')caches.open(C).then(c=>c.put(e.request,x));return r}).catch(()=>caches.match(e.request))));
