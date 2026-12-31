"use strict";
const ReisArchive=(()=>{
 const enc=new TextEncoder();
 const text=x=>enc.encode(String(x));
 function crc32(b){let c=0xffffffff;for(let x of b){c^=x;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0)}return(c^0xffffffff)>>>0}
 function zip(entries){const parts=[],central=[];let offset=0,size=0;const head=n=>new Uint8Array(n),set=(b,o,v,n=4)=>{const d=new DataView(b.buffer);n===2?d.setUint16(o,v,true):d.setUint32(o,v,true)};if(entries.length>65535)throw Error('Te veel bestanden');for(const [name,bytes] of entries){const nm=text(name),c=crc32(bytes),h=head(30),d=head(46);if(nm.length>65535||offset+bytes.length>0xffffffff)throw Error('Archief te groot');set(h,0,0x04034b50);set(h,4,20,2);set(h,6,0x800,2);set(h,12,33,2);set(h,14,c);set(h,18,bytes.length);set(h,22,bytes.length);set(h,26,nm.length,2);set(d,0,0x02014b50);set(d,4,20,2);set(d,6,20,2);set(d,8,0x800,2);set(d,14,33,2);set(d,16,c);set(d,20,bytes.length);set(d,24,bytes.length);set(d,28,nm.length,2);set(d,42,offset);parts.push(h,nm,bytes);central.push(d,nm);offset+=h.length+nm.length+bytes.length;size+=d.length+nm.length}const end=head(22);set(end,0,0x06054b50);set(end,8,entries.length,2);set(end,10,entries.length,2);set(end,12,size);set(end,16,offset);return new Blob([...parts,...central,end],{type:'application/zip'})}
 function safeName(s){return String(s||'bestand').normalize('NFC').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'-').replace(/^\.+/,'').trim().slice(0,100)||'bestand'}
 function cell(v){let x=v==null?'':typeof v==='object'?JSON.stringify(v):String(v);if(typeof v!=='number'&&/^[\s]*[=+@-]|^[\t\r\n]/.test(x))x="'"+x;return '"'+x.replace(/"/g,'""')+'"'}
 function csv(rows,preferred=[]){const keys=[...new Set([...preferred,...rows.flatMap(r=>Object.keys(r))])];return '\ufeff'+[keys.map(cell).join(','),...rows.map(r=>keys.map(k=>cell(r[k])).join(','))].join('\r\n')+'\r\n'}
 async function backup(state){
   await ReisStorage.split(state); // verify binary data and workspace structure
   const payload=JSON.parse(JSON.stringify(state)),checksum=await ReisStorage.sha(text(JSON.stringify(payload)));
   return {format:'reismanager-dev-workspace',schema:1,created:new Date().toISOString(),checksum,payload};
 }
 async function validateBackup(raw){
   const b=JSON.parse(raw);
   if(b.format!=='reismanager-dev-workspace'||b.schema!==1||typeof b.checksum!=='string')throw Error('Dit is geen ondersteunde Reismanager-back-up');
   if(await ReisStorage.sha(text(JSON.stringify(b.payload)))!==b.checksum)throw Error('Back-upcontrole mislukt');
   await ReisStorage.split(b.payload);return b.payload;
 }
 async function tripZip(trip,events=[],publicSource=null){
   const t=JSON.parse(JSON.stringify(trip)),root=safeName(t.name)+'/',entries=[];
   delete t.excludedOld;
   const put=(name,data)=>entries.push([root+name,typeof data==='string'?text(data):data]);
   put('00-Overzicht/Reis.txt',t.name+'\nBestemming: '+(t.dest||'')+'\nVertrek: '+(t.start||'')+'\nTerug: '+(t.end||'')+'\n\nDit archief is niet versleuteld. Bewaar het zorgvuldig.\n');
   put('01-Planning/Dagprogramma.csv',csv(events,['date','time','endTime','planOrder','timeStatus','warning','title','detail','stage','address','fromAddress','toAddress','bookedVia','bookingPhone','ref','distance','durationMinutes']));
   put('01-Planning/Reisgenoten.csv',csv([{id:'Ikzelf',name:t.selfName||'Ikzelf'},...(t.partner?[{id:'Partner',name:t.partnerName||'Partner'}]:[]),...(t.extraPeople||[])],['id','name']));
   put('01-Planning/Tussenroutes.csv',csv(t.routeSegments||[],['id','date','fromEvent','toEvent','from','to','mode','minutes','km','source','measured','buffer','sameZone','needsReview','note']));
   put('02-Voorbereidingen/Taken.csv',csv(t.records.filter(r=>r.kind==='task'),['label','phase','due','dueTime','owner','done','parentKey','retired']));
   put('03-Paklijst/Items.csv',csv(t.records.filter(r=>r.kind==='item'),['label','qty','unit','cat','owner','bag','pouch','done','retired']));
   put('03-Paklijst/Onderweg-kopen.csv',csv(t.shopping,['title','place','done']));
   put('03-Paklijst/Bagage-en-pouches.txt',JSON.stringify({bags:t.bags,pouches:t.pouchNames,pouchBags:t.pouchBags},null,2));
   put('04-Vervoer/Trajecten.csv',csv(t.legs,['name','type','start','time','end','arrival','from','to','bookedVia','bookingPhone']));
   put('05-Verblijven/Verblijven.csv',csv(t.stays,['name','type','start','end','checkin','checkout','bookedVia','bookingPhone']));
   put('06-Activiteiten/Activiteiten.csv',csv(t.activities,['title','date','time','place','bookedVia','bookingPhone']));
   const discovery=t.activities.filter(a=>a.discovery||a.discoveryPhoto||a.discoveryPreference).map(a=>({id:a.id,title:a.title,date:a.date,time:a.time,address:a.address,discovery:a.discovery,discoveryPhoto:a.discoveryPhoto,discoveryPreference:a.discoveryPreference,previousPlan:a.previousPlan}));
   if(discovery.length)put('06-Activiteiten/Ontdekken-en-inplanlijst.json',JSON.stringify(discovery,null,2));
   let i=0;const register=[];
   for(const d of t.docs){
     const {data,...meta}=d;let file='';
     if(data){const ext={PDF:'.pdf',PNG:'.png',JPEG:'.jpg',TXT:'.txt'}[d.type];let fname=safeName(d.fileName||d.title);if(!fname.toLowerCase().endsWith(ext)&&!(d.type==='JPEG'&&fname.toLowerCase().endsWith('.jpeg')))fname+=ext;file='07-Documenten/Bestanden/'+String(++i).padStart(3,'0')+'-'+fname;put(file,ReisStorage.fromData(data,d.type));}
     register.push({...meta,archiefbestand:file,statusBestand:file?'Origineel opgenomen':d.type==='Verwijzing'?'Verwijzing':'Geen origineel aanwezig'});
   }
   put('07-Documenten/Register.csv',csv(register,['title','type','category','link','links','owner','archiefbestand','statusBestand']));
   i=0;for(const n of t.notes)put('08-Notities/'+String(++i).padStart(3,'0')+'-'+safeName(n.title)+'.txt',(n.title||'')+'\nKoppeling: '+(n.link||'')+'\n\n'+(n.body||''));
   put('09-Internationaal-geld-SOS/Landeninformatie.txt',JSON.stringify({countries:t.countryCodes,advice:t.adviceLookups,offices:t.sosLookups},null,2));
   put('09-Internationaal-geld-SOS/Zorg.csv',csv(t.healthRecords||[],['owner','kind','name','date']));
   put('09-Internationaal-geld-SOS/Verzekering.csv',csv(t.insuranceRecords||[],['owner','name']));
   put('09-Internationaal-geld-SOS/SOS.csv',csv(t.sosRecords||t.sosContacts||[],['scope','name','phone','address','website']));
   if(publicSource)put('09-Internationaal-geld-SOS/Openbare-BZ-bronmomentopname.json',JSON.stringify(publicSource,null,2));
   put('99-Backup/Reis.json',JSON.stringify(t,null,2));
   const manifest=[];for(const [path,bytes] of entries)manifest.push({path,bytes:bytes.length,sha256:await ReisStorage.sha(bytes)});
   put('99-Backup/Manifest.json',JSON.stringify({format:'reismanager-dev-trip-archive',schema:1,created:new Date().toISOString(),entries:manifest},null,2));
   return zip(entries);
 }
 function download(blob,name){const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
 return {backup,validateBackup,tripZip,download,safeName,csv,zip};
})();
