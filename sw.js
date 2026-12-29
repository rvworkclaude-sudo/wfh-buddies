/* Offline shell, scoped to the exact deployment path (including GitHub Pages repository). */
const SCOPE=new URL("./",self.location.href).pathname;
const PREFIX="buddyhub-offline-shell:"+SCOPE+":";
const CACHE=PREFIX+"hybrid-v28",BUILD="hybrid28";
const FILES=["./","./index.html","./styles.css?v=hybrid28","./theme.js?v=hybrid28","./vendor/jsQR.js?v=hybrid28","./payment-qr.js?v=hybrid28","./compat.js?v=hybrid28","./core.js?v=hybrid28","./cloud.js?v=hybrid28","./app.js?v=hybrid28","./timezone.js?v=hybrid28","./manifest.webmanifest","./icon-192.png","./icon-512.png","./maskable-512.png"];
const absolute=FILES.map(f=>new URL(f,self.location.href).href);
self.addEventListener("install",event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()).then(async()=>{for(const client of await self.clients.matchAll({type:"window"}))client.postMessage({type:"buddyhub-version",build:BUILD})}))});
self.addEventListener("message",event=>{if(event.data?.type==="buddyhub-version-query")event.source?.postMessage({type:"buddyhub-version",build:BUILD})});
self.addEventListener("fetch",event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=="GET"||url.origin!==self.location.origin||!url.pathname.startsWith(SCOPE))return;
 if(req.mode==="navigate"){event.respondWith(caches.open(CACHE).then(async cache=>{try{const response=await fetch(req,{cache:"no-store"});if(response.ok&&!response.redirected&&response.headers.get("content-type")?.includes("text/html")){await cache.put(new URL("./index.html",self.location.href).href,response.clone());return response}return await cache.match("./index.html")||await cache.match("./")||response}catch{return await cache.match("./index.html")||await cache.match("./")||Response.error()}}));return}
 if(!absolute.includes(url.href))return;
 event.respondWith(caches.open(CACHE).then(async cache=>{const hit=await cache.match(req);if(hit)return hit;const response=await fetch(req);if(response.ok)await cache.put(req,response.clone());return response}))
});

self.addEventListener("push",event=>{
 let m={title:"BuddyHub",body:"Open BuddyHub to view your update.",tag:"buddyhub"};
 try{m={...m,...event.data.json()}}catch{}
 event.waitUntil(self.registration.showNotification(String(m.title).slice(0,100),{body:String(m.body).slice(0,200),icon:"./icon-192.png",badge:"./icon-192.png",tag:String(m.tag||"buddyhub"),data:{page:m.page},renotify:false}));
});
self.addEventListener("notificationclick",event=>{
 event.notification.close();
 event.waitUntil((async()=>{const url=new URL("./",self.location.href);const page=event.notification.data?.page;if(["Today","Overview","Calendar","My pay","Messages"].includes(page))url.searchParams.set("page",page);let clients=await self.clients.matchAll({type:"window",includeUncontrolled:true});let existing=clients.find(c=>c.url.startsWith(new URL("./",self.location.href).href));if(existing){await existing.focus();existing.postMessage({type:"buddyhub-nav",page});return}await self.clients.openWindow(url.href)})());
});
