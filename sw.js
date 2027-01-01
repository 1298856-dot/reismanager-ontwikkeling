"use strict";
const CACHE='reismanager-kluis-test-shell-0.2.21-release-b';
const ROOT=new URL('./',self.location.href);
const urls=['./','./index.html','./style.css?v=v0221-release-b','./storage.js?v=v0221-release-b','./archive.js?v=v0221-release-b','./cloud-encrypted.js?v=v0221-release-b','./vault-bridge.js?v=v0221-release-b','./vault-session.mjs','./vault-v2.mjs','./sealed-workspace.mjs','./app.js?v=v0221-release-b','./bz-public.json','./manifest.webmanifest','./icon-192.png','./icon-512.png'].map(x=>new URL(x,ROOT).href);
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

// Opt-in refresh session: in-memory only. Worker shutdown revokes it automatically.
const refreshSessions=new Map();
const goodToken=t=>typeof t==='string'&&/^[a-f0-9]{64}$/.test(t);
self.addEventListener('message',e=>{
 const m=e.data,port=e.ports?.[0],source=e.source;
 if(!port||!m||m.protocol!=='rm-refresh-1'||!source?.url)return;
 const url=new URL(source.url);
 if(url.origin!==ROOT.origin||![ROOT.pathname,ROOT.pathname+'index.html'].includes(url.pathname)||!goodToken(m.token)){port.postMessage({ok:false});return}
 const now=Date.now();for(const [token,v] of refreshSessions)if(v.expires<=now)refreshSessions.delete(token);
 const answer=(value={})=>port.postMessage({ok:true,...value});
 if(m.action==='forget'){refreshSessions.delete(m.token);answer();return}
 if(m.action==='store'){
  const c=m.capability,minutes=m.minutes;
  if(![5,15,30].includes(minutes)||!c?.descriptor||c.key?.extractable!==false||c.key.algorithm?.name!=='AES-GCM'||c.tagKey?.extractable!==false||c.tagKey.algorithm?.name!=='HMAC'){port.postMessage({ok:false});return}
  refreshSessions.set(m.token,{capability:c,minutes,expires:now+minutes*60000});answer({expires:now+minutes*60000});return
 }
 const entry=refreshSessions.get(m.token);if(!entry){port.postMessage({ok:false});return}
 if(m.action==='touch'){entry.expires=now+entry.minutes*60000;answer({expires:entry.expires});return}
 if(m.action==='resume'){answer({capability:entry.capability,minutes:entry.minutes,expires:entry.expires});return}
 port.postMessage({ok:false})
});
