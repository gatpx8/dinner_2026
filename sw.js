// 電波が弱いときも開けるようにする。つながるときは必ず新しい版を取りに行く。
const C="goyomi-v3";
const FILES=["./","index.html","data.js","titles.woff2","manifest.json","icon-180.png","icon-192.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("goyomi-")&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(C),old=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    if(!old)return net;
    // 4秒待っても届かなければ、保存してある版を出す
    net.catch(()=>{});
    return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),4000))]);
  })());
});
