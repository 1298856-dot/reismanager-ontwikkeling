// Integration checkpoint; separate database, no legacy write path.
import {createVault,unlockVault,resumeVault,encodeSnapshot,decodeSnapshot,validateBundle} from './vault-v2.mjs';
import {createSealedWorkspace,openSealedRepo} from './sealed-workspace.mjs';

export const MAX_BACKUP_BYTES=46*1024*1024;
const copy=x=>JSON.parse(JSON.stringify(x));
export function createVaultSession(repo,validate){
 let vault=null,workspace=null;
 const requireOpen=()=>{if(!vault||vault.locked)throw Error('Kluis vergrendeld');return vault};
 const activate=v=>{vault=v;workspace=createSealedWorkspace({vault:v,repo,validate})};
 const close=()=>{vault?.lock();vault=workspace=null};
 async function readBackupWith(v,b){
   validateBundle(b,'backup',b?.record?.revision);
   const payload=await decodeSnapshot(v,'backup',b.record.revision,b);
   await validate(payload);
   delete payload.cloudLink;
   return payload;
 }
 async function start(v,s){
   activate(v);
   try{
     if(await repo.read())throw Error('Er bestaat al een kluis. Niets vervangen.');
     const revision=await workspace.write(s,0);
     return {state:s,revision};
   }catch(e){close();throw e}
 }
 return {
   get vault(){return requireOpen()},
   get unlocked(){return !!vault&&!vault.locked},
   async exists(){return !!(await repo.read())},
   async create(phrase,s){
     if(await repo.read())throw Error('Er bestaat al een kluis.');
     const data=copy(s);delete data.cloudLink;await validate(data);
     return start(await createVault(phrase),data);
   },
   async importBackup(phrase,b){
     if(await repo.read())throw Error('Er bestaat al een kluis.');
     validateBundle(b,'backup',b?.record?.revision);
     const v=await unlockVault(b.descriptor,phrase);
     try{return await start(v,await readBackupWith(v,b))}catch(e){v.lock();throw e}
   },
   async unlock(phrase){
     const current=await repo.read();if(!current)throw Error('Geen kluis gevonden.');
     validateBundle(current,'workspace',current.record.revision);
     activate(await unlockVault(current.descriptor,phrase));
     try{return await workspace.load()}catch(e){close();throw e}
   },
   refreshCapability(){return requireOpen().refreshCapability()},
   async resume(capability){
     const current=await repo.read();if(!current)throw Error('Geen kluis gevonden.');
     validateBundle(current,'workspace',current.record.revision);
     activate(await resumeVault(current.descriptor,capability));
     try{return await workspace.load()}catch(e){close();throw e}
   },
   async load(){requireOpen();return workspace.load()},
   async write(s,expected){requireOpen();return workspace.write(s,expected)},
   async backup(s,revision){requireOpen();return workspace.backup(s,revision)},
   async readBackup(b){return readBackupWith(requireOpen(),b)},
   async saveRecovery(record,expected){
     const v=requireOpen();
     if(!record?.id||!record.local||!record.remote||(!record.base&&!(record.type==='reconnect'&&record.base===null)))throw Error('Ongeldige conflictkopie');
     const b=await encodeSnapshot(v,'conflict-bundle',expected,record);
     if(JSON.stringify(await decodeSnapshot(v,'conflict-bundle',expected,b))!==JSON.stringify(record))throw Error('Conflictkopie niet bevestigd');
     await repo.saveRecovery(record.id,b,expected);
     if(JSON.stringify(await repo.readRecovery(record.id))!==JSON.stringify(b))throw Error('Conflictkopie niet bevestigd');
   },
   async recoveryKeys(){requireOpen();return repo.recoveryKeys()},
   async getRecovery(id){
     const v=requireOpen(),b=await repo.readRecovery(id);
     if(!b)throw Error('Conflictkopie niet gevonden');
     const r=await decodeSnapshot(v,'conflict-bundle',b.record.revision,b);
     if(r.id!==id)throw Error('Conflictkopie wijkt af');
     return r;
   },
   lock:close,
 };
}
export async function openVaultSession(validate){
 if(!globalThis.isSecureContext||!crypto.subtle||!indexedDB)throw Error('Veilige HTTPS-omgeving met lokale opslag vereist.');
 return createVaultSession(await openSealedRepo(),validate);
}
