/* إشاري — service worker v7: cache-first للأصول الثابتة، network-first للصفحة */
const CACHE='isharti-v8';
const VENDOR='isharti-vendor-v1';
const CORE=['./','./index.html','./style.css','./ax1.js','./c2.js','./a3b.js','./d1.js','./d2.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const STATIC=/\.(js|css|png|jpg|jpeg|webp|svg|webmanifest|mp4|woff2?)$/i;

self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    try{
      const c=await caches.open(CACHE);
      await Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})));
    }catch(_){}
    await self.skipWaiting();
  })());
});

self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    const ks=await caches.keys();
    await Promise.all(ks.filter(k=>k!==CACHE&&k!==VENDOR).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);

  /* محرّك الكاميرا (MediaPipe) والموديل: كاش دائم — أول تحميل بس من الشبكة */
  if(url.origin!==location.origin){
    if(/cdn\.jsdelivr\.net|storage\.googleapis\.com/.test(url.hostname)){
      e.respondWith((async()=>{
        const hit=await caches.match(req,{ignoreSearch:true});
        if(hit) return hit;
        try{
          const r=await fetch(req);
          if(r && (r.ok||r.type==='opaque')){ const cp=r.clone(); caches.open(VENDOR).then(c=>c.put(req,cp)).catch(()=>{}); }
          return r;
        }catch(_){ return (await caches.match(req))||new Response('',{status:504}); }
      })());
    }
    return; /* أي مصدر خارجي تاني: شبكة عادي */
  }
  const isDoc = req.mode==='navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('index.html');

  if(isDoc){
    e.respondWith((async()=>{
      const net=fetch(req,{cache:'no-store'}).then(r=>{
        if(r && r.ok){ const cp=r.clone(); caches.open(CACHE).then(c=>{c.put('./index.html',cp.clone()); c.put('./',cp);}).catch(()=>{}); }
        return r;
      });
      const timeout=new Promise(res=>setTimeout(()=>res(null),3000));
      const win=await Promise.race([net.catch(()=>null),timeout]);
      if(win) return win;
      const hit=(await caches.match('./index.html'))||(await caches.match('./'))||(await caches.match(req));
      return hit||net.catch(()=>new Response('offline',{status:503,headers:{'content-type':'text/plain; charset=utf-8'}}));
    })());
    return;
  }

  if(STATIC.test(url.pathname)){
    e.respondWith((async()=>{
      const hit=await caches.match(req,{ignoreSearch:true});
      if(hit) return hit;
      try{
        const r=await fetch(req,{cache:'no-store'});
        if(r && r.ok && r.type!=='opaque'){ const cp=r.clone(); caches.open(CACHE).then(c=>c.put(req,cp)).catch(()=>{}); }
        return r;
      }catch(_){
        const again=await caches.match(req,{ignoreSearch:true});
        return again||new Response('',{status:504});
      }
    })());
    return;
  }

  e.respondWith(fetch(req).catch(()=>caches.match(req)));
});
