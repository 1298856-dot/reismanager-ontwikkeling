"use strict";
const CACHE='reismanager-ontwikkeling-shell-0.1.3';
const ROOT=new URL('./',self.location.href);
const urls=['./','./index.html','./style.css?v=dev013','./storage.js?v=dev013','./archive.js?v=dev013','./cloud.js?v=dev013','./app.js?v=dev013','./manifest.webmanifest','./icon-192.png','./icon-512.png'].map(x=>new URL(x,ROOT).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(urls))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('reismanager-ontwikkeling-shell-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==ROOT.origin||!u.href.startsWith(ROOT.href))return;
 if(req.mode==='navigate'&&(u.pathname===ROOT.pathname||u.pathname===ROOT.pathname+'index.html')){
   e.respondWith(caches.open(CACHE).then(async c=>(await c.match(urls[0]))||fetch(req)));return;
 }
 if(urls.includes(u.href))e.respondWith(caches.open(CACHE).then(async c=>(await c.match(req))||fetch(req)));
});
