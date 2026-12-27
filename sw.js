// Funziona anche senza rete: con la rete prende sempre la versione nuova, senza rete usa l'ultima salvata.
const C='allenamento-10',FILES=['./','index.html','app.js','figure.js','scene.js','tutorial.js','piano.js','scheda.js','manifest.webmanifest','manubrio.svg','manubrio-48.png','manubrio-180.png','manubrio-192.png','manubrio-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
// tocca solo le proprie cache: sullo stesso indirizzo possono esserci altre app
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('allenamento-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
 if(e.request.method!=='GET'||u.pathname.endsWith('.mp4')||!(u.origin===location.origin||font))return; // i dati su GitHub non vanno mai in cache
 e.respondWith((async()=>{const c=await caches.open(C);if(font){const h=await c.match(e.request);if(h)return h}
  try{const r=await fetch(e.request,font?{}:{cache:'no-cache'});if(r.ok||r.type==='opaque')e.waitUntil(c.put(e.request,r.clone()));return r}
  catch(x){return await c.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'?await c.match('./'):null)||Response.error()}})())});
