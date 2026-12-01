var C="trememo-v3";
var A=["./","index.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"];
self.addEventListener("install",function(e){
  e.waitUntil(caches.open(C).then(function(c){return c.addAll(A.map(function(u){return new Request(u,{cache:"reload"})}))}).then(function(){return self.skipWaiting()}));
});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener("fetch",function(e){
  var r=e.request;
  if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  // 画面(HTML)は常に最新を優先し、オフライン時だけ保存済みを使う
  if(r.mode==="navigate"||/index\.html$/.test(r.url)){
    e.respondWith(fetch(r,{cache:"no-cache"}).then(function(res){
      if(res&&res.ok){var cp=res.clone();caches.open(C).then(function(c){c.put(r,cp)})}
      return res;
    }).catch(function(){return caches.match(r).then(function(h){return h||caches.match("index.html")})}));
    return;
  }
  e.respondWith(caches.match(r).then(function(hit){return hit||fetch(r)}));
});
