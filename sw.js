// Offline-Start: Seite zuerst aus dem Netz (damit Updates ankommen), sonst aus dem Speicher.
const C='uke-v2',FILES=['./','manifest.webmanifest','icon-180.png?v=2','icon-192.png?v=2','icon-512.png?v=2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('uke-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(r.mode==='navigate'){
    const net=fetch(r.url,{cache:'no-cache'}).then(x=>{if(!x.ok)throw 0;const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put('./',y)));return x});
    const old=()=>caches.match('./');
    // bei sehr langsamem Netz nach 3 Sekunden die gespeicherte Fassung zeigen
    e.respondWith(Promise.race([net,new Promise((_,n)=>setTimeout(n,3000))]).catch(async()=>await old()||net));
    e.waitUntil(net.catch(()=>{}));return}
  if(u.origin===location.origin||/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok||x.type==='opaque'){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,y)))}return x})));
});
