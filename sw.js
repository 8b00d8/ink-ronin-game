// The page comes from the network when it can. Everything else is kept with the version it belongs to.
// For a new version: put the scripts in a new folder (4/, 5/ ...), point index.html and FILES at it, and raise NAME.
const NAME='ink-ronin-4',FILES=['./', 'index.html', '4/art.js', '4/game.js', '4/render3d.js', '4/three.module.min.js', 'manifest.webmanifest', 'fonts/potta.woff2', 'fonts/yuji.woff2', 'fonts/zen500.woff2', 'fonts/zen700.woff2', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('ink-ronin-')&&n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(NAME),old=await c.match(e.request,{ignoreSearch:true});
    if(old&&e.request.mode!=='navigate')return old;
    const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    if(!old)return net;
    return Promise.race([net.then(r=>r.ok?r:old,()=>old),new Promise(r=>setTimeout(r,2500,old))]);
  })());
});
