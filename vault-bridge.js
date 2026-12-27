"use strict";
// Only the unlocked session exposes a cloud client. No old protocol on the web page.
var ReisCloud={connected:()=>false,account:()=>null,disconnect:()=>{}};
var ReisSecure=(()=>{
 let session=null,mod=null;
 async function open(){mod=await import('./vault-session.mjs');session=await mod.openVaultSession(ReisStorage.split);return session}
 function connect(){ReisCloud=createEncryptedCloud(session.vault)}
 function lock(){ReisCloud.disconnect();session?.lock();ReisCloud={connected:()=>false,account:()=>null,disconnect:()=>{}}}
 return {open,connect,lock,load:db=>db.load(),write:(db,s,r)=>db.write(s,r),saveRecovery:(db,r,v)=>db.saveRecovery(r,v),getRecovery:(db,id)=>db.getRecovery(id),recoveryKeys:db=>db.recoveryKeys(),get maxBackup(){return mod?.MAX_BACKUP_BYTES||46*1024*1024}};
})();
