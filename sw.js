// Ne jamais mettre en cache de requête Supabase, d'API, de PDF ni de contenu utilisateur.
// Correctif GitHub Pages : le squelette inclut désormais les icônes réellement publiées.
const CACHE='wapilot-mobile-shell-wapi-pocket-pwa1';
const FILES=['./','./index.html','./styles.css','./app.js','./api.js','./operations.js','./rules.js','./invoice-ai.js','./scan.js','./demo.js','./config.js','./manifest.webmanifest','./logo.webp','./icons.svg','./icon-192.png','./icon-512.png','./icon-180.png'];
const VERSION='1.0.2';
const VERSIONED=FILES.filter(x=>/\.(?:js|css)$/.test(x)).map(x=>x+'?v='+VERSION);
const INSTALLABLE=['./manifest.webmanifest?v=1.0.2','./manifest.webmanifest?v=1.0.2-pwa1','./icon-192.png?v=pwa1','./icon-512.png?v=pwa1','./icon-180.png?v=pwa1'];
self.addEventListener('install',e=>e.waitUntil(
 caches.open(CACHE).then(c=>c.addAll([...FILES,...VERSIONED,...INSTALLABLE].map(x=>new Request(new URL(x,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())
));
self.addEventListener('activate',e=>e.waitUntil(
 caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE&&(k.startsWith('wapilot-mobile-shell-wapi-pocket-')||k==='wapilot-mobile-shell-v1.0.2')).map(k=>caches.delete(k)))).then(()=>self.clients.claim())
));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),scope=new URL(self.registration.scope);
 if(e.request.method!=='GET'||u.origin!==scope.origin||!u.href.startsWith(scope.href))return;
 const relative='./'+u.pathname.slice(scope.pathname.length);
 const cached=()=>caches.open(CACHE).then(c=>c.match(e.request));
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.open(CACHE).then(c=>c.match(new URL('./index.html',scope)))));return}
 // Le manifeste est relu en ligne : une future mise à jour des icônes n'attend pas l'expiration du cache.
 if(relative==='./manifest.webmanifest'){e.respondWith(fetch(e.request).catch(()=>cached().then(hit=>hit||caches.open(CACHE).then(c=>c.match(new URL('./manifest.webmanifest',scope))))));return}
 if(FILES.includes(relative))e.respondWith(cached().then(hit=>hit||fetch(e.request)));
});
