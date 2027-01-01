// Pliki gry w pamięci urządzenia: działa bez internetu, a gdy jest sieć, bierze najnowszą wersję.
const M='mowa-2',C='domek-v25',F=['./','slowka.mp3','gokarty.html','pianino.html','wyspa.html','bajka.html','origami.html','guziki.html','sklepik.html','dwoje.html','lektor.js','manifest.webmanifest','en.html','manifest-en.webmanifest',...['gokarty','pianino','wyspa','bajka','origami','guziki','sklepik','dwoje'].map(x=>x+'-en.html'),'icon-180.png','icon-192.png','icon-512.png',...['latin','latin-ext'].flatMap(s=>[600,800].map(w=>`fonts/baloo-2-${s}-${w}-normal.woff2`))];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('domek-')&&n!==C||n.startsWith('mowa-')&&n!==M).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(r.mode==='navigate'){const pl=new URL(r.url).pathname.split('/').pop(),kl=pl&&pl!=='index.html'&&F.includes(pl)?pl:'./';e.respondWith((async()=>{const c=await caches.open(C);try{const n=await fetch(r.url,{cache:'no-cache',signal:AbortSignal.timeout(4000)});if(n.ok)c.put(kl,n.clone());return n}catch{return(await c.match(kl))||Response.error()}})());return}
 /* nagrania głosu: każde pobiera się przy pierwszym użyciu; po zmianie nagrań podnieść numer */
 if(/-[km]\.mp3$/.test(r.url)){e.respondWith(caches.open(M).then(async c=>{const m=await c.match(r.url);if(m)return m;const n=await fetch(r.url,{cache:'no-cache'});if(n.ok)c.put(r.url,n.clone()).catch(()=>{});return n}));return}
 /* głos lektora (30 MB) pobiera się raz i zostaje przy kolejnych wersjach gry */
 if(/(glos\.bin|ort[^/]*\.(js|wasm))$/.test(r.url)){e.respondWith(caches.open('glos-1').then(async c=>{const m=await c.match(r.url);if(m)return m;const n=await fetch(r);if(n.ok)c.put(r.url,n.clone()).catch(()=>{});return n}));return}
 e.respondWith(caches.match(r).then(m=>m||fetch(r)))});
