// Development adapter. Never opens, clears, or migrates the existing local database.
import {encodeSnapshot,decodeSnapshot,validateBundle} from './vault-v2.mjs';
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const kind='workspace';
export function createSealedWorkspace({vault,repo,validate}) {
  async function checked(k,r,b) {
    const s=await decodeSnapshot(vault,k,r,b);
    await validate(s);
    return s;
  }
  async function wrap(k,r,s) {
    await validate(s);
    const b=await encodeSnapshot(vault,k,r,s);
    if(!equal(await checked(k,r,b),s))throw Error('Herleescontrole mislukt');
    return b;
  }
  return {
    async load() {
      const b=await repo.read();
      if(!b)return {revision:0,state:null};
      return {revision:b.record.revision,state:await checked(kind,b.record.revision,b)};
    },
    async write(s,expected) {
      if(!Number.isSafeInteger(expected)||expected<0||expected>=Number.MAX_SAFE_INTEGER)throw Error('Ongeldige revisie');
      const prior=await repo.read();
      if(prior)await checked(kind,prior.record.revision,prior);
      if((prior?.record.revision||0)!==expected)throw Error('Lokale revisie gewijzigd');
      const rev=expected+1,b=await wrap(kind,rev,s);
      await repo.compareAndSet(expected,b);
      const current=await repo.read();
      if(!current||!equal(current,b)||!equal(await checked(kind,rev,current),s))throw Error('Lokale opslag niet bevestigd');
      return rev;
    },
    async backup(s,revision=0) {
      const clean=structuredClone(s);delete clean.cloudLink;
      return wrap('backup',revision,clean);
    },
    async readBackup(b){return checked('backup',b.record.revision,b)},
    async saveConflict({local,remote,base},revision=0) {
      for(const s of [local,remote,base])await validate(s);
      const bundle=await encodeSnapshot(vault,'conflict-bundle',revision,{local,remote,base});
      if(!equal(await decodeSnapshot(vault,'conflict-bundle',revision,bundle),{local,remote,base}))throw Error('Herstelkopie niet bevestigd');
      const key='recovery:'+crypto.randomUUID();
      await repo.saveRecovery(key,bundle);
      if(!equal(await repo.readRecovery(key),bundle))throw Error('Herstelkopie niet bevestigd');
      return key;
    },
    async readConflict(key){
      const b=await repo.readRecovery(key);if(!b)throw Error('Herstelkopie ontbreekt');
      const originals=await decodeSnapshot(vault,'conflict-bundle',b.record.revision,b);
      for(const s of [originals.local,originals.remote,originals.base])await validate(s);
      return originals;
    },
    async sealArchive(data,revision=0) {
      const bundle={descriptor:vault.descriptor,record:await vault.seal('archive',revision,data)};
      const plain=await this.openArchive(bundle);
      try{if(plain.length!==data.length||plain.some((v,i)=>v!==data[i]))throw Error('Archief niet bevestigd')}finally{plain.fill(0)}
      return bundle;
    },
    async openArchive(bundle){
      validateBundle(bundle,'archive',bundle.record.revision);
      if(!equal(bundle.descriptor,vault.descriptor))throw Error('Andere kluis');
      return vault.open('archive',bundle.record.revision,bundle.record);
    }
  };
}
export function openSealedRepo() {
  const name='reismanager-encrypted-dev-v2',store='sealed';
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open(name,1);
    req.onupgradeneeded=()=>req.result.createObjectStore(store);
    req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('Kluisopslag geblokkeerd'));
    req.onsuccess=()=>{
      const db=req.result;
      function tx(mode,fn) {
        return new Promise((ok,fail)=>{
          const t=db.transaction(store,mode),s=t.objectStore(store);
          let value,err;
          function abort(e){err=e;try{t.abort()}catch{}}
          function get(k,cb){const r=s.get(k);r.onsuccess=()=>{try{cb(r.result)}catch(e){abort(e)}}}
          t.oncomplete=()=>ok(value);t.onabort=()=>fail(err||t.error||Error('Opslag geannuleerd'));
          try{fn(s,get,v=>value=v,abort)}catch(e){abort(e)}
        });
      }
      const read=k=>tx('readonly',(s,get,set)=>get(k,set));
      resolve({
        read:()=>read('current'),
        compareAndSet(expected,bundle) {
          validateBundle(bundle,'workspace',expected+1);
          return tx('readwrite',(s,get,set,abort)=>get('current',old=>{
            if((old?.record.revision||0)!==expected||(old&&!equal(old.descriptor,bundle.descriptor)))return abort(Error('Lokale revisie of kluis gewijzigd'));
            s.put(bundle,'current');
          }));
        },
        saveRecovery(key,bundle,expected){
          if(!/^recovery:[0-9a-f-]{36}$/.test(key))throw Error('Ongeldige herstelsleutel');
          validateBundle(bundle,'conflict-bundle',bundle.record.revision);
          return tx('readwrite',(s,get,set,abort)=>{
            get('current',old=>{
              if(!old||!equal(old.descriptor,bundle.descriptor)||(expected!==undefined&&old.record.revision!==expected))return abort(Error('Kluis of lokale revisie gewijzigd'));
              const r=s.count();r.onsuccess=()=>{if(r.result>=11)return abort(Error('Herstelopslag vol; niets verwijderd'));s.add(bundle,key)};
            });
          });
        },
        readRecovery:read,
        recoveryKeys:()=>tx('readonly',(s,get,set)=>{const r=s.getAllKeys();r.onsuccess=()=>set(r.result.filter(k=>typeof k==='string'&&k.startsWith('recovery:')))}),
        close:()=>db.close()
      });
    };
  });
}
