// Isolated security proof, NOT a production application or migration.
const VERSION = 2;
const FORMAT = 'reismanager-vault-manual-dev-v2';
const ITERATIONS = 600000;
const LIMIT = 32 * 1024 * 1024; // prototype cap; not a production storage limit
const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });
const bytes = s => encoder.encode(s);
const random = n => crypto.getRandomValues(new Uint8Array(n));
function b64(a) {
  let s = '';
  for (let i=0;i<a.length;i+=8192) s+=String.fromCharCode(...a.subarray(i,i+8192));
  return btoa(s);
}
function un64(s, max=LIMIT+16) {
  // Linear character/padding validation: avoid recursive regexp overflow on large, valid ciphertext.
  if(typeof s!=='string'||s.length>Math.ceil(max/3)*4||s.length%4!==0||/[^A-Za-z0-9+/=]/.test(s)) throw Error('Ongeldige codering');
  const pad=s.indexOf('=');
  if(pad!==-1&&(pad<s.length-2||s.slice(pad)!=='='.repeat(s.length-pad)))throw Error('Ongeldige codering');
  const binary=atob(s),a=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)a[i]=binary.charCodeAt(i);
  if(a.length>max||b64(a)!==s)throw Error('Ongeldige codering');
  return a;
}
function exact(s,n) {const a=un64(s,n);if(a.length!==n)throw Error('Ongeldige lengte');return a}
function only(o,keys){return o && typeof o==='object' && !Array.isArray(o) && Object.keys(o).length===keys.length && keys.every(k=>Object.hasOwn(o,k))}
const descriptorKeys=['format','version','id','kdf','iterations','salt','wrapIv','wrappedKey'];
const recordKeys=['format','version','vault','kind','revision','iv','ciphertext'];
function check(d) {
  if(!only(d,descriptorKeys)||d.format!==FORMAT||d.version!==VERSION||d.kdf!=='PBKDF2-SHA256'||d.iterations!==ITERATIONS||typeof d.id!=='string'||! /^[0-9a-f]{32}$/.test(d.id))throw Error('Onbekend kluisformaat');
  exact(d.salt,16);exact(d.wrapIv,12);exact(d.wrappedKey,48);
}
export function validateBundle(bundle,kind,revision) {
  if(!only(bundle,['descriptor','record']))throw Error('Ongeldige kluisbundel');
  const {descriptor:d,record:r}=bundle;check(d);binding(d,kind,revision);
  if(!only(r,recordKeys)||r.format!==FORMAT||r.version!==VERSION||r.vault!==d.id||r.kind!==kind||r.revision!==revision)throw Error('Ongeldige versleutelde revisie');
  exact(r.iv,12);if(un64(r.ciphertext).length<16)throw Error('Onvolledige versleutelde revisie');
  return true;
}
function header(d) {return JSON.stringify([FORMAT,VERSION,d.id,d.kdf,d.iterations,d.salt])}
async function derive(phrase,salt) {
  // For the proof only. Final passphrase/recovery policy not selected.
  if(typeof phrase!=='string'||phrase.length<20||phrase.length>256)throw Error('Gebruik een lange kluiswachtzin (20–256 tekens)');
  const p=bytes(phrase);
  try {
    const key=await crypto.subtle.importKey('raw',p,'PBKDF2',false,['deriveKey']);
    return await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:ITERATIONS},key,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  } finally {p.fill(0)}
}
function aes(iv,aad){return {name:'AES-GCM',iv,additionalData:bytes(aad),tagLength:128}}
const kinds=new Set(['workspace','backup','conflict-local','conflict-cloud','conflict-base','conflict-bundle','cloud','archive']);
function binding(d,kind,revision){if(!kinds.has(kind)||(kind==='cloud'?(typeof revision!=='string'||! /^[0-9a-f]{64}$/.test(revision)):(!Number.isSafeInteger(revision)||revision<0)))throw Error('Ongeldige bestemming of revisie');return JSON.stringify([header(d),kind,revision])}
async function session(d,raw,resumed=null) {
  const material=resumed?null:await crypto.subtle.importKey('raw',raw,'HKDF',false,['deriveKey']);
  const params=info=>({name:'HKDF',hash:'SHA-256',salt:exact(d.salt,16),info:bytes(FORMAT+'|'+info)});
  let key=resumed?resumed.key:await crypto.subtle.deriveKey(params('data-encryption'),material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  let tagKey=resumed?resumed.tagKey:await crypto.subtle.deriveKey(params('content-fingerprint'),material,{name:'HMAC',hash:'SHA-256',length:256},false,['sign']);
  let epoch=0;
  const descriptor=Object.freeze({...d});
  function get(){if(!key)throw Error('Kluis vergrendeld');return key}
  return Object.freeze({
    descriptor,
    get locked(){return !key},
    refreshCapability(){return {descriptor,key:get(),tagKey}},
    lock(){epoch++;key=null;tagKey=null},
    async tag(data){
      get();const e=epoch;if(!(data instanceof Uint8Array)||data.length>LIMIT)throw Error('Gegevens buiten de groottegrens');
      const sig=await crypto.subtle.sign('HMAC',tagKey,data);
      if(e!==epoch)throw Error('Kluis vergrendeld');
      return Array.from(new Uint8Array(sig),n=>n.toString(16).padStart(2,'0')).join('');
    },
    async seal(kind,revision,data){
      const k=get(),e=epoch;
      if(!(data instanceof Uint8Array)||data.length>LIMIT)throw Error('Bestand buiten de groottegrens');
      const iv=random(12);
      const cipher=await crypto.subtle.encrypt(aes(iv,binding(d,kind,revision)),k,data);
      if(e!==epoch)throw Error('Kluis vergrendeld');
      return {format:FORMAT,version:VERSION,vault:d.id,kind,revision,iv:b64(iv),ciphertext:b64(new Uint8Array(cipher))};
    },
    async open(kind,revision,record){
      const k=get(),e=epoch;
      if(!record||record.format!==FORMAT||record.version!==VERSION||record.vault!==d.id||record.kind!==kind||record.revision!==revision)throw Error('Bestand hoort niet bij deze kluis of revisie');
      const iv=exact(record.iv,12), ct=un64(record.ciphertext);
      if(ct.length<16)throw Error('Onvolledig bestand');
      let plain;
      try{plain=new Uint8Array(await crypto.subtle.decrypt(aes(iv,binding(d,kind,revision)),k,ct))}catch{throw Error('Versleutelde gegevens beschadigd of ongeldig')}
      if(e!==epoch){plain.fill(0);throw Error('Kluis vergrendeld')}
      return plain;
    }
  });
}
export async function createVault(phrase) {
  const d={format:FORMAT,version:VERSION,id:Array.from(random(16),x=>x.toString(16).padStart(2,'0')).join(''),kdf:'PBKDF2-SHA256',iterations:ITERATIONS,salt:b64(random(16)),wrapIv:b64(random(12))};
  const key=await derive(phrase,exact(d.salt,16));const raw=random(32);
  try {
    d.wrappedKey=b64(new Uint8Array(await crypto.subtle.encrypt(aes(exact(d.wrapIv,12),header(d)),key,raw)));
    return await session(d,raw);
  } finally {raw.fill(0)}
}
export async function unlockVault(d,phrase) {
  check(d);d=structuredClone(d);
  const key=await derive(phrase,exact(d.salt,16));let raw;
  try {
    raw=new Uint8Array(await crypto.subtle.decrypt(aes(exact(d.wrapIv,12),header(d)),key,exact(d.wrappedKey,48)));
  } catch {throw Error('Wachtzin onjuist of kluis beschadigd')}
  try{return await session(d,raw)}finally{raw.fill(0)}
}
// Non-extractable CryptoKeys can be cloned in memory, never serialized as raw key bytes.
export async function resumeVault(d,capability){
 check(d);
 const c=capability,k=c?.key,h=c?.tagKey;
 if(!c||!c.descriptor||descriptorKeys.some(name=>c.descriptor[name]!==d[name])||
 !k||k.type!=='secret'||k.extractable!==false||k.algorithm?.name!=='AES-GCM'||k.algorithm.length!==256||!k.usages.includes('decrypt')||!k.usages.includes('encrypt')||
 !h||h.type!=='secret'||h.extractable!==false||h.algorithm?.name!=='HMAC'||h.algorithm.hash?.name!=='SHA-256'||!h.usages.includes('sign'))throw Error('Sessie niet geldig');
 return session(structuredClone(d),null,c);
}
export async function encodeSnapshot(vault,kind,revision,state) {
  const p=bytes(JSON.stringify(state));
  try{return {descriptor:vault.descriptor,record:await vault.seal(kind,revision,p)}}finally{p.fill(0)}
}
export async function decodeSnapshot(vault,kind,revision,bundle) {
  validateBundle(bundle,kind,revision);
  if(descriptorKeys.some(k=>bundle.descriptor[k]!==vault.descriptor[k]))throw Error('Andere kluis');
  const p=await vault.open(kind,revision,bundle.record);
  try{return JSON.parse(decoder.decode(p))}finally{p.fill(0)}
}
