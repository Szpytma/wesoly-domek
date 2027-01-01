// Pliki gry w pamięci urządzenia: działa bez internetu, a gdy jest sieć, bierze najnowszą wersję.
const C='domek-v22',F=['./','slowka.mp3','polski-k.mp3','polski-m.mp3','gokarty.html','pianino.html','wyspa.html','bajka.html','origami.html','guziki.html','sklepik.html','sklepik-k.mp3','sklepik-m.mp3','lektor.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png',...['latin','latin-ext'].flatMap(s=>[600,800].map(w=>`fonts/baloo-2-${s}-${w}-normal.woff2`))];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('domek-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(r.mode==='navigate'){const pl=new URL(r.url).pathname.split('/').pop(),kl=pl&&pl!=='index.html'&&F.includes(pl)?pl:'./';e.respondWith((async()=>{const c=await caches.open(C);try{const n=await fetch(r.url,{cache:'no-cache',signal:AbortSignal.timeout(4000)});if(n.ok)c.put(kl,n.clone());return n}catch{return(await c.match(kl))||Response.error()}})());return}
 /* głos lektora (30 MB) pobiera się raz i zostaje przy kolejnych wersjach gry */
 if(/(glos\.bin|ort[^/]*\.(js|wasm))$/.test(r.url)){e.respondWith(caches.open('glos-1').then(async c=>{const m=await c.match(r.url);if(m)return m;const n=await fetch(r);if(n.ok)c.put(r.url,n.clone()).catch(()=>{});return n}));return}
 e.respondWith(caches.match(r).then(m=>m||fetch(r)))});
