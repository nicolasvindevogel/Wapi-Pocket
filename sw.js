// Ne jamais mettre en cache de requête Supabase, d'API, de PDF ni de contenu utilisateur.
const CACHE='wapilot-mobile-shell-v1.0.0';
const FILES=['./','./index.html','./styles.css','./app.js','./api.js','./rules.js','./scan.js','./demo.js','./config.js','./manifest.webmanifest','./assets/logo.webp','./assets/icons.svg','./assets/icon-192.png','./assets/icon-512.png','./assets/icon-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('wapilot-mobile-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),scope=new URL(self.registration.scope);
 if(e.request.method!=='GET'||u.origin!==scope.origin||!u.href.startsWith(scope.href))return;
 const relative='./'+u.pathname.slice(scope.pathname.length);
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('./index.html')));return}
 if(FILES.includes(relative))e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request)));
});
