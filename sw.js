// Pliki gry w pamięci urządzenia: działa bez internetu, a gdy jest sieć, bierze najnowszą wersję.
const C='domek-v8',F=['./','slowka.mp3','gokarty.html','pianino.html','wyspa.html','bajka.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png',...['latin','latin-ext'].flatMap(s=>[600,800].map(w=>`fonts/baloo-2-${s}-${w}-normal.woff2`))];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('domek-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(r.mode==='navigate'){const pl=new URL(r.url).pathname.split('/').pop(),kl=pl&&pl!=='index.html'&&F.includes(pl)?pl:'./';e.respondWith((async()=>{const c=await caches.open(C);try{const n=await fetch(r.url,{cache:'no-cache',signal:AbortSignal.timeout(4000)});if(n.ok)c.put(kl,n.clone());return n}catch{return(await c.match(kl))||Response.error()}})());return}
 e.respondWith(caches.match(r).then(m=>m||fetch(r)))});
