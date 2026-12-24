const CACHE='isharti-v6';
const CORE=['./','./index.html','./style.css','./ax1.js','./c2.js','./a3b.js','./d1.js','./d2.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()).catch(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);
  if(url.origin!==location.origin) return;
  const isDoc = req.mode==='navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('index.html');
  if(isDoc){
    e.respondWith(fetch(req,{cache:'no-store'}).then(r=>{
      const cp=r.clone();
      caches.open(CACHE).then(c=>c.put('./index.html',cp)).catch(()=>{});
      return r;
    }).catch(()=>caches.match('./index.html').then(h=>h||caches.match('./'))));
    return;
  }
  e.respondWith(fetch(req,{cache:'no-store'}).then(r=>{
    const cp=r.clone();
    caches.open(CACHE).then(c=>c.put(req,cp)).catch(()=>{});
    return r;
  }).catch(()=>caches.match(req)));
});
