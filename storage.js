"use strict";
// Data-format and attachment validation only; plaintext storage API removed from web root.
const ReisStorage = (() => {
  const schema=1;
  const mimetypes={PDF:'application/pdf',PNG:'image/png',JPEG:'image/jpeg',TXT:'text/plain'};
  async function sha(bytes){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')}
  function fromData(data, type){
    const m=/^data:([^;,]*);base64,([A-Za-z0-9+/]*={0,2})$/.exec(data||'');
    if(!m||!mimetypes[type]||![mimetypes[type],'','application/octet-stream'].includes(m[1]))throw Error('Ongeldig bijlageformaat');
    const binary=atob(m[2]),bytes=new Uint8Array(binary.length);
    for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
    if(!bytes.length||bytes.length>2000000)throw Error('Bijlage buiten de groottegrens');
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
    const legacyDiscoveryGroups=['heritage','culture','nature','scenery','activity','event','food'];
    const discoveryGroups=[...legacyDiscoveryGroups,'garden','walk','town','shop','walking','cycling','entertainment','sport','attractions','tours','provision'];
    const bounded=(x,n)=>typeof x==='string'&&x.length<=n;
    const validWeb=x=>{if(!x)return x==='';try{const u=new URL(x);return bounded(x,2000)&&['https:','http:'].includes(u.protocol)&&!u.username&&!u.password}catch{return false}};
    const dateOrEmpty=x=>x===''||typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(new Date(x+'T00:00:00Z').getTime())&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
    const pref=s.central.filter(x=>x.id==='rm216:preferences'||x.type==='discover-settings');
    if(pref.length>1||pref.some(x=>x.id!=='rm216:preferences'||x.type!=='discover-settings'||x.data.version!==1||!bounded(x.data.cards,200)||!bounded(x.data.geoKey,250)||x.data.photos!==undefined&&typeof x.data.photos!=='boolean'||!x.data.interests||legacyDiscoveryGroups.some(k=>!['high','normal','off'].includes(x.data.interests[k]))||Object.entries(x.data.interests).some(([k,v])=>!discoveryGroups.includes(k)||!['high','normal','off'].includes(v))))throw Error('Ongeldig interesseprofiel');
    const validPhoto=d=>d&&validWeb(d.url)&&d.url.startsWith('https://')&&validWeb(d.source)&&!!d.source&&bounded(d.credit,200)&&!!d.credit&&bounded(d.license,80)&&/^(?:CC0(?: 1\.0)?|Public Domain(?: Mark 1\.0)?|CC BY(?:-SA)?(?: [1-4]\.0)?|Toestemming(?: bevestigd)?)$/i.test(d.license)&&dateOrEmpty(d.checkedOn)&&!!d.checkedOn;
    function validDiscover(d){
      const clock=x=>typeof x==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x); if(d?.opening?.windows!==undefined&&(!Array.isArray(d.opening.windows)||d.opening.windows.length>12||d.opening.windows.some(w=>!w||!clock(w.start)||!clock(w.end)||w.start>=w.end||w.lastAdmission&&(!clock(w.lastAdmission)||w.lastAdmission<w.start||w.lastAdmission>w.end))))throw Error('Ongeldige openingstijden');
      if(!d||!bounded(d.id,300)||!bounded(d.name,140)||!d.name||!discoveryGroups.includes(d.category)||!Number.isFinite(d.lat)||Math.abs(d.lat)>85.05112878||!Number.isFinite(d.lon)||Math.abs(d.lon)>180||!['geoapify','import'].includes(d.origin)||typeof d.checked!=='boolean'||!['public','private','unknown'].includes(d.access)||!['yes','no','unknown'].includes(d.dog)||!Array.isArray(d.sources)||d.sources.length>24)throw Error('Ongeldige ontdeklocatie');
      if(!d.sources.every(s=>s&&['official','heritage','tourism','editorial','geoapify','other'].includes(s.kind)&&bounded(s.label,240)&&validWeb(s.url)&&s.url&&dateOrEmpty(s.checkedOn)))throw Error('Ongeldige locatiebron');
      if(d.subtype!==undefined&&!bounded(d.subtype,100)||d.detail!==undefined&&!bounded(d.detail,1800)||d.highlights!==undefined&&(!Array.isArray(d.highlights)||d.highlights.length>4||!d.highlights.every(x=>bounded(x,220)))||d.tags!==undefined&&(!Array.isArray(d.tags)||d.tags.length>20||!d.tags.every(x=>discoveryGroups.includes(x)))||d.opening?.regular!==undefined&&!bounded(d.opening.regular,1200)||d.criteria!==undefined&&(!Array.isArray(d.criteria)||d.criteria.length>20||!d.criteria.every(c=>c&&bounded(c.label,220)&&['yes','no','unknown'].includes(c.status)&&validWeb(c.source)&&bounded(c.text,500)))||d.wikidata!==undefined&&(!bounded(d.wikidata,13)||d.wikidata&&!/^Q[1-9][0-9]{0,11}$/.test(d.wikidata)))throw Error('Ongeldige uitgebreide ontdekgegevens');
      if(d.openingHistory!==undefined&&(!Array.isArray(d.openingHistory)||d.openingHistory.length>366||new Set(d.openingHistory.map(o=>o?.date)).size!==d.openingHistory.length||d.openingHistory.some(o=>!o||!dateOrEmpty(o.date)||!o.date||!dateOrEmpty(o.checkedOn)||!o.checkedOn||!['open','closed'].includes(o.status)||!['official','heritage','tourism'].includes(o.kind)||!validWeb(o.source)||!o.source||!bounded(o.label,240)||!bounded(o.text,3000)||o.regular!==undefined&&!bounded(o.regular,1200)||!Array.isArray(o.windows)||o.windows.length>12||o.windows.some(w=>!w||!clock(w.start)||!clock(w.end)||w.start>=w.end||w.lastAdmission&&(!clock(w.lastAdmission)||w.lastAdmission<w.start||w.lastAdmission>w.end)))))throw Error('Ongeldige openingshistorie');
      if(d.photo!==undefined&&d.photo!==null&&!validPhoto(d.photo))throw Error('Ongeldige fotobron');
      if(d.durationMinutes!==undefined&&d.durationMinutes!==null&&(!Number.isInteger(d.durationMinutes)||d.durationMinutes<1||d.durationMinutes>1440))throw Error('Ongeldige bezoekduur');
      if(d.setting!==undefined&&!['indoor','outdoor','mixed','unknown'].includes(d.setting)||d.booking!==undefined&&!['available','unavailable','required','unknown'].includes(d.booking)||d.providerIds!==undefined&&(!Array.isArray(d.providerIds)||d.providerIds.length>12||!d.providerIds.every(id=>bounded(id,300))))throw Error('Ongeldige aanvullende bezoekinformatie');
      for(const [value,max] of [[d.parking,1500],[d.accessibility,1500],[d.dogText,1500],[d.dogOffLeashText,1500],[d.priceShort,60],[d.phone,80]])if(value!==undefined&&!bounded(value,max))throw Error('Ongeldige extra bezoektekst');
      for(const url of [d.parkingSource,d.accessibilitySource,d.dogOffLeashSource,d.routeUrl])if(url!==undefined&&!validWeb(url))throw Error('Ongeldige extra bezoekbron');
      if(d.dogOffLeash!==undefined&&!['yes','no','partial','unknown'].includes(d.dogOffLeash))throw Error('Ongeldige losloopstatus');
      if(d.routeKm!==undefined&&d.routeKm!==null&&(!Number.isFinite(d.routeKm)||d.routeKm<=0||d.routeKm>10000))throw Error('Ongeldige routeafstand');
      if(!d.opening||!d.membership||!['open','closed','unknown'].includes(d.opening.status)||!['yes','no','unknown'].includes(d.membership.status)||!dateOrEmpty(d.opening.date)||!dateOrEmpty(d.membership.checkedOn)||!dateOrEmpty(d.eventFrom)||!dateOrEmpty(d.eventTo)||![d.website,d.priceSource,d.dogSource,d.opening.source,d.membership.source].every(validWeb))throw Error('Ongeldige bezoekinformatie');
      for(const [value,max] of [[d.address,500],[d.description,700],[d.why,500],[d.price,1500],[d.duration,1000],[d.opening.text,3000],[d.membership.card,120],[d.membership.text,3000]])if(!bounded(value,max))throw Error('Ongeldige bezoektekst');
    }
    const profileBases=['Zelf samenstellen','Rondreis','Stedentrip','Weekend'];
    const validProfile=p=>{
      if(!p||typeof p.name!=='string'||!p.name.trim()||p.name.length>100||!profileBases.includes(p.base)||!Number.isInteger(p.version)||p.version<1||!Array.isArray(p.entries)||p.entries.length>500)throw Error('Ongeldig reisprofiel');
      const entryIds=new Set();
      for(const e of p.entries){
        if(!e||typeof e.id!=='string'||!e.id||entryIds.has(e.id)||!['task','item'].includes(e.kind)||typeof e.label!=='string'||!e.label.trim()||e.label.length>100||!['Ikzelf','Samen','Partner'].includes(e.owner))throw Error('Ongeldig profielonderdeel');entryIds.add(e.id);
        if(e.kind==='task'&&!['Ruim voor vertrek','Enkele weken voor vertrek','Kort voor vertrek','Vertrekdag','Onderweg','Thuiskomst'].includes(e.phase))throw Error('Ongeldige profielfase');
        if(e.kind==='item'&&((e.qty!==null&&(!Number.isInteger(e.qty)||e.qty<0||e.qty>999))||!['stuk','paar','set','lijst',''].includes(e.unit)||!['Kleding','Gezondheid','Documenten','Elektronica','Toiletartikelen','Onderweg','Schoenen','Honden','Verblijf','Overig'].includes(e.cat)))throw Error('Ongeldig profielvoorwerp');
      }
    };
    const names=x=>typeof x==='string'&&x.trim().length>0&&x.length<=100;
    const validId=x=>typeof x==='string'&&x.length>0&&x.length<=600;
    const validOccItem=e=>{
      if(!e||!validId(e.id)||!names(e.label)||!names(e.owner)||!['item','task'].includes(e.kind))throw Error('Ongeldig module- of gelegenheidsonderdeel');
      if(e.kind==='item'&&((e.qty!==null&&(!Number.isInteger(e.qty)||e.qty<0||e.qty>999))||!['stuk','paar','set','lijst',''].includes(e.unit)||!['Kleding','Gezondheid','Documenten','Elektronica','Toiletartikelen','Onderweg','Schoenen','Honden','Verblijf','Overig'].includes(e.cat)))throw Error('Ongeldig gelegenheidsitem');
      if(e.kind==='task'&&!['Ruim voor vertrek','Enkele weken voor vertrek','Kort voor vertrek','Vertrekdag','Onderweg','Thuiskomst'].includes(e.phase))throw Error('Ongeldige modulefase');
    };
    const validOccSub=e=>{
      if(!e||!validId(e.id)||!names(e.name)||typeof e.active!=='boolean'||!Array.isArray(e.items)||e.items.length>500)throw Error('Ongeldige gelegenheid');
      const items=new Set();for(const x of e.items){validOccItem(x);const key=x.id+'|'+x.owner;if(x.kind!=='item'||items.has(key))throw Error('Dubbel gelegenheidsitem');items.add(key)}
    };
    const validModule=m=>{
      if(!m||!names(m.name)||typeof m.active!=='boolean'||!Array.isArray(m.items)||m.items.length>500||m.flag!==undefined&&!['base','cp','home','international','cash','sos'].includes(m.flag))throw Error('Ongeldige module');
      const items=new Set();for(const e of m.items){validOccItem(e);if(items.has(e.id))throw Error('Dubbel moduleonderdeel');items.add(e.id)}
    };
    const validTaskModule=m=>{
      validModule(m);if(!Array.isArray(m.triggers)||!m.triggers.length||m.triggers.length>500||m.triggers.some(x=>!validId(x)||!(['always','dog:opvang','dog:thuis','flag:cp','unknown-stay-facilities'].includes(x)||/^choice:.+|^group:.+|^answer:(visa|vaccinations|bedding|towels|shampoo|showergel|home):(yes|no|unknown)$/.test(x)))||m.items.some(e=>e.kind!=='task')||m.question!==undefined&&(!m.question||!names(m.question.prompt)||!names(m.question.check))||m.topic!==undefined&&!['destination','transport','stay','climate','clothing','outdoor','rain','sport','golf','social','leisure','dogs','party','health','office','home','base','profile','other'].includes(m.topic))throw Error('Ongeldige taakmodule');
    };
    const catalogIds=new Set(),subIds=new Set();
    for(const x of s.central.filter(x=>['occasion-group','rm-module','flow-task-module'].includes(x.type))){
      if(!validId(x.id)||catalogIds.has(x.id))throw Error('Dubbele catalogusgroep');catalogIds.add(x.id);
      if(x.type==='rm-module')validModule(x.data);else if(x.type==='flow-task-module')validTaskModule(x.data);
      else {const g=x.data;if(!names(g.name)||typeof g.active!=='boolean'||!Number.isFinite(g.order)||!Array.isArray(g.subs)||g.subs.length>500)throw Error('Ongeldige hoofdgroep');
      for(const sub of g.subs){validOccSub(sub);if(subIds.has(sub.id))throw Error('Dubbele subgroep');subIds.add(sub.id)}}
    }
    const profileIds=new Set();
    for(const x of s.central.filter(x=>x.type==='travel-profile')){if(!x.id||profileIds.has(x.id))throw Error('Dubbel reisprofiel');profileIds.add(x.id);validProfile(x.data)}
    const ids=new Set();
    for(const t of s.trips){
      if(typeof t.id!=='string'||!t.id||ids.has(t.id)||typeof t.name!=='string')throw Error('Ongeldige reis');ids.add(t.id);
      for(const k of ['docs','notes','records','legs','stays','activities','shopping','extraPeople','routeSegments','healthRecords','insuranceRecords','sosContacts','pouchNames','bags','suppressed'])if(!Array.isArray(t[k]))throw Error('Ontbrekende lijst '+k);
      for(const k of ['docs','notes','records','legs','stays','activities','shopping','extraPeople','routeSegments','healthRecords','insuranceRecords','sosContacts'])if(t[k].some(x=>!x||typeof x!=='object'||Array.isArray(x)))throw Error('Ongeldige lijst '+k);
      for(const k of ['pouchNames','bags','suppressed'])if(t[k].some(x=>typeof x!=='string'))throw Error('Ongeldige lijst '+k);
      for(const x of t.stays)if(x.roomType!==undefined&&!bounded(x.roomType,200))throw Error('Ongeldig kamertype');
      function validSearch(q){if(!q||!['fast','special'].includes(q.mode)||!bounded(q.id,300)||!bounded(q.place,250)||!bounded(q.country,100)||!q.center||!Number.isFinite(q.center.lat)||!Number.isFinite(q.center.lon)||Math.abs(q.center.lat)>85.05112878||Math.abs(q.center.lon)>180||!bounded(q.center.label,250)||!bounded(q.center.country,100)||!Number.isFinite(q.min)||!Number.isFinite(q.max)||q.min<0||q.max>200||q.max<=q.min||!Array.isArray(q.categories)||q.categories.length>15||!q.categories.every(c=>c&&discoveryGroups.includes(c.category)&&Array.isArray(c.subtypes)&&c.subtypes.length<=20&&c.subtypes.every(x=>bounded(x,100)))||!Array.isArray(q.goals)||!q.goals.every(x=>bounded(x,100))||!Array.isArray(q.character)||!q.character.every(x=>bounded(x,100))||!bounded(q.wish,220)||!Array.isArray(q.results)||q.results.length>100)throw Error('Ongeldige bewaarde zoekopdracht');if(q.completed!==undefined&&typeof q.completed!=='boolean')throw Error('Ongeldige zoekstatus');q.results.forEach(validDiscover)}
      if(t.discoverySearch!==undefined)validSearch(t.discoverySearch);
      if(t.discoverySearchHistory!==undefined){const h=t.discoverySearchHistory;if(!Array.isArray(h)||h.length>7||!t.discoverySearch&&h.length)throw Error("Ongeldige zoekgeschiedenis");h.forEach(validSearch);const keys=[t.discoverySearch,...h].filter(Boolean).map(q=>q.id||"legacy");if(new Set(keys).size!==keys.length)throw Error("Dubbele zoekopdracht");}
      if(t.discoveryDismissed!==undefined&&(!Array.isArray(t.discoveryDismissed)||t.discoveryDismissed.length>1000||!t.discoveryDismissed.every(id=>bounded(id,300))))throw Error('Ongeldige verborgen locaties');
      if(t.discoveryActive!==undefined&&(!bounded(t.discoveryActive,300)||t.discoveryActive&&! [t.discoverySearch,...(t.discoverySearchHistory||[])].filter(Boolean).some(q=>(q.id||'legacy')===t.discoveryActive)))throw Error('Ongeldige actieve zoekopdracht');
      if(t.discoveryLastPlace!==undefined){const p=t.discoveryLastPlace;if(!p||!bounded(p.place,250)||!bounded(p.country,100)||p.center!==null&&(!p.center||!Number.isFinite(p.center.lat)||!Number.isFinite(p.center.lon)||Math.abs(p.center.lat)>85.05112878||Math.abs(p.center.lon)>180||!bounded(p.center.label,250)||!bounded(p.center.country,100)))throw Error('Ongeldige laatste zoekplaats')}
      for(const a of t.activities){if(a.discoveryOwnDuration!==undefined&&(!Number.isInteger(a.discoveryOwnDuration)||a.discoveryOwnDuration<1||a.discoveryOwnDuration>1440))throw Error('Ongeldige eigen bezoekduur');if(a.discoveryStage!==undefined&&(!['discover','discarded'].includes(a.discoveryStage)||a.date))throw Error('Ongeldige ontdekkingsfase');if(a.discoveryPhoto!==undefined&&!validPhoto(a.discoveryPhoto))throw Error('Ongeldige activiteitfoto');if(a.discoveryPreference!==undefined&&!['yes','maybe'].includes(a.discoveryPreference))throw Error('Ongeldige bezoekvoorkeur');if(a.discovery!==undefined)validDiscover(a.discovery);if(a.previousPlan!==undefined&&(!a.previousPlan||!dateOrEmpty(a.previousPlan.date)||!bounded(a.previousPlan.time,20)||!bounded(a.previousPlan.endTime,20)||!bounded(a.previousPlan.timeMode,20)))throw Error('Ongeldige eerdere planning')}
      if(t.occasionSnapshots!==undefined){
        if(!Array.isArray(t.occasionSnapshots)||t.occasionSnapshots.length>1000)throw Error('Ongeldige gelegenhedenlijst');
        const selected=new Set();for(const sub of t.occasionSnapshots){validOccSub(sub);if(selected.has(sub.id)||!validId(sub.groupId)||!names(sub.groupName))throw Error('Ongeldige gelegenheidskopie');selected.add(sub.id)}
      }
      if(t.moduleSnapshots!==undefined){
        if(!Array.isArray(t.moduleSnapshots)||t.moduleSnapshots.length>500)throw Error('Ongeldige modulelijst');
        const mods=new Set();for(const m of t.moduleSnapshots){validModule(m);if(!validId(m.id)||mods.has(m.id))throw Error('Dubbele modulekopie');mods.add(m.id)}
      }
      if(t.flow!==undefined){
        const f=t.flow;if(!f||f.version!==1||typeof f.packReady!=='boolean'||typeof f.taskReady!=='boolean'||!f.answers||!['visa','vaccinations','bedding','towels','shampoo','showergel','home'].every(k=>['yes','no','unknown'].includes(f.answers[k]))||!Array.isArray(f.taskSnapshots)||f.taskSnapshots.length>500)throw Error('Ongeldige reisworkflow');
        for(const k of ['explicit','inferred','blocked','packOff','taskOff'])if(!Array.isArray(f[k])||f[k].length>2000||f[k].some(x=>!validId(x))||new Set(f[k]).size!==f[k].length)throw Error('Ongeldige workflowkeuze');
        if(f.taskAnswers!==undefined&&(!f.taskAnswers||Array.isArray(f.taskAnswers)||typeof f.taskAnswers!=='object'||Object.keys(f.taskAnswers).length>500||Object.entries(f.taskAnswers).some(([k,v])=>!validId(k)||!['todo','done','unknown','na'].includes(v))))throw Error('Ongeldige taakvraagantwoorden');
        const mid=new Set();for(const m of f.taskSnapshots){validTaskModule(m);if(!validId(m.id)||mid.has(m.id))throw Error('Dubbele taakmodulekopie');mid.add(m.id)}
      }
      for(const r of t.records){if(r.flowSources!==undefined&&(!Array.isArray(r.flowSources)||r.flowSources.length>2000||r.flowSources.some(x=>!validId(x))))throw Error('Ongeldige workflowkoppeling');if(r.flowIdentity!==undefined&&(!validId(r.flowIdentity)||r.flowIdentity.length>600))throw Error('Ongeldige workflow-identiteit');for(const k of ['flowCreated','flowAutoRetired','flowQuestionKept'])if(r[k]!==undefined&&typeof r[k]!=='boolean')throw Error('Ongeldige workflowstatus')}
      if(t.occasionItemEdits!==undefined){
        if(!Array.isArray(t.occasionItemEdits)||t.occasionItemEdits.length>10000)throw Error('Ongeldige lokale gelegenheidscorrecties');
        const keys=new Set();for(const e of t.occasionItemEdits){if(!e||!validId(e.subId)||typeof e.key!=='string'||e.key.length>1600||keys.has(JSON.stringify([e.subId,e.key])))throw Error('Ongeldige lokale gelegenheidscorrectie');keys.add(JSON.stringify([e.subId,e.key]));if(e.item!==null){validOccItem(e.item);if(e.item.kind!=='item')throw Error('Ongeldig lokaal Item')}}
      }
      if(t.flow?.singleModules!==undefined&&(!Array.isArray(t.flow.singleModules)||t.flow.singleModules.length>1000||t.flow.singleModules.some(x=>!validId(x))||new Set(t.flow.singleModules).size!==t.flow.singleModules.length))throw Error('Ongeldige afzonderlijke modulekeuzes');
      for(const r of t.records){
        if(r.occasionLinks!==undefined&&(!Array.isArray(r.occasionLinks)||r.occasionLinks.length>1000||r.occasionLinks.some(x=>!validId(x))||new Set(r.occasionLinks).size!==r.occasionLinks.length))throw Error('Ongeldige Itemkoppelingen');
        if(r.separateId!==undefined&&!validId(r.separateId))throw Error('Ongeldige afzonderlijke Itemidentiteit');
        if(r.checklist!==undefined){if(r.kind!=='task'||!Array.isArray(r.checklist)||r.checklist.length>500)throw Error('Ongeldige afvinklijst');const seen=new Set();for(const x of r.checklist){if(!x||!validId(x.id)||seen.has(x.id)||typeof x.label!=='string'||!x.label.trim()||x.label.length>200||typeof x.done!=='boolean')throw Error('Ongeldige lijstregel');seen.add(x.id)}}
      }
      for(const a of t.activities)if(a.visitStatus!==undefined&&!['Nog te doen','Bezocht','Overgeslagen'].includes(a.visitStatus))throw Error('Ongeldige bezoekstatus');
      if(t.clothingRules!==undefined&&(!t.clothingRules||['dailyDivisor','otherDivisor'].some(k=>!Number.isInteger(t.clothingRules[k])||t.clothingRules[k]<1||t.clothingRules[k]>365)))throw Error('Ongeldige kledingberekening');
      if(t.profileSnapshot!==undefined){validProfile(t.profileSnapshot);if(typeof t.profileSnapshot.id!=='string'||!t.profileSnapshot.id||t.profile!=='prof:'+t.profileSnapshot.id)throw Error('Ongeldige reisprofielkopie')}
      for(const r of t.records)if(r.profileLinks!==undefined&&(!Array.isArray(r.profileLinks)||r.profileLinks.some(k=>typeof k!=='string'||!k.startsWith('profile-entry:'))))throw Error('Ongeldige profielkoppeling');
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
  return {split,join,sha,fromData,toData,verifyShape,schema};
})();
