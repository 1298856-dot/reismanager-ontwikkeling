"use strict";
const CACHE='reismanager-kluis-test-shell-0.2.8';
const ROOT=new URL('./',self.location.href);
const urls=['./','./index.html','./style.css?v=dev028','./storage.js?v=dev028','./archive.js?v=dev028','./cloud-encrypted.js?v=dev028','./vault-bridge.js?v=dev028','./vault-session.mjs','./vault-v2.mjs','./sealed-workspace.mjs','./app.js?v=dev028','./bz-public.json','./manifest.webmanifest','./icon-192.png','./icon-512.png'].map(x=>new URL(x,ROOT).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(urls))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('reismanager-kluis-test-shell-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==ROOT.origin||!u.href.startsWith(ROOT.href))return;
 if(req.mode==='navigate'&&(u.pathname===ROOT.pathname||u.pathname===ROOT.pathname+'index.html')){
   e.respondWith(caches.open(CACHE).then(async c=>(await c.match(urls[0]))||fetch(req)));return;
 }
 if(u.href===new URL('./bz-public.json',ROOT).href){
  e.respondWith(caches.open(CACHE).then(async c=>{try{const r=await fetch(req);if(!r.ok)throw Error('Bron niet beschikbaar');const d=await r.clone().json();if(d.format!=='reismanager-bz-public-v1'||!d.advice||!d.representation)throw Error('Bronformaat');await c.put(req,r.clone());return r}catch{return (await c.match(req))||new Response('{}',{status:503,headers:{'Content-Type':'application/json'}})}}));return
 }
 if(urls.includes(u.href))e.respondWith(caches.open(CACHE).then(async c=>(await c.match(req))||fetch(req)));
});
