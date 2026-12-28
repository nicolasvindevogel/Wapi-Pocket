// Ne jamais mettre en cache de requête Supabase, d'API, de PDF ni de contenu utilisateur.
const CACHE='wapilot-mobile-shell-v1.0.2';
const FILES=['./','./index.html','./styles.css','./app.js','./api.js','./operations.js','./rules.js','./invoice-ai.js','./scan.js','./demo.js','./config.js','./manifest.webmanifest','./assets/logo.webp','./assets/icons.svg','./assets/icon-192.png','./assets/icon-512.png','./assets/icon-180.png'];
const VERSION='1.0.2';
const CORE=FILES.filter(x=>!x.startsWith('./assets/'));
const VERSIONED=CORE.filter(x=>/\.(?:js|css|webmanifest)$/.test(x)).map(x=>x+'?v='+VERSION);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{await c.addAll([...CORE,...VERSIONED]);await Promise.allSettled(FILES.filter(x=>x.startsWith('./assets/')).map(x=>c.add(x)));}).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('wapilot-mobile-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),scope=new URL(self.registration.scope);
 if(e.request.method!=='GET'||u.origin!==scope.origin||!u.href.startsWith(scope.href))return;
 const relative='./'+u.pathname.slice(scope.pathname.length);
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('./index.html')));return}
 if(FILES.includes(relative))e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request)));
});
