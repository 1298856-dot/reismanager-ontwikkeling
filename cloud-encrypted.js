"use strict";
// Isolated encrypted client-only Drive protocol PROOF; not wired into released app. No production authorization. No delete/update of revisions.
function createEncryptedCloud(vault){
 if(!vault||vault.locked)throw Error('Ontgrendel de kluis eerst.');
 const FORMAT='reismanager-sync-v2-encrypted-dev',TAB='Reismanager_test_enc_v2',SCOPE='https://www.googleapis.com/auth/drive.file';
 const HEADER=['protocol','revision','parent','contentHash','manifestId','manifestHash','created'];
 const MAX=50, TOTAL=10000000, MANIFEST=25000000;
 const enc=new TextEncoder(),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x),id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,200}$/.test(x);
 const copy=x=>JSON.parse(JSON.stringify(x));
 function canonical(x){if(x===null||typeof x!=='object')return JSON.stringify(x);if(Array.isArray(x))return '['+x.map(canonical).join(',')+']';return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}'}
 function content(s){return {trips:s.trips,central:s.central}}
 const fingerprint=s=>canonical(copy(content(s)));
 const hash=s=>vault.tag(enc.encode(fingerprint(s)));
 const rev=(parent,h)=>ReisStorage.sha(enc.encode(parent+'\n'+h));
 function snapshot(s){const c=copy(content(s));return {...c,active:c.trips[0].id,page:'overview',offline:false,lastSync:'',updated:false}}
 function limits(files){if(files.length>MAX||files.reduce((n,f)=>n+f.bytes.length,0)>TOTAL)throw Error('Cloudlimiet: 50 bijlagen, 10 MB totaal.')}
 async function log(rows){
   if(!Array.isArray(rows)||canonical(rows[0])!==canonical(HEADER)||rows.length>501)throw Error('Onbekend of te groot revisieregister.');
   const map=new Map();
   for(const r of rows.slice(1)){
     if(r.length!==7||r[0]!==FORMAT||!hex(r[1])||!(r[2]==='ROOT'||hex(r[2]))||!hex(r[3])||!id(r[4])||!hex(r[5])||!Number.isFinite(Date.parse(r[6]))||await rev(r[2],r[3])!==r[1])throw Error('Ongeldige cloudrevisie.');
     const old=map.get(r[1]);if(old){if(canonical(old)!==canonical(r))throw Error('Dubbele afwijkende cloudrevisie; synchronisatie gestopt.');continue}
     map.set(r[1],r);
   }
   const parents=new Set();for(const r of map.values()){if(r[2]!=='ROOT'){if(!map.has(r[2]))throw Error('Onvolledig revisieregister.');parents.add(r[2])}}
   for(const r of map.values()){let p=r[2],seen=new Set([r[1]]);while(p!=='ROOT'){if(seen.has(p))throw Error('Cyclische cloudrevisie.');seen.add(p);p=map.get(p)[2]}}
   const heads=[...map.values()].filter(r=>!parents.has(r[1]));if(heads.length>1)throw Error('Conflict: verschillende cloudversies. Beide blijven behouden; niet verder synchroniseren.');
   return {head:heads[0]||null,map};
 }
 function plan(reg,link,h){
   const head=reg.head;if(!link)return head?'first-pull':'initial';
   if(link.format!==FORMAT)throw Error('Oude cloudkoppeling uitgesloten. Maak of kies een afzonderlijke versleutelde werkruimte.');
   if(!head||!reg.map.has(link.base)||reg.map.get(link.base)[3]!==link.hash)throw Error('Eerder bevestigde cloudrevisie ontbreekt. Stop.');
   if(head[3]===h)return 'equal';
   if(head[1]===link.base)return 'push';
   if(h===link.hash)return 'pull';
   throw Error('Conflict: lokaal én in Google gewijzigd. Beide versies blijven behouden. Maak een lokale back-up.');
 }
 let token='',expires=0,account=null,loading=null;
 function disconnect(){token='';expires=0;account=null}
 const connected=()=>!!token&&Date.now()<expires&&!!account;
 function loadGIS(){if(globalThis.google?.accounts?.oauth2)return Promise.resolve();if(!loading)loading=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;let timer=setTimeout(()=>{loading=null;s.remove();reject(Error('Google inlogscript niet beschikbaar.'))},20000);s.onload=()=>{clearTimeout(timer);resolve()};s.onerror=()=>{clearTimeout(timer);loading=null;s.remove();reject(Error('Google inlogscript niet beschikbaar.'))};document.head.appendChild(s)});return loading}
 function authorize(client){
   if(!globalThis.google?.accounts?.oauth2)throw Error('Google nog niet geladen. Probeer opnieuw.');
   if(!/^[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(client))throw Error('Vul de volledige OAuth-webclient-ID in.');
   disconnect();
   return new Promise((resolve,reject)=>{
     let done=false;const finish=(err,val)=>{if(done)return;done=true;clearTimeout(timer);err?reject(err):resolve(val)};
     const timer=setTimeout(()=>{disconnect();finish(Error('Google-aanmelding verlopen.'))},120000);
     try{const c=google.accounts.oauth2.initTokenClient({client_id:client,scope:SCOPE,include_granted_scopes:false,callback:async r=>{
       if(done)return;
       try{if(r.error||!r.access_token||!google.accounts.oauth2.hasGrantedAllScopes(r,SCOPE))throw Error('Google-toegang niet verleend.');
       token=r.access_token;expires=Date.now()+Math.max(0,Number(r.expires_in)-30)*1000;
       const a=await req(DRIVE+'/about?fields=user(permissionId,emailAddress)');if(!a.user?.permissionId)throw Error('Google-account niet vastgesteld.');if(done)return;account={id:a.user.permissionId,email:a.user.emailAddress||''};finish(null,account);
       }catch(e){disconnect();finish(e)}
     },error_callback:()=>{disconnect();finish(Error('Google-aanmelding niet afgerond.'))}});c.requestAccessToken({prompt:'select_account'})}catch(e){disconnect();finish(Error('Google-aanmelding niet gestart.'))}
   });
 }
 const DRIVE='https://www.googleapis.com/drive/v3',SHEETS='https://sheets.googleapis.com/v4/spreadsheets',UPLOAD='https://www.googleapis.com/upload/drive/v3/files';
 async function req(url,opt={},binary=false,max=MANIFEST){
   if(!token||Date.now()>=expires){disconnect();throw Error('Verbind opnieuw met Google.')}
   const signal=new AbortController(),timer=setTimeout(()=>signal.abort(),25000);
   try{const r=await fetch(url,{...opt,signal:signal.signal,headers:{Authorization:'Bearer '+token,...opt.headers},cache:'no-store',redirect:'error'});
    if(r.status===401){disconnect();throw Error('Google-aanmelding verlopen. Verbind opnieuw.')}
    if(!r.ok)throw Error('Google-aanvraag mislukt (HTTP '+r.status+'). Controleer toegang en probeer opnieuw.');
    if(binary){const len=Number(r.headers.get('content-length'));if(len>max)throw Error('Cloudbestand te groot.');const reader=r.body?.getReader();if(!reader){const b=new Uint8Array(await r.arrayBuffer());if(b.length>max)throw Error('Cloudbestand te groot.');return b}let chunks=[],size=0;while(true){const z=await reader.read();if(z.done)break;size+=z.value.length;if(size>max){await reader.cancel();throw Error('Cloudbestand te groot.')}chunks.push(z.value)}const out=new Uint8Array(size);let off=0;for(const z of chunks){out.set(z,off);off+=z.length}return out}
    return await r.json();
   }catch(e){if(e.name==='AbortError')throw Error('Google-aanvraag verlopen; synchronisatie niet bevestigd.');throw e}finally{clearTimeout(timer)}
 }
 const json=(method,obj)=>({method,headers:{'Content-Type':'application/json'},body:JSON.stringify(obj)});
 const metaFields='id,name,mimeType,ownedByMe,shared,trashed,appProperties,size';
 const props=(kind,sheet)=>({reismanager:FORMAT,kind,...(sheet?{workspace:sheet}:{})});
 async function metadata(file){if(!id(file))throw Error('Ongeldig bestand-ID.');return req(DRIVE+'/files/'+file+'?fields='+encodeURIComponent(metaFields))}
 function checkMeta(m,kind,sheet){if(!m.ownedByMe||m.shared!==false||m.trashed!==false||m.appProperties?.reismanager!==FORMAT||m.appProperties?.kind!==kind||(sheet&&m.appProperties?.workspace!==sheet))throw Error('Bestand is niet een eigen, ongedeelde Reismanager-bron.')}
 async function checkSheet(sheet){const m=await metadata(sheet);checkMeta(m,'register');if(m.mimeType!=='application/vnd.google-apps.spreadsheet')throw Error('Ongeldig register.');return m}
 async function list(){
   const q="trashed = false and 'me' in owners and mimeType = 'application/vnd.google-apps.spreadsheet' and appProperties has { key='reismanager' and value='"+FORMAT+"' } and appProperties has { key='kind' and value='register' }";
   const r=await req(DRIVE+'/files?'+new URLSearchParams({q,fields:'nextPageToken,files('+metaFields+')',pageSize:'100',spaces:'drive'}));if(r.nextPageToken)throw Error('Te veel registers.');
   return (r.files||[]).filter(m=>{try{checkMeta(m,'register');return id(m.id)}catch{return false}});
 }
 async function create(){
   const r=await req(SHEETS,json('POST',{properties:{title:'Reismanager '+new Date().toISOString().slice(0,16).replace('T',' ')},sheets:[{properties:{title:TAB},data:[{startRow:0,startColumn:0,rowData:[{values:HEADER.map(stringValue=>({userEnteredValue:{stringValue}}))}]}]}]}));
   if(!id(r.spreadsheetId))throw Error('Register niet bevestigd.');
   const m=await req(DRIVE+'/files/'+r.spreadsheetId+'?fields='+encodeURIComponent(metaFields),json('PATCH',{appProperties:props('register')}));
   checkMeta(m,'register');return r.spreadsheetId;
 }
 const range=encodeURIComponent(TAB+'!A1:G502');
 async function rows(sheet){await checkSheet(sheet);const r=await req(SHEETS+'/'+sheet+'/values/'+range);return r.values||[]}
 async function append(sheet,row){await checkSheet(sheet);await req(SHEETS+'/'+sheet+'/values/'+encodeURIComponent(TAB+'!A:G')+':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS',json('POST',{values:[row]}))}
 async function put(sheet,kind,bytes){
   const b='reismanager_'+crypto.randomUUID().replaceAll('-',''),type='application/octet-stream';
   const metadata={name:'Reismanager '+kind+' '+crypto.randomUUID(),mimeType:type,appProperties:props(kind,sheet)};
   const body=new Blob(['--'+b+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(metadata)+'\r\n--'+b+'\r\nContent-Type: '+type+'\r\n\r\n',bytes,'\r\n--'+b+'--\r\n'],{type:'multipart/related; boundary='+b});
   const m=await req(UPLOAD+'?uploadType=multipart&fields='+encodeURIComponent(metaFields),{method:'POST',headers:{'Content-Type':body.type},body});checkMeta(m,kind,sheet);if(!id(m.id))throw Error('Cloudbestand niet bevestigd.');return m.id;
 }
 async function get(sheet,kind,file,max){const m=await metadata(file);checkMeta(m,kind,sheet);if(!Number.isSafeInteger(Number(m.size))||Number(m.size)<1||Number(m.size)>max)throw Error('Cloudbestand buiten groottegrens.');const bytes=await req(DRIVE+'/files/'+file+'?alt=media',{},true,max);if(bytes.length!==Number(m.size))throw Error('Cloudbestand onvolledig.');return bytes}
 const api={rows,append,put,get};
 async function decodePayload(bytes,sheet,row){
   if(bytes.length>MANIFEST||await ReisStorage.sha(bytes)!==row[5])throw Error('Cloudkluisbestand beschadigd.');
   const bundle=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
   const {descriptor:d,record:r}=bundle||{};
   if(!d||!r||Object.keys(bundle).length!==2||Object.keys(d).length!==Object.keys(vault.descriptor).length||Object.keys(vault.descriptor).some(k=>d[k]!==vault.descriptor[k]))throw Error('Andere of ongeldige kluis.');
   if(Object.keys(r).length!==7||!['format','version','vault','kind','revision','iv','ciphertext'].every(k=>Object.hasOwn(r,k)))throw Error('Ongeldig kluisrecord.');
   const plain=await vault.open('cloud',row[1],r);
   let m;try{m=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(plain))}finally{plain.fill(0)}
   if(m.format!==FORMAT||m.sheet!==sheet||m.revision!==row[1]||m.parent!==row[2]||m.hash!==row[3])throw Error('Cloudrevisie hoort niet bij deze werkruimte.');
   const {files}=await ReisStorage.split(m.workspace);limits(files);
   if(await hash(m.workspace)!==row[3])throw Error('Cloudinhoud wijkt af.');
   return snapshot(m.workspace);
 }
 async function download(p,sheet,row){return decodePayload(await p.get(sheet,'manifest',row[4],MANIFEST),sheet,row)}
 async function upload(p,sheet,reg,s){
   if(s.trips.some(t=>t.excludedOld?.length))throw Error('Oude uitgesloten gegevens mogen niet naar de cloud.');
   if(reg.map.size>=500)throw Error('Revisielimiet bereikt.');
   const workspace=snapshot(s),{files}=await ReisStorage.split(workspace);limits(files);
   const h=await hash(workspace),parent=reg.head?.[1]||'ROOT',revision=await rev(parent,h);
   const payload=enc.encode(JSON.stringify({format:FORMAT,sheet,revision,parent,hash:h,workspace}));
   let record;try{record=await vault.seal('cloud',revision,payload)}finally{payload.fill(0)}
   const bytes=enc.encode(JSON.stringify({descriptor:vault.descriptor,record}));
   if(bytes.length>MANIFEST)throw Error('Versleutelde cloudkluis buiten groottegrens.');
   const manifest=await p.put(sheet,'manifest',bytes),row=[FORMAT,revision,parent,h,manifest,await ReisStorage.sha(bytes),new Date().toISOString()];
   await download(p,sheet,row); // Verify ciphertext and original bytes before publication.
   const check=await log(await p.rows(sheet));if(check.head?.[1]!==reg.head?.[1])throw Error('Cloud intussen gewijzigd. Niets aan revisieregister toegevoegd. Probeer opnieuw.');
   await p.append(sheet,row);
   const latest=await log(await p.rows(sheet));if(latest.head?.[1]!==revision)throw Error('Nieuwe cloudrevisie niet bevestigd.');
   return row;
 }
 // Compare immutable common base, local and register head. Independent changes
 // become a proposal, never an implicit write. Related trip fields are one block.
 const eq=(a,b)=>a===undefined||b===undefined?a===b:canonical(a)===canonical(b);
 const cp=x=>x===undefined?undefined:copy(x);
 function keyed(a,label){
   if(!Array.isArray(a))throw Error('Ongeldige lijst: '+label);
   const m=new Map();for(const x of a){if(!x||typeof x.id!=='string'||!x.id||m.has(x.id))throw Error('Dubbele of ontbrekende ID: '+label);m.set(x.id,x)}return m;
 }
 const tripRest=t=>Object.fromEntries(Object.entries(t).filter(([k])=>!['notes','docs'].includes(k)));
 const linkKeys=t=>new Set(['trip',...t.legs.map(x=>'leg:'+x.id),...t.stays.map(x=>'stay:'+x.id),...t.activities.map(x=>'activity:'+x.id),...t.records.filter(x=>x.kind==='task'&&!x.retired).map(x=>'task:'+x.id)]);
 function summary(x){
   if(x===undefined)return 'Verwijderd';
   if(Array.isArray(x))return x.length+' onderdeel/onderdelen';
   if(x&&typeof x==='object')return String(x.title||x.name||x.label||'Gegevens')+(x.body?' — '+x.body:'')+(x.fileName?' · '+x.fileName:'');
   return String(x);
 }
 const fieldNames={name:'naam',start:'vertrekdatum',end:'terugdatum',legs:'vervoer',stays:'verblijven',activities:'activiteiten',records:'taken en Items',notes:'notities',docs:'documenten',central:'bibliotheek',shopping:'aankopen',extraPeople:'reisgezelschap',healthRecords:'gezondheidsgegevens',insuranceRecords:'verzekeringen',sosContacts:'noodcontacten',routeSegments:'routes',bags:'bagage',pouchNames:'pouches',data:'bestandsinhoud',body:'tekst',title:'titel',link:'koppeling',additionalLinks:'extra koppelingen'};
 function describe(b,v){
   if(b===undefined||v===undefined)return summary(v);
   if(!b||!v||typeof b!=='object'||typeof v!=='object'||Array.isArray(b)||Array.isArray(v))return summary(v);
   const fields=[...new Set([...Object.keys(b),...Object.keys(v)])].filter(k=>!eq(b[k],v[k])).map(k=>fieldNames[k]||k);
   return summary(v)+(fields.length?' · Gewijzigd: '+fields.join(', '):'');
 }
 function merge(base,local,remote,choices={}){
   const conflicts=[],changes=[],issues=[];
   const record=(path,label,b,l,r,keepBoth=false)=>{
     if(eq(l,r))return cp(l);
     if(eq(l,b)){changes.push({label,side:'Cloud',detail:describe(b,r)});return cp(r)}
     if(eq(r,b)){changes.push({label,side:'Dit apparaat',detail:describe(b,l)});return cp(l)}
     const key=JSON.stringify(path);const choice=choices[key];
     conflicts.push({key,label,local:describe(b,l),remote:describe(b,r),localExists:l!==undefined,remoteExists:r!==undefined,keepBoth,choice:['local','remote',...(keepBoth?['both']:[])].includes(choice)?choice:''});
     return cp(choice==='local'?l:r);
   };
   function array(path,label,b,l,r,mergeItem){
     const B=keyed(b,label),L=keyed(l,label),R=keyed(r,label),out=[];
     // Keep the cloud order; append device-only entries in their local order.
     for(const id of new Set([...R.keys(),...L.keys(),...B.keys()])){
       const x=mergeItem([...path,id],label,B.get(id),L.get(id),R.get(id));
       if(x!==undefined){if(Array.isArray(x))out.push(...x);else out.push(x)}
     }return out;
   }
   function attachments(path,label,b,l,r){
     return array(path,label,b,l,r,(p,n,B,L,R)=>{
       const title=n+' · '+String((L||R||B).title||'Zonder titel');
       // Same attachment changed differently: ask which version to use
       // or retain both as independent entries with a deterministic new ID.
       const both=!!L&&!!R&&!eq(L,R)&&!eq(L,B)&&!eq(R,B);
       const result=record(p,title,B,L,R,both);
       if(both&&choices[JSON.stringify(p)]==='both'){
         const id=L.id+'-conflict-local';
         if([B,L,R].some(x=>x?.id===id))throw Error('Conflictkopie-ID niet uniek.');
         return [cp(R),{...cp(L),id}];
       }return result;
     })
   }
   function mergeTrip(path,label,b,l,r){
     const name='Reis · '+String((l||r||b).name);
     if(!b||!l||!r||eq(l,r)||eq(l,b)||eq(r,b))return record(path,name,b,l,r);
     const rb=tripRest(b),rl=tripRest(l),rr=tripRest(r);
     const rest=record([...path,'reisgegevens'],name+' · samenhangende reisgegevens (planning, taken, Items, instellingen)',rb,rl,rr);
     const notes=attachments([...path,'notes'],name+' · notitie',b.notes,l.notes,r.notes);
     const docs=attachments([...path,'docs'],name+' · document',b.docs,l.docs,r.docs);
     const t={...rest,notes,docs};
     keyed(notes,name+' notities');keyed(docs,name+' documenten');
     const valid=linkKeys(t),prior=new Set([...linkKeys(b),...linkKeys(l),...linkKeys(r)]);
     for(const d of [...notes,...docs]){
       const keys=[d.link||'trip',...(Array.isArray(d.additionalLinks)?d.additionalLinks:[])];
       if(keys.some(k=>prior.has(k)&&!valid.has(k)))issues.push('Ontbrekende koppeling bij '+String(d.title||'document/notitie')+'.');
     }
     return t;
   }
   const trips=array(['trips'],'Reizen',base.trips,local.trips,remote.trips,mergeTrip);
   // Bibliotheek kan relaties met reizen bevatten: houd de volledige bibliotheek
   // en haar relaties als blok, niet willekeurig verschillende records mengen.
   const central=record(['central'],'Centrale bibliotheek',base.central,local.central,remote.central);
   let candidate=null;
   try{if(!trips.length)throw Error('Samenvoeging zou geen reis overhouden.');candidate=snapshot({trips,central});ReisStorage.verifyShape(candidate)}catch(e){issues.push(e.message);candidate=null}
   return {candidate,changes,conflicts,issues,complete:conflicts.every(x=>x.choice)&&!issues.length&&!!candidate};
 }
 async function conflict(p,sheet,link,s){
   const reg=await log(await p.rows(sheet)),h=await hash(s);
   if(!link||link.format!==FORMAT||!reg.head||!reg.map.has(link.base)||reg.map.get(link.base)[3]!==link.hash)throw Error('Gemeenschappelijke basis ontbreekt.');
   if(h===link.hash||reg.head[1]===link.base||reg.head[3]===h)throw Error('Geen afwijkende wijzigingen meer. Synchroniseer normaal.');
   const base=await download(p,sheet,reg.map.get(link.base)),remote=await download(p,sheet,reg.head),local=snapshot(s);
   const latest=await log(await p.rows(sheet));if(latest.head?.[1]!==reg.head[1])throw Error('Cloud intussen gewijzigd. Bekijk opnieuw.');
   return {sheet,baseRow:link.base,head:reg.head[1],localHash:h,base,remote,local};
 }
 async function resolve(p,sheet,link,s,review,choices){
   // Reload and verify all three versions; never trust a stale on-screen proposal.
   const c=await conflict(p,sheet,link,s);
   if(c.head!==review.head||c.baseRow!==review.baseRow||c.localHash!==review.localHash)throw Error('Versies gewijzigd. Bekijk het conflict opnieuw.');
   const m=merge(c.base,c.local,c.remote,choices);
   if(!m.complete)throw Error(m.issues.length?'Samenvoeging niet veilig: '+m.issues.join(' '):'Maak voor alle overlappende wijzigingen een keuze.');
   const reg=await log(await p.rows(sheet));if(reg.head?.[1]!==c.head)throw Error('Cloud intussen gewijzigd. Bekijk opnieuw.');
   const h=await hash(m.candidate);
   if(h===reg.head[3])return {mode:'resolved',row:reg.head,state:m.candidate};
   const row=await upload(p,sheet,reg,m.candidate);return {mode:'resolved',row,state:m.candidate};
 }
 // Recovery after restore: no common ancestor is inferred from an unlinked backup.
 // The chosen live cloud head must still match the preview, and is verified before
 // making a new immutable revision. This never edits/removes an earlier revision.
 async function reconnectKeepLocal(p,sheet,s,expectedHead,expectedHash){
   const reg=await log(await p.rows(sheet));
   if(!reg.head||reg.head[1]!==expectedHead||reg.head[3]!==expectedHash)throw Error('Cloud intussen gewijzigd. Vergelijk de versies opnieuw.');
   await download(p,sheet,reg.head);
   if(await hash(s)===reg.head[3]){
     const latest=await log(await p.rows(sheet));if(latest.head?.[1]!==expectedHead)throw Error('Cloud intussen gewijzigd. Vergelijk opnieuw.');
     return {mode:'relinked',row:reg.head,state:snapshot(s)};
   }
   const row=await upload(p,sheet,reg,s);return {mode:'reconnect-push',row,state:snapshot(s)};
 }
 async function sync(p,sheet,link,s,allowInitial=false,skipConfirmedEqual=false){
   const reg=await log(await p.rows(sheet)),h=await hash(s),mode=plan(reg,link,h);
   
   if(mode==='initial'&&!allowInitial)throw Error('Leeg register; maak vanaf het bronapparaat een nieuwe werkruimte.');
   if(mode==='initial'||mode==='push'){if(mode==='push')await download(p,sheet,reg.head);const row=await upload(p,sheet,reg,s);return {mode,row,state:snapshot(s)}}
   const restored=await download(p,sheet,reg.head),latest=await log(await p.rows(sheet));if(latest.head?.[1]!==reg.head[1])throw Error('Cloud intussen gewijzigd. Probeer opnieuw.');
   return {mode,row:reg.head,state:restored};
 }
 return {FORMAT,HEADER,canonical,fingerprint,hash,rev,log,plan,loadGIS,authorize,disconnect,connected,account:()=>connected()?account:null,list,create,checkSheet,api,sync,conflict,merge,resolve,reconnectKeepLocal};
}
