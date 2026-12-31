'use strict';
const PREFIX='sudoku-shell-';
const CACHE=PREFIX+'v0.2.0';
const FILES=['./','./index.html','./style.css','./app.js','./manifest.json','./icon.png','./repo.json'];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url),scope=new URL(self.registration.scope);
 if(url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 const shell=FILES.map(f=>new URL(f,scope).href);
 if(req.mode==='navigate'&&(url.pathname===scope.pathname||url.pathname===new URL('index.html',scope).pathname)){
  event.respondWith(fetch(req).then(r=>{if(!r.ok)throw Error('Unavailable');return r}).catch(()=>caches.match(new URL('index.html',scope).href)));return;
 }
 if(url.pathname===new URL('repo.json',scope).pathname&&req.cache==='no-store')return;
 if(shell.includes(url.href))event.respondWith(caches.open(CACHE).then(cache=>cache.match(req)).then(r=>r||fetch(req)));
});
