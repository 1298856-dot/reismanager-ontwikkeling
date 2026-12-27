"use strict";
// Development storage: isolated database name, not a separate security origin.
const ReisStorage = (() => {
  const name = 'reismanager-ontwikkeling-v1';
  const schema = 1;
  const mimetypes = {PDF:'application/pdf',PNG:'image/png',JPEG:'image/jpeg',TXT:'text/plain'};
  const request = r => new Promise((resolve,reject) => {r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
  const complete = tx => new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('Transactie afgebroken'));tx.onerror=()=>{}});
  function open(){
    return new Promise((resolve,reject)=>{
      const r=indexedDB.open(name,schema);
      r.onupgradeneeded=()=>{const db=r.result;db.createObjectStore('workspace');db.createObjectStore('files');};
      r.onsuccess=()=>{const db=r.result;db.onversionchange=()=>db.close();resolve(db)};
      r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Sluit andere vensters van Reismanager'));
    });
  }
  async function sha(bytes){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')}
  function fromData(data, type){
    const m=/^data:([^;,]*);base64,([A-Za-z0-9+/]*={0,2})$/.exec(data||'');
    if(!m||!mimetypes[type]||![mimetypes[type],'','application/octet-stream'].includes(m[1]))throw Error('Ongeldig bijlageformaat');
    const bytes=Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0));
    if(!bytes.length||bytes.length>500000)throw Error('Bijlage buiten testlimiet');
    return bytes;
  }
  function toData(bytes,type){
    let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
    return 'data:'+mimetypes[type]+';base64,'+btoa(binary);
  }
  function verifyShape(s){
    if(!s||!Array.isArray(s.trips)||!s.trips.length||!Array.isArray(s.central)||!s.trips.some(t=>t.id===s.active))throw Error('Onbekend gegevensformaat');
    function safe(x,depth=0){if(depth>40)throw Error('Gegevens te diep genest');if(x&&typeof x==='object'){for(const k of Object.keys(x)){if(['__proto__','constructor','prototype'].includes(k))throw Error('Ongeldige sleutel');safe(x[k],depth+1)}}}
    safe(s);
    if(s.central.some(x=>!x||typeof x.id!=='string'||!x.data||typeof x.data!=='object'))throw Error('Ongeldig bibliotheekitem');
    const ids=new Set();
    for(const t of s.trips){
      if(typeof t.id!=='string'||!t.id||ids.has(t.id)||typeof t.name!=='string')throw Error('Ongeldige reis');ids.add(t.id);
      for(const k of ['docs','notes','records','legs','stays','activities','shopping','extraPeople','routeSegments','healthRecords','insuranceRecords','sosContacts','pouchNames','bags','suppressed'])if(!Array.isArray(t[k]))throw Error('Ontbrekende lijst '+k);
      for(const k of ['docs','notes','records','legs','stays','activities','shopping','extraPeople','routeSegments','healthRecords','insuranceRecords','sosContacts'])if(t[k].some(x=>!x||typeof x!=='object'||Array.isArray(x)))throw Error('Ongeldige lijst '+k);
      for(const k of ['pouchNames','bags','suppressed'])if(t[k].some(x=>typeof x!=='string'))throw Error('Ongeldige lijst '+k);
      if(t.customRules!==undefined){
        if(!Array.isArray(t.customRules)||t.customRules.length>500)throw Error('Ongeldige lijst eigen regels');
        const ruleIds=new Set();
        for(const r of t.customRules){if(!r||typeof r.id!=='string'||!r.id||ruleIds.has(r.id)||!['item','task'].includes(r.kind)||typeof r.label!=='string'||!['always','profile','transport','stay','climate','activity','country'].includes(r.condition)||typeof r.value!=='string'||typeof r.owner!=='string'||typeof r.active!=='boolean'||!Number.isInteger(r.version)||r.version<1)throw Error('Ongeldige eigen regel');ruleIds.add(r.id);if(r.kind==='item'&&r.qty!==null&&(!Number.isInteger(r.qty)||r.qty<1||r.qty>999))throw Error('Ongeldig aantal in eigen regel')}
      }
      if(t.notes.some(n=>['Legitimatie','Betaalmiddelen','Gezondheid','Reisverzekering'].includes(n.category)))throw Error('Gevoelige notitie uitgesloten');
      const docs=new Set();
      for(const d of t.docs){if(typeof d.id!=='string'||!d.id||docs.has(d.id)||['Legitimatie','Betaalmiddelen'].includes(d.category))throw Error('Ongeldig document');docs.add(d.id);if(d.data&&['Gezondheid','Reisverzekering'].includes(d.category))throw Error('Gevoelige bijlage uitgesloten')}
    }
  }
  async function split(s){
    const workspace=JSON.parse(JSON.stringify(s));verifyShape(workspace);const files=[];
    for(const t of workspace.trips)for(const d of t.docs){
      if(d.data){const bytes=fromData(d.data,d.type),hash=await sha(bytes),key=JSON.stringify([t.id,d.id]);files.push({key,bytes,hash});d.binary={key,hash,size:bytes.length};delete d.data;}else delete d.binary;
    }
    return {workspace,files};
  }
  async function join(workspace,files){
    verifyShape(workspace);const map=new Map(files.map(f=>[f.key,f]));
    const needed=new Set();
    for(const t of workspace.trips)for(const d of t.docs){
      if(!d.binary)continue;
      const b=d.binary,f=map.get(b.key);
      if(b.key!==JSON.stringify([t.id,d.id])||!f||!(f.bytes instanceof Uint8Array)||!mimetypes[d.type]||f.bytes.length!==b.size||f.hash!==b.hash||await sha(f.bytes)!==b.hash)throw Error('Bijlage ontbreekt of is beschadigd: '+d.title);
      d.data=toData(f.bytes,d.type);delete d.binary;needed.add(f.key);
    }
    if(needed.size!==files.length)throw Error('Onverwachte bijlagegegevens');return workspace;
  }
  async function load(db){
    const tx=db.transaction(['workspace','files'],'readonly'),done=complete(tx);
    const [row,files]=await Promise.all([request(tx.objectStore('workspace').get('current')),request(tx.objectStore('files').getAll()),done]);
    if(!row){if(files.length)throw Error('Losse bestanden gevonden');return {revision:0,state:null}}
    if(row.schema!==schema||!Number.isSafeInteger(row.revision)||row.revision<1)throw Error('Onbekende databaseversie');
    return {revision:row.revision,state:await join(row.workspace,files)};
  }
  async function write(db,s,expected){
    const {workspace,files}=await split(s);
    const tx=db.transaction(['workspace','files'],'readwrite'),done=complete(tx),ws=tx.objectStore('workspace'),bs=tx.objectStore('files');
    let conflict=false;
    const r=ws.get('current');
    r.onsuccess=()=>{
      if((r.result?.revision||0)!==expected){conflict=true;tx.abort();return}
      ws.put({schema,revision:expected+1,workspace},'current');bs.clear();for(const f of files)bs.put(f,f.key);
    };
    try{await done}catch(e){if(conflict)throw Error('Een ander venster heeft nieuwere gegevens opgeslagen. Exporteer eerst je wijzigingen; herlaad daarna.');throw e}
    return expected+1;
  }
  // Checkpoint exact original backups, independent of the current workspace.
  // Never delete recovery rows during normal writes or demo reset.
  async function saveRecovery(db,record,expected){
    if(!record||typeof record.id!=='string'||!/^recovery:[a-zA-Z0-9-]+$/.test(record.id)||!record.local||!record.remote||!record.base)throw Error('Ongeldige conflictkopie');
    const tx=db.transaction(['workspace'],'readwrite'),done=complete(tx),ws=tx.objectStore('workspace');let why='';
    const current=ws.get('current');
    current.onsuccess=()=>{
      if(current.result?.revision!==expected){why='Lokale revisie gewijzigd';tx.abort();return}
      const q=ws.getAllKeys();
      q.onsuccess=()=>{
        if(q.result.some(k=>k===record.id)){why='Conflictkopie bestaat al';tx.abort();return}
        if(q.result.filter(k=>String(k).startsWith('recovery:')).length>=10){why='Limiet van tien lokale conflictkopieën bereikt. Geen samenvoeging uitgevoerd';tx.abort();return}
        ws.put(record,record.id);
      };
    };
    try{await done}catch(e){throw Error(why||e.message||'Conflictkopie niet bewaard')}
  }
  async function recoveryKeys(db){
    const tx=db.transaction(['workspace'],'readonly'),done=complete(tx);
    const [keys]=await Promise.all([request(tx.objectStore('workspace').getAllKeys()),done]);
    return keys.filter(k=>typeof k==='string'&&k.startsWith('recovery:'));
  }
  async function getRecovery(db,key){
    if(typeof key!=='string'||!key.startsWith('recovery:'))throw Error('Ongeldige conflictkopie');
    const tx=db.transaction(['workspace'],'readonly'),done=complete(tx);
    const [record]=await Promise.all([request(tx.objectStore('workspace').get(key)),done]);
    if(!record||record.id!==key)throw Error('Conflictkopie niet gevonden');return record;
  }
  return {open,load,write,split,join,sha,fromData,toData,verifyShape,schema,saveRecovery,recoveryKeys,getRecovery};
})();
