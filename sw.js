const V="funghi-v3",IMG="funghi-foto-v1",API="funghi-api-v1";
const SHELL=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("funghi-")&&![V,IMG,API].includes(x)).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const put=(name,req,res)=>{if(res&&(res.ok||res.type==="opaque")){const cp=res.clone();caches.open(name).then(c=>c.put(req,cp))}return res};
self.addEventListener("fetch",e=>{
  const req=e.request;if(req.method!=="GET")return;
  const url=new URL(req.url);
  if(url.origin===location.origin){
    e.respondWith(fetch(req).then(r=>put(V,req,r)).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match("./index.html"))));
  }else if(url.hostname==="upload.wikimedia.org"||/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)){
    // immagini e font: prima la copia salvata sul telefono
    e.respondWith(caches.match(req,{ignoreVary:true}).then(r=>r||fetch(req).then(n=>put(IMG,req,n))));
  }else if(url.hostname==="commons.wikimedia.org"||url.hostname==="query.wikidata.org"){
    // dati delle foto: prima la rete, poi la copia salvata
    e.respondWith(fetch(req).then(n=>put(API,req,n)).catch(()=>caches.match(req)));
  }
});
