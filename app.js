"use strict";
const DEV_VERSION='0.2.24';
// Device-only display preference; does not enter the travel vault, backups or Google sync.
const APPEARANCE_KEY='reismanager-appearance-v1';
const APPEARANCE_MODES=['light','dark','system'];
let appearance='light',appearanceStored=true;
try{const saved=localStorage.getItem(APPEARANCE_KEY);if(APPEARANCE_MODES.includes(saved))appearance=saved}catch{appearanceStored=false}
const systemAppearance=typeof window!=='undefined'&&typeof window.matchMedia==='function'?window.matchMedia('(prefers-color-scheme: dark)'):null;
function applyAppearance(){
 const theme=appearance==='dark'||(appearance==='system'&&systemAppearance?.matches)?'dark':'light';
 document.documentElement?.setAttribute?.('data-theme',theme);
 document.querySelector?.('meta[name="theme-color"]')?.setAttribute?.('content',theme==='dark'?'#111b27':'#142c3d');
 return theme;
}
function setAppearance(value){
 if(!APPEARANCE_MODES.includes(value))return false;
 appearance=value;applyAppearance();
 try{localStorage.setItem(APPEARANCE_KEY,value);appearanceStored=true}catch{appearanceStored=false}
 const feedback=document.querySelector?.('#appearance-feedback');
 if(feedback)feedback.textContent=appearanceStored?'Keuze bewaard op dit apparaat.':'Weergave aangepast; voorkeur bewaren in deze browser is niet gelukt.';
 return true;
}
applyAppearance();
const appearanceChange=()=>{if(appearance==='system')applyAppearance()};
if(systemAppearance?.addEventListener)systemAppearance.addEventListener('change',appearanceChange);
else systemAppearance?.addListener?.(appearanceChange);

const $=s=>document.querySelector(s);
const uid=()=>globalThis.crypto?.randomUUID?.()||'demo-'+Date.now()+'-'+Math.random().toString(36).slice(2);
const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const legTypes=['Auto','Huurauto','Taxi','Vliegtuig','Ferry','Trein','Bus','Lopen','Fiets','Anders'];
const stayTypes=['Hotel','Huurhuisje','Camping','Bij familie','Anders'];
const pouches=['Kledingpouch','Toilettas','Elektronicapouch','Documentenpouch','Onderwegpouch','CPAP-tas','Hondentas','Los in koffer'];
const categories=['Kleding','Gezondheid','Documenten','Elektronica','Toiletartikelen','Onderweg','Schoenen','Honden','Verblijf','Overig'];
const builtinProfiles=['Zelf samenstellen','Rondreis','Stedentrip','Weekend'];
const phases=['Ruim voor vertrek','Enkele weken voor vertrek','Kort voor vertrek','Vertrekdag','Onderweg','Thuiskomst'];
const dogLabels={opvang:'Naar opvang',mee:'Reizen mee',thuis:'Thuis met verzorging',onbekend:'Nog niet besloten'};
const pages=[['overview','⌂','Reisoverzicht'],['context','▤','Reisgegevens'],['travel','◷','Vervoer & verblijf'],['planning','◷','Planning'],['modules','⊞','Reiskeuzes'],['review-modules','⊞','Voorgestelde modules'],['manage','⚙','Beheer'],['profiles','▤','Reisprofielen'],['selection','☷','Items kiezen'],['task-selection','☷','Taken kiezen'],['tasks','✓','Takenlijst'],['pack','▣','Paklijst'],['shopping','▤','Onderweg kopen'],['discover','⌖','Ontdekken'],['inplan','▤','Inplanlijst'],['discoverprefs','⚙','Interesses & zoekbronnen'],['dossier','▧','Reisprogramma'],['documents','▤','Documenten & notities'],['safety','+','Zorg & veiligheid'],['health','+','Medicijnen & inentingen'],['emergency','!','SOS'],['today','◷','Vandaag'],['library','≡','Bibliotheek'],['archive','▱','Archief'],['settings','⚙','Instellingen']];
const pageNames=Object.fromEntries(pages.map(([id,,name])=>[id,name]));
const clone=x=>JSON.parse(JSON.stringify(x));
const isoCountries=[["abw","AW","Aruba"],["afg","AF","Afghanistan"],["ago","AO","Angola"],["aia","AI","Anguilla"],["ala","AX","Åland Islands"],["alb","AL","Albania"],["and","AD","Andorra"],["are","AE","United Arab Emirates"],["arg","AR","Argentina"],["arm","AM","Armenia"],["asm","AS","American Samoa"],["ata","AQ","Antarctica"],["atf","TF","French Southern Territories"],["atg","AG","Antigua and Barbuda"],["aus","AU","Australia"],["aut","AT","Austria"],["aze","AZ","Azerbaijan"],["bdi","BI","Burundi"],["bel","BE","Belgium"],["ben","BJ","Benin"],["bes","BQ","Bonaire, Sint Eustatius and Saba"],["bfa","BF","Burkina Faso"],["bgd","BD","Bangladesh"],["bgr","BG","Bulgaria"],["bhr","BH","Bahrain"],["bhs","BS","Bahamas"],["bih","BA","Bosnia and Herzegovina"],["blm","BL","Saint Barthélemy"],["blr","BY","Belarus"],["blz","BZ","Belize"],["bmu","BM","Bermuda"],["bol","BO","Bolivia, Plurinational State of"],["bra","BR","Brazil"],["brb","BB","Barbados"],["brn","BN","Brunei Darussalam"],["btn","BT","Bhutan"],["bvt","BV","Bouvet Island"],["bwa","BW","Botswana"],["caf","CF","Central African Republic"],["can","CA","Canada"],["cck","CC","Cocos (Keeling) Islands"],["che","CH","Switzerland"],["chl","CL","Chile"],["chn","CN","China"],["civ","CI","Côte d'Ivoire"],["cmr","CM","Cameroon"],["cod","CD","Congo, The Democratic Republic of the"],["cog","CG","Congo"],["cok","CK","Cook Islands"],["col","CO","Colombia"],["com","KM","Comoros"],["cpv","CV","Cabo Verde"],["cri","CR","Costa Rica"],["cub","CU","Cuba"],["cuw","CW","Curaçao"],["cxr","CX","Christmas Island"],["cym","KY","Cayman Islands"],["cyp","CY","Cyprus"],["cze","CZ","Czechia"],["deu","DE","Germany"],["dji","DJ","Djibouti"],["dma","DM","Dominica"],["dnk","DK","Denmark"],["dom","DO","Dominican Republic"],["dza","DZ","Algeria"],["ecu","EC","Ecuador"],["egy","EG","Egypt"],["eri","ER","Eritrea"],["esh","EH","Western Sahara"],["esp","ES","Spain"],["est","EE","Estonia"],["eth","ET","Ethiopia"],["fin","FI","Finland"],["fji","FJ","Fiji"],["flk","FK","Falkland Islands (Malvinas)"],["fra","FR","France"],["fro","FO","Faroe Islands"],["fsm","FM","Micronesia, Federated States of"],["gab","GA","Gabon"],["gbr","GB","United Kingdom"],["geo","GE","Georgia"],["ggy","GG","Guernsey"],["gha","GH","Ghana"],["gib","GI","Gibraltar"],["gin","GN","Guinea"],["glp","GP","Guadeloupe"],["gmb","GM","Gambia"],["gnb","GW","Guinea-Bissau"],["gnq","GQ","Equatorial Guinea"],["grc","GR","Greece"],["grd","GD","Grenada"],["grl","GL","Greenland"],["gtm","GT","Guatemala"],["guf","GF","French Guiana"],["gum","GU","Guam"],["guy","GY","Guyana"],["hkg","HK","Hong Kong"],["hmd","HM","Heard Island and McDonald Islands"],["hnd","HN","Honduras"],["hrv","HR","Croatia"],["hti","HT","Haiti"],["hun","HU","Hungary"],["idn","ID","Indonesia"],["imn","IM","Isle of Man"],["ind","IN","India"],["iot","IO","British Indian Ocean Territory"],["irl","IE","Ireland"],["irn","IR","Iran, Islamic Republic of"],["irq","IQ","Iraq"],["isl","IS","Iceland"],["isr","IL","Israel"],["ita","IT","Italy"],["jam","JM","Jamaica"],["jey","JE","Jersey"],["jor","JO","Jordan"],["jpn","JP","Japan"],["kaz","KZ","Kazakhstan"],["ken","KE","Kenya"],["kgz","KG","Kyrgyzstan"],["khm","KH","Cambodia"],["kir","KI","Kiribati"],["kna","KN","Saint Kitts and Nevis"],["kor","KR","Korea, Republic of"],["kwt","KW","Kuwait"],["lao","LA","Lao People's Democratic Republic"],["lbn","LB","Lebanon"],["lbr","LR","Liberia"],["lby","LY","Libya"],["lca","LC","Saint Lucia"],["lie","LI","Liechtenstein"],["lka","LK","Sri Lanka"],["lso","LS","Lesotho"],["ltu","LT","Lithuania"],["lux","LU","Luxembourg"],["lva","LV","Latvia"],["mac","MO","Macao"],["maf","MF","Saint Martin (French part)"],["mar","MA","Morocco"],["mco","MC","Monaco"],["mda","MD","Moldova, Republic of"],["mdg","MG","Madagascar"],["mdv","MV","Maldives"],["mex","MX","Mexico"],["mhl","MH","Marshall Islands"],["mkd","MK","North Macedonia"],["mli","ML","Mali"],["mlt","MT","Malta"],["mmr","MM","Myanmar"],["mne","ME","Montenegro"],["mng","MN","Mongolia"],["mnp","MP","Northern Mariana Islands"],["moz","MZ","Mozambique"],["mrt","MR","Mauritania"],["msr","MS","Montserrat"],["mtq","MQ","Martinique"],["mus","MU","Mauritius"],["mwi","MW","Malawi"],["mys","MY","Malaysia"],["myt","YT","Mayotte"],["nam","NA","Namibia"],["ncl","NC","New Caledonia"],["ner","NE","Niger"],["nfk","NF","Norfolk Island"],["nga","NG","Nigeria"],["nic","NI","Nicaragua"],["niu","NU","Niue"],["nld","NL","Netherlands"],["nor","NO","Norway"],["npl","NP","Nepal"],["nru","NR","Nauru"],["nzl","NZ","New Zealand"],["omn","OM","Oman"],["pak","PK","Pakistan"],["pan","PA","Panama"],["pcn","PN","Pitcairn"],["per","PE","Peru"],["phl","PH","Philippines"],["plw","PW","Palau"],["png","PG","Papua New Guinea"],["pol","PL","Poland"],["pri","PR","Puerto Rico"],["prk","KP","Korea, Democratic People's Republic of"],["prt","PT","Portugal"],["pry","PY","Paraguay"],["pse","PS","Palestine, State of"],["pyf","PF","French Polynesia"],["qat","QA","Qatar"],["reu","RE","Réunion"],["rou","RO","Romania"],["rus","RU","Russian Federation"],["rwa","RW","Rwanda"],["sau","SA","Saudi Arabia"],["sdn","SD","Sudan"],["sen","SN","Senegal"],["sgp","SG","Singapore"],["sgs","GS","South Georgia and the South Sandwich Islands"],["shn","SH","Saint Helena, Ascension and Tristan da Cunha"],["sjm","SJ","Svalbard and Jan Mayen"],["slb","SB","Solomon Islands"],["sle","SL","Sierra Leone"],["slv","SV","El Salvador"],["smr","SM","San Marino"],["som","SO","Somalia"],["spm","PM","Saint Pierre and Miquelon"],["srb","RS","Serbia"],["ssd","SS","South Sudan"],["stp","ST","Sao Tome and Principe"],["sur","SR","Suriname"],["svk","SK","Slovakia"],["svn","SI","Slovenia"],["swe","SE","Sweden"],["swz","SZ","Eswatini"],["sxm","SX","Sint Maarten (Dutch part)"],["syc","SC","Seychelles"],["syr","SY","Syrian Arab Republic"],["tca","TC","Turks and Caicos Islands"],["tcd","TD","Chad"],["tgo","TG","Togo"],["tha","TH","Thailand"],["tjk","TJ","Tajikistan"],["tkl","TK","Tokelau"],["tkm","TM","Turkmenistan"],["tls","TL","Timor-Leste"],["ton","TO","Tonga"],["tto","TT","Trinidad and Tobago"],["tun","TN","Tunisia"],["tur","TR","Türkiye"],["tuv","TV","Tuvalu"],["twn","TW","Taiwan, Province of China"],["tza","TZ","Tanzania, United Republic of"],["uga","UG","Uganda"],["ukr","UA","Ukraine"],["umi","UM","United States Minor Outlying Islands"],["ury","UY","Uruguay"],["usa","US","United States"],["uzb","UZ","Uzbekistan"],["vat","VA","Holy See (Vatican City State)"],["vct","VC","Saint Vincent and the Grenadines"],["ven","VE","Venezuela, Bolivarian Republic of"],["vgb","VG","Virgin Islands, British"],["vir","VI","Virgin Islands, U.S."],["vnm","VN","Viet Nam"],["vut","VU","Vanuatu"],["wlf","WF","Wallis and Futuna"],["wsm","WS","Samoa"],["yem","YE","Yemen"],["zaf","ZA","South Africa"],["zmb","ZM","Zambia"],["zwe","ZW","Zimbabwe"]];
const regionNl=new Intl.DisplayNames(['nl'],{type:'region'}),regionEn=new Intl.DisplayNames(['en'],{type:'region'});
const countryOptions=isoCountries.map(([code,a2,name])=>({code,a2,name:regionNl.of(a2)||name,english:regionEn.of(a2)||name,official:name})).sort((a,b)=>a.name.localeCompare(b.name,'nl'));
function countryLabel(code){return countryOptions.find(x=>x.code===code)?.name||String(code||'Onbekend').toUpperCase()}
function normalizedCountry(x){return String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function countryParts(dest){
 const aliases={gbr:['uk','gb','engeland','scotland','schotland','wales','great britain','verenigd koninkrijk','united kingdom'],khm:['cambodia','cambodja'],lao:['laos','lao'],tha:['thailand','thai'],usa:['us','usa','verenigde staten','amerika'],vnm:['vietnam','viet nam']};
 function match(raw){const n=normalizedCountry(raw).replace(/^(rondreis|reis naar|vakantie in|vakantie|reis) /,'');return countryOptions.find(c=>[c.name,c.english,c.official,c.code,...(aliases[c.code]||[])].some(a=>normalizedCountry(a)===n))?.code}
 const found=[],unknown=[];for(const raw of String(dest||'').split(/[,;\/\n]+/).map(x=>x.trim()).filter(Boolean)){const c=match(raw);if(c){found.push(c);continue}for(const token of raw.split(/\s+(?:en|and|&|–|—|-)\s+/i)){const code=match(token);if(code)found.push(code);else unknown.push(token)}}return {codes:[...new Set(found)],unknown}
}
function countrySuggestions(dest){return countryParts(dest).codes}
function blockedCategory(c){return ['Legitimatie','Betaalmiddelen'].includes(c)}
function tripDays(t){if(!t.start||!t.end)return null;const a=Date.parse(t.start+'T00:00:00Z'),b=Date.parse(t.end+'T00:00:00Z');return Number.isFinite(a)&&Number.isFinite(b)&&b>=a?Math.floor((b-a)/86400000)+1:null}
function formatDate(s){if(!s)return 'Nog niet bepaald';const d=new Date(s+'T12:00:00');return isNaN(d)?s:new Intl.DateTimeFormat('nl-NL',{day:'numeric',month:'short',year:'numeric'}).format(d)}

function profileToken(id){return 'prof:'+id}
function profileLabel(t){return t.profileSnapshot&&t.profile===profileToken(t.profileSnapshot.id)?t.profileSnapshot.name:t.profile}
function baseProfile(t){return t.profileSnapshot&&t.profile===profileToken(t.profileSnapshot.id)?t.profileSnapshot.base:t.profile}
function profileEntryKey(profileId,entryId){return 'profile-entry:'+profileId+':'+entryId}
function profileProposals(t){
 const p=t.profileSnapshot;if(!p||t.profile!==profileToken(p.id))return [];
 return p.entries.filter(e=>!t.records.some(r=>Array.isArray(r.profileLinks)&&r.profileLinks.includes(profileEntryKey(p.id,e.id))||p.baseRules===false&&e.kind==='item'&&r.key==='daybag'&&!r.retired&&rmExact(r,e))).map(e=>{
  const fields=e.kind==='task'?{phase:e.phase}:{qty:e.qty,unit:e.unit,cat:e.cat,pouch:'Niet toegewezen',bag:'Niet toegewezen'};
  return {kind:e.kind,label:e.label,owner:e.owner,...fields,key:profileEntryKey(p.id,e.id),reason:'Reisprofiel · '+p.name};
 });
}
// v0.2.11: editable catalog; selected groups are independent trip snapshots.
// Existing records are never automatically added, removed or merged.
const RM_GROUP_SEEDS=[
 ['Reisgezelschap','Alleen|Met partner|Met kinderen|Met baby of peuter|Met vrienden|Met familie|Met hond(en)|Met andere huisdieren'],
 ['Vervoer','Eigen auto|Huurauto|Elektrische auto|Camper|Auto met caravan|Auto met aanhanger|Vliegtuig|Trein|Bus|Ferry|Cruise|Motor|Fiets|Openbaar vervoer op bestemming'],
 ['Verblijf en overnachting','Hotel|Bed & breakfast|Appartement|Vakantiehuis|Verblijf bij familie of vrienden|Camping met tent|Camping met caravan|Camperplaats|Glamping|Resort|Overnachting onderweg'],
 ['Klimaat en weersomstandigheden','Warm|Zeer warm|Gematigd|Koud|Vorst|Sneeuw en ijs|Regenachtig|Wisselvallig|Veel wind|Sterke zon|Hoge luchtvochtigheid'],
 ['Wandelen en buitenactiviteiten','Korte wandelingen|Lange wandelingen|Wandelen in de regen|Wandelen met honden|Strandwandelingen|Bergwandelen|Bos- en natuurwandelingen|Stadswandelingen|Picknicken|Vissen|Fotografie in de natuur'],
 ['Sport','Golf|Tennis|Padel|Fietsen|Mountainbiken|Hardlopen|Fitness|Zwemmen|Skiën|Snowboarden|Watersport|Duiken en snorkelen|Zeilen'],
 ['Uitgaan en sociale gelegenheden','Casual uiteten|Luxe of formeel uiteten|Avondje uit|Theater of concert|Feest|Bruiloft|Receptie|Zakelijke bijeenkomst|Familiebezoek|Kerst en oud & nieuw'],
 ['Huishoudelijke voorzieningen','Zelf koken|Barbecueën|Zelf ontbijt verzorgen|Eten en drinken onderweg|Wassen en drogen|Zelf beddengoed meenemen|Zelf handdoeken meenemen|Zelf schoonmaken|Beperkte stroomvoorziening|Beperkte watervoorziening'],
 ["Vrije tijd en hobby's",'Lezen|Fotograferen|Filmen|Muziek luisteren|Spelletjes|Strandbezoek|Sauna en wellness|Musea en bezienswaardigheden|Werken op afstand|Computergebruik'],
 ['Gezondheid en persoonlijke behoeften','Dagelijkse medicatie|Bril en contactlenzen|Medische hulpmiddelen|EHBO|Speciale voeding|Mobiliteitshulpmiddelen|Slaapvoorzieningen'],
 ['Bestemming en reisvereisten','Binnenlandse reis|Buitenlandse reis|Afwijkende stopcontacten|Afwijkende verkeersregels|Grensovergangen|Afgelegen gebieden|Gebieden met veel insecten|Specifieke kledingvoorschriften']
];
const RM_START_ITEMS={
 'Met hond(en)':'Hondenvoer|Voer- en drinkbak|Hondenriem|Tuigje|Poepzakjes|Hondenpaspoort|Hondenmand|Hondenhanddoek|Speeltjes',
 'Eigen auto':'Autolader en telefoonhouder|Waterfles','Huurauto':'Autolader en telefoonhouder','Elektrische auto':'Laadkabel|Laadpas',
 'Camper':'Beddengoed|Handdoeken','Auto met caravan':'Beddengoed|Handdoeken','Vliegtuig':'Documenten in handbagage|Bagagelabel','Trein':'Hervulbare waterfles','Bus':'Hervulbare waterfles','Ferry':'Hervulbare waterfles','Fiets':'Fietshelm|Fietsslot',
 'Camping met tent':'Tent|Slaapzak|Slaapmat|Zaklamp','Camping met caravan':'Beddengoed|Handdoeken','Appartement':'Boodschappentas','Vakantiehuis':'Boodschappentas',
 'Warm':'Pet|Zonnebrand','Zeer warm':'Pet|Zonnebrand|Hervulbare waterfles','Sterke zon':'Pet|Zonnebrand|Zonnebril','Koud':'Warme jas|Muts en handschoenen','Vorst':'Warme jas|Thermokleding','Regenachtig':'Regenjas|Paraplu','Wisselvallig':'Regenjas|Paraplu','Veel wind':'Regenjas',
 'Korte wandelingen':'Comfortabele schoenen|Hervulbare waterfles','Lange wandelingen':'Wandelschoenen|Wandelsokken|Dagrugzak|Hervulbare waterfles',
 'Wandelen in de regen':'Wandellaarzen|Wandelsokken|Regenjas|Regenbroek|Pet|Paraplu|Waterdichte rugzakhoes','Wandelen met honden':'Hondenriem|Poepzakjes|Wandellaarzen|Regenjas',
 'Bergwandelen':'Wandelschoenen|Wandelsokken|Dagrugzak|Hervulbare waterfles','Bos- en natuurwandelingen':'Wandelschoenen|Dagrugzak','Stadswandelingen':'Comfortabele schoenen|Dagrugzak',
 'Picknicken':'Picknickkleed|Hervulbare waterfles','Vissen':'Hengel|Visspullen','Fotografie in de natuur':'Camera|Accu en oplader',
 'Golf':'Golfschoenen|Golfhandschoen|Golftas|Golfclubs|Vervoerstas|Beschermstok|Golfpet|Golfbroek|Golfpolo|Golfballen|Tees|Regenjas|Pet',
 'Tennis':'Tennisracket|Tennisschoenen|Tennisballen','Padel':'Padelracket|Sportschoenen|Padelballen','Fietsen':'Fietshelm|Fietsslot|Fietskleding','Mountainbiken':'Fietshelm|Fietskleding','Hardlopen':'Hardloopschoenen|Sportkleding','Fitness':'Sportschoenen|Sportkleding','Zwemmen':'Zwemkleding|Handdoek','Skiën':'Skikleding|Skibril|Skihelm','Snowboarden':'Skikleding|Skibril|Skihelm','Watersport':'Zwemkleding|Waterdichte tas','Duiken en snorkelen':'Duikbril|Snorkel','Zeilen':'Regenjas|Pet',
 'Casual uiteten':'Nette kleding','Luxe of formeel uiteten':'Nette broek|Overhemd|Colbert|Nette schoenen|Riem|Nette sokken|Avondkleding','Avondje uit':'Avondkleding|Nette schoenen','Bruiloft':'Avondkleding|Nette schoenen','Receptie':'Nette kleding|Nette schoenen','Zakelijke bijeenkomst':'Nette kleding|Nette schoenen',
 'Zelf koken':'Kookgerei','Barbecueën':'Barbecuegerei','Zelf ontbijt verzorgen':'Ontbijtbenodigdheden','Eten en drinken onderweg':'Hervulbare waterfles|Lunch','Wassen en drogen':'Wasmiddel','Zelf beddengoed meenemen':'Beddengoed','Zelf handdoeken meenemen':'Handdoeken','Zelf schoonmaken':'Schoonmaakartikelen','Beperkte stroomvoorziening':'Powerbank|Zaklamp','Beperkte watervoorziening':'Waterreservoir',
 'Lezen':'Boek','Fotograferen':'Camera|Accu en oplader','Filmen':'Camera|Accu en oplader','Muziek luisteren':'Koptelefoon','Spelletjes':'Spelletjes','Strandbezoek':'Zwemkleding|Handdoek|Zonnebrand|Pet','Sauna en wellness':'Handdoek','Werken op afstand':'Laptop|Laptopoplader','Computergebruik':'Laptop|Laptopoplader',
 'Dagelijkse medicatie':'Eigen medicatie','Bril en contactlenzen':'Bril|Contactlenzen','Medische hulpmiddelen':'Eigen medische hulpmiddelen','EHBO':'EHBO-set','Speciale voeding':'Eigen voeding','Mobiliteitshulpmiddelen':'Eigen mobiliteitshulpmiddel','Slaapvoorzieningen':'Eigen slaapvoorzieningen','Afwijkende stopcontacten':'Reisadapter','Afgelegen gebieden':'Powerbank|Zaklamp','Gebieden met veel insecten':'Insectenwerend middel'
};
function rmNorm(s){return String(s||'').trim().normalize('NFC').toLocaleLowerCase('nl').replace(/\s+/g,' ')}
function rmCategory(s){return /hond|poepzak|tuigje|voer- en drinkbak/i.test(s)?'Honden':/schoen|laarzen|sandalen/i.test(s)?'Schoenen':/kleding|broek|jas|pet|hoed|sok|handschoen|overhemd|colbert|polo|riem|muts/i.test(s)?'Kleding':/oplader|laptop|camera|accu|powerbank|adapter|koptelefoon|laadkabel/i.test(s)?'Elektronica':/paspoort|document|laadpas/i.test(s)?'Documenten':/medicatie|medisch|ehbo/i.test(s)?'Gezondheid':/beddengoed|tent|slaapzak|slaapmat|handdoek|kookgerei/i.test(s)?'Verblijf':/zonnebrand|wasmiddel|bril|contactlenzen|shampoo|douchegel/i.test(s)?'Toiletartikelen':'Overig'}
function rmItem(label,owner='Ikzelf',cat=rmCategory(label)){return {id:'item:'+encodeURIComponent(rmNorm(label))+'|'+owner,kind:'item',label,owner,cat,qty:null,unit:'',pouch:'Niet toegewezen',bag:'Niet toegewezen'}}
function rmSeedGroups(){return RM_GROUP_SEEDS.map(([name,subs],i)=>({id:'occasion-group:'+i,name,description:'Kies wat van toepassing is op deze reis.',active:true,order:i,subs:subs.split('|').map((name,j)=>({id:'occasion:'+i+':'+j,name,description:'Voorbeeldsuggesties; kies en pas zelf aan.',active:true,items:rfSeedItems(name).map(label=>rmItem(label,/hond|poepzak|tuigje|voer- en drinkbak|speeltjes/i.test(label)&&name==='Met hond(en)'||/hond|poepzak|tuigje|voer- en drinkbak/i.test(label)?'Honden':'Ikzelf'))}))}))}
function rmGroups(includeHidden=false){
 const base=new Map(rmSeedGroups().map(g=>[g.id,g]));
 for(const e of state.central.filter(x=>x.type==='occasion-group'))base.set(e.id,{...clone(e.data),id:e.id});
 rfCatalog(base);
 return [...base.values()].filter(g=>includeHidden||!g.deleted).sort((a,b)=>a.order-b.order);
}
function rmSaveGroup(g){const ids=new Set(g.subs.map(s=>s.id));for(const e of state.central.filter(x=>x.type==='occasion-group'&&x.id!==g.id))e.data.subs=e.data.subs.filter(s=>!ids.has(s.id));const d=clone(g);delete d.id;const e=state.central.find(x=>x.id===g.id&&x.type==='occasion-group');if(e)e.data=d;else state.central.push({id:g.id,type:'occasion-group',data:d})}
function rmGroup(id){return rmGroups(true).find(g=>g.id===id)}
function rmSub(id){for(const g of rmGroups(true)){const s=g.subs.find(s=>s.id===id);if(s)return {g,s}}return {}}
function rmSelected(t){return Array.isArray(t.occasionSnapshots)?t.occasionSnapshots:[]}
function rmSnapshot(g,s){return {...clone(s),groupId:g.id,groupName:g.name}}
function rmToggle(t,id,checked){const {g,s}=rmSub(id);if(checked&&(!g||g.deleted||!g.active||!s.active||s.deleted))return false;t.occasionSnapshots=rmSelected(t).filter(x=>x.id!==id);if(checked)t.occasionSnapshots.push(rm215Snapshot(t,g,s));t.dirty=true;return true}
function rmCatalogId(x){return x?.catalogItemId||x?.occasionItemId||(x?.id?.startsWith('item:')?x.id:'')}
function rmExact(a,b){
 if(!a||!b||(a.owner||'Ikzelf')!==(b.owner||'Ikzelf')||(a.separateId||'')!==(b.separateId||'')||a.unit&&b.unit&&a.unit!==b.unit)return false;
 const ai=rmCatalogId(a),bi=rmCatalogId(b);
 if(ai&&bi&&ai===bi)return true;
 if((a.catalogDistinct||b.catalogDistinct)&&ai!==bi)return false;
 return rmNorm(a.label)===rmNorm(b.label)
}
function rmRequirements(t){
 const map=new Map();
 for(const s of rmSelected(t).filter(s=>!t.flow||rfIsDirect(s)||!t.flow.packOff.includes('occ:'+s.id)))for(const x of s.items||[]){
   if(!x||!x.label||!x.id||!['Ikzelf','Samen','Honden','Partner'].includes(x.owner)&&!travelers(t).some(p=>p.id===x.owner))continue;
   const key=JSON.stringify([x.id,x.owner,x.separateId||'',x.unit||'']);
   let r=map.get(key)||[...map.values()].find(y=>rmExact(y,x));
   if(!r)map.set(key,r={...clone(x),key:'occasion-item:'+key,occasionIds:[],occasionItemId:x.id,occasionItemIds:[x.id],reason:''});
   else if(r.unit!==x.unit||r.qty==null||x.qty==null){r.qty=null;if(r.unit!==x.unit)r.unit=''}else r.qty=Math.max(r.qty,x.qty);
   if(!r.occasionIds.includes(s.id))r.occasionIds.push(s.id);if(!r.occasionItemIds.includes(x.id))r.occasionItemIds.push(x.id);
 }
 for(const r of map.values())r.reason='Gelegenheid · '+rmSelected(t).filter(s=>r.occasionIds.includes(s.id)).map(s=>s.name).join(' · ');
 return [...map.values()];
}
function rmMatches(r,p){return r.kind==='item'&&(rmExact(r,p)||(!r.catalogDistinct&&!p.catalogDistinct&&(r.separateId||'')===(p.separateId||'')&&p.occasionItemIds?.includes(r.occasionItemId)&&r.owner===p.owner&&(!r.unit||!p.unit||r.unit===p.unit)))}
function rmOccasionIds(t,r){return rm215OccIndex(t,[r]).get(r.id)||[]}
function rmAddProposals(t,list){
 if(t.flow)return;
 for(const p of rmRequirements(t)){
  // Do not collapse existing records or different person assignments.
  const current=t.records.find(r=>!r.retired&&rmMatches(r,p));
  if(current){const existing=list.find(r=>(r.key||r.id)===(current.key||current.id));if(existing){existing.occasionIds=p.occasionIds;existing.occasionItemId=p.occasionItemId}else if(current.key?.startsWith('occasion-item:')){list.push({...p,key:current.key})}continue}
  const candidate=list.find(r=>r.kind==='item'&&rmMatches(r,p));
  if(candidate){candidate.occasionIds=[...new Set([...(candidate.occasionIds||[]),...p.occasionIds])];candidate.occasionItemId=p.occasionItemId;continue}
  list.push(p);
 }
}
function rmInferred(t){const set=new Set();const add=(i,j,yes)=>{if(yes)set.add('occasion:'+i+':'+j)};
 add(0,1,t.partner);add(0,6,t.dog==='mee');
 const transport={'Auto':0,'Huurauto':1,'Vliegtuig':6,'Trein':7,'Bus':8,'Ferry':9,'Fiets':12};
 for(const l of t.legs)if(Object.hasOwn(transport,l.type))add(1,transport[l.type],true);
 for(const s of t.stays){if(s.type==='Hotel')add(2,0,true);if(s.type==='Huurhuisje')add(2,3,true);if(s.type==='Bij familie')add(2,4,true);if(s.linen==='nee')add(7,5,true)}
 const climates={'Warm':0,'Gematigd':2,'Koud':3,'Nat / wisselvallig':7};if(Object.hasOwn(climates,t.climate))add(3,climates[t.climate],true);
 if(t.wash==='ja')add(7,4,true);
 for(const tag of t.activitiesTags||[]){if(tag==='Zwemmen')add(5,7,true);if(tag==='Formeel eten')add(6,1,true);if(tag==='Uitgaan')add(6,2,true)}
 if(t.international)add(10,1,true);return set;
}
function rmOccasionPanel(t){
 const selected=rmSelected(t),ids=new Set(selected.map(s=>s.id)),inferred=rmInferred(t),groups=rmGroups().filter(g=>g.active!==false);
 return '<section class="card section-gap"><div class="section-caption"><h2>Gelegenheden</h2>'+helpButton('Gelegenheden','Selecteer vervoer, verblijf, gezelschap, activiteiten en omstandigheden. Gedeelde Items verschijnen één keer per persoon. De selectie maakt een afzonderlijke reiskopie; beheer beïnvloedt bestaande reizen pas na Vernieuwen.')+'</div><div class="toolbar">'+btn('Beheer groepen','occ-manage','subtle')+btn('Keuzes uit planning bekijken','occ-infer','subtle')+btn('Vernieuw gekozen gelegenheden','occ-refresh','subtle')+'</div><p>'+selected.length+' gekozen</p>'+groups.map(g=>mobileFold(t,'occ:'+g.id,g.name,g.subs.filter(s=>ids.has(s.id)).length+' gekozen','<div class="occasion-options">'+g.subs.filter(s=>s.active!==false&&!s.deleted).map(s=>'<div class="occasion-option"><label class="option"><input type="checkbox" data-occ-select="'+esc(s.id)+'" '+(ids.has(s.id)?'checked':'')+'><span>'+esc(s.name)+(inferred.has(s.id)?'<small>Past bij reisgegevens</small>':'')+'</span></label>'+btn('Bekijk '+s.items.length,'occ-preview','link-button','data-id="'+esc(s.id)+'"')+'</div>').join('')+'</div>','occasion-group')).join('')+selected.filter(s=>!groups.some(g=>g.subs.some(x=>x.id===s.id&&x.active!==false&&!x.deleted))).map(s=>'<div class="list-row"><span>'+esc(s.name)+' (eerdere keuze)</span>'+btn('Deselecteer','occ-unselect','subtle','data-id="'+esc(s.id)+'"')+'</div>').join('')+'</section>'
}
function rmPreview(t,id){const {g,s}=rmSub(id),snap=rmSelected(t).find(x=>x.id===id)||s;if(!snap)return;openModal(snap.name,'<p>'+esc(snap.description||'')+'</p>'+((snap.items||[]).map(x=>'<div class="list-row"><strong class="grow">'+esc(x.label)+'</strong><span>'+esc(ownerName(t,x.owner))+'</span></div>').join('')||'<p>Nog geen Items gekoppeld.</p>')+'<div class="dialog-actions">'+btn('Beheer inhoud','occ-edit-sub','subtle','data-id="'+esc(id)+'"')+btn('Gereed','close')+'</div>')}
function rmManage(){
 const groups=rmGroups();
 openModal('Hoofdgroepen beheren','<p>Persoonlijke wijzigingen blijven bewaard. Gekozen reizen behouden hun kopie.</p>'+btn('+ Hoofdgroep','occ-add-group','button')+groups.map((g,i)=>'<details class="review-card"><summary><strong>'+esc(g.name)+(g.active?'':' (uit)')+' · '+g.subs.filter(s=>!s.deleted).length+'</strong></summary><div class="toolbar">'+btn('Bewerk','occ-edit-group','subtle','data-id="'+esc(g.id)+'"')+btn('+ Subgroep','occ-add-sub','subtle','data-id="'+esc(g.id)+'"')+arrows('occ-move-group',g.id,i,groups.length)+'</div>'+g.subs.filter(s=>!s.deleted).map((s,j,all)=>'<div class="list-row"><span class="grow">'+esc(s.name)+' · '+s.items.length+' Items'+(s.active?'':' · uit')+'</span>'+btn('Bewerk','occ-edit-sub','subtle','data-id="'+esc(s.id)+'"')+arrows('occ-move-sub',s.id,j,all.length)+'</div>').join('')+'</details>').join('')+'<div class="dialog-actions">'+btn('Gereed','close')+'</div>')
}
function rmEditGroup(g){
 const data=g||{id:'occasion-group:'+uid(),name:'',description:'',active:true,order:rmGroups().length,subs:[]};
 openModal(g?'Hoofdgroep bewerken':'Nieuwe hoofdgroep',modalForm(modalField('name','Naam',data.name,'text','required maxlength="100"')+modalField('description','Uitleg',data.description||'')+modalSelect('active','Status',['Actief','Uitgeschakeld'],data.active?'Actief':'Uitgeschakeld')+(g?btn('Verwijder groep','occ-delete-group','danger','type="button" data-id="'+esc(g.id)+'"'):'')),fd=>{const name=String(fd.get('name')||'').trim();if(!name||rmGroups().some(x=>x.id!==data.id&&rmNorm(x.name)===rmNorm(name))){toast('Kies een unieke naam');return}Object.assign(data,{name,description:String(fd.get('description')||''),active:fd.get('active')==='Actief'});rmSaveGroup(data);change();render();rmManage()})
}
function rfIconAction(ico,action,label,id,index,danger=false){return '<button type="button" class="rf-icon-action '+(danger?'rf-danger-link':'')+'" data-action="'+action+'" data-id="'+esc(id)+'" data-index="'+index+'" aria-label="'+esc(label)+'" title="'+esc(label)+'">'+(ico==='trash'?'×':icon(ico))+'</button>'}
function rmEditSub(g,s){
 if(!g)return;
 const originalIndex=s?g.subs.findIndex(x=>x.id===s.id):-1;const data=s||{id:'occasion:'+uid(),name:'',description:'',active:true,items:[]};
 const groups=rmGroups(),groupSelect='<div class="field"><label>Hoofdgroep</label><select name="group">'+groups.map(x=>'<option value="'+esc(x.id)+'" '+(x.id===g.id?'selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select></div>';
 openModal(s?'Subgroep bewerken':'Nieuwe subgroep',modalForm(modalField('name','Naam',data.name,'text','required maxlength="100"')+modalField('description','Uitleg',data.description||'')+groupSelect+'<div class="field rf-sub-status"><label>Actief</label><label class="rf-checkhit"><input aria-label="Subgroep actief" name="active" type="checkbox" value="Actief" '+(data.active?'checked':'')+'></label></div>'+(s?'<details class="full-row rf-linked record-options" '+(s.items.length<=2?'open':'')+'><summary>Gekoppelde Items · '+s.items.length+'</summary>'+s.items.map((x,i)=>'<div class="rf-linked-row"><span><strong>'+esc(x.label)+'</strong><small>'+esc(x.owner)+'</small></span>'+rfIconAction('edit','occ-edit-item','Bewerk '+x.label,s.id,i)+rfIconAction('route','occ-move-item','Verplaats '+x.label,s.id,i)+rfIconAction('trash','occ-unlink-item','Ontkoppel '+x.label,s.id,i,true)+'</div>').join('')+'<div class="rf-linked-tools">'+btn('+ Items (bulk)','occ-bulk','rf-link','type="button" data-id="'+esc(s.id)+'"')+btn('Koppel bestaand Item','occ-link','rf-link','type="button" data-id="'+esc(s.id)+'"')+'</div><div class="rf-delete-line">'+btn('Verwijder subgroep','occ-delete-sub','rf-link rf-danger-link','type="button" data-id="'+esc(s.id)+'"')+'</div></details>':'')),fd=>{
 const name=String(fd.get('name')||'').trim(),targetId=fd.get('group'),target=targetId===g.id?g:rmGroup(targetId);if(!name||!target||target.deleted||target.subs.some(x=>x.id!==data.id&&!x.deleted&&rmNorm(x.name)===rmNorm(name))){toast('Kies een unieke naam en hoofdgroep');return}
 Object.assign(data,{name,description:String(fd.get('description')||''),active:fd.get('active')==='Actief'});if(s)g.subs=g.subs.filter(x=>x.id!==data.id);if(target===g){const index=s?Math.min(g.subs.length,Math.max(0,originalIndex)):g.subs.length;g.subs.splice(index,0,data);rmSaveGroup(g)}else{target.subs.push(data);rmSaveGroup(g);rmSaveGroup(target)}change();render();rmManage()
 })
}
function rmAllItems(){const map=new Map();for(const g of rmGroups())for(const s of g.subs.filter(s=>!s.deleted))for(const x of s.items)if(!map.has(x.id+'|'+x.owner))map.set(x.id+'|'+x.owner,x);return [...map.values()]}
function rmBulk(id){const {g,s}=rmSub(id);if(!s)return;openModal('Items toevoegen · '+s.name,modalForm('<div class="field full-row"><label>Een Item per regel</label><textarea name="names" rows="6" required maxlength="12000"></textarea></div>'+modalSelect('owner','Voor wie',['Ikzelf','Samen','Partner','Honden'],'Ikzelf')+modalSelect('cat','Categorie',categories,'Overig')+modalSelect('identity','Identieke naam',['Bestaand Item koppelen','Bewust nieuw Item'],'Bestaand Item koppelen'),'Toevoegen'),fd=>{const names=String(fd.get('names')||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(names.some(x=>x.length>100)||s.items.length+names.length>500){toast('Maximaal 100 tekens per naam en 500 Items per subgroep');return}for(const label of names){const candidate=rmItem(label,fd.get('owner'),fd.get('cat')),old=rmAllItems().find(x=>rmExact(x,candidate));const item=fd.get('identity')==='Bewust nieuw Item'?{...candidate,id:'item:'+uid(),catalogDistinct:true}:old?clone(old):candidate;delete item.separateId;if(!s.items.some(x=>x.id===item.id&&x.owner===item.owner))s.items.push(item)}rmSaveGroup(g);change();render();rmEditSub(g,s)})}
function rmLink(id){const {g,s}=rmSub(id);if(!s)return;const items=rmAllItems().filter(x=>!s.items.some(y=>y.id===x.id&&y.owner===x.owner));openModal('Koppel bestaand Item',modalForm('<div class="field full-row"><label>Zoek op naam of synoniem</label><input id="rm215-catalog-search" type="search" placeholder="Zoeken…"></div><div class="full-row multi-links">'+items.map((x,i)=>'<label class="link-choice"><input type="checkbox" name="link" value="'+i+'"> '+esc(x.label)+' · '+esc(x.owner)+(x.aliases?.length?' · '+esc(x.aliases.join(', ')):'')+'</label>').join('')+'</div>','Koppelen'),fd=>{const keys=fd.getAll?fd.getAll('link'):[];for(const k of keys)if(items[Number(k)]&&s.items.length<500){const item=clone(items[Number(k)]);delete item.separateId;s.items.push(item)}rmSaveGroup(g);change();render();rmEditSub(g,s)})}
function rmEditItem(id,index){const {g,s}=rmSub(id),x=s?.items[index];if(!x)return;openModal('Item bewerken',modalForm(modalField('label','Naam',x.label,'text','required maxlength="100"')+modalField('aliases','Synoniemen (optioneel, komma’s)',(x.aliases||[]).join(', '),'text','maxlength="300"')+modalSelect('owner','Voor wie',['Ikzelf','Samen','Partner','Honden'],x.owner)+modalSelect('cat','Categorie',categories,x.cat)+modalField('qty','Aantal (leeg = bepalen)',x.qty??'','number','min="0" max="999" step="1"')+modalSelect('unit','Eenheid',['','stuk','paar','set','lijst'],x.unit||'')+modalSelect('usage','Gebruik in deze subgroep',['Gedeeld','Apart meenemen'],x.separateId?'Apart meenemen':'Gedeeld')+'<p class="full-row">Naam wordt voor alle cataloguskoppelingen van ditzelfde Item gewijzigd. Aantal, eenheid en persoon alleen hier. Bestaande reizen behouden hun kopie.</p>'),fd=>{const label=String(fd.get('label')||'').trim(),qty=fd.get('qty')===''?null:Number(fd.get('qty'));if(!label||qty!==null&&(!Number.isInteger(qty)||qty<0||qty>999))return;if(s.items.some(y=>y!==x&&y.id===x.id&&y.owner===fd.get('owner'))){toast('Deze koppeling bestaat al voor die persoon');return}const priorLabel=x.label,aliases=fd.has('aliases')?String(fd.get('aliases')).split(',').map(a=>a.trim()).filter(Boolean):x.aliases||[];Object.assign(x,{label,aliases,owner:fd.get('owner'),cat:fd.get('cat'),qty,unit:fd.get('unit')});if(fd.has('usage')){if(fd.get('usage')==='Apart meenemen')x.separateId=x.separateId||'separate:'+uid();else delete x.separateId}if(label!==priorLabel||fd.has('aliases')){for(const other of rmGroups()){const current=other.id===g.id?g:other;let updated=false;for(const sub of current.subs)for(const item of sub.items)if(item.id===x.id){item.label=label;item.aliases=aliases;updated=true}if(updated)rmSaveGroup(current)}}rmSaveGroup(g);change();render();rmEditSub(g,s)})}
function rmMoveItem(id,index){const {g,s}=rmSub(id),x=s?.items[index];if(!x)return;const targets=rmGroups().flatMap(g=>g.subs.filter(s=>!s.deleted&&s.id!==id).map(s=>({g,s})));openModal('Verplaats '+x.label,modalForm('<div class="field full-row"><label>Naar</label><select name="target">'+targets.map(({g,s})=>'<option value="'+esc(s.id)+'">'+esc(g.name+' · '+s.name)+'</option>').join('')+'</select></div>','Verplaatsen'),fd=>{const dest=targets.find(y=>y.s.id===fd.get('target'));if(!dest)return;const same=dest.g.id===g.id,ds=same?g.subs.find(y=>y.id===dest.s.id):dest.s;if(!ds.items.some(y=>y.id===x.id&&y.owner===x.owner))ds.items.push(clone(x));s.items.splice(index,1);rmSaveGroup(g);if(!same)rmSaveGroup(dest.g);change();render();rmEditSub(g,s)})}
function rmOccAction(a,b,t){const id=b.dataset.id,idx=Number(b.dataset.index);switch(a){
 case 'occ-manage':rmManage();break;
 case 'occ-add-group':rmEditGroup();break;
 case 'occ-edit-group':rmEditGroup(rmGroup(id));break;
 case 'occ-add-sub':rmEditSub(rmGroup(id));break;
 case 'occ-edit-sub':{const {g,s}=rmSub(id);rmEditSub(g,s);break}
 case 'occ-preview':rmPreview(t,id);break;
 case 'occ-unselect':rmToggle(t,id,false);change();render();break;
 case 'occ-refresh':openModal('Gekozen gelegenheden vernieuwen?','<p>Nieuwe groepsinhoud wordt als reiskopie overgenomen. Bestaande Items, aantallen en afvinkstatus blijven behouden. Verwijderde groepen blijven als oude keuze beschikbaar.</p>'+btn('Vernieuwen','occ-confirm-refresh')+btn('Annuleren','close','subtle'));break;
 case 'occ-confirm-refresh':t.occasionSnapshots=rmSelected(t).map(s=>{const x=rmSub(s.id);return x.g&&!x.g.deleted&&x.g.active&&!x.s.deleted&&x.s.active?rm215Snapshot(t,x.g,x.s):s});change();closeModal();render();break;
 case 'occ-infer':{const ids=rmInferred(t),rows=rmGroups().filter(g=>g.active).flatMap(g=>g.subs.filter(s=>s.active&&!s.deleted&&ids.has(s.id)&&!rmSelected(t).some(x=>x.id===s.id)));openModal('Keuzes uit reisgegevens',modalForm('<div class="full-row">'+(rows.map(s=>'<label class="option"><input type="checkbox" name="inferred" value="'+esc(s.id)+'"> '+esc(s.name)+'</label>').join('')||'<p>Geen aanvullende keuzes gevonden.</p>')+'</div>','Selecties overnemen'),fd=>{for(const id of fd.getAll?fd.getAll('inferred'):[])rmToggle(t,id,true);change();closeModal();render()});break}
 case 'occ-delete-group':case 'occ-delete-sub':{openModal('Verwijderen uit catalogus?','<p>Gekozen reizen houden hun eigen kopie; bestaande Items blijven behouden.</p>'+btn('Verwijder',a==='occ-delete-group'?'occ-confirm-group':'occ-confirm-sub','danger','data-id="'+esc(id)+'"')+btn('Annuleren','close','subtle'));break}
 case 'occ-confirm-group':{const g=rmGroup(id);if(g){g.deleted=true;rmSaveGroup(g);change();render();rmManage()}break}
 case 'occ-confirm-sub':{const {g,s}=rmSub(id);if(s){s.deleted=true;rmSaveGroup(g);change();render();rmManage()}break}
 case 'occ-move-group':{const rows=rmGroups();move(rows,id,Number(b.dataset.delta));rows.forEach((g,i)=>{g.order=i;rmSaveGroup(g)});change();render();rmManage();break}
 case 'occ-move-sub':{const {g,s}=rmSub(id);if(s){move(g.subs,id,Number(b.dataset.delta));rmSaveGroup(g);change();render();rmManage()}break}
 case 'occ-bulk':rmBulk(id);break;
 case 'occ-link':rmLink(id);break;
 case 'occ-edit-item':rmEditItem(id,idx);break;
 case 'occ-move-item':rmMoveItem(id,idx);break;
 case 'occ-unlink-item':{const {g,s}=rmSub(id);if(s?.items[idx]){s.items.splice(idx,1);rmSaveGroup(g);change();render();rmEditSub(g,s)}break}
 default:return false;
 }return true}

// Fixed built-in rules are retained unless a catalog version is explicitly applied.
const RM_MODULE_DEFS=[
 ['base','Persoonlijke basis','paspoort|partner-paspoort|verzekering|inentingen|telefoon|tanden|wandelschoen|water|reisdoc'],
 ['cp','Gezondheid / CPAP','cpap|cpap-snoer'],
 ['home','Huis afsluiten','huis|ramen'],
 ['international','Internationaal reizen','intl'],
 ['cash','Geld en valuta','cash'],
 ['sos','SOS','sos']
];
let rmModuleBuilding=false;
function rmModuleDefaults(){
 // Obtain actual existing rule output from a representative set of flags.
 const t={...trip(),base:true,cp:true,home:true,international:true,cash:true,sos:true,partner:true,clothing:false,dog:'onbekend',records:[],customRules:[],profileSnapshot:null,occasionSnapshots:[],moduleSnapshots:[]};
 let props;rmModuleBuilding=true;try{props=proposal(t)}finally{rmModuleBuilding=false}
 return RM_MODULE_DEFS.map(([id,name,keys])=>({id:'rm-module:'+id,flag:id,name,active:true,description:'Ingebouwde regels; voorwaarden blijven gelden tenzij je onderdelen verplaatst of vervangt.',items:keys.split('|').map(k=>props.find(p=>p.key===k)).filter(Boolean).map(p=>({...clone(p),id:'legacy:'+p.key,originalKey:p.key}))}))
}
function rmModules(){const map=new Map(rmModuleDefaults().map(m=>[m.id,m]));for(const e of state.central.filter(x=>x.type==='rm-module'))map.set(e.id,{...clone(e.data),id:e.id});return [...map.values()].filter(x=>!x.deleted)}
function rmModule(id){return rmModules().find(x=>x.id===id)}
function rmModuleSave(m){const d=clone(m);delete d.id;const x=state.central.find(e=>e.id===m.id&&e.type==='rm-module');if(x)x.data=d;else state.central.push({id:m.id,type:'rm-module',data:d})}
function rmModuleSnapshots(t){return Array.isArray(t.moduleSnapshots)?t.moduleSnapshots:[]}
function rmModuleApply(t,list){
 if(rmModuleBuilding||!Array.isArray(t.moduleSnapshots))return list;
 const original=new Map(list.map(x=>[x.key,x]));
 const legacyKeys=new Set(RM_MODULE_DEFS.flatMap(x=>x[2].split('|')));
 const editedFlags=new Set(t.moduleSnapshots.filter(m=>m.flag).map(m=>m.flag));
 const removedKeys=new Set(RM_MODULE_DEFS.filter(([flag])=>editedFlags.has(flag)).flatMap(x=>x[2].split('|')));
 const out=list.filter(x=>!removedKeys.has(x.key));
 for(const m of t.moduleSnapshots){
   if(m.active===false||m.deleted||m.flag&&(m.flag==='base'?t.base===false:!t[m.flag])||!m.flag&&!m.selected)continue;
   for(const e of m.items){
     if(e.originalKey&&legacyKeys.has(e.originalKey)){
       const orig=original.get(e.originalKey);
       // Original partner-dependent / task conditions are kept in their original module.
       const sameModule=RM_MODULE_DEFS.some(([flag,,keys])=>flag===m.flag&&keys.split('|').includes(e.originalKey));
       if(sameModule&&!orig)continue;
       if(!sameModule&&!orig&&['partner-paspoort','verzekering','inentingen'].includes(e.originalKey)&&!t.partner)continue;
       const item={...(orig||e),...clone(e),key:e.originalKey,reason:'Module · '+m.name};
       if(!e.edited&&orig)Object.assign(item,orig,{reason:'Module · '+m.name});
       delete item.id;out.push(item)
     }else{
       const item={...clone(e),key:'module-item:'+e.id,reason:'Module · '+m.name};delete item.id;out.push(item)
     }
   }
 }
 return out
}
function rmModulePanel(t){
 const snapshots=rmModuleSnapshots(t),modules=rmModules();return '<section class="card section-gap"><div class="section-caption"><h2>Module-inhoud</h2>'+helpButton('Modules beheren','Bekijk en bewerk module-inhoud. Pas de catalogus bewust toe op deze reis; eerdere Items en taken blijven intact. Kleding, honden, vervoer en verblijf hebben aanvullende beslisregels.')+'</div><div class="toolbar">'+btn('Beheer modules','module-manage','subtle')+btn('Modulecatalogus toepassen','module-apply','button')+'</div>'+modules.map(m=>{const snap=snapshots.find(x=>x.id===m.id),active=m.flag?(m.flag==='base'?t.base!==false:!!t[m.flag]):!!snap?.selected;return mobileFold(t,'module:'+m.id,m.name,(active?'Actief':'Uit')+' · '+m.items.length+' onderdelen','<div class="toolbar">'+btn('Bewerk inhoud','module-edit','subtle','data-id="'+esc(m.id)+'"')+(!m.flag?btn(active?'Deactiveer in reis':'Activeer in reis','module-toggle-trip','subtle','data-id="'+esc(m.id)+'"'):'')+'</div>'+(snap&&JSON.stringify(snap.items)!==JSON.stringify(m.items)?'<p class="small">Reiskopie wijkt af. Pas de catalogus toe om deze te vernieuwen.</p><details><summary>Inhoud reiskopie</summary>'+snap.items.map(x=>'<div class="list-row">'+esc(x.label)+'</div>').join('')+'</details>':'')+m.items.map(x=>'<div class="list-row"><span class="grow">'+esc(x.label)+'</span><small>'+esc(x.kind==='task'?'Taak':x.cat)+'</small></div>').join(''),'occasion-group')}).join('')+'<p class="small">Honden, vervoers- en verblijfsregels volgen de bestaande reisgegevens. Kledingregels staan hieronder.</p></section>'
}
function rmModuleManage(){openModal('Modules beheren',btn('+ Module','module-add','button')+rmModules().map(m=>'<div class="list-row"><div class="grow"><strong>'+esc(m.name)+'</strong><small>'+m.items.length+' onderdelen'+(m.active?'':' · uit')+'</small></div>'+btn('Bewerk','module-edit','subtle','data-id="'+esc(m.id)+'"')+'</div>').join('')+'<div class="dialog-actions">'+btn('Gereed','close')+'</div>')}
function rmModuleEdit(m){
 const d=m||{id:'rm-module:'+uid(),name:'',description:'',active:true,items:[]};
 openModal(m?'Module bewerken':'Nieuwe module',modalForm(modalField('name','Naam',d.name,'text','required maxlength="100"')+modalField('description','Uitleg',d.description||'')+modalSelect('active','Status',['Actief','Uitgeschakeld'],d.active?'Actief':'Uitgeschakeld')+(m?'<details class="record-options full-row" '+(m.items.length<=2?'open':'')+'><summary>Inhoud · '+m.items.length+'</summary>'+m.items.map((x,i)=>'<div class="rf-linked-row"><span><strong>'+esc(x.label)+'</strong><small>'+esc(x.kind==='task'?'Taak':x.cat)+'</small></span>'+rfIconAction('edit','module-item-edit','Bewerk '+x.label,m.id,i)+rfIconAction('route','module-item-move','Verplaats '+x.label,m.id,i)+rfIconAction('trash','module-item-unlink','Ontkoppel '+x.label,m.id,i,true)+'</div>').join('')+'<div class="toolbar">'+btn('+ Items (bulk)','module-bulk','subtle','type="button" data-id="'+esc(m.id)+'"')+btn('+ Taak','module-task-add','subtle','type="button" data-id="'+esc(m.id)+'"')+(!m.flag?btn('Verwijder module','module-delete','danger','type="button" data-id="'+esc(m.id)+'"'):'')+'</div></details>':'')).replace('</div></form>','<button type="submit" name="rmApply" value="yes" class="button rm215-apply">Bewaren en toepassen</button></div></form>'),fd=>{const name=String(fd.get('name')||'').trim();if(!name||rmModules().some(x=>x.id!==d.id&&rmNorm(x.name)===rmNorm(name))){toast('Kies een unieke naam');return}Object.assign(d,{name,description:String(fd.get('description')||''),active:fd.get('active')==='Actief'});rmModuleSave(d);if(fd.get('rmApply')==='yes'){change();rm215ConfirmModule(trip(),d)}else{change();render();rmModuleManage()}})
}
function rmModuleBulk(m){if(!m)return;openModal('Items toevoegen · '+m.name,modalForm('<div class="field full-row"><label>Een Item per regel</label><textarea name="names" rows="6" required maxlength="12000"></textarea></div>'+modalSelect('owner','Voor wie',['Ikzelf','Samen','Partner','Honden'],'Ikzelf')+modalSelect('cat','Categorie',categories,'Overig'),'Toevoegen'),fd=>{const names=String(fd.get('names')||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(names.some(x=>x.length>100)||m.items.length+names.length>500){toast('Controleer de lengte en het aantal');return}for(const label of names){const x=rmItem(label,fd.get('owner'),fd.get('cat'));if(!m.items.some(e=>rmExact(e,x)))m.items.push({...x,id:uid()})}rmModuleSave(m);change();render();rmModuleEdit(m)})}
function rmModuleItem(m,index,kind='task'){if(!m)return;const x=m.items[index],type=x?.kind||kind;openModal(x?'Moduleonderdeel bewerken':'Taak toevoegen',modalForm(modalField('label','Naam',x?.label||'','text','required maxlength="100"')+modalSelect('owner','Voor wie',['Ikzelf','Samen','Partner','Honden'],x?.owner||'Ikzelf')+(type==='item'?modalField('qty','Aantal (leeg = bepalen)',x?.qty??'','number','min="0" max="999" step="1"')+modalSelect('unit','Eenheid',['','stuk','paar','set','lijst'],x?.unit||'')+modalSelect('cat','Categorie',categories,x?.cat||'Overig'):modalSelect('phase','Fase',phases,x?.phase||phases[0]))),fd=>{const label=String(fd.get('label')||'').trim(),qty=fd.get('qty')===''?null:Number(fd.get('qty'));if(!label||type==='item'&&qty!==null&&(!Number.isInteger(qty)||qty<0||qty>999))return;const y={...x,id:x?.id||uid(),kind:type,label,owner:fd.get('owner'),edited:true,...(type==='item'?{qty,unit:fd.get('unit'),cat:fd.get('cat'),pouch:x?.pouch||'Niet toegewezen',bag:x?.bag||'Niet toegewezen'}:{phase:fd.get('phase')})};if(x)m.items[index]=y;else m.items.push(y);rmModuleSave(m);change();render();rmModuleEdit(m)})}
function rmModuleMove(m,index){const x=m?.items[index];if(!x)return;const targets=rmModules().filter(y=>y.id!==m.id);openModal('Verplaats '+x.label,modalForm('<div class="field"><label>Naar module</label><select name="target">'+targets.map(y=>'<option value="'+esc(y.id)+'">'+esc(y.name)+'</option>').join('')+'</select></div>','Verplaatsen'),fd=>{const dest=targets.find(y=>y.id===fd.get('target'));if(!dest)return;if(dest.items.some(y=>y.id===x.id)){toast('Onderdeel zit al in doelmodule');return}dest.items.push(x);m.items.splice(index,1);rmModuleSave(m);rmModuleSave(dest);change();render();rmModuleEdit(m)})}
function rmModuleAction(a,b,t){const m=rmModule(b.dataset.id),i=Number(b.dataset.index);switch(a){
 case 'module-manage':rmModuleManage();break;
 case 'module-add':rmModuleEdit();break;
 case 'module-edit':if(m)rmModuleEdit(m);break;
 case 'module-bulk':rmModuleBulk(m);break;
 case 'module-task-add':rmModuleItem(m,-1,'task');break;
 case 'module-item-edit':rmModuleItem(m,i);break;
 case 'module-item-move':rmModuleMove(m,i);break;
 case 'module-item-unlink':if(m?.items[i]){m.items.splice(i,1);rmModuleSave(m);change();render();rmModuleEdit(m)}break;
 case 'module-delete':if(m&&!m.flag){openModal('Module verwijderen?','<p>Bestaande reisgegevens blijven behouden.</p>'+btn('Verwijder','module-confirm-delete','danger','data-id="'+esc(m.id)+'"')+btn('Annuleren','close','subtle'))}break;
 case 'module-confirm-delete':if(m&&!m.flag){m.deleted=true;rmModuleSave(m);change();render();rmModuleManage()}break;
 case 'module-apply':openModal('Modulecatalogus toepassen?','<p>De catalogus wordt gekopieerd naar deze reis. Bestaande taken en Items blijven behouden. Bekijk nieuwe suggesties afzonderlijk.</p>'+btn('Toepassen','module-confirm-apply')+btn('Annuleren','close','subtle'));break;
 case 'module-confirm-apply':t.moduleSnapshots=rmModules().map(m=>({...m,selected:!!rmModuleSnapshots(t).find(x=>x.id===m.id)?.selected}));t.dirty=true;if(t.flow)rfSync(t);change();closeModal();render();break;
 case 'module-toggle-trip':if(m&&!m.flag){let snap=rmModuleSnapshots(t).find(x=>x.id===m.id);if(!snap){snap={...m,selected:false};t.moduleSnapshots=[...rmModuleSnapshots(t),snap]}snap.selected=!snap.selected;t.dirty=true;change();render()}break;
 default:return false;
 }return true}

function rmPackGroup(t,kind,name){
 if(!['cat','owner','pouch','bag','occasion'].includes(kind))return null;
 const fields={cat:'Overig',owner:'Ikzelf',pouch:'Niet toegewezen',bag:'Niet toegewezen'};
 if(kind==='cat'){if(!categories.includes(name))return null;fields.cat=name}
 if(kind==='owner'){if(!['Samen','Honden','Niet toegewezen',...travelers(t).map(x=>x.id)].includes(name))return null;fields.owner=name}
 if(kind==='pouch'){if(!['Niet toegewezen',...t.pouchNames].includes(name))return null;fields.pouch=name}
 if(kind==='bag'){if(!['Niet toegewezen',...t.bags].includes(name))return null;fields.bag=name}
 if(kind==='occasion'&&!rmSelected(t).some(s=>s.id===name))return null;
 return fields
}
function rmPackBulk(t,kind,name,single=false){
 const fields=rmPackGroup(t,kind,name);if(!fields)return;
 const title=kind==='occasion'?rmSelected(t).find(x=>x.id===name)?.name:kind==='owner'?ownerName(t,name):name;
 const library=state.central.filter(x=>x.type==='item'&&x.data?.label);
 openModal((single?'Item toevoegen':'Items toevoegen')+' · '+title,modalForm('<div class="field full-row"><label>'+ (single?'Naam':'Een Item per regel')+'</label>'+(single?'<input name="names" maxlength="100" required>':'<textarea name="names" rows="5" maxlength="12000"></textarea>')+'</div>'+(!single&&library.length?'<details class="full-row"><summary>Uit persoonlijke bibliotheek kiezen</summary>'+library.map((x,i)=>'<label class="option"><input type="checkbox" name="libraryItem" value="'+i+'"> '+esc(x.data.label)+'</label>').join('')+'</details>':'' )+'<div class="full-row small">De groep wordt direct overgenomen. Aantal en details kun je later invullen.</div>','Toevoegen'),fd=>{
  const names=String(fd.get('names')||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean),selected=fd.getAll?fd.getAll('libraryItem'):[],drafts=[...names.map(label=>({label,qty:null,unit:''})),...selected.map(i=>library[Number(i)]?.data).filter(Boolean)];
  if(drafts.some(x=>x.label.length>100)||drafts.length>500||kind==='occasion'&&(rmSelected(t).find(x=>x.id===name)?.items.length||0)+drafts.length>500){toast('Controleer de lengte en het aantal');return}
  let count=0;for(const x of drafts){const next={...fields,...clone(x),...(kind!=='occasion'?{[kind]:fields[kind]}:{}),label:x.label,kind:'item',id:uid(),manual:true,done:false,retired:false,override:true,reason:'Handmatig toegevoegd'};if(!['Niet toegewezen',...t.pouchNames].includes(next.pouch))next.pouch='Niet toegewezen';if(!['Niet toegewezen',...t.bags].includes(next.bag))next.bag='Niet toegewezen';if(kind==='bag'&&t.pouchBags[next.pouch]&&t.pouchBags[next.pouch]!==next.bag)next.pouch='Niet toegewezen';if(kind==='occasion'){const s=rmSelected(t).find(y=>y.id===name);const found=s.items.find(y=>rmExact(y,next));const template=found||rmItem(next.label,next.owner,next.cat);if(!found)s.items.push(template);next.occasionItemId=template.id}
    const existing=t.records.find(r=>!r.retired&&r.kind==='item'&&rmExact(r,next));if(existing){if(kind==='occasion')existing.occasionItemId=next.occasionItemId;continue}t.records.push(next);count++}
  change();closeModal();packOpen.add(kind+':'+name);render();toast(count+' toegevoegd; bestaande identieke Items behouden')
 })
}
function rmPackMove(t,r,kind,name){
 const fields=rmPackGroup(t,kind,name);if(!fields||!r||r.kind!=='item'||r.retired||kind==='occasion')return false;
 if(kind==='bag'&&pouchBag(t,r)&&pouchBag(t,r)!==name){toast('Verplaats eerst de pouch of haal het item uit de pouch');return false}
 if(kind==='owner'&&r.owner!==name){toast('Persoon wijzigen via Bewerken om persoonsgebonden koppelingen te controleren.');return false}
 if(kind==='pouch'&&name==='Niet toegewezen')r.bag=effectiveBag(t,r);
 r[kind]=name;r.edited=true;return true
}
function rmPackMoveModal(t,r){if(!r)return;openModal('Verplaatsen · '+r.label,modalForm(modalSelect('cat','Categorie',categories,r.cat||'Overig')+modalSelect('pouch','Pouch',['Niet toegewezen',...t.pouchNames],r.pouch||'Niet toegewezen')+modalSelect('bag','Bagage',['Niet toegewezen',...t.bags],effectiveBag(t,r)),'Verplaatsen'),fd=>{const cat=fd.get('cat'),pouch=fd.get('pouch'),bag=fd.get('bag');if(!categories.includes(cat)||!['Niet toegewezen',...t.pouchNames].includes(pouch)||!['Niet toegewezen',...t.bags].includes(bag))return;if(t.pouchBags[pouch]&&t.pouchBags[pouch]!==bag){toast('De gekozen pouch hoort bij '+t.pouchBags[pouch]+'. Kies die bagage of geen pouch.');return}Object.assign(r,{cat,pouch,bag,edited:true});change();closeModal();packOpen.add(group+':'+(group==='bag'?effectiveBag(t,r):r[group]));render();toast('Verplaatst; aantallen en afvinkstatus behouden')})}
let rmUndo=null;
function rmPackDelete(t,ids){const rows=t.records.filter(r=>r.kind==='item'&&!r.retired&&ids.includes(r.id));if(!rows.length)return;rmUndo={tripId:t.id,rows:rows.map(r=>({id:r.id,manualSelected:r.manualSelected,retired:r.retired,suppressed:r.key&&t.suppressed.includes(r.key)}))};for(const r of rows){r.retired=true;r.manualSelected=false;if(r.key&&!t.suppressed.includes(r.key))t.suppressed.push(r.key)}change();closeModal();render();toast(rows.length+' verwijderd uit actieve paklijst',true)}
function rmPackUndo(t){if(rmUndo?.tripId!==t.id)return;for(const entry of rmUndo.rows){const r=t.records.find(x=>x.id===entry.id);if(!r)continue;r.retired=entry.retired;r.manualSelected=entry.manualSelected;if(r.key&&!entry.suppressed)t.suppressed=t.suppressed.filter(x=>x!==r.key)}rmUndo=null;change();render();toast('Verwijdering ongedaan gemaakt')}
function rmPackBulkDelete(t){const rows=t.records.filter(r=>r.kind==='item'&&!r.retired);openModal('Meerdere Items verwijderen',modalForm('<div class="full-row multi-links">'+rows.map(r=>'<label class="link-choice"><input type="checkbox" name="remove" value="'+esc(r.id)+'"> '+esc(r.label)+' · '+esc(ownerName(t,r.owner))+'</label>').join('')+'</div>','Verwijder geselecteerde'),fd=>rmPackDelete(t,fd.getAll?fd.getAll('remove'):[]))}
function rmPackAction(a,b,t,r){switch(a){
 case 'pack-local-add':rmPackBulk(t,b.dataset.kind,b.dataset.name,true);break;
 case 'pack-local-bulk':rmPackBulk(t,b.dataset.kind,b.dataset.name);break;
 case 'pack-move':rmPackMoveModal(t,r);break;
 case 'pack-remove':if(r)rmPackDelete(t,[r.id]);break;
 case 'pack-undo':rmPackUndo(t);break;
 case 'pack-bulk-remove':rmPackBulkDelete(t);break;
 default:return false;
 }return true}
function rmClothingWhy(x,t){const k=x.key.split(':').pop();const tag={formal:'Uitgaan / formeel eten',swim:'Zwemmen / warm klimaat',sport:'Sporten',walk:'Wandelen',formalshoes:'Formeel eten','travel-socks':'Vliegtraject',hat:'Warm klimaat',gloves:'Koud / winter',coat:'Koud / winter',thermal:'Koud / winter',sandals:'Warm klimaat',shorts:'Warm klimaat','shirts-light':'Warm klimaat',regen:'Nat / niet warm',sweater:'Niet warm / koud'};return tag[k]||'Basiskleding'}
function rmClothingPanel(t){
 const days=tripDays(t),period=t.wash==='ja'?(days&&Number.isInteger(Number(t.interval))&&Number(t.interval)>0?Math.min(days,Number(t.interval)):null):days;
 const rules=t.clothingRules||{},half=rules.dailyDivisor||2,other=rules.otherDivisor||4;
 return '<section class="card section-gap"><div class="section-caption"><h2>Kledingbepaler</h2>'+helpButton('Kledingbepaler','Reisduur telt inclusief vertrek- en terugkomdag. Bij wassen gebruikt de berekening het kleinste van de reisduur en het opgegeven wasinterval. Onbekend wassen geeft geen berekend aantal. Klimaat, jaargetijde en activiteiten bepalen welke soorten worden voorgesteld; de berekening is een voorstel, geen norm.')+'</div><p>'+esc(days===null?'Reisduur onbekend':days+' reisdagen')+' · '+esc(period===null?'Periode onbekend':period+' dagen per cyclus')+'</p><div class="toolbar">'+btn('Berekeningsregels aanpassen','clothing-rules','subtle')+'</div>'+mobileFold(t,'clothing:preview','Bekijk gevolgen en hoeveelheden','',clothes(t).map(x=>'<div class="select-row"><label><input type="checkbox" data-clothes="'+esc(x.key)+'" '+((t.clothesSelected?.[x.key]??x.recommended)?'checked':'')+'><span>'+esc(x.label)+'<small>'+esc(ownerName(t,x.owner)+' · '+(x.recommended?'Voorgesteld':'Optioneel')+' · '+rmClothingWhy(x,t))+'</small></span></label><div><input type="number" min="0" max="999" data-clothes-qty="'+esc(x.key)+'" value="'+esc(t.clothesQty?.[x.key]??x.qty??'')+'" placeholder="–" aria-label="Aantal '+esc(x.label)+'"><small>'+esc(x.unit)+'</small></div></div>').join(''),'occasion-group')+'<p class="small">Sokken / onderbroeken: per '+half+' dagen; overige dagelijkse kleding: per '+other+' dagen, naar boven afgerond. Andere kleding: één als de periode bekend is. Eigen aantallen en bestaande Items blijven behouden.</p></section>'
}
function rmClothingRules(t){const x=t.clothingRules||{};openModal('Kledingberekening aanpassen',modalForm(modalField('dailyDivisor','Dagen per sokkenpaar / onderbroek',x.dailyDivisor||2,'number','min="1" max="365" required')+modalField('otherDivisor','Dagen per dagelijks kledingstuk',x.otherDivisor||4,'number','min="1" max="365" required')+'<p class="full-row">Wijzigt alleen de nieuwe berekende suggesties. Pas bestaande paklijstitems zelf aan.</p>'),fd=>{const dailyDivisor=Number(fd.get('dailyDivisor')),otherDivisor=Number(fd.get('otherDivisor'));if([dailyDivisor,otherDivisor].some(v=>!Number.isInteger(v)||v<1||v>365))return;t.clothingRules={dailyDivisor,otherDivisor};change();closeModal();render()})}

// v0.2.12: ordered trip flow. Catalog templates are not trip data.
// Existing records are never deleted or silently rewritten by this feature.
const RF_GROUP={party:'occasion-group:0',transport:'occasion-group:1',stay:'occasion-group:2',climate:'occasion-group:3',outdoor:'occasion-group:4',sport:'occasion-group:5',social:'occasion-group:6',facility:'occasion-group:7',leisure:'occasion-group:8',health:'occasion-group:9',destination:'occasion-group:10',office:'occasion-group:office'};
const RF_ANSWERS=['visa','vaccinations','bedding','towels','shampoo','showergel','home'];
const RF_EXTRA_ITEMS={
 'Eigen auto':'Rijbewijs|Autopapieren','Huurauto':'Rijbewijs|Huurautoreservering','Auto met aanhanger':'Aanhangersleutel','Motor':'Motorhelm|Motorhandschoenen','Vliegtuig':'Boardingpass','Trein':'Treinticket','Bus':'Busticket','Ferry':'Ferryreservering','Cruise':'Cruisereservering','Openbaar vervoer op bestemming':'OV-kaart','Hotel':'Hotelreservering','Bed & breakfast':'B&B-reservering','Resort':'Resortreservering','Appartement':'Appartementreservering','Vakantiehuis':'Reservering vakantiehuis|Sleutelgegevens','Verblijf bij familie of vrienden':'Adres verblijf','Camperplaats':'Camperplaatsreservering','Glamping':'Glampingreservering','Overnachting onderweg':'Overnachtingsreservering'
};
function rfSeedItems(name){return [...new Set([...(RM_START_ITEMS[name]||'').split('|'),...(RF_EXTRA_ITEMS[name]||'').split('|')].filter(Boolean))]}
function rfCatalog(base){
 const office=base.get(RF_GROUP.office)||{id:RF_GROUP.office,name:'Mobiel kantoor',description:'Werken onderweg.',active:true,order:11,subs:[]};
 if(!base.has(office.id))base.set(office.id,office);
 const moveItem=(id,from,to)=>{const a=base.get(from),b=base.get(to);if(!a||!b)return;const x=a.subs.find(s=>s.id===id);if(!x)return;a.subs=a.subs.filter(s=>s.id!==id);if(![...base.values()].some(g=>g.subs.some(s=>s.id===id)))b.subs.push(x)};
 moveItem('occasion:10:6',RF_GROUP.destination,RF_GROUP.climate);
 moveItem('occasion:8:8',RF_GROUP.leisure,RF_GROUP.office);
 moveItem('occasion:8:9',RF_GROUP.leisure,RF_GROUP.office);
 const add=(g,id,name,labels=[])=>{const target=base.get(g);if(target&&![...base.values()].some(x=>x.subs.some(s=>s.id===id)))target.subs.push({id,name,description:'Voorbeeldkoppelingen; pas aan in Beheer.',active:true,items:labels.map(n=>rmItem(n))})};
 add(RF_GROUP.facility,'occasion:facility:fire','Openhaard');add(RF_GROUP.facility,'occasion:facility:dishwasher','Afwasmachine');
 add(RF_GROUP.office,'occasion:office:video','Videobellen',['Headset']);add(RF_GROUP.office,'occasion:office:internet','Mobiel internet');
 // Default display order only. Explicit catalog ordering remains the user's choice.
 const order={
 [RF_GROUP.destination]:[0,1,4,3,2,7,5],
 [RF_GROUP.transport]:[0,1,2,4,5,3,11,6,7,8,9,10,12,13],
 [RF_GROUP.stay]:[0,1,9,2,3,4,5,6,7,8,10],
 [RF_GROUP.climate]:[1,0,2,3,4,5,6,7,8,9,10],
 [RF_GROUP.facility]:[0,2,1,3,4,5,6,7,8,9],
 [RF_GROUP.sport]:[0,1,2,3,4,5,6,7,10,11,12,8,9],
 [RF_GROUP.outdoor]:[0,1,2,3,7,6,5,4,8,9,10],
 [RF_GROUP.party]:[0,1,2,3,5,4,6,7]
 };
 for(const [id,indices] of Object.entries(order)){
  const g=base.get(id);if(!g||state.central.some(x=>x.type==='occasion-group'&&x.id===id))continue;
  const prefix=id.replace('occasion-group:','occasion:')+':',rank=new Map(indices.map((n,i)=>[prefix+n,i]));
  g.subs.sort((a,b)=>(rank.get(a.id)??100)-(rank.get(b.id)??100));
 }
 return base;
}
function rfInferred(t){const set=rmInferred(t);set.delete('occasion:7:5');if(!t.partner)set.delete('occasion:0:1');if(t.dog!=='mee')set.delete('occasion:0:6');return set}
function rfViewSelected(t){
 const list=rmSelected(t).slice(),ids=new Set(list.map(s=>s.id)),blocked=new Set(t.flow?.blocked||[]);
 for(const id of rfInferred(t)){if(ids.has(id)||blocked.has(id))continue;const {g,s}=rmSub(id);if(g?.active&&!g.deleted&&s?.active&&!s.deleted){list.push(rm215Snapshot(t,g,s));ids.add(id)}}
 return list;
}
function rfAnswerDefaults(t){
 const linen=t.stays.map(x=>x.linen).filter(x=>['ja','nee'].includes(x));return Object.fromEntries(RF_ANSWERS.map(k=>[k,k==='bedding'&&linen.includes('nee')?'no':k==='bedding'&&t.stays.length&&linen.length===t.stays.length&&linen.every(x=>x==='ja')?'yes':'unknown']));
}
function rfState(t){
 if(t.flow)return t.flow;
 return t.flow={version:1,explicit:rmSelected(t).map(s=>s.id),inferred:[],blocked:[],packOff:[],taskOff:[],answers:rfAnswerDefaults(t),packReady:false,taskReady:false,taskSnapshots:[]};
}
function rfImportInferred(t){
 const f=rfState(t),next=rfInferred(t),allowed=[...next].filter(id=>!f.blocked.includes(id));
 t.occasionSnapshots=rmSelected(t).filter(s=>!f.inferred.includes(s.id)||allowed.includes(s.id)||f.explicit.includes(s.id));
 const existing=new Set(rmSelected(t).map(s=>s.id));
 for(const id of allowed){if(existing.has(id))continue;const {g,s}=rmSub(id);if(g?.active&&!g.deleted&&s?.active&&!s.deleted){t.occasionSnapshots.push(rm215Snapshot(t,g,s));existing.add(id)}}
 f.inferred=allowed;
}
function rfToggleChoice(t,id,on){
 const {g,s}=rmSub(id);if(on&&(!g?.active||g.deleted||!s?.active||s.deleted))return false;
 const f=rfState(t);rfImportInferred(t);
 if(!rmToggle(t,id,on))return false;
 f.explicit=f.explicit.filter(x=>x!==id);f.blocked=f.blocked.filter(x=>x!==id);if(on){f.explicit.push(id);if(g&&[RF_GROUP.transport,RF_GROUP.stay].includes(g.id))f.packOff=f.packOff.filter(x=>x!=='occ:'+id)}else f.blocked.push(id);
 if(id==='occasion:0:1')t.partner=on;
 if(id==='occasion:0:6'){if(on)t.dog='mee';else if(t.dog==='mee')t.dog='onbekend'}
 if(id==='occasion:0:0'&&on){for(const x of ['occasion:0:1','occasion:0:2','occasion:0:3','occasion:0:4','occasion:0:5']){rmToggle(t,x,false);f.explicit=f.explicit.filter(y=>y!==x);if(!f.blocked.includes(x))f.blocked.push(x)}t.partner=false}
 if(g?.id===RF_GROUP.party&&on&&['occasion:0:1','occasion:0:2','occasion:0:3','occasion:0:4','occasion:0:5'].includes(id)){rmToggle(t,'occasion:0:0',false);f.explicit=f.explicit.filter(x=>x!=='occasion:0:0')}
 if(id==='occasion:10:1')t.international=on;
 if(id==='occasion:7:4'&&on)t.wash='ja';
 if(id==='occasion:7:4'&&!on&&t.wash==='ja')t.wash='onbekend';

 // Keep the existing clothing engine's activity flags aligned with explicit choices.
 if(g?.id===RF_GROUP.outdoor||g?.id===RF_GROUP.sport||g?.id===RF_GROUP.social){
  const has=(ids)=>rmSelected(t).some(x=>ids.includes(x.id));
  const map={Wandelen:rmGroup(RF_GROUP.outdoor)?.subs.map(x=>x.id)||[],Sporten:rmGroup(RF_GROUP.sport)?.subs.filter(x=>x.id!=='occasion:5:7').map(x=>x.id)||[],Zwemmen:['occasion:5:7'],Uitgaan:['occasion:6:2'],'Formeel eten':['occasion:6:1']};
  const tags=new Set(t.activitiesTags||[]);for(const [tag,ids] of Object.entries(map))if(ids.includes(id)||has(ids)){if(has(ids))tags.add(tag);else tags.delete(tag)}t.activitiesTags=[...tags];
 }
 return true;
}
const RF_DOG_CHOICE='occasion:0:6';
function rfDogConflict(t){
 const linked=rmSelected(t).some(s=>s.id===RF_DOG_CHOICE);
 return (t.dog!=='mee'&&linked)||(t.dog==='mee'&&!!t.flow?.blocked?.includes(RF_DOG_CHOICE));
}
function rfSetDog(t,value){
 if(!Object.hasOwn(dogLabels,value))return false;
 const f=rfState(t),id=RF_DOG_CHOICE;
 t.dog=value;
 f.explicit=f.explicit.filter(x=>x!==id); f.blocked=f.blocked.filter(x=>x!==id);
 if(value==='mee'){
  const {g,s}=rmSub(id);
  if(!rmSelected(t).some(x=>x.id===id)&&g?.active&&!g.deleted&&s?.active&&!s.deleted)t.occasionSnapshots=[...rmSelected(t),rm215Snapshot(t,g,s)];
  if(rmSelected(t).some(x=>x.id===id))f.explicit.push(id);
 }else{
  t.occasionSnapshots=rmSelected(t).filter(s=>s.id!==id);
  f.inferred=f.inferred.filter(x=>x!==id);f.blocked.push(id);
 }
 t.dirty=true;return true;
}
function rfDogQuestion(t){
 const conflict=rfDogConflict(t);
 return '<div class="rf-dog-question rf-tone-ochre"><strong>Wat doen de honden?</strong>'+
 (conflict?'<p class="warning-box">Eerdere hondenkeuze wijkt af van '+esc(dogLabels[t.dog]||'de reisgegevens')+'. Kies opnieuw om dit te herstellen.</p>':'')+
 '<div class="rf-options" role="radiogroup" aria-label="Wat doen de honden?">'+Object.entries(dogLabels).map(([v,l])=>'<label class="rf-option"><input type="radio" name="rf-dog" data-flow-dog="1" value="'+v+'" '+(!conflict&&t.dog===v?'checked':'')+'><span>'+esc(l)+'</span></label>').join('')+'</div></div>';
}
function rfGroupOf(s){return rmSub(s.id).g?.id||s.groupId}
function rfIsDirect(s){return [RF_GROUP.transport,RF_GROUP.stay].includes(rfGroupOf(s))}
function rfTaskItem(id,label,phase='Ruim voor vertrek',owner='Ikzelf'){return {id,kind:'task',label,owner,phase}}
function rfTaskDefaults(){
 const rows=[
 ['documents','Reisdocumenten',['choice:occasion:10:1'],['Reisdocumenten controleren','Reisverzekering controleren']],
 ['visa','Visum regelen',['answer:visa:yes'],['Visumvoorwaarden controleren','Visum regelen indien vereist']],
 ['visa-unknown','Visumvereisten controleren',['answer:visa:unknown'],['Controleren of een visum nodig is']],
 ['vacc','Vaccinaties controleren',['answer:vaccinations:yes','answer:vaccinations:unknown'],['Vaccinatieadvies controleren','Zo nodig afspraak plannen']],
 ['transport','Vervoer voorbereiden',['group:'+RF_GROUP.transport],['Vervoer en reserveringen controleren']],
 ['stay','Verblijf voorbereiden',['group:'+RF_GROUP.stay],['Verblijfsreservering controleren','Aankomst- en incheckinformatie controleren','Voorzieningen controleren']],
 ['dogs','Reizen met honden',['choice:occasion:0:6'],['Reisregels voor honden controleren','Controleren of honden welkom zijn bij verblijf']],
 ['golf','Golf voorbereiden',['choice:occasion:5:0'],['Starttijd zo nodig reserveren','Vervoer golfuitrusting controleren']],
 ['dining','Restaurant reserveren',['choice:occasion:6:0','choice:occasion:6:1'],['Controleren of reserveren wenselijk is']],
 ['office','Mobiel kantoor voorbereiden',['group:'+RF_GROUP.office],['Internet op bestemming controleren','Benodigde toegang en apparatuur testen']],
 ['house','Huis achterlaten',['answer:home:no'],['Huis afsluiten','Ramen en deuren controleren']],
 ['homeperson','Afstemmen met thuisblijver',['answer:home:yes'],['Afspraken maken met thuisblijver']],
 ['homeunknown','Thuis regelen',['answer:home:unknown'],['Bepalen of iemand thuisblijft']]
 ];
 return [...rows.map(([id,name,triggers,labels])=>({id:'rf-task:'+id,name,active:true,triggers,items:labels.map((label,i)=>rfTaskItem('rf-task:'+id+':'+i,label,id==='house'?'Vertrekdag':'Ruim voor vertrek'))})),...rfQuestionDefaults()];
}
// Additional preparation questions. An unanswered question does not create a task.
// They are catalog modules, not legal/medical or booking assertions.
const RF_QANS=[['todo','Nog regelen'],['done','Geregeld'],['unknown','Onbekend'],['na','N.v.t.']];
function rfQuestionDefaults(){
 const group=k=>'group:'+RF_GROUP[k],choice=id=>'choice:occasion:'+id;
 const rows=[
 ['passport','Geldigheid documenten','destination',['always'],'Geldigheid van reisdocumenten gecontroleerd?','Geldigheid reisdocumenten verifiëren','Nagaan of de reisdocumenten geldig genoeg zijn'],
 ['insurance','Verzekeringsdekking','destination',['always'],'Dekking voor deze reis gecontroleerd?','Dekking reisverzekering voor deze reis verifiëren','Nagaan welke dekking nodig is'],
 ['payments','Betalen en administratie','destination',['always'],'Betaalmiddelen en toegang tot reisadministratie geregeld?','Betaalmiddelen en toegang tot reisadministratie regelen','Nagaan welke betaalmiddelen en administratie nodig zijn'],
 ['car','Voertuig rijklaar','transport',[choice('1:0'),choice('1:2'),choice('1:3'),choice('1:4'),choice('1:5'),choice('1:11')],'Eigen voertuig rijklaar?','Voertuig rijklaar maken','Nagaan of het voertuig voorbereid moet worden'],
 ['tickets','Tickets en boekingen','transport',[choice('1:6'),choice('1:7'),choice('1:8'),choice('1:9'),choice('1:10'),choice('1:1'),choice('1:13')],'Benodigde tickets of vervoerboekingen geregeld?','Benodigde tickets of vervoerboekingen regelen','Nagaan welke tickets of vervoerboekingen nodig zijn'],
 ['parking','Route en parkeren','transport',[group('transport')],'Route, parkeren en eventuele tol voorbereid?','Route, parkeren en eventuele tol voorbereiden','Nagaan welke route-, parkeer- of tolvoorbereiding nodig is'],
 ['staybooking','Verblijf boeken','stay',[group('stay')],'Verblijf definitief geboekt of afgesproken?','Verblijf boeken of afspraak bevestigen','Nagaan of verblijf nog geboekt moet worden'],
 ['stayaccess','Aankomst en sleutel','stay',[group('stay')],'Aankomsttijd en sleuteloverdracht geregeld?','Aankomsttijd en sleuteloverdracht afspreken','Nagaan hoe toegang tot verblijf geregeld is'],
 ['stayfacilities','Ontbrekende informatie verblijf','stay',['unknown-stay-facilities'],'Onbekende voorzieningen nagevraagd?','Onbekende voorzieningen bij verblijf navragen','Nagaan welke voorzieningen nog onbekend zijn'],
 ['walkroute','Wandelroute','outdoor',[group('outdoor')],'Wandelroutes en eventuele toegang voorbereid?','Wandelroutes en eventuele toegang voorbereiden','Nagaan welke wandelroutes voorbereiding vragen'],
 ['sportbooking','Sportmateriaal en reservering','sport',[group('sport')],'Benodigd sportmateriaal, verhuur en reserveringen geregeld?','Sportmateriaal, verhuur en reserveringen regelen','Nagaan wat voor sportactiviteiten nog geregeld moet worden'],
 ['golfrental','Golfmateriaal','golf',[choice('5:0')],'Eventueel te huren golfmateriaal geregeld?','Golfmateriaal zo nodig reserveren','Nagaan of golfmateriaal gehuurd moet worden'],
 ['ticketsactivity','Activiteiten en toegang','leisure',[group('leisure'),group('social')],'Benodigde toegangsbewijzen of activiteiten geboekt?','Toegangsbewijzen of activiteiten boeken','Nagaan welke activiteiten reservering vragen'],
 ['dogsupply','Honden verzorgen','dogs',[choice('0:6')],'Voer, medicatie en verzorging voorbereid?','Voorraad en verzorging voor de honden regelen','Nagaan welke hondenverzorging voorbereid moet worden'],
 ['dogcare','Hondenopvang','home',['dog:opvang','dog:thuis'],'Verzorging of opvang van thuisblijvende honden geregeld?','Verzorging of opvang van thuisblijvende honden regelen','Nagaan hoe de thuisblijvende honden verzorgd worden'],
 ['healthstock','Persoonlijke zorg','health',[group('health'),'flag:cp'],'Medicatie en persoonlijke zorgvoorraad geregeld?','Persoonlijke zorgvoorraad voorbereiden','Nagaan welke persoonlijke zorgvoorraad nodig is'],
 ['officework','Werkoverdracht','office',[group('office')],'Werkoverdracht en bereikbaarheid afgesproken?','Werkoverdracht en bereikbaarheid afspreken','Nagaan of werkoverdracht of bereikbaarheid nodig is'],
 ['homecare','Huis en toezicht','home',['answer:home:no','answer:home:yes'],'Post, planten, sleutels en toezicht afgesproken?','Post, planten, sleutels en toezicht regelen','Nagaan welke afspraken voor het huis nodig zijn'],
 ['return','Thuiskomst','home',['always'],'Thuiskomst en eventuele ophalingen geregeld?','Thuiskomst en eventuele ophalingen regelen','Nagaan welke afspraken voor thuiskomst nodig zijn']
 ];
 return rows.map(([id,name,topic,triggers,prompt,action,check])=>({id:'rf-question:'+id,name,topic,active:true,triggers,question:{prompt,check},items:[rfTaskItem('rf-question:'+id+':task',action,id==='return'?'Thuiskomst':'Ruim voor vertrek',id==='dogsupply'||id==='dogcare'?'Honden':'Ikzelf')]}));
}
function rfQuestionModules(t,selected=rfViewSelected(t),answers=t.flow?.answers||rfAnswerDefaults(t)){
 const list=rfTaskCatalog(),snaps=t.flow?.taskSnapshots||[],ids=new Set([...list.map(m=>m.id),...snaps.map(m=>m.id)]);
 return [...ids].map(id=>snaps.find(m=>m.id===id)||list.find(m=>m.id===id)).filter(m=>m?.active&&m.question&&m.triggers.some(x=>rfTrigger(t,x,selected,answers)));
}
function rfSetTaskAnswer(t,id,value){
 if(!RF_QANS.some(x=>x[0]===value))return false;
 const m=rfQuestionModules(t).find(x=>x.id===id);if(!m)return false;
 const f=rfState(t);f.taskAnswers??={};const old=f.taskAnswers[id];
 if(old&&old!==value){
  // Answering a question never completes or discards an already generated task.
  for(const r of t.records)if(r.kind==='task'&&!r.retired&&r.flowSources?.includes('task:'+id))r.flowQuestionKept=true;
 }
 f.taskAnswers[id]=value;if(!f.taskSnapshots.some(x=>x.id===id))f.taskSnapshots.push(clone(m));rfSync(t);return true;
}
function rfTaskCatalog(){const m=new Map(rfTaskDefaults().map(x=>[x.id,x]));for(const e of state.central.filter(x=>x.type==='flow-task-module'))m.set(e.id,{...clone(e.data),id:e.id});return [...m.values()].filter(x=>!x.deleted)}
function rfTaskSave(m){const d=clone(m);delete d.id;const e=state.central.find(x=>x.type==='flow-task-module'&&x.id===m.id);if(e)e.data=d;else state.central.push({id:m.id,type:'flow-task-module',data:d})}
function rfTrigger(t,trigger,selected,answers){if(trigger==='always')return true;if(trigger==='unknown-stay-facilities')return selected.some(s=>rfGroupOf(s)===RF_GROUP.stay)&&['bedding','towels','shampoo','showergel'].some(k=>answers[k]==='unknown');if(trigger.startsWith('dog:'))return t.dog===trigger.slice(4);if(trigger==='flag:cp')return !!t.cp;if(trigger.startsWith('choice:'))return selected.some(s=>s.id===trigger.slice(7));if(trigger.startsWith('group:'))return selected.some(s=>rfGroupOf(s)===trigger.slice(6));if(trigger.startsWith('answer:')){const [,key,value]=trigger.split(':');return answers[key]===value}return false}
function rfTriggerLabel(x){if(x==='always')return 'Altijd';if(x==='unknown-stay-facilities')return 'Verblijf gekozen, voorziening onbekend';if(x.startsWith('dog:'))return x==='dog:opvang'?'Honden naar opvang':'Honden blijven thuis';if(x==='flag:cp')return 'Gezondheid / CPAP';if(x.startsWith('choice:'))return rmSub(x.slice(7)).s?.name||'Eerdere keuze';if(x.startsWith('group:'))return rmGroup(x.slice(6))?.name||'Eerdere groep';const [,key,value]=x.split(':');const names={visa:'Visum nodig',vaccinations:'Vaccinaties nodig',bedding:'Beddengoed aanwezig',towels:'Handdoeken aanwezig',shampoo:'Shampoo aanwezig',showergel:'Douchegel aanwezig',home:'Iemand blijft thuis'};return (names[key]||key)+': '+({yes:'Ja',no:'Nee',unknown:'Onbekend'}[value]||value)}
function rfTaskCandidates(t,selected,answers,persist=false){
 const f=t.flow,list=rfTaskCatalog(),snaps=f?.taskSnapshots||[],ids=new Set([...list.map(m=>m.id),...snaps.map(m=>m.id)]),out=[];
 for(const id of ids){const old=snaps.find(m=>m.id===id),source=old||list.find(m=>m.id===id);if(!source?.active||!source.triggers.some(x=>rfTrigger(t,x,selected,answers)))continue;const answer=f?.taskAnswers?.[id];if(source.question&&!['todo','unknown'].includes(answer))continue;let m=source;if(persist&&!old&&f){m=clone(source);f.taskSnapshots.push(m)}const items=m.question&&answer==='unknown'?[rfTaskItem(m.id+':check',m.question.check,m.items[0]?.phase||phases[0],m.items[0]?.owner||'Ikzelf')]:m.items;if(items.length)out.push({id:'task:'+m.id,name:m.name,items,kind:'task',topic:m.topic,triggers:m.triggers,detail:m.question?RF_QANS.find(x=>x[0]===answer)?.[1]:m.triggers.filter(x=>rfTrigger(t,x,selected,answers)).map(rfTriggerLabel).join(' · ')})}return out;
}
function rfLegacySources(t,kind){
 // Preserve original proposal engine (clothing counts, profiles, built-in/custom rules) and expose the sources as independent modules.
 const props=proposal(t,true).filter(p=>p.kind===kind&&!p.key?.startsWith('occasion-item:'));
 const clothingKeys=new Set(clothes(t).map(x=>x.key)),map=new Map();
 for(const p of props){let id,name;
  const custom=rmModuleSnapshots(t).find(m=>!m.flag&&m.selected&&m.active&&m.items.some(e=>('module-item:'+e.id===p.key||e.originalKey===p.key&&p.reason?.startsWith('Module · '+m.name))));
  const builtin=RM_MODULE_DEFS.find(d=>d[2].split('|').includes(p.key));
  if(custom){id='legacy:module:'+custom.id;name=custom.name}
  else if(builtin){id='legacy:'+builtin[0];name=rmModuleSnapshots(t).find(m=>m.flag===builtin[0])?.name||builtin[1]}
  else if(clothingKeys.has(p.key)||p.key==='partner-kleding'||p.key?.startsWith('person-clothes:')){id='legacy:clothing';name='Kleding'}
  else if(p.key?.startsWith('profile-entry:')||p.key==='daybag'){id='legacy:profile';name='Reisprofiel'}
  else if(p.key?.startsWith('module-item:')){const m=rmModuleSnapshots(t).find(m=>m.items.some(e=>'module-item:'+e.id===p.key));id='legacy:module:'+(m?.id||'own');name=m?.name||'Eigen module'}
  else if(p.key?.startsWith('custom-rule:')){id='legacy:rules';name='Eigen regels'}
  else if(['auto-oplader','auto','flight-pouch'].includes(p.key)||/^(ferry|flight|taxi):/.test(p.key)){id='legacy:transport';name='Vervoer'}
  else if(/^(bed|linen):/.test(p.key)){id='legacy:stay';name='Verblijf'}
  else if(/^(hond|dog-|oppas|opvang|brengen|ophalen)/.test(p.key)){id='legacy:dogs';name='Honden'}
  else{id='legacy:other';name='Overige reisvoorbereiding'}
  const key=kind+':'+id;if(!map.has(key))map.set(key,{id:key,name,kind,items:[],detail:'Bestaande reisregels'});map.get(key).items.push(p)
 }
 for(const m of rmModuleSnapshots(t).filter(m=>!m.flag&&m.selected&&m.active&&!m.deleted)){
  const id=kind+':legacy:module:'+m.id,items=m.items.filter(e=>e.kind===kind).map(e=>({...clone(e),key:e.originalKey||'module-item:'+e.id,reason:'Module · '+m.name}));
  if(items.length)map.set(id,{id,name:m.name,kind,items,detail:'Eigen module'})
 }
 return [...map.values()];
}
function rfSources(t,persist=false){
 const selected=rfViewSelected(t),answers=t.flow?.answers||rfAnswerDefaults(t),direct=[],pack=[],tasks=[];
 for(const s of selected){
  if(!s.items?.length)continue;const source={id:'occ:'+s.id,name:s.name,kind:'item',items:s.items,detail:s.groupName,topic:rfChoiceTopic(s.id)};
  if(rfIsDirect(s))direct.push(source);else pack.push(source)
 }
 for(const [key,label] of [['bedding','Beddengoed'],['towels','Handdoeken'],['shampoo','Shampoo'],['showergel','Douchegel']])if(answers[key]==='no'&&!(key==='bedding'&&t.stays.some(s=>s.type==='Huurhuisje'&&s.linen==='nee')))direct.push({id:'availability:'+key,name:'Niet aanwezig · '+label,kind:'item',items:[rmItem(label)]});
 const legacyPack=rfLegacySources(t,'item'),legacyTask=rfLegacySources(t,'task');
 // Actual transport and accommodation rules belong to step 2 too.
 for(const m of legacyPack)if(/:legacy:(transport|stay)$/.test(m.id))direct.push(m);else pack.push(m);
 tasks.push(...legacyTask,...rfTaskCandidates(t,selected,answers,persist));
 // Self-authored catalog entries remain independent; do not generate duplicate identical source IDs.
 return {direct,pack,tasks};
}
function rfEnabled(t,s){return !(s.kind==='task'?t.flow?.taskOff:t.flow?.packOff)?.includes(s.id)}
function rfMatches(a,b){if(a.kind!==b.kind)return false;if(a.kind==='item')return rmExact(a,b);return rmNorm(a.label)===rmNorm(b.label)&&(a.owner||'Ikzelf')===(b.owner||'Ikzelf')&&(a.phase||phases[0])===(b.phase||phases[0])}
function rfOriginKey(p){return 'flow:'+p.kind+':'+JSON.stringify([rmNorm(p.label),p.owner||'Ikzelf',p.kind==='task'?p.phase||phases[0]:p.unit||'',...(p.kind==='item'&&(p.separateId||p.catalogDistinct)?[p.separateId||'',p.catalogDistinct?rmCatalogId(p):'']:[])])}
function rfSync(t){
 if(!t.flow)return;
 const f=rfState(t);rfImportInferred(t);
 const {direct,pack,tasks}=rfSources(t,true),active=[...direct.filter(s=>rfEnabled(t,s)),...pack.filter(s=>rfEnabled(t,s)&&(f.packReady||(f.singleModules||[]).includes(s.id))),...tasks.filter(s=>rfEnabled(t,s)&&(f.taskReady||(f.singleModules||[]).includes(s.id)))];
 const req=[];
 for(const s of active)for(const p of s.items){
  if(!p?.label||!['item','task'].includes(p.kind))continue;
  let r=req.find(x=>rfMatches(x.p,p));if(!r){r={p:clone(p),keys:new Set(),ids:new Set(),names:new Set()};req.push(r)}
  else if(p.kind==='item'){if(r.p.qty==null||p.qty==null||r.p.unit!==p.unit){r.p.qty=null;if(r.p.unit!==p.unit)r.p.unit=''}else r.p.qty=Math.max(r.p.qty,p.qty)}
  if(p.key)r.keys.add(p.key);r.ids.add(s.id);r.names.add(s.name)
 }
 // Only workflow-created records are automatically retired. Existing/manual/edited/linked records are preserved.
 for(const r of t.records)if(r.flowSources)r.flowSources=[];
 for(const r of req){
  const p=r.p,ids=[...r.ids],names=[...r.names];
  const byKey=t.records.find(x=>r.keys.has(x.key)&&x.kind===p.kind&&(x.owner||'Ikzelf')===(p.owner||'Ikzelf')&&(x.separateId||'')===(p.separateId||'')&&(x.kind!=='item'||!x.unit||!p.unit||x.unit===p.unit));
  const prior=t.records.filter(x=>rfMatches(x,p)||x.flowIdentity&&x.flowIdentity===rfOriginKey(p)&&(x.separateId||'')===(p.separateId||''));
  const existing=byKey||prior.find(x=>!x.retired&&x.occasionLinks?.some(id=>ids.includes('occ:'+id)))||prior.find(x=>!x.retired)||prior.find(x=>x.flowCreated&&x.flowAutoRetired)||prior[0];
  if(existing){
   if(t.suppressed.includes(existing.key)||existing.retired&&!existing.flowAutoRetired)continue;
   existing.flowSources=[...new Set([...(existing.flowSources||[]),...ids])];
   if(existing.kind==='item'&&Array.isArray(existing.occasionLinks))existing.occasionLinks=[...new Set([...existing.occasionLinks,...ids.filter(id=>id.startsWith('occ:')).map(id=>id.slice(4))])];
   if(existing.flowCreated&&existing.flowAutoRetired){existing.retired=false;existing.flowAutoRetired=false}
   if(existing.flowCreated&&!existing.edited){existing.reason='Reiskeuze · '+names.join(' · ');if(!existing.override)existing.label=p.label;if(existing.kind==='item'&&!existing.override){const qty=p.qty??null,unit=p.unit||'';if(existing.done&&(qty!==existing.qty&&(qty===null||Number(qty)>Number(existing.qty))||unit!==existing.unit))existing.done=false;existing.qty=qty;existing.unit=unit}}
   if(existing.kind==='item'&&p.id?.startsWith('item:')){if(!existing.occasionItemId)existing.occasionItemId=p.id;if(p.catalogDistinct)existing.catalogDistinct=true;if(p.separateId)existing.separateId=p.separateId;}
   continue
  }
  const key=[...r.keys][0]||rfOriginKey(p);
  if(t.suppressed.includes(key)||[...r.keys].some(k=>t.suppressed.includes(k))||t.records.some(x=>x.key===key))continue;
  const d={...p,key,id:uid(),kind:p.kind,owner:p.owner||'Ikzelf',reason:'Reiskeuze · '+names.join(' · '),done:false,retired:false,manual:false,manualSelected:true,override:false,flowCreated:true,flowAutoRetired:false,flowIdentity:rfOriginKey(p),flowSources:ids};
  if(p.kind==='item'){d.cat=categories.includes(p.cat)?p.cat:'Overig';d.qty=p.qty??null;d.unit=p.unit||'';d.pouch=t.pouchNames.includes(p.pouch)?p.pouch:'Niet toegewezen';d.bag=t.bags.includes(p.bag)?p.bag:'Niet toegewezen';if(p.id?.startsWith('item:'))d.occasionItemId=p.id;if(p.catalogDistinct)d.catalogItemId=rmCatalogId(p)}
  else {d.phase=phases.includes(p.phase)?p.phase:phases[0];if(d.parentKey&&!req.some(x=>x.keys.has(d.parentKey))&&!t.records.some(x=>x.key===d.parentKey&&!x.retired))delete d.parentKey}
  t.records.push(d)
 }
 for(const r of t.records)if(r.flowCreated&&!r.retired&&(!r.flowSources||!r.flowSources.length)&&!r.edited&&!r.override&&!r.manual&&!r.flowQuestionKept&&!(r.checklist?.length)&&!(r.kind==='task'&&(t.docs.some(d=>hasDocLink(d,'task:'+r.id))||t.notes.some(n=>n.link==='task:'+r.id)||t.records.some(c=>!c.retired&&c.parentKey&&(c.parentKey===r.key||c.parentKey===r.id)&&!c.flowCreated)))){r.retired=true;r.flowAutoRetired=true}
 t.dirty=true;
}
function rfEnter(t,id){if(!['travel','modules','review-modules','tasks'].includes(id))return;const f=rfState(t);if(id==='modules')f.packReady=true;if(id==='review-modules'){f.packReady=true;f.taskReady=true}if(id==='tasks')f.taskReady=true;rfSync(t);state.updated=true}
function rfSetModule(t,id,kind,on){const f=rfState(t),key=kind==='task'?'taskOff':'packOff';if(kind==='task')f.taskReady=true;else f.packReady=true;f[key]=f[key].filter(x=>x!==id);if(!on){f[key].push(id);for(const r of t.records)if(r.flowQuestionKept&&r.flowSources?.includes(id))delete r.flowQuestionKept}rfSync(t)}
function rfRefreshCatalog(t){const f=rfState(t);t.occasionSnapshots=rmSelected(t).map(s=>{const {g,s:current}=rmSub(s.id);return g?.active&&!g.deleted&&current?.active&&!current.deleted?rm215Snapshot(t,g,current):s});f.taskSnapshots=rfTaskCatalog().filter(m=>f.taskSnapshots.some(x=>x.id===m.id)).map(clone);rfSync(t)}
// Screen layout: one aligned, readable question flow; catalog management remains separate.
function rfBar(t){if(!['context','travel','modules','review-modules','planning'].includes(page))return '';const current=page==='planning'?'travel':page;return '<nav class="rf-process" aria-label="Reisvoorbereiding"><div class="rf-steps">'+[['context','Reisgegevens','Reis'],['travel','Vervoer & verblijf','Vervoer'],['modules','Reiskeuzes','Keuzes'],['review-modules','Voorgestelde modules','Modules']].map(([id,name,short],i)=>'<button type="button" class="rf-step '+(current===id?'active':'')+'" data-nav="'+id+'" aria-label="'+esc(name)+'" '+(current===id?'aria-current="step"':'')+'><span class="rf-stepno">'+(i+1)+'</span><span class="rf-step-long">'+esc(name)+'</span><span class="rf-step-short" aria-hidden="true">'+esc(short)+'</span></button>').join('')+'</div></nav>'}
function rfHeader(title,description='',actions=''){return '<div class="rf-pagehead"><div><div class="rf-title"><h1>'+esc(title)+'</h1>'+(description?helpButton(title,description):'')+'</div></div>'+(actions?'<div class="rf-pageactions">'+actions+'</div>':'')+'</div>'}
function rfNext(id,label){return '<div class="rf-next">'+btn(label+' →',id,'button')+'</div>'}
const RF_TOPICS={
 destination:['Bestemming & documenten','blue','globe'],transport:['Vervoer','transport','car'],stay:['Verblijf & voorzieningen','violet','bed'],
 climate:['Klimaat & weer','blue','thermometer'],clothing:['Kleding','plum','bag'],outdoor:['Wandelen & buiten','green','walk'],rain:['Wandelen in de regen','green','walk'],
 sport:['Sport','green','bike'],golf:['Golf','green','flag'],social:['Uiteten & uitgaan','green','ticket'],leisure:['Belevingen & vrije tijd','green','folder'],
 dogs:['Honden','ochre','users'],party:['Reisgezelschap','ochre','users'],health:['Gezondheid & zorg','violet','health'],office:['Mobiel kantoor','violet','electronics'],
 home:['Huis & thuiskomst','ochre','home'],base:['Persoonlijke basis','blue','user'],profile:['Reisprofiel','slate','users'],other:['Overige voorbereiding','slate','grid']
};
const rfGroupTopic=id=>({[RF_GROUP.party]:'party',[RF_GROUP.transport]:'transport',[RF_GROUP.stay]:'stay',[RF_GROUP.facility]:'stay',[RF_GROUP.destination]:'destination',[RF_GROUP.climate]:'climate',[RF_GROUP.outdoor]:'outdoor',[RF_GROUP.sport]:'sport',[RF_GROUP.social]:'social',[RF_GROUP.leisure]:'leisure',[RF_GROUP.office]:'office',[RF_GROUP.health]:'health'})[id]||'other';
function rfChoiceTopic(id){if(id==='occasion:0:6')return 'dogs';if(id==='occasion:4:2')return 'rain';if(id==='occasion:5:0')return 'golf';return rfGroupTopic(rmSub(id).g?.id)}
function rfTopic(s){
 if(s.topic&&Object.hasOwn(RF_TOPICS,s.topic))return s.topic;
 if(s.id.startsWith('occ:'))return rfChoiceTopic(s.id.slice(4));
 if(s.id.startsWith('availability:'))return 'stay';
 const fixed={documents:'destination',visa:'destination','visa-unknown':'destination',vacc:'destination',transport:'transport',stay:'stay',dogs:'dogs',golf:'golf',dining:'social',office:'office',house:'home',homeperson:'home',homeunknown:'home',base:'base',cp:'health',home:'home',international:'destination',cash:'destination',sos:'destination',clothing:'clothing',profile:'profile',other:'other'};
 const id=s.id.split(':').pop();if(Object.hasOwn(fixed,id))return fixed[id];
 if(s.triggers){const topics=s.triggers.map(x=>x.startsWith('choice:')?rfChoiceTopic(x.slice(7)):x.startsWith('group:')?rfGroupTopic(x.slice(6)):x.startsWith('answer:home:')?'home':x.startsWith('answer:')?'destination':'other');if(topics.length&&topics.every(x=>x===topics[0]))return topics[0]}
 return 'other';
}
function rfTone(topic){return 'rf-tone-'+(RF_TOPICS[topic]?.[1]||'slate')}
function rfTopicLabel(topic){return RF_TOPICS[topic]?.[0]||RF_TOPICS.other[0]}
function rfTopicHead(topic,title=rfTopicLabel(topic)){return '<h2 class="rf-topic-heading">'+icon(RF_TOPICS[topic]?.[2]||'grid')+esc(title)+'</h2>'}
function rfQuestionCards(t){
 const list=rfQuestionModules(t),answers=t.flow?.taskAnswers||{},grouped=new Map();
 for(const m of list){const k=rfTopic({...m,id:'task:'+m.id});if(!grouped.has(k))grouped.set(k,[]);grouped.get(k).push(m)}
 return '<div class="rf-task-question-head"><h2>Wat moet je nog regelen?</h2>'+helpButton('Voorbereidingsvragen','Nog regelen: taakmodule voorstellen. Onbekend: controletaak voorstellen. Geregeld of N.v.t.: geen nieuw voorstel. Niet beantwoord: geen voorstel. Bestaande taken worden niet afgevinkt of verwijderd. Wijzig vragen en gekoppelde taken in Beheer.')+'<span>'+list.filter(m=>answers[m.id]).length+' / '+list.length+' beantwoord</span></div><div class="rf-question-grid">'+Object.keys(RF_TOPICS).filter(k=>grouped.has(k)).map(topic=>[topic,grouped.get(topic)]).map(([topic,mods])=>'<section class="card rf-question-card '+rfTone(topic)+'">'+rfTopicHead(topic)+mods.map(m=>'<div class="rf-prep-question"><strong>'+esc(m.question.prompt)+'</strong><div class="rf-four-answers" role="radiogroup" aria-label="'+esc(m.question.prompt)+'">'+RF_QANS.map(([v,l])=>'<label class="rf-prep-option" data-status="'+v+'"><input type="radio" name="rfq-'+esc(m.id)+'" data-flow-task-answer="'+esc(m.id)+'" value="'+v+'" '+(answers[m.id]===v?'checked':'')+'><span>'+esc(l)+'</span></label>').join('')+'</div></div>').join('')+'</section>').join('')+'</div>';
}
const rfReviewKindByTrip=new Map();
function rfReviewKind(t){return rfReviewKindByTrip.get(t.id)==='task'?'task':'item'}
function rfReviewPage(t,mobile=isCompactMobile()){
 const src=rfSources(t),sources=[...src.direct,...src.pack,...src.tasks],groups=new Map();
 for(const m of sources){const topic=rfTopic(m);if(!groups.has(topic))groups.set(topic,{item:[],task:[]});groups.get(topic)[m.kind].push(m)}
 const ready=t.flow?.packReady&&t.flow?.taskReady,view=rfReviewKind(t);
 const card=m=>'<div class="rf-pair-module rf-kind-'+m.kind+' '+(!rfEnabled(t,m)?'rf-module-off':'')+'"><label class="rf-pair-toggle"><input type="checkbox" data-flow-module="'+esc(m.id)+'" data-flow-kind="'+esc(m.kind)+'" aria-label="'+esc(m.name)+'" '+(rfEnabled(t,m)?'checked':'')+'><strong>'+esc(m.name)+'</strong><span class="rf-pair-count">'+m.items.length+' '+(m.kind==='item'?(m.items.length===1?'Item':'Items'):(m.items.length===1?'taak':'taken'))+'</span></label><ul>'+m.items.map(p=>'<li>'+esc(p.label)+(p.owner&&p.owner!=='Ikzelf'?' <small>· '+esc(ownerName(t,p.owner))+'</small>':'')+'</li>').join('')+'</ul></div>';
 const column=(kind,items,heading=true)=>'<div class="rf-pair-column rf-kind-'+kind+'">'+(heading?'<h3>'+icon(kind==='item'?'bag':'check')+(kind==='item'?'Paklijst':'Takenlijst')+'</h3>':'')+(items.length?items.map(card).join(''):'<p class="rf-pair-empty">—</p>')+'</div>';
 const pack=[...src.direct,...src.pack],task=src.tasks;const unique=kind=>{const out=[];for(const m of (kind==='item'?pack:task).filter(x=>rfEnabled(t,x)))for(const i of m.items)if(!out.some(x=>rfMatches(x,i)))out.push(i);return out.length};
 const summary=mobile?'<div class="rf-review-switch" role="group" aria-label="Modulevoorstellen bekijken">'+[['item','Paklijst'],['task','Taken']].map(([kind,label])=>'<button type="button" class="rf-review-segment rf-kind-'+kind+(view===kind?' active':'')+'" data-action="flow-review-kind" data-value="'+kind+'" aria-pressed="'+(view===kind)+'" aria-label="'+label+', '+unique(kind)+' unieke voorstellen">'+label+' · '+unique(kind)+'</button>').join('')+'</div>':'<div class="rf-review-summary"><span class="rf-kind-item">'+icon('bag')+' <strong>Paklijst · '+unique('item')+'</strong> ('+pack.filter(m=>rfEnabled(t,m)).length+' / '+pack.length+' modules)</span><span class="rf-kind-task">'+icon('check')+' <strong>Taken · '+unique('task')+'</strong> ('+task.filter(m=>rfEnabled(t,m)).length+' / '+task.length+' modules)</span></div>';
 const topics=Object.keys(RF_TOPICS).filter(k=>groups.has(k)&&(!mobile||groups.get(k)[view].length));
 return rfHeader('Voorgestelde modules','Overzicht van unieke voorgestelde Items en taken. Paklijst en taken zijn afzonderlijk aan of uit te zetten. Gedeelde Items worden één keer toegevoegd per persoon en passende eenheid; bestaande en persoonlijk aangepaste records blijven behouden.')+summary+
 (!ready?'<div class="rf-activate">Voorstellen nog niet volledig toegepast. '+btn('Toepassen','flow-start-review','rf-link')+'</div>':'')+
 '<div class="rf-review-grid '+(mobile?'rf-review-mobile':'rf-review-paired')+'">'+topics.map(k=>{const g=groups.get(k);const count=kind=>g[kind].filter(m=>rfEnabled(t,m)).length+'/'+g[kind].length;
 return '<details class="card rf-pair-card '+rfTone(k)+'" '+mobileFoldAttrs(t,'review:'+k,false)+'><summary class="rf-review-grouphead">'+rfTopicHead(k)+'<span class="rf-review-counts">'+(mobile?'<span class="rf-kind-'+view+'">'+count(view)+'</span>':['item','task'].filter(kind=>g[kind].length).map(kind=>'<span class="rf-kind-'+kind+'" aria-label="'+(kind==='item'?'Paklijst':'Taken')+' '+count(kind)+'">'+icon(kind==='item'?'bag':'check')+count(kind)+'</span>').join(''))+'</span>'+icon('chevron')+'</summary><div class="rf-pair-columns">'+(mobile?column(view,g[view],false):['item','task'].filter(kind=>g[kind].length).map(kind=>column(kind,g[kind])).join(''))+'</div></details>'}).join('')+'</div>'+
 (!topics.length?'<p class="card empty">Geen '+(mobile&&view==='task'?'taakmodules':'paklijstmodules')+' voorgesteld.</p>':'')+
 '<div class="rf-next rf-review-links">'+(mobile?btn(view==='item'?'Naar paklijst →':'Naar takenlijst →',view==='item'?'pack':'tasks','button rf-kind-'+view):btn('Naar paklijst →','pack','button rf-kind-item')+btn('Naar takenlijst →','tasks','button rf-kind-task'))+'</div>';
}
function rfPanel(title,body,explicitTopic=null,extraClass=''){const topic=explicitTopic||({'Bestemming en reisperiode':'destination','Reisgezelschap':'party','Reisprofiel':'profile','Bestemming en vervoer':'destination','Verblijf en voorzieningen':'stay','Activiteiten en belevingen':'outdoor','Persoonlijke behoeften':'health','Huis achterlaten':'home','Eigen groepen':'other','Eigen modules':'other'})[title]||'other';return '<section class="rf-panel card '+rfTone(topic)+' '+extraClass+'">'+rfTopicHead(topic,title)+body+'</section>'}
function rfGroupCard(t,id){const body=rfGroupRow(t,id);if(!body)return '';return rfPanel(rmGroup(id)?.name||'Eerdere keuzes',body,rfGroupTopic(id),'rf-single-group')}
function rfGroupIcon(id){return ({[RF_GROUP.party]:'users',[RF_GROUP.transport]:'car',[RF_GROUP.stay]:'bed',[RF_GROUP.climate]:'globe',[RF_GROUP.destination]:'globe',[RF_GROUP.outdoor]:'walk',[RF_GROUP.sport]:'bike',[RF_GROUP.social]:'ticket',[RF_GROUP.facility]:'home',[RF_GROUP.leisure]:'folder',[RF_GROUP.health]:'health',[RF_GROUP.office]:'electronics'})[id]||'grid'}
function rfGroupRow(t,id){
 const g=rmGroup(id),selected=rfViewSelected(t),ids=new Set(selected.map(s=>s.id)),historical=selected.filter(s=>rfGroupOf(s)===id);
 if((!g?.active||g.deleted)&&!historical.length)return '';
 const hide=new Set(['occasion:7:4','occasion:7:5','occasion:7:6',RF_DOG_CHOICE]);
 const choices=g?.active&&!g.deleted?g.subs.filter(s=>!s.deleted&&s.active&&!hide.has(s.id)):[],old=historical.filter(s=>s.id!==RF_DOG_CHOICE&&s.id!=='occasion:7:4'&&!choices.some(x=>x.id===s.id));
 const option=(s,old=false)=>'<label class="rf-option'+(s.name.length>26||old?' rf-option-long':'')+'"><input type="checkbox" data-flow-choice="'+esc(s.id)+'" '+(ids.has(s.id)?'checked':'')+'><span>'+esc(s.name)+(old?' (eerdere keuze)':'')+(ids.has(s.id)&&[RF_GROUP.transport,RF_GROUP.stay].includes(id)&&t.flow?.packOff.includes('occ:'+s.id)?' · module uit':'')+'</span></label>';
 return '<div class="rf-question '+rfTone(rfGroupTopic(id))+'"><div class="rf-question-label">'+icon(rfGroupIcon(id))+'<strong>'+esc(g?.name||historical[0]?.groupName||'Eerdere keuzes')+'</strong></div><div class="rf-choicebody"><div class="rf-options">'+choices.map(s=>option(s)).join('')+old.map(s=>option(s,true)).join('')+'</div></div></div>'
}
function rfAnswerRow(t,title,question,fields,ico){const a=t.flow?.answers||rfAnswerDefaults(t),opts=[['yes','Ja'],['no','Nee'],['unknown','Onbekend']];return '<div class="rf-question"><div class="rf-question-label">'+icon(ico)+'<div><strong>'+esc(title)+'</strong><small>'+esc(question)+'</small></div></div><div class="rf-answer">'+fields.map(([id,l])=>'<div class="rf-answerline" role="radiogroup" aria-label="'+esc(l)+'"><span>'+esc(l)+'</span><div class="rf-answer-controls">'+opts.map(([v,x])=>'<label class="rf-answercell" title="'+esc(x)+'"><input type="radio" name="rf-'+id+'" value="'+v+'" data-flow-answer="'+id+'" aria-label="'+esc(l+': '+x)+'" '+(a[id]===v?'checked':'')+'><span aria-hidden="true">'+(v==='unknown'?'?':x)+'</span></label>').join('')+'</div></div>').join('')+'</div></div>'}

function rfContext(t){
 return rfHeader('Reisgegevens','Leg de basis van de reis één keer vast.')+
 rfPanel('Bestemming en reisperiode','<div class="rf-fieldgrid">'+field('name','Reisnaam',t.name)+field('dest','Bestemming / landen',t.dest)+countryPanel(t)+field('start','Vertrekdatum',t.start,'date')+field('end','Terugdatum',t.end,'date')+'</div>'+((t.start&&t.end&&t.end<t.start)?'<p class="warning-box">Terugdatum ligt vóór vertrek.</p>':''))+
 rfPanel('Reisgezelschap','<div class="rf-fieldgrid">'+field('selfName','Mijn naam',t.selfName)+field('partnerName','Naam reispartner',t.partnerName)+'</div>'+rfGroupRow(t,RF_GROUP.party)+'<div class="rf-detail-pad">'+rfDogQuestion(t)+peoplePanel(t)+'</div>')+
 rfPanel('Reisprofiel','<div class="rf-fieldgrid">'+profileSelect(t).replace('data-action="profiles"','data-action="flow-manage-profiles"')+'</div>')+rfNext('travel','Naar vervoer & verblijf');
}
function rfTravel(t){
 const destination=rfGroupRow(t,RF_GROUP.destination)+rfAnswerRow(t,'Visum en vaccinaties','Is dit nodig?',[['visa','Visum'],['vaccinations','Vaccinaties']],'file')+rfGroupRow(t,RF_GROUP.climate)+'<div class="rf-question"><div class="rf-question-label">'+icon('thermometer')+'<strong>Kledingberekening</strong></div><div class="rf-fieldgrid rf-climate-field">'+selectField('climate','Verwacht hoofdklimaat',['Onbekend','Warm','Gematigd','Koud','Nat / wisselvallig'],t.climate)+'</div></div>';
 const stay=rfGroupRow(t,RF_GROUP.stay)+(t.flow?.answers.bedding==='yes'&&t.stays.some(s=>s.linen==='nee')?'<div class="rf-warning">In de planning staat bij een verblijf dat beddengoed ontbreekt. '+btn('Controleer verblijf','planning','rf-link')+'</div>':'')+rfAnswerRow(t,'Aanwezig bij verblijf','Is dit aanwezig?',[['bedding','Beddengoed'],['towels','Handdoeken'],['shampoo','Shampoo'],['showergel','Douchegel']],'bed');
 const facilities=rfGroupRow(t,RF_GROUP.facility)+'<div class="rf-question"><div class="rf-question-label">'+icon('home')+'<strong>Wasvoorziening</strong></div><div class="rf-fieldgrid rf-climate-field">'+selectField('wash','Wassen én drogen mogelijk?',['onbekend','ja','nee'],t.wash)+'</div></div>';
 return rfHeader('Vervoer & verblijf','Aangevinkte vervoersmiddelen en accommodaties werken direct door in de paklijst. De gekozen landen bepalen geen automatische visum- of vaccinatie-eisen.',btn('Planningdetails','planning','rf-link'))+
 '<div class="rf-flow-grid">'+rfPanel('Bestemming & klimaat',destination,'destination')+rfGroupCard(t,RF_GROUP.transport)+rfPanel('Verblijf',stay,'stay')+rfPanel('Voorzieningen',facilities,'stay')+'</div>'+
 rfNext('modules','Naar reiskeuzes');
}
function rfModuleView(t,kind,modules){
 const opened=modules[0]?.id,active=modules.filter(s=>rfEnabled(t,s)),label=kind==='task'?'taken':'Items',applied=kind==='task'?t.flow?.taskReady:t.flow?.packReady;
 return '<div class="rf-modhead"><div><h2>Voorgestelde '+(kind==='task'?'taakmodules':'paklijstmodules')+'</h2><p>Vink aan of uit. Tik op de naam om de inhoud te bekijken.</p></div><small>'+active.length+' van '+modules.length+' aan</small></div>'+(!applied&&modules.length?'<div class="rf-activate"><span>Voorstellen nog niet toegepast op deze reis.</span>'+btn('Toepassen','flow-start-'+kind,'rf-link')+'</div>':'')+'<section class="rf-module-list card">'+(modules.length?modules.map(s=>{const on=rfEnabled(t,s),key='rf-mod:'+t.id+':'+s.id,open=mobileFolds.has(key)?mobileFolds.get(key):false;return '<div class="rf-modrow"><label class="rf-modtoggle" aria-label="'+esc(s.name)+(on?' uitschakelen':' inschakelen')+'"><input type="checkbox" data-flow-module="'+esc(s.id)+'" data-flow-kind="'+kind+'" '+(on?'checked':'')+'></label><details class="rf-module-detail" data-mobile-fold="'+esc(key)+'" '+(open?'open':'')+'><summary><span class="rf-modtitle">'+icon(kind==='task'?'check':'bag')+'<span><strong>'+esc(s.name)+'</strong>'+(s.detail&&s.detail!==s.name?'<small>'+esc(s.detail)+'</small>':'')+'</span></span><span class="rf-modcount">'+s.items.length+' '+label+'</span>'+icon('chevron')+'</summary><div class="rf-modcontent">'+(kind==='item'?'<ul>'+s.items.map(p=>'<li>'+esc(p.label)+'</li>').join('')+'</ul>':s.items.map(p=>{const r=t.records.find(x=>!x.retired&&(x.key===p.key&&rfMatches(x,p)||rfMatches(x,p)));return '<label class="rf-taskpreview"><input type="checkbox" '+(r&&on?'data-check="'+esc(r.id)+'"':'disabled')+' '+(r?.done?'checked':'')+'><span>'+esc(p.label)+'</span></label>'}).join(''))+'</div></details></div>'}).join(''):'<p class="rf-empty">Nog geen voorgestelde modules.</p>')+'</section>';
}
function rfClothing(t){return '<details class="rf-panel card rf-clothing" '+mobileFoldAttrs(t,'rf-clothing',false)+'><summary><strong>Kledingbepaler</strong>'+icon('chevron')+'</summary><div class="rf-detail-pad"><div class="rf-fieldgrid">'+checkbox('clothing','Kledingbepaler actief',t.clothing!==false)+selectField('season','Jaargetijde',['Onbekend','Lente','Zomer','Herfst','Winter'],t.season)+'<div class="field"><label>Klimaat voor kledingberekening</label><span>'+esc(t.climate)+'</span>'+btn('Aanpassen bij bestemming','travel','rf-link')+'</div>'+(t.wash==='ja'?field('interval','Om de hoeveel dagen wassen?',t.interval,'number','min="1"'):'')+(t.partner?selectField('partnerClothes','Kleding partner',['own','details'],t.partnerClothes).replace('>own<','>Regelt zelf<').replace('>details<','>Samen samenstellen<'):'')+'</div>'+rmClothingPanel(t)+'</div></details>'}
function rfChoices(t){
 const known=new Set(Object.values(RF_GROUP)),extras=rmGroups().filter(g=>g.active&&!known.has(g.id));
 const personal='<div class="rf-question"><div class="rf-options">'+[['base','Persoonlijke basis'],['cp','Gezondheid / CPAP'],['cash','Geld en valuta'],['sos','SOS']].map(([key,l])=>'<label class="rf-option"><input type="checkbox" data-ctx="'+key+'" '+(t[key]?'checked':'')+'><span>'+esc(l)+'</span></label>').join('')+'</div></div>';
 const own=rmModules().some(m=>!m.flag)||rmModuleSnapshots(t).some(m=>!m.flag&&m.selected)?rfPanel('Eigen modules','<div class="rf-options">'+rmModules().filter(m=>!m.flag&&m.active).map(m=>'<label class="rf-option"><input type="checkbox" data-flow-custom="'+esc(m.id)+'" '+(rmModuleSnapshots(t).find(x=>x.id===m.id)?.selected?'checked':'')+'><span>'+esc(m.name)+'</span></label>').join('')+'</div>'):'';
 return rfHeader('Reiskeuzes','Selecteer activiteiten en omstandigheden en beantwoord alleen de relevante voorbereidingsvragen. De voorstellen staan in de volgende stap.')+
 '<div class="rf-flow-grid">'+[RF_GROUP.outdoor,RF_GROUP.sport,RF_GROUP.social,RF_GROUP.leisure,RF_GROUP.health,RF_GROUP.office].map(id=>rfGroupCard(t,id)).join('')+rfPanel('Persoonlijke basis',personal,'health','rf-single-group')+extras.map(g=>rfGroupCard(t,g.id)).join('')+rfPanel('Huis achterlaten',rfAnswerRow(t,'Situatie thuis','Blijft er iemand thuis?',[['home','Iemand thuis']],'home'),'home')+own+'</div>'+
 rfClothing(t)+rfQuestionCards(t)+rfNext('review-modules','Naar voorgestelde modules');
}
let rfManageTab='occasions',rfManageGroup=RF_GROUP.outdoor;
function rfManageCard(title,ico,labels,action,id,extra=''){
 const topic=action==='occ-edit-sub'?rfChoiceTopic(id):action==='flow-task-edit'?rfTopic({...rfTaskCatalog().find(m=>m.id===id),id:'task:'+id}):'other';return '<section class="rf-manage-card card '+rfTone(topic)+'"><button type="button" class="rf-manage-title" data-action="'+action+'" data-id="'+esc(id)+'">'+icon(ico)+'<strong>'+esc(title)+'</strong>'+icon('edit')+'</button><ul>'+labels.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul>'+(!labels.length?'<p class="small">Nog geen inhoud.</p>':'')+extra+'</section>'
}
function rfManagePage(t){
 const tabs=[['occasions','Gelegenheden'],['modules','Paklijstmodules'],['taskmods','Taakmodules'],['questions','Taakvragen'],['profiles','Profielen']],tab=rfManageTab;
 const tabbar='<div class="rf-manage-tabs" aria-label="Beheeronderdeel">'+tabs.map(([k,l])=>btn(l,'flow-manage-tab','rf-tab '+(tab===k?'active':''),'data-value="'+k+'" aria-pressed="'+(tab===k)+'"')).join('')+'</div>';
 let body='';
 if(tab==='occasions'){const groups=rmGroups();if(!groups.some(g=>g.id===rfManageGroup))rfManageGroup=groups[0]?.id;body='<div class="rf-manage-actions">'+btn('+ Hoofdgroep','occ-add-group','rf-link')+btn('Groepen ordenen','occ-manage','rf-link')+btn('Reiskopie vernieuwen','flow-refresh','rf-link')+'</div><label class="rf-groupselect">Hoofdgroep <select data-flow-manage-group>'+groups.map(g=>'<option value="'+esc(g.id)+'" '+(g.id===rfManageGroup?'selected':'')+'>'+esc(g.name)+'</option>').join('')+'</select></label>'+groups.filter(g=>g.id===rfManageGroup).map(g=>'<section class="rf-managed-group"><div class="rf-manage-grouphead"><h2>'+esc(g.name)+'</h2>'+btn('+ Subgroep','occ-add-sub','rf-link','data-id="'+esc(g.id)+'"')+btn('Bewerk','occ-edit-group','rf-link','data-id="'+esc(g.id)+'"')+'</div><div class="rf-manage-grid">'+g.subs.filter(s=>!s.deleted).map(s=>rfManageCard(s.name,rfGroupIcon(g.id),s.items.map(x=>x.label),'occ-edit-sub',s.id,btn('+ Item','occ-bulk','rf-link','data-id="'+esc(s.id)+'"'))).join('')+'</div></section>').join('')}
 if(tab==='modules')body='<div class="rf-manage-actions">'+btn('+ Module','module-add','rf-link')+btn('Catalogus toepassen op reis','module-apply','rf-link')+btn('Eigen regels','open-rules','rf-link')+'</div><div class="rf-manage-grid">'+rmModules().filter(m=>!m.flag||m.items.some(x=>x.kind==='item')).map(m=>rfManageCard(m.name,'bag',m.items.filter(x=>x.kind==='item').map(x=>x.label),'module-edit',m.id,btn('+ Item','module-bulk','rf-link','data-id="'+esc(m.id)+'"'))).join('')+'</div>';
 if(tab==='taskmods')body='<div class="rf-manage-actions">'+btn('+ Taakmodule','flow-task-add','rf-link')+btn('Reiskopie vernieuwen','flow-refresh','rf-link')+'</div><div class="rf-manage-grid">'+rfTaskCatalog().filter(m=>!m.question).map(m=>rfManageCard(m.name,'check',m.items.map(x=>x.label),'flow-task-edit',m.id,'<small>'+esc(m.triggers.map(rfTriggerLabel).join(' / '))+'</small>'+btn('+ Taak','flow-task-item-add','rf-link','data-id="'+esc(m.id)+'"'))).join('')+'</div><h2 class="rf-subtitle">Taken uit bestaande basismodules</h2><div class="rf-manage-grid">'+rmModules().filter(m=>m.items.some(x=>x.kind==='task')).map(m=>rfManageCard(m.name,'check',m.items.filter(x=>x.kind==='task').map(x=>x.label),'module-edit',m.id)).join('')+'</div>';
 if(tab==='questions')body='<div class="rf-manage-actions">'+btn('+ Vraag','flow-question-add','rf-link')+btn('Reiskopie vernieuwen','flow-refresh','rf-link')+'</div><div class="rf-manage-grid">'+rfTaskCatalog().filter(m=>m.question).map(m=>rfManageCard(m.question.prompt,'check',[...m.items.map(x=>'Nog regelen · '+x.label),'Onbekend · '+m.question.check],'flow-task-edit',m.id,'<small>'+esc(m.triggers.map(rfTriggerLabel).join(' / '))+'</small>')).join('')+'</div>';
 if(tab==='profiles')body=profilesPage(t,true);
 return rfHeader('Beheer','Wijzig vaste modules en profielen. Reizen houden hun reiskopie tot je die bewust vernieuwt.',btn('Interesses & zoekbronnen','discoverprefs','rf-link'))+tabbar+body;
}
function rfTaskEdit(m,question=false){
 const d=m||{id:(question?'rf-question:':'rf-task:')+uid(),name:'',active:true,items:[],triggers:['always'],...(question?{question:{prompt:'',check:''},topic:'other'}:{})};
 const triggers=[['keep','Bestaande voorwaarden behouden'],['always','Altijd'],['dog:opvang','Honden naar opvang'],['dog:thuis','Honden blijven thuis'],['flag:cp','Gezondheid / CPAP'],['unknown-stay-facilities','Verblijf gekozen, voorziening onbekend'],...rmGroups().flatMap(g=>[['group:'+g.id,'Groep: '+g.name],...g.subs.filter(x=>!x.deleted&&x.active).map(x=>['choice:'+x.id,g.name+' · '+x.name])]),...RF_ANSWERS.flatMap(k=>['yes','no','unknown'].map(v=>['answer:'+k+':'+v,rfTriggerLabel('answer:'+k+':'+v)]))];
 const select='<div class="field full-row"><label>Voorwaarde (één van deze)</label><select name="trigger">'+triggers.map(([v,l])=>'<option value="'+esc(v)+'" '+(v===(m?'keep':'always')?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></div>'+(m?'<div class="field full-row"><label>Voorwaarde wijzigen</label><select name="triggerMode"><option value="replace">Vervang door geselecteerde voorwaarde</option><option value="add">Voeg geselecteerde voorwaarde toe (of)</option><option value="remove">Verwijder geselecteerde voorwaarde</option></select><small>'+esc(d.triggers.map(rfTriggerLabel).join(' / '))+'</small></div>':'');
 openModal(d.question?(m?'Taakvraag bewerken':'Nieuwe taakvraag'):(m?'Taakmodule bewerken':'Nieuwe taakmodule'),modalForm(modalField('name','Naam',d.name,'text','required maxlength="100"')+modalSelect('active','Status',['Actief','Uitgeschakeld'],d.active?'Actief':'Uitgeschakeld')+'<details class="record-options full-row" '+(m?'':'open')+'><summary>Voorwaarden'+(m?' · '+d.triggers.length:'')+'</summary><div class="form-grid">'+select+'</div></details>'+(d.question?modalField('prompt','Vraag',d.question.prompt,'text','required maxlength="100"')+modalField('checkLabel','Controletaak bij Onbekend',d.question.check,'text','required maxlength="100"')+('<div class="field"><label>Onderwerp</label><select name="topic">'+Object.entries(RF_TOPICS).map(([v,[l]])=>'<option value="'+v+'" '+(d.topic===v?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></div>')+(!m?modalField('todoLabel','Taak bij Nog regelen','','text','required maxlength="100"'):''):'')+(m?'<details class="record-options full-row" '+(m.items.length<=2?'open':'')+'><summary>Inhoud · '+m.items.length+'</summary>'+m.items.map((x,i)=>'<div class="rf-linked-row"><span>'+esc(x.label)+'</span>'+rfIconAction('edit','flow-task-item-edit','Bewerk '+x.label,m.id,i)+rfIconAction('route','flow-task-item-move','Verplaats '+x.label,m.id,i)+rfIconAction('trash','flow-task-item-delete','Verwijder '+x.label,m.id,i,true)+'</div>').join('')+btn('+ Taak','flow-task-item-add','rf-link','type="button" data-id="'+esc(m.id)+'"')+btn('Verwijder module','flow-task-delete','danger','type="button" data-id="'+esc(m.id)+'"')+'</details>':'')),fd=>{const name=String(fd.get('name')||'').trim();if(!name||name.length>100||rfTaskCatalog().some(x=>x.id!==d.id&&rmNorm(x.name)===rmNorm(name))){toast('Kies een unieke naam');return}if(d.question){const prompt=String(fd.get('prompt')||'').trim(),check=String(fd.get('checkLabel')||'').trim();if(!prompt||prompt.length>100||!check||check.length>100)return;d.question={prompt,check};d.topic=Object.hasOwn(RF_TOPICS,fd.get('topic'))?fd.get('topic'):'other';if(!m){const label=String(fd.get('todoLabel')||'').trim();if(!label||label.length>100)return;d.items=[rfTaskItem(d.id+':task',label)]}}d.name=name;d.active=fd.get('active')==='Actief';if(fd.get('trigger')!=='keep'&&triggers.some(x=>x[0]===fd.get('trigger'))){const v=fd.get('trigger'),mode=fd.get('triggerMode');if(mode==='add'){d.triggers=[...new Set([...d.triggers,v])]}else if(mode==='remove'){const next=d.triggers.filter(x=>x!==v);if(!next.length){toast('Behoud minimaal één voorwaarde');return}d.triggers=next}else d.triggers=[v]}rfTaskSave(d);change();closeModal();render()});
}
function rfTaskItemEdit(m,i){if(!m)return;const x=m.items[i];openModal(x?'Taak bewerken':'Taak toevoegen',modalForm(modalField('label','Naam',x?.label||'','text','required maxlength="100"')+modalSelect('owner','Voor wie',['Ikzelf','Samen','Partner','Honden'],x?.owner||'Ikzelf')+modalSelect('phase','Fase',phases,x?.phase||phases[0])),fd=>{const label=String(fd.get('label')||'').trim();if(!label||label.length>100||m.items.length>=500&&!x)return;const e=rfTaskItem(x?.id||uid(),label,fd.get('phase'),fd.get('owner'));if(x)m.items[i]=e;else m.items.push(e);rfTaskSave(m);change();render();rfTaskEdit(m)})}
function rfTaskMove(m,i){const x=m?.items[i];if(!x)return;const targets=rfTaskCatalog().filter(y=>y.id!==m.id);openModal('Taak verplaatsen',modalForm('<div class="field full-row"><label>Naar taakmodule</label><select name="target">'+targets.map(y=>'<option value="'+esc(y.id)+'">'+esc(y.name)+'</option>').join('')+'</select></div>','Verplaatsen'),fd=>{const dest=targets.find(y=>y.id===fd.get('target'));if(!dest||dest.items.some(y=>y.id===x.id))return;dest.items.push(x);m.items.splice(i,1);rfTaskSave(dest);rfTaskSave(m);change();render();rfTaskEdit(m)})}
function rfAction(a,b,t){const m=rfTaskCatalog().find(x=>x.id===b.dataset.id),i=Number(b.dataset.index);switch(a){
 case 'flow-start-review':rfEnter(t,'review-modules');change();render();break;
 case 'flow-review-kind':if(['item','task'].includes(b.dataset.value)){rfReviewKindByTrip.set(t.id,b.dataset.value);render()}break;
 case 'flow-task-filter':taskFilter=b.dataset.value;render();break;
 case 'flow-question-add':rfTaskEdit(null,true);break;
 case 'flow-start-item':rfEnter(t,'modules');change();render();break;
 case 'flow-start-task':rfEnter(t,'tasks');change();render();break;
 case 'flow-manage-profiles':rfManageTab='profiles';showPage('manage');break;
 case 'flow-pack-actions':{const shell=b.closest('.rf-swipe-shell');if(shell)rfReveal(shell,!shell.classList.contains('rf-revealed'));break}
 case 'flow-manage-tab':rfManageTab=b.dataset.value;render();break;
 case 'flow-refresh':openModal('Reiskopie vernieuwen?','<p>De catalogus wordt overgenomen. Bestaande en handmatig aangepaste records blijven behouden.</p>'+btn('Vernieuwen','flow-confirm-refresh')+btn('Annuleren','close','subtle'));break;
 case 'flow-confirm-refresh':rfRefreshCatalog(t);change();closeModal();render();break;
 case 'flow-task-add':rfTaskEdit();break;
 case 'flow-task-edit':if(m)rfTaskEdit(m);break;
 case 'flow-task-item-add':rfTaskItemEdit(m,-1);break;
 case 'flow-task-item-edit':rfTaskItemEdit(m,i);break;
 case 'flow-task-item-move':rfTaskMove(m,i);break;
 case 'flow-task-item-delete':if(m?.items[i]){m.items.splice(i,1);rfTaskSave(m);change();render();rfTaskEdit(m)}break;
 case 'flow-task-delete':if(m){openModal('Taakmodule verwijderen?','<p>Bestaande reiskopieën en taken blijven behouden.</p>'+btn('Verwijderen','flow-task-confirm-delete','danger','data-id="'+esc(m.id)+'"')+btn('Annuleren','close','subtle'))}break;
 case 'flow-task-confirm-delete':if(m){m.deleted=true;rfTaskSave(m);change();closeModal();render()}break;
 default:return false;
 }return true}

function rfProposals(t){
 const src=rfSources(t),sources=[...src.direct.filter(s=>rfEnabled(t,s)),...(t.flow.packReady?src.pack.filter(x=>rfEnabled(t,x)):[]),...(t.flow.taskReady?src.tasks.filter(x=>rfEnabled(t,x)):[])],out=[];
 for(const m of sources)for(const p of m.items){if(out.some(x=>rfMatches(x,p)))continue;const r=t.records.find(x=>!x.retired&&rfMatches(x,p))||t.records.find(x=>x.flowCreated&&rfMatches(x,p));if(r&&!r.key)continue;const key=r?.key||p.key||rfOriginKey(p);if(out.some(x=>x.key===key))continue;out.push({...p,key,reason:r?.reason||'Reiskeuze · '+m.name})}
 return out
}
function rfReveal(shell,on){
 if(on)document.querySelectorAll('.rf-swipe-shell.rf-revealed').forEach(x=>{if(x!==shell)rfReveal(x,false)});
 shell.classList.toggle('rf-revealed',on);const act=shell.querySelector('.rf-swipe-actions');if(act){act.inert=!on;act.setAttribute('aria-hidden',String(!on))}
 shell.querySelector('[data-action="flow-pack-actions"]')?.setAttribute('aria-expanded',String(on))
}
function rfPackRow(t,r,linkedIds){
 const id=esc(r.id),meta=packItemMeta(t,r,linkedIds),label=esc(r.label),actions=btn('Bewerk','edit-record','rf-swipe-action','data-id="'+id+'"')+(!r.retired?btn('Verplaats','pack-move','rf-swipe-action','data-id="'+id+'"')+btn('Verwijder','pack-remove','rf-swipe-action rf-remove','data-id="'+id+'"'):'');
 return '<div class="rf-swipe-shell"><div class="rf-swipe-actions" inert aria-hidden="true">'+actions+'</div><div class="compact-row rf-packrow '+(r.done?'done':'')+'" draggable="true" data-drag-item="'+id+'" data-swipe-item="'+id+'"><label class="rf-checkhit"><input class="check" type="checkbox" data-check="'+id+'" aria-label="'+label+'" '+(r.done?'checked':'')+' '+(r.retired?'disabled':'')+'></label><button type="button" class="rf-itemname" data-action="edit-record" data-id="'+id+'"><strong class="row-title">'+label+'</strong>'+(meta?'<small>'+esc(meta)+'</small>':'')+'</button><span class="quantity-label">'+esc(r.qty??'–')+(r.unit?' '+esc(r.unit==='stuk'&&r.qty!==1?'stuks':r.unit):'')+'</span><button type="button" class="rf-more" data-action="flow-pack-actions" aria-label="Acties voor '+label+'" aria-expanded="false">···</button></div></div>'
}
let rfGesture=null,rfIgnoreClickUntil=0,rfIgnoreClickId="";
document.addEventListener('pointerdown',e=>{if(!ready||page!=='pack'||e.pointerType==='mouse'||!e.isPrimary)return;const row=e.target.closest('[data-swipe-item]');if(!row||e.target.closest('input,.rf-more'))return;rfGesture={id:e.pointerId,x:e.clientX,y:e.clientY,row,mode:''}});
document.addEventListener('pointermove',e=>{const g=rfGesture;if(!g||g.id!==e.pointerId)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.mode&&Math.max(Math.abs(dx),Math.abs(dy))>12){g.mode=Math.abs(dx)>Math.abs(dy)*1.5?'horizontal':'vertical';if(g.mode==='horizontal')try{g.row.setPointerCapture(e.pointerId)}catch{}}if(g.mode==='horizontal'&&e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('pointercancel',()=>{rfGesture=null});
document.addEventListener('pointerup',e=>{const g=rfGesture;rfGesture=null;if(!g||g.id!==e.pointerId||g.mode!=='horizontal')return;const dx=e.clientX-g.x;if(Math.abs(dx)<45)return;rfIgnoreClickUntil=Date.now()+300;rfIgnoreClickId=g.row.dataset.swipeItem;const shell=g.row.closest('.rf-swipe-shell');if(dx<0){rfReveal(shell,true);return}if(shell.classList.contains('rf-revealed')){rfReveal(shell,false);return}const t=trip(),r=t.records.find(x=>x.id===g.row.dataset.swipeItem);if(r&&!r.retired){setDone(t,r,!r.done);change();render()}});
document.addEventListener('click',e=>{if(Date.now()<rfIgnoreClickUntil&&e.target.closest?.("[data-swipe-item]")?.dataset.swipeItem===rfIgnoreClickId){e.preventDefault();e.stopImmediatePropagation()}},true);

function proposal(t,flowRaw=false){
 if(t.flow&&!flowRaw&&!rmModuleBuilding)return rfProposals(t);
 const list=[];
 function item(key,label,qty,unit,cat,pouch,reason,owner='Ikzelf'){list.push({key,kind:'item',label,qty,unit,cat,pouch,owner,reason})}
 function task(key,label,phase,reason,owner='Ikzelf'){list.push({key,kind:'task',label,phase:phase==='Voor vertrek'?'Ruim voor vertrek':phase,owner,reason,...(key==='ramen'?{parentKey:'huis'}:{})})}
 item('paspoort','Paspoort',1,'stuk','Documenten','Documentenpouch','Persoonlijke basisbibliotheek; geldigheid apart controleren.',t.partner?'Samen':'Ikzelf');if(t.partner)item('partner-paspoort','Paspoort partner',1,'stuk','Documenten','Documentenpouch','Persoonlijk document, gezamenlijk inpakken.','Samen');if(t.partner){item('verzekering','Verzekeringsbewijzen',null,'','Documenten','Documentenpouch','Gezamenlijk controleren.','Samen');item('inentingen','Inentingsboekjes (indien relevant)',null,'','Documenten','Documentenpouch','Gezamenlijk controleren of relevant.','Samen')}
 item('telefoon','Telefoon en oplader',1,'set','Elektronica','Elektronicapouch','Persoonlijke basisbibliotheek.');
 item('tanden','Tandenborstel en tandpasta',1,'set','Toiletartikelen','Toilettas','Persoonlijke basisbibliotheek.');
 item('wandelschoen','Comfortabele schoenen',1,'paar','Schoenen','Los in koffer','Persoonlijke basisbibliotheek.');
 item('water','Hervulbare waterfles',1,'stuk','Onderweg','Onderwegpouch','Persoonlijke basisbibliotheek.');
 task('reisdoc','Reisdocumenten controleren','Voor vertrek','Controleer de actuele eisen voor de betreffende reis.');
 if(t.cp){item('cpap','CPAP',1,'stuk','Gezondheid','CPAP-tas','Persoonlijke CPAP-module gekozen.');item('cpap-snoer','Verlengsnoer',1,'stuk','Elektronica','CPAP-tas','Voorbeeldaccessoire bij CPAP; persoonlijk te wijzigen.')}
 if(t.home){task('huis','Huis afsluiten','Vertrekdag','Huis-afsluittaak geselecteerd.');task('ramen','Ramen en deuren controleren','Vertrekdag','Huis-afsluittaak geselecteerd.')}
 if(t.partner&&t.partnerClothes!=='details'&&t.clothing!==false){const old=t.records.find(r=>r.key==='partner-kleding'&&r.kind==='item');if(old)item('partner-kleding','Eigen kleding verzorgen',1,'lijst','Kleding','Niet toegewezen','Partner kiest en pakt eigen kleding.','Partner');else task('partner-kleding','Eigen kleding verzorgen','Kort voor vertrek','Partner kiest en pakt eigen kleding.','Partner')}
 if(t.dog==='opvang'){task('opvang','Hondenopvang regelen','Voor vertrek','Honden gaan naar opvang.');task('brengen','Honden naar opvang brengen','Kort voor vertrek','Honden gaan naar opvang.');task('ophalen','Honden ophalen','Thuiskomst','Honden gaan naar opvang.')}
 if(t.dog==='mee'){item('hondvoer','Hondenvoer – hoeveelheid bepalen',null,'','Honden','Hondentas','Honden reizen mee; hoeveelheid handmatig bepalen.','Honden');item('hondlijn','Riem en halsband',null,'set','Honden','Hondentas','Honden reizen mee; aantal nog te bepalen.','Honden');task('hond-doc','Reisregels voor honden controleren','Voor vertrek','Honden reizen mee; officiële regels verifiëren.')}
 if(t.dog==='thuis')task('oppas','Verzorging thuis afspreken','Voor vertrek','Honden blijven thuis.');
 if(t.dog==='onbekend')task('dog-unknown','Hondenverzorging bepalen','Voor vertrek','Keuze nog onbekend.');
 const auto=t.legs.filter(l=>['Auto','Huurauto'].includes(l.type));if(auto.length){item('auto-oplader','Autolader en telefoonhouder',1,'set','Elektronica','Onderwegpouch','Ten minste één autotraject; gedeeld artikel.','Samen');task('auto','Auto en benodigdheden controleren','Voor vertrek','Een of meerdere autotrajecten.','Samen')}
 for(const leg of t.legs){const name=leg.name||leg.type;if(leg.type==='Ferry')task('ferry:'+leg.id,'Ferryreservering controleren · '+name,'Voor vertrek','Apart voor dit ferrytraject.','Samen');if(leg.type==='Vliegtuig'){task('flight:'+leg.id,'Check-in en bagageregels · '+name,'Kort voor vertrek','Apart voor dit vliegtraject.','Samen');item('flight-pouch','Documenten in handbagage',1,'set','Documenten','Documentenpouch','Minstens één vliegtraject.','Samen')}if(leg.type==='Taxi')task('taxi:'+leg.id,'Taxirit bevestigen · '+name,'Voor vertrek','Taxivervoer geselecteerd.','Samen')}
 for(const stay of t.stays){if(stay.type==='Huurhuisje'){if(stay.linen==='nee')item('bed:'+stay.id,'Beddengoed · '+(stay.name||'Huurhuisje'),null,'set','Verblijf','Los in koffer','Beddengoed niet geleverd; hoeveelheid bepalen.','Samen');if(stay.linen==='onbekend')task('linen:'+stay.id,'Beddengoed controleren · '+(stay.name||'Huurhuisje'),'Voor vertrek','Voorziening is nog onbekend.','Samen')}}
 if(t.clothing!==false)for(const c of clothes(t)){if(t.clothesSelected?.[c.key]===false||(!c.recommended&&t.clothesSelected?.[c.key]!==true))continue;item(c.key,c.label,t.clothesQty?.[c.key]??c.qty,c.unit,'Kleding','Kledingpouch',c.reason,c.owner)}
 if(baseProfile(t)==='Stedentrip'&&t.profileSnapshot?.baseRules!==false)item('daybag','Dagrugzak',1,'stuk','Onderweg','Onderwegpouch','Stedentrip-profiel geselecteerd.');
 if(t.international)task('intl','Internationale reisformaliteiten controleren','Voor vertrek','Controleer actuele officiële informatie; geen verplichting vastgesteld.');
 if(t.cash)task('cash','Valuta en contant geld controleren','Voor vertrek','Geldmodule geselecteerd.');
 if(t.sos)task('sos','Noodinformatie thuis en op locatie controleren','Voor vertrek','SOS-module geselecteerd.');
 for(const x of customRuleProposals(t))list.push(x);
 for(const x of profileProposals(t))list.push(x);
 for(const person of (t.extraPeople||[]).filter(p=>p.active!==false)){
   if(t.clothing!==false&&person.clothing==='own')task('person-clothes:'+person.id,'Eigen kleding verzorgen','Kort voor vertrek','Reisgenoot verzorgt eigen kleding.',person.id);
   if(t.base!==false&&person.documents===true)item('person-passport:'+person.id,'Paspoort / reisdocument · '+person.name,1,'stuk','Documenten','Documentenpouch','Expliciet gekozen per reisgenoot.','Samen');
 }
 // Fold repeat contributions by exact key (demo only).
 const baseList=list.filter(r=>t.base!==false||!['paspoort','partner-paspoort','verzekering','inentingen','telefoon','tanden','wandelschoen','water','reisdoc'].includes(r.key));
 const adjusted=rmModuleApply(t,baseList);rmAddProposals(t,adjusted);
 for(const a of adjusted)if(a.parentKey&&!adjusted.some(x=>x.key===a.parentKey)&&!t.records.some(x=>!x.retired&&(x.key===a.parentKey||x.id===a.parentKey)))delete a.parentKey;
 for(let i=adjusted.length-1;i>=0;i--){const x=adjusted[i];if(x.kind!=='item'||!x.key.startsWith('module-item:'))continue;const match=adjusted.find((y,j)=>j<i&&y.kind==='item'&&rmExact(x,y));if(match){match.reason+=' · '+x.reason;adjusted.splice(i,1)}}
 const map=new Map();for(const r of adjusted){if(r.kind==='item'){r.pouch=t.pouchAliases?.[r.pouch]||r.pouch;if(t.pouchNames&&!t.pouchNames.includes(r.pouch))r.pouch='Niet toegewezen';}if(map.has(r.key)){const old=map.get(r.key);if(!old.reason.includes(r.reason))old.reason+=' '+r.reason}else map.set(r.key,r)}
 return [...map.values()];
}
function ruleMatches(t,r){
 if(!r||r.active===false||!['item','task'].includes(r.kind)||typeof r.label!=='string'||!r.label.trim()||typeof r.id!=='string')return false;
 if(!['Samen','Ikzelf'].includes(r.owner)&&!travelers(t).some(p=>p.id===r.owner))return false;
 const v=r.value;
 switch(r.condition){
 case 'always':return true;
 case 'profile':return t.profile===v||baseProfile(t)===v;
 case 'transport':return legTypes.includes(v)&&t.legs.some(l=>l.type===v);
 case 'stay':return stayTypes.includes(v)&&t.stays.some(l=>l.type===v);
 case 'climate':return ['Warm','Gematigd','Koud','Nat / wisselvallig'].includes(v)&&t.climate===v;
 case 'activity':return ['Sporten','Wandelen','Zwemmen','Uitgaan','Formeel eten'].includes(v)&&t.activitiesTags?.includes(v);
 case 'country':return countryOptions.some(c=>c.code===v)&&t.countryCodes?.includes(v);
 default:return false;
 }
}
function customRuleProposals(t){
 return (Array.isArray(t.customRules)?t.customRules:[]).filter(r=>ruleMatches(t,r)).flatMap(r=>{
 const common={key:'custom:'+r.id,kind:r.kind,label:r.label,owner:r.owner,reason:'Eigen regel '+(r.version||1)+' · '+ruleConditionLabel(r)};
 if(r.kind==='task')return phases.includes(r.phase)?[{...common,phase:r.phase}]:[];
 if(!categories.includes(r.cat)||r.qty!==null&&(!Number.isInteger(r.qty)||r.qty<1||r.qty>999))return [];
 return [{...common,qty:r.qty,unit:['stuk','paar','set',''].includes(r.unit)?r.unit:'',cat:r.cat,pouch:'Niet toegewezen'}]
 });
}
function ruleConditionLabel(r){return ({always:'Altijd',profile:'Reisprofiel',transport:'Vervoer',stay:'Verblijf',climate:'Klimaat',activity:'Activiteit',country:'Land'}[r.condition]||'Onbekend')+(r.condition==='always'?'':': '+(r.condition==='country'?countryLabel(r.value):r.condition==='profile'&&r.value?.startsWith('prof:')?(profileChoices(trip()).find(([v])=>v===r.value)?.[1]||'Eigen reisprofiel'):r.value||'—'))}
function createTrip(name='Nieuwe reis',dest=''){
 return {id:uid(),name,dest,start:'',end:'',profile:'Zelf samenstellen',partner:false,dog:'onbekend',cp:false,home:false,international:false,cash:false,sos:false,wash:'onbekend',interval:'',wear:'',reserve:'',legs:[],stays:[],records:[],notes:[],docs:[],activities:[],suppressed:[],dirty:true};
}
function exampleTrip(){
 const t=upgrade(createTrip('Rondreis Verenigd Koninkrijk','Verenigd Koninkrijk'));
 Object.assign(t,{start:'2027-06-12',end:'2027-06-21',profile:'Rondreis',partner:true,dog:'opvang',cp:true,home:true,international:true,cash:true,sos:true,wash:'ja',interval:4,wear:2,reserve:1,
 legs:[{id:'a',type:'Auto',name:'Thuis – haven',start:'2027-06-12',end:'2027-06-12',time:'09:00',arrival:'11:00'},{id:'b',type:'Ferry',name:'Heenreis',start:'2027-06-12',end:'2027-06-12',time:'12:00',arrival:'14:30',status:'Voorlopig'},{id:'c',type:'Auto',name:'Rondreis',start:'2027-06-15',end:'2027-06-15',time:'10:00',arrival:'14:00'},{id:'d',type:'Ferry',name:'Terugreis',start:'2027-06-21',end:'2027-06-21',time:'10:00',arrival:'13:00'}],
 stays:[{id:'h',type:'Hotel',name:'Voorbeeldhotel Londen',linen:'ja',start:'2027-06-12',end:'2027-06-15',checkin:'15:00',checkout:'09:30'},{id:'s',type:'Huurhuisje',name:'Voorbeeldhuisje aan de kust',linen:'onbekend',start:'2027-06-15',end:'2027-06-21',checkin:'15:00',checkout:'08:00'}],
 notes:[{id:'n1',link:'stay:h',title:'Aankomst hotel',body:'Fictieve notitie: aankomst vanaf 15.00 uur. Reserveringsreferentie TEST-001.'}],
 docs:[{id:'d1',title:'Voorbeeld hotelbevestiging.pdf',type:'PDF',context:'Voorbeeldhotel Londen'},{id:'d2',title:'Voorbeeld ferrybevestiging.pdf',type:'PDF',context:'Ferry heenreis'}],
 activities:[{id:'e1',title:'Voorbeeld voorstelling',date:'2027-06-14',time:'19:30',place:'Londen',status:'Voorlopig'}]});
 t.v06=false;upgrade(t);t.records=proposal(t).map(r=>({...r,id:uid(),done:['reisdoc','paspoort','tanden'].includes(r.key),manual:false,override:false,retired:false}));
 t.dirty=false;return t;
}
function makeEmptyState(){const t=createTrip();return {trips:[t],active:t.id,page:'context',offline:false,lastSync:'',updated:false,central:[]}}
function makeState(){const t=exampleTrip();return {trips:[t],active:t.id,page:'overview',offline:false,lastSync:'',updated:false,central:[]}}
function diff(t){
 const props=proposal(t),existing=new Map(t.records.filter(r=>r.key).map(r=>[r.key,r])),result=[],keys=new Set();
 for(const p of props){keys.add(p.key);const r=existing.get(p.key);if(t.suppressed.includes(p.key)){result.push({type:'suppressed',p,r});continue}if(!r){result.push({type:'new',p});continue}
 if(r.retired){result.push({type:'restore',p,r});continue}
 const qtyChanged=p.kind==='item'&&p.qty!==r.qty;const explicitlySet=t.clothesQty&&Object.hasOwn(t.clothesQty,p.key);
 const labelChanged=p.label!==r.label;
 if((qtyChanged&&r.override&&!explicitlySet)||(labelChanged&&r.edited)){result.push({type:'keep',p,r});continue}
 if(qtyChanged||labelChanged||p.reason!==r.reason||(!r.edited&&p.owner!==r.owner)){result.push({type:'change',p,r});continue}
 }
 for(const r of t.records)if(!t.flow&&r.key&&!r.retired&&!r.manualSelected&&!keys.has(r.key))result.push({type:'remove',r});
 return result;
}
function applyDiff(t,selected){
 const rows=diff(t);
 for(const d of rows){const key=d.p?.key||d.r.key;if(!selected.has(key))continue;if(d.type==='new')t.records.push({...d.p,id:uid(),done:false,manual:false,override:Object.hasOwn(t.clothesQty||{},key),retired:false});if(d.type==='restore'){d.r.retired=false;d.r.reason=d.p.reason}if(d.type==='change'){if((!d.r.override||Object.hasOwn(t.clothesQty||{},d.p.key))&&d.r.qty!==d.p.qty){if(d.r.done&&(d.p.qty===null||Number(d.p.qty)>Number(d.r.qty)))d.r.done=false;d.r.qty=d.p.qty;if(Object.hasOwn(t.clothesQty||{},d.p.key))d.r.override=true}if(!d.r.edited){d.r.label=d.p.label;if(d.p.kind==='task'){d.r.phase=d.p.phase;d.r.parentKey=d.p.parentKey}d.r.owner=d.p.owner}d.r.reason=d.p.reason}if(d.type==='remove')d.r.retired=true}
 for(const r of t.records.filter(r=>r.kind==='task'&&!r.retired)){const cs=children(t,r);if(cs.length)r.done=cs.every(c=>c.done)}
 t.dirty=diff(t).some(d=>['new','restore','change','remove'].includes(d.type));return t;
}
function upgrade(t){
 t.healthRecords=t.healthRecords||[];t.insuranceRecords=t.insuranceRecords||[];t.adviceLookups=t.adviceLookups||{};if(!Array.isArray(t.countryCodes))t.countryCodes=countrySuggestions(t.dest);t.sosContacts=t.sosContacts||[];t.extraPeople=t.extraPeople||[];t.routeSegments=t.routeSegments||[];t.sosLookups=t.sosLookups||{};
 t.excludedOld=Array.isArray(t.excludedOld)?t.excludedOld:[];for(const k of ['docs','notes']){const excluded=t[k].filter(d=>blockedCategory(d.category));if(excluded.length){t.excludedOld.push(...excluded);t[k]=t[k].filter(d=>!blockedCategory(d.category))}}
 if(t.v06){for(const n of t.notes||[])if(!n.link)n.link='trip';return t;}
 t.selfName=t.selfName||'Ikzelf'; t.partnerName=t.partnerName||'Partner';
 t.partnerClothes='own';t.base=true;t.clothing=true;t.climate='Onbekend';t.season='Onbekend';t.activitiesTags=[];t.clothesSelected={};t.clothesQty={};t.pouchNames=[...pouches];t.bags=['Koffer','Handtas','Handbagage','Rugzak','Auto','Los'];t.pouchBags={};t.shopping=[];
 for(const r of t.records){if(r.kind==='task'){if(r.phase==='Voor vertrek')r.phase='Ruim voor vertrek';if(r.key==='ramen')r.parentKey='huis';if(r.key==='brengen'&&!r.edited)r.phase='Kort voor vertrek'}else if(r.kind==='item')r.bag=r.bag||'Niet toegewezen'}
 for(const d of t.docs){if(!d.link){const match=t.stays.find(x=>x.name===d.context)||t.legs.find(x=>x.name===d.context||'Ferry '+x.name.toLowerCase()===d.context);d.link=match?(t.stays.includes(match)?'stay:':'leg:')+match.id:'trip'}}
 t.v06=true;for(const n of t.notes||[])if(!n.link)n.link='trip';return t
}
function ownerName(t,o){return o==='Partner'?t.partnerName:o==='Ikzelf'||!o?t.selfName:t.extraPeople?.find(x=>x.id===o)?.name||o}
function travelers(t){return [{id:'Ikzelf',name:t.selfName||'Ikzelf'},...(t.partner?[{id:'Partner',name:t.partnerName||'Partner'}]:[]),...(t.extraPeople||[]).filter(p=>p.active!==false)]}
function personSelect(t,name,label,v='',shared=false,dogs=false,unassigned=false){
 const people=travelers(t).map(x=>[x.id,x.name]);
 if(v&&v!=='Samen'&&v!=='Honden'&&!people.some(x=>x[0]===v))people.push([v,ownerName(t,v)+' (niet in reisgezelschap)']);
 if(unassigned)people.unshift(['','Niet toegewezen']);
 if(shared)people.push(['Samen','Samen']);if(dogs)people.push(['Honden','Honden']);
 return '<div class="field"><label for="modal-'+name+'">'+esc(label)+'</label><select id="modal-'+name+'" name="'+name+'">'+people.map(([id,n])=>'<option value="'+esc(id)+'" '+(id===v?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></div>'
}
function peoplePanel(t){return '<div class="section-gap"><h3>Overige reisgenoten</h3>'+(t.extraPeople||[]).map(p=>'<div class="list-row"><div class="grow"><strong>'+esc(p.name)+'</strong><small style="display:block">'+(p.active===false?'Niet mee (gegevens behouden)':'Reist mee')+'</small></div>'+btn('Bewerk','edit-person','subtle','data-id="'+esc(p.id)+'"')+btn(p.active===false?'Reist weer mee':'Reist niet mee','toggle-person','subtle','data-id="'+esc(p.id)+'"')+'</div>').join('')+btn('+ Reisgenoot','add-person','subtle')+'</div>'}
function personModal(p=null){const t=trip();openModal(p?'Reisgenoot bewerken':'Reisgenoot toevoegen',modalForm(modalField('name','Naam',p?.name||'','text','required maxlength="100"')+modalSelect('clothing','Kleding',['unset','own','details'],p?.clothing||'unset').replace('>unset<','>Geen suggesties<').replace('>own<','>Zelf regelen<').replace('>details<','>Samen kleding kiezen<')+modalSelect('documents','Reisdocument op gezamenlijke paklijst?',['Nee','Ja'],p?.documents?'Ja':'Nee')),fd=>{const name=String(fd.get('name')||'').trim();if(!name){toast('Vul een naam in');return}const clothing=fd.get('clothing')||p?.clothing||'unset',documents=fd.has('documents')?fd.get('documents')==='Ja':!!p?.documents;if(!['unset','own','details'].includes(clothing))return;if(p)Object.assign(p,{name,clothing,documents});else t.extraPeople.push({id:'person:'+uid(),name,active:true,clothing,documents});if(t.flow)rfSync(t);change();closeModal();render()})}
function nights(s){return s.start&&s.end&&s.end>s.start?Math.round((Date.parse(s.end)-Date.parse(s.start))/86400000):null}
function sortedTasks(t){return t.records.filter(r=>r.kind==='task').sort((a,b)=>phases.indexOf(a.phase)-phases.indexOf(b.phase)||(a.due||'9999').localeCompare(b.due||'9999')||(a.dueTime||'99').localeCompare(b.dueTime||'99')||(a.order??(a.key==='opvang'?-1:t.records.indexOf(a)))-(b.order??(b.key==='opvang'?-1:t.records.indexOf(b))))}
function children(t,r){return t.records.filter(x=>!x.retired&&x.parentKey&&(x.parentKey===r.key||x.parentKey===r.id))}
function setDone(t,r,value){r.done=value;for(const c of children(t,r))c.done=value;let p=t.records.find(x=>r.parentKey&&(r.parentKey===x.key||r.parentKey===x.id));if(p)p.done=children(t,p).every(x=>x.done)}
function clothes(t){
 const tags=t.activitiesTags||[], warm=t.climate==='Warm',cold=t.climate==='Koud'||t.season==='Winter',wet=t.climate==='Nat / wisselvallig';
 const specs=[['socks','Sokken','paar',true],['underwear','Onderbroeken','stuk',true],['shirts','T-shirts','stuk',true],['polos','Polo’s','stuk',true],['shirts-light','Luchtige overhemden','stuk',warm],['formal','Net overhemd / nette kleding','set',tags.includes('Formeel eten')||tags.includes('Uitgaan')],['trousers','Lange broeken','stuk',true],['shorts','Korte broeken','stuk',warm],['sweater','Truien','stuk',!warm||cold],['regen','Wind- of regenjack','stuk',wet||!warm],['coat','Warme jas','stuk',cold],['thermal','Thermokleding','set',cold],['sleep','Slaapkleding','set',true],['swim','Zwemkleding','stuk',tags.includes('Zwemmen')||warm],['sport','Sportkleding','set',tags.includes('Sporten')],['walk','Wandelkleding','set',tags.includes('Wandelen')],['hat','Pet / zonnehoed','stuk',warm],['gloves','Muts en handschoenen','set',cold],['formalshoes','Nette schoenen','paar',tags.includes('Formeel eten')],['sandals','Sandalen','paar',warm],['travel-socks','Reissokken','paar',t.legs.some(l=>l.type==='Vliegtuig')]];
 const days=tripDays(t);const period=t.wash==='ja'?(days&&Number.isInteger(Number(t.interval))&&Number(t.interval)>0?Math.min(days,Number(t.interval)):null):days;
 return specs.flatMap(([key,label,unit,recommended])=>['Ikzelf',...(t.partner&&t.partnerClothes==='details'?['Partner']:[]),...(t.extraPeople||[]).filter(p=>p.active!==false&&p.clothing==='details').map(p=>p.id)].map(owner=>{let qty=null;if(period&&t.wash!=='onbekend'){qty=['socks','underwear'].includes(key)?Math.max(1,Math.ceil(period/(t.clothingRules?.dailyDivisor||2))):['shirts','polos','trousers','sweater','shirts-light','shorts'].includes(key)?Math.max(1,Math.ceil(period/(t.clothingRules?.otherDivisor||4))):1}return {key:owner==='Partner'?'partner:'+key:owner==='Ikzelf'?key:owner+':'+key,label,unit,recommended,qty,owner,reason:'Aanpasbare suggestie op basis van reisduur, wassen, klimaat en activiteiten; geen persoonlijke norm.'}}))
}
function move(arr,id,delta){const i=arr.findIndex(x=>x.id===id),j=i+delta;if(i>=0&&j>=0&&j<arr.length)[arr[i],arr[j]]=[arr[j],arr[i]]}
function arrows(action,id,idx,len){return btn('↑',action,'subtle','data-id="'+esc(id)+'" data-delta="-1" aria-label="Omhoog" '+(idx===0?'disabled':''))+btn('↓',action,'subtle','data-id="'+esc(id)+'" data-delta="1" aria-label="Omlaag" '+(idx===len-1?'disabled':''))}
function links(t){return [['trip','Algemeen reisdocument'],...t.legs.map(x=>['leg:'+x.id,'Vervoer · '+(x.name||x.type)]),...t.stays.map(x=>['stay:'+x.id,'Verblijf · '+(x.name||x.type)]),...t.activities.map(x=>['activity:'+x.id,'Activiteit · '+x.title]),...t.records.filter(x=>x.kind==='task'&&!x.retired).map(x=>['task:'+x.id,'Taak · '+x.label])]}
function docLinkKeys(d){return [...new Set([d.link||'trip',...(Array.isArray(d.additionalLinks)?d.additionalLinks:[])].filter(Boolean))]}
function hasDocLink(d,key){return docLinkKeys(d).includes(key)}
function linkName(t,d){const options=new Map(links(t));return docLinkKeys(d).map(key=>options.get(key)||(key===d.link&&d.context)||'Verwijderde koppeling – opnieuw koppelen').join(' · ')}
function setDocLinks(t,d,keys){const chosen=[...new Set(keys.filter(k=>links(t).some(x=>x[0]===k)||docLinkKeys(d).includes(k)))];const all=chosen.length?chosen:['trip'];const cat=docCategory(d);d.link=all.includes(d.link)?d.link:all[0];d.additionalLinks=all.filter(k=>k!==d.link);if(!docCategories.includes(d.category))d.category=cat}
function multiLinkModal(d){if(!d)return;const t=trip(),choices=links(t);for(const k of docLinkKeys(d))if(!choices.some(x=>x[0]===k))choices.push([k,'Oude koppeling (niet meer in planning)']);openModal('Koppelingen · '+d.title,modalForm('<div class="field full-row"><small>Vink alle onderdelen aan waar je ditzelfde document wilt kunnen openen. Het bestand wordt maar één keer opgeslagen.</small><div class="multi-links">'+choices.map(([k,label])=>'<label class="link-choice"><input type="checkbox" name="doclink" value="'+esc(k)+'" '+(hasDocLink(d,k)?'checked':'')+'> <span>'+esc(label)+'</span></label>').join('')+'</div></div>'),fd=>{setDocLinks(t,d,fd.getAll?fd.getAll('doclink'):Array.from(fd).filter(x=>x[0]==='doclink').map(x=>x[1]));change();closeModal();render();toast('Documentkoppelingen bewaard')})}
function existingDocModal(key){const t=trip(),available=t.docs.filter(d=>!hasDocLink(d,key));if(!available.length){openModal('Bestaand document koppelen','<p>Er zijn geen andere documenten om te koppelen.</p>'+btn('Sluiten','close','subtle'));return}openModal('Bestaand document koppelen',modalForm('<div class="field full-row"><small>Kies een eerder toegevoegd document of toegangspas. Er wordt geen kopie gemaakt.</small><div class="multi-links">'+available.map(d=>'<label class="link-choice"><input type="checkbox" name="docid" value="'+esc(d.id)+'"> <span>'+esc(d.title)+'<small>'+esc(docCategory(d))+'</small></span></label>').join('')+'</div></div>','Koppelen'),fd=>{const ids=fd.getAll?fd.getAll('docid'):Array.from(fd).filter(x=>x[0]==='docid').map(x=>x[1]);for(const d of t.docs.filter(x=>ids.includes(x.id)))setDocLinks(t,d,[...docLinkKeys(d),key]);change();closeModal();render()})}
function existingDocButton(key){return key==='trip'?'':btn('Bestaand document koppelen','link-existing-doc','subtle','data-link="'+esc(key)+'"')}

function attachmentCount(t,key){const ds=t.docs.filter(d=>hasDocLink(d,key)).length,ns=t.notes.filter(n=>n.link===key).length;return [ds?ds+' document'+(ds===1?'':'en'):'',ns?ns+' notitie'+(ns===1?'':'s'):''].filter(Boolean).join(' · ')}

function documentTile(t,d,note=false,showContext=true){
 const type=d.purpose|| (note?(d.webKind?rm215LinkLabel(d.webKind):'Notitie'):d.type||'Bestand'),ico=note?(d.webKind?'link':'note'):d.type==='Verwijzing'?'link':/PNG|JPEG|JPG|image/i.test(type)?'image':'file';
 const context=showContext?linkName(t,d):'',meta=[context,d.owner?ownerName(t,d.owner):''].filter(Boolean).join(' · ');
 const full=[d.title,type,meta,d.fileName&&d.fileName!==d.title?d.fileName:''].filter(Boolean).join(' · ');
 return '<button type="button" class="document-tile '+(note?'note-tile':'file-tile')+'" data-action="'+(note?'view-note':'view-doc')+'" data-id="'+esc(d.id)+'" title="'+esc(full)+'" aria-label="'+esc(full)+'">'+iconTile(ico)+'<span class="document-copy"><span class="doc-type">'+esc(type)+'</span><strong>'+esc(d.title)+'</strong>'+(meta?'<small>'+esc(meta)+'</small>':'')+'</span>'+icon('chevron')+'</button>';
}
function attachmentTiles(t,key){const ds=t.docs.filter(d=>hasDocLink(d,key)),ns=t.notes.filter(n=>n.link===key);return ds.length||ns.length?'<div class="document-tiles">'+ds.map(d=>documentTile(t,d,false,false)).join('')+ns.map(n=>documentTile(t,n,true,false)).join('')+'</div>':''}
function linkDocs(t,key){return '<div class="attachment-links attachment-area">'+attachmentTiles(t,key)+mobileFold(t,'attach:'+key,'Document / notitie toevoegen','', '<div class="attachment-actions">'+btn('+ Document / notitie','add-doc-linked','subtle','data-link="'+esc(key)+'"')+existingDocButton(key)+'</div>','attachment-add')+'</div>'}

function linkDate(t,key){const [kind,id]=String(key||'').split(':');if(kind==='leg')return t.legs.find(x=>x.id===id)?.start||'';if(kind==='stay')return t.stays.find(x=>x.id===id)?.start||'';if(kind==='activity')return t.activities.find(x=>x.id===id)?.date||'';if(kind==='task')return t.records.find(x=>x.id===id)?.due||'';return ''}
function catalog(t){
 const normal=proposal(t),suggested=new Set(normal.map(x=>x.key)),map=new Map(normal.map(x=>[x.key,x]));
 // The catalog contains existing records plus alternatives from the currently available modules.
 const all={...t,base:true,cp:true,home:true,international:true,cash:true,sos:true,clothing:true,clothesSelected:{...t.clothesSelected}};
 for(const c of clothes(all))all.clothesSelected[c.key]=true;
 for(const dog of ['opvang','mee','thuis','onbekend'])for(const x of proposal({...all,dog})){if(!map.has(x.key))map.set(x.key,x)}
 for(const x of t.records)if(!map.has(x.key||x.id))map.set(x.key||x.id,x);
 return [...map.entries()].map(([key,p])=>{const r=t.records.find(x=>(x.key||x.id)===key);return {key,p,r,active:!!r&&!r.retired,suggested:suggested.has(key)}})
}
function selectRecord(t,key,checked){
 const entry=catalog(t).find(x=>x.key===key);if(!entry)return;
 let {r,p,suggested}=entry;
 if(checked){
   t.suppressed=t.suppressed.filter(x=>x!==key);
   if(r){r.retired=false;r.flowAutoRetired=false;if(p.occasionItemId)r.occasionItemId=p.occasionItemId;if(!suggested&&!r.manual)r.manualSelected=true}
   else{r={...p,id:uid(),manual:false,manualSelected:!suggested,done:false,retired:false,override:false};t.records.push(r)}
   if(r.parentKey){const parent=catalog(t).find(x=>x.key===r.parentKey);if(parent&&!parent.active)selectRecord(t,parent.key,true)}
   if(r.kind==='item'&&clothes(t).some(c=>c.key===key))t.clothesSelected[key]=true;
 }else if(r){
   r.retired=true;r.manualSelected=false;if(r.key&&!t.suppressed.includes(r.key))t.suppressed.push(r.key);
   for(const c of children(t,r))selectRecord(t,c.key||c.id,false);
 }
 for(const x of t.records.filter(x=>x.kind==='task'&&!x.retired)){const cs=children(t,x);if(cs.length)x.done=cs.every(c=>c.done)}
}
function pouchBag(t,r){return t.pouchBags[r.pouch]||''}
function effectiveBag(t,r){return pouchBag(t,r)||r.bag||'Niet toegewezen'}
function deleteContainer(t,kind,name,replacement='Niet toegewezen'){
 const is=kind==='pouch',arr=is?t.pouchNames:t.bags;if(!arr.includes(name)||replacement===name||replacement!=='Niet toegewezen'&&!arr.includes(replacement))return false;
 if(is){for(const r of t.records)if(r.pouch===name){const before=effectiveBag(t,r);r.pouch=replacement;r.bag=before}delete t.pouchBags[name];t.pouchAliases=t.pouchAliases||{};for(const k of Object.keys(t.pouchAliases))if(t.pouchAliases[k]===name)t.pouchAliases[k]=replacement;t.pouchAliases[name]=replacement}
 else{for(const r of t.records)if(effectiveBag(t,r)===name||r.bag===name)r.bag=replacement;for(const k of Object.keys(t.pouchBags))if(t.pouchBags[k]===name){if(replacement==='Niet toegewezen')delete t.pouchBags[k];else t.pouchBags[k]=replacement}}
 arr.splice(arr.indexOf(name),1);return true
}
function pendingSuggestions(t,kind){return catalog(t).filter(x=>x.p.kind===kind&&x.suggested&&!x.active&&!t.suppressed.includes(x.key))}
function suggestionsPanel(t,kind){const n=pendingSuggestions(t,kind).length;return '<div class="suggestion-strip compact-suggestions">'+(n?'<strong>'+n+' '+(kind==='task'?'taak':'Item-')+'suggestie'+(n===1?'':'s')+'</strong>'+btn('Suggesties beoordelen','accept-kind','button','data-kind="'+kind+'"'):'')+((page==='selection'||page==='task-selection')?(n?'':'<small>Geen nieuwe suggesties.</small>'):btn(kind==='task'?'Taken kiezen':'Items kiezen',kind==='task'?'task-selection':'selection','subtle'))+'</div>'}
function checklistSuggestions(t,kind){const n=pendingSuggestions(t,kind).length;return n?'<div class="suggestion-strip compact-suggestions"><strong>'+n+' '+(kind==='task'?'taak':'Item-')+'suggestie'+(n===1?'':'s')+'</strong>'+btn('Bekijken','accept-kind','subtle','data-kind="'+kind+'"')+'</div>':''}
function reviewSuggestions(t,kind){
 const rows=pendingSuggestions(t,kind),item=kind==='item';
 if(!rows.length){toast('Geen nieuwe suggesties');return}
 const body='<div class="field full-row"><p>Kies wat je wilt meenemen of regelen. Details kun je later aanpassen.</p>'+btn('Alle voorstellen selecteren','suggest-all','subtle','type="button"')+btn('Alles deselecteren','suggest-none','subtle','type="button"')+'<p id="review-selection-count" aria-live="polite">0 gekozen</p></div>'+rows.map(({p,r},i)=>{const v=r||p,k='s'+i+'-';return '<section class="review-card full-row review-compact"><div class="review-choice"><label class="option review-check"><input type="checkbox" data-review-choice="'+esc(k+'choice')+'"><span><strong>'+esc(v.label)+'</strong><small>'+esc(ownerName(t,v.owner))+'</small></span></label></div><details><summary>Details / niet meer voorstellen</summary><small>'+esc(p.reason||'Suggestie bij deze reis')+(v.parentKey?' · Bij toevoegen wordt een ontbrekende hoofdtaak ook toegevoegd.':'')+'</small><div class="form-grid">'+modalSelect(k+'choice','Keuze',['Overslaan','Toevoegen','Niet meer voorstellen'],'Overslaan')+personSelect(t,k+'owner','Voor wie?',v.owner||'Samen',true,true)+(item?modalField(k+'qty','Aantal (leeg = onbekend)',v.qty??'','number','min="0" max="999" step="1"')+modalSelect(k+'unit','Eenheid',['stuk','paar','set','lijst',''],v.unit??'')+modalSelect(k+'cat','Categorie',categories,v.cat||'Overig')+modalSelect(k+'pouch','Pouch',['Niet toegewezen',...t.pouchNames],v.pouch||'Niet toegewezen')+modalSelect(k+'bag','Bagage',['Niet toegewezen',...t.bags],v.bag||'Niet toegewezen')+'<small>Een aan bagage gekoppelde pouch bepaalt waar het voorwerp terechtkomt.</small>':modalSelect(k+'phase','Fase',phases,v.phase||'Ruim voor vertrek')+modalField(k+'due','Deadline',v.due||'','date')+modalField(k+'dueTime','Tijd',v.dueTime||'','time')+modalSelect(k+'taskStatus','Bevestiging',['Niet nodig','Nog regelen','Bevestigd'],v.taskStatus||'Niet nodig'))+'</div></details></section>'}).join('');
 openModal(item?'Item-suggesties beoordelen':'Taaksuggesties beoordelen',modalForm(body,'Keuzes bevestigen').replace('id="modal-form"','id="modal-form" class="review-form"'),fd=>{
  const choices=rows.map(({key},i)=>{const k='s'+i+'-',get=n=>fd.get(k+n);return {key,choice:get('choice'),values:item?{owner:get('owner'),qty:get('qty')===''?null:Number(get('qty')),unit:get('unit'),cat:get('cat'),pouch:get('pouch'),bag:get('bag')}:{owner:get('owner'),phase:get('phase'),due:get('due'),dueTime:get('dueTime'),taskStatus:get('taskStatus')}}});
  if(choices.some(x=>x.choice==='Toevoegen'&&item&&x.values.qty!==null&&(!Number.isInteger(x.values.qty)||x.values.qty<0||x.values.qty>999))){toast('Controleer de aantallen');return}
  const added=[],previouslyActive=new Set(t.records.filter(r=>!r.retired).map(r=>r.id));
  for(const x of choices){
   if(x.choice==='Toevoegen'){selectRecord(t,x.key,true);const r=t.records.find(r=>(r.key||r.id)===x.key);if(r){Object.assign(r,x.values,{override:true,edited:true});if(item&&Object.hasOwn(t.clothesQty,r.key))delete t.clothesQty[r.key];added.push(r)}}
   else if(x.choice==='Niet meer voorstellen'&&!choices.some(y=>y.choice==='Toevoegen'&&rows.find(z=>z.key===y.key)?.p.parentKey===x.key)&&!t.suppressed.includes(x.key))t.suppressed.push(x.key)
  }
  for(const r of t.records)if(r.kind===kind&&!r.retired&&!previouslyActive.has(r.id)&&!added.includes(r))added.push(r);
  change();closeModal();
  if(item){group='cat';filter='active';search='';}
  else{taskFilter='open';taskPhase='Alle fasen';taskOwner='all'}
  showPage(item?'pack':'tasks');
  if(item){packOpen.clear();added.forEach(r=>packOpen.add('cat:'+r.cat))}
  else added.forEach(r=>mobileFolds.set(JSON.stringify([t.id,'tasks','tasks:'+r.phase]),true));
  render();
  if(added.length&&item)toast(added.length+' Items toegevoegd. Details kun je in de paklijst bewerken.');
  else if(added.length)openModal('Toegevoegd aan '+(item?'paklijst':'voorbereidingen'),'<div class="review-result">'+added.map(r=>'<div class="list-row"><div class="grow"><strong>'+esc(r.label)+'</strong><small>'+esc(item?[r.cat,ownerName(t,r.owner),r.qty==null?'Aantal onbekend':r.qty+' '+r.unit,r.pouch!=='Niet toegewezen'?r.pouch:'',effectiveBag(t,r)].filter(Boolean).join(' · '):[r.phase,ownerName(t,r.owner),r.due].filter(Boolean).join(' · '))+'</small></div>'+btn('Bewerk','edit-record','subtle','data-id="'+esc(r.id)+'"')+'</div>').join('')+'</div><div class="dialog-actions">'+btn(item?'Naar paklijst':'Naar taken','close','button')+'</div>');
  else toast('Keuzes bewaard; niets toegevoegd')
 })
}
function rmReviewUpdate(){const choices=[...document.querySelectorAll('#modal-form select[name$="-choice"]')],checks=[...document.querySelectorAll('#modal-form input[data-review-choice]')];for(const c of checks)c.checked=choices.find(x=>x.name===c.dataset.reviewChoice)?.value==='Toevoegen';const status=$('#review-selection-count');if(status)status.textContent=choices.filter(x=>x.value==='Toevoegen').length+' gekozen'}
function taskSelection(t){return selection(t,'task')}
function selection(t,kind='item'){
 const entries=catalog(t).filter(x=>x.p.kind===kind),groups=new Map();
 for(const x of entries){const v=x.r||x.p;const k=kind==='task'?v.phase||'Ruim voor vertrek':v.cat||'Overig';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(x)}
 const task=kind==='task';
 return header(task?'Taken kiezen':'Items kiezen',task?'Selecteer wat je wilt regelen. Afvinken als afgerond doe je bij Taken.':'Selecteer wat je wilt meenemen. Afvinken als ingepakt doe je in Paklijst.',btn(task?'Naar voorbereidingen':'Naar paklijst',task?'tasks':'pack','subtle')+btn(task?'+ Taak':'+ Items',task?'add-task':'add-item','button'))+suggestionsPanel(t,kind)+'<div class="section-gap">'+[...groups].map(([name,rows])=>'<details class="card select-section" data-category="'+esc(kind+':'+name)+'" '+(selectionOpen.has(kind+':'+name)?'open':'')+'><summary><strong>'+esc(name)+'</strong><span>'+rows.filter(x=>x.active).length+' geselecteerd / '+rows.length+'</span></summary>'+rows.map(x=>{const v=x.r||x.p;return '<div class="select-row"><label><input type="checkbox" class="check" data-select-key="'+esc(x.key)+'" '+(x.active?'checked':'')+'><span>'+esc(v.label)+'<small>'+esc(ownerName(t,v.owner))+' · '+(x.suggested?'Suggestie bij deze reis':v.manual?'Handmatig':x.active?'Zelf geselecteerd / geen huidige suggestie':'Beschikbaar')+(v.parentKey?' · Subtaak':'')+'</small></span></label>'+(kind==='item'?'<input type="number" min="0" max="999" data-select-qty="'+esc(x.key)+'" value="'+esc(v.qty??'')+'" placeholder="–" aria-label="Aantal '+esc(v.label)+'" '+(!x.active?'disabled':'')+'>':'')+(x.r?btn('Bewerk','edit-record','subtle','data-id="'+esc(x.r.id)+'"'):'')+'</div>'}).join('')+'</details>').join('')+'</div>'
}
// Each source has stable identity, so each event opens the same booking and attachments.
function nextDate(d){if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return '';const dt=new Date(d+'T00:00:00Z');if(!Number.isFinite(+dt))return '';dt.setUTCDate(dt.getUTCDate()+1);return dt.toISOString().slice(0,10)}
function earliestEnd(start,isStay){return start?(isStay?nextDate(start):start):''}
function suggestedEnd(start,end,isStay){const min=earliestEnd(start,isStay);return min&&(!end||end<min)?min:end||''}
function flexibleActivities(t,date){return t.activities.filter(a=>a.date===date&&!a.time)}
function moveFlexibleActivity(t,id,delta){const a=t.activities.find(x=>x.id===id);if(!a||a.time||!a.date)return false;const peers=flexibleActivities(t,a.date),other=peers[peers.indexOf(a)+delta];if(!other)return false;const j=t.activities.indexOf(a),k=t.activities.indexOf(other);[t.activities[j],t.activities[k]]=[t.activities[k],t.activities[j]];return true}
function bookingFields(v){return modalField('bookedVia','Geboekt via / aanbieder',v.bookedVia||'')+modalField('bookingPhone','Telefoon boekingscontact',v.bookingPhone||'','tel')+modalField('directPhone','Telefoon hotel / vervoerder / locatie (optioneel)',v.directPhone||'','tel')}
function bookingContact(x){return x.bookedVia||x.bookingPhone||x.directPhone?'<div class="booking-contact"><p><strong>Geboekt via:</strong> '+esc(x.bookedVia||'Niet ingevuld')+(x.bookingPhone?' · '+phoneLink(x.bookingPhone):'')+'</p>'+(x.directPhone?'<p><strong>Direct contact:</strong> '+phoneLink(x.directPhone)+'</p>':'')+'</div>':''}
const routeModes=['Niet bepaald','Auto','Lopen','Fiets','Openbaar vervoer','Anders'];
function mapDirections(from,to,mode,via=[]){const m={'Auto':'driving','Lopen':'walking','Fiets':'bicycling','Openbaar vervoer':'transit'}[mode];if(!from?.trim()||!to?.trim()||!m)return '';if(via.length>3||via.some(x=>!String(x).trim()))return '';const url='https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(from)+'&destination='+encodeURIComponent(to)+'&travelmode='+m+(via.length?'&waypoints='+encodeURIComponent(via.join('|')):'');return url.length<=2048?url:''}
function mapParking(where){return where?.trim()?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('parking near '+where):''}
function externalMap(url,label){return url?'<a class="subtle map-link" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>':''}
function durationLabel(v){if(v===''||v==null)return '';const n=Number(v);if(!Number.isFinite(n)||n<0)return '';return ((n>=60?Math.floor(n/60)+' u ':'')+(n%60||n===0?n%60+' min':'')).trim()}
function eventIdentity(e){return e.key+':'+e.stage}
function eventLocation(e){if(e.kind==='leg')return e.stage==='departure'?[e.fromPlace,e.fromAddress].filter(Boolean).join(', '):[e.toPlace,e.toAddress].filter(Boolean).join(', ');return e.address||''}
function routePair(a,b){return a&&b&&a.key!==b.key}
function routePairId(a,b){return eventIdentity(a)+'|'+eventIdentity(b)}
function routeFor(t,d,a,b){return t.routeSegments.find(x=>x.date===d&&x.fromEvent===eventIdentity(a)&&x.toEvent===eventIdentity(b))}
function routeGap(x,a,b){
 if(!x?.sameZone||x.minutes===''||x.minutes==null||!Number.isInteger(Number(x.minutes))||Number(x.minutes)<0||!Number.isInteger(Number(x.buffer??0))||Number(x.buffer??0)<0||x.needsReview)return null;
 if(a?.kind==='activity'&&(!a.time||!a.endTime||a.endTime<a.time))return null;
 if(!a?.date||a.date!==b?.date||!eventLocation(a)||!eventLocation(b)||x.from!==eventLocation(a)||x.to!==eventLocation(b))return null;
 const end=a.kind==='activity'?a.endTime:['arrival','checkout'].includes(a.stage)?a.time:'';
 const stamp=v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v||'')?Number(v.slice(0,2))*60+Number(v.slice(3)):null;
 const f=stamp(end),to=stamp(b.time);return f===null||to===null?null:to-f-Number(x.minutes)-Number(x.buffer??0);
}
function routeGapLabel(x,a,b){const gap=routeGap(x,a,b);return gap===null?'':gap<0?'<small class="route-alert">Volgens ingevoerde tijden en buffer: '+esc(-gap)+' min tekort.</small>':'<small>Volgens ingevoerde tijden en buffer: '+esc(gap)+' min over.</small>'}
function flexibleMapLinks(rows){
 const points=rows.filter(e=>e.kind==='activity'&&!e.time).map(eventLocation);if(points.length<2)return '';
 if(points.some(p=>!p.trim()))return '<small>Vul alle locaties in om de vrije route te tonen.</small>';
 const groups=[];for(let i=0;i<points.length-1;i+=4)groups.push(points.slice(i,i+5));
 return '<details class="day-map"><summary>Kaart vrije bezoekvolgorde</summary><small>Opent de gekozen locaties in je huidige volgorde. Vaste afspraken vallen buiten deze route; Google Maps ontvangt de adressen alleen bij openen.</small>'+groups.map((g,i)=>'<div class="toolbar">'+externalMap(mapDirections(g[0],g.at(-1),'Auto',g.slice(1,-1)),'Auto'+(groups.length>1?' · deel '+(i+1):''))+externalMap(mapDirections(g[0],g.at(-1),'Lopen',g.slice(1,-1)),'Lopen'+(groups.length>1?' · deel '+(i+1):''))+'</div>').join('')+'</details>'
}
function routeRow(t,d,a,b){if(!routePair(a,b))return '';const x=routeFor(t,d,a,b);return '<div class="travel-connector'+(x?'':' route-unfilled')+'"><div class="grow">'+(x?'<strong>'+icon(typeIcon(x.mode))+' '+esc([x.mode!=='Niet bepaald'?x.mode:'',durationLabel(x.minutes),x.km!==''&&x.km!=null?x.km+' km':''].filter(Boolean).join(' · ')||'Reistijd nog onbekend')+'</strong><small>'+esc(x.from||'Vertrek onbekend')+' – '+esc(x.to||'Aankomst onbekend')+' · '+esc(x.source||'Handmatig ingevoerd')+(x.measured?' ('+esc(formatDate(x.measured))+')':'')+(Number(x.buffer)>0?' · buffer '+esc(durationLabel(x.buffer)):'')+'</small>'+routeGapLabel(x,a,b)+(x.needsReview?'<small class="route-alert">Adres of vervoer gewijzigd; bevestig de reistijd opnieuw.</small>':'')+((eventLocation(a)&&x.from!==eventLocation(a)||eventLocation(b)&&x.to!==eventLocation(b))?'<small>Controleer adressen bij gewijzigde planning.</small>':'')+(x.note?'<small>'+esc(x.note)+'</small>':''):'<small>Reistijd tussen deze locaties</small>')+'</div>'+(x?externalMap(mapDirections(x.from,x.to,x.mode),'Google Maps')+btn('Bewerk','edit-route','subtle','data-id="'+esc(x.id)+'"'):btn('+ Reistijd','add-route','link-button','data-date="'+esc(d)+'" data-from="'+esc(eventIdentity(a))+'" data-to="'+esc(eventIdentity(b))+'"'))+'</div>'}
function renderJourneyRows(t,rows,d,used){return rows.map((e,i)=>{const a=rows[i-1];if(routePair(a,e)){used.add(routePairId(a,e));return routeRow(t,d,a,e)+eventCard(t,e)}return eventCard(t,e)}).join('')}
function routeModal(x=null,date='',fromId='',toId=''){
 const t=trip(),es=itineraryEvents(t),a=es.find(e=>eventIdentity(e)===fromId),b=es.find(e=>eventIdentity(e)===toId);
 const from=x?.from??(a?eventLocation(a):''),to=x?.to??(b?eventLocation(b):'');
 openModal(x?'Reistijd aanpassen':'Reistijd tussen locaties',modalForm('<div class="field full-row"><small>Vertrek- en eindpunt worden overgenomen uit de planning als ze bekend zijn. Kies een vervoerwijze om Google Maps te openen; neem de reistijd zelf over. In Dag indelen bepaal je de volgorde en worden alleen schattingen herberekend.</small></div>'+modalField('from','Van (adres of plaats)',from)+modalField('to','Naar (adres of plaats)',to)+modalSelect('mode','Vervoerwijze',routeModes,x?.mode||'Niet bepaald')+modalField('minutes','Reistijd in minuten (optioneel)',x?.minutes??'','number','min="0" step="1"')+modalField('km','Afstand in km (optioneel)',x?.km??'','number','min="0" step="any"')+modalSelect('source','Herkomst van de reistijd',['Eigen schatting','Overgenomen uit Google Maps','Geoapify (schatting)','Boekingsinformatie','Niet vastgesteld'],x?.source||'Niet vastgesteld')+modalField('measured','Datum van schatting (optioneel)',x?.measured||'','date')+modalField('buffer','Extra buffer in minuten',x?.buffer??'','number','min="0" step="1"')+modalSelect('sameZone','Beide tijdstippen in dezelfde tijdzone?',['Niet bevestigd','Ja'],x?.sameZone?'Ja':'Niet bevestigd')+modalSelect('confirmEstimate','Reistijd opnieuw gecontroleerd?',['Nee','Ja'],'Nee')+modalField('note','Bijzonderheden',x?.note||'')+'<div class="field full-row">'+btn('Bekijk route & reistijd in Google Maps','maps-route','subtle','type="button"')+'<small>Alleen bij openen worden de ingevulde locaties aan Google Maps doorgegeven. Internet nodig.</small></div>'+(x?btn('Verwijder reistijd','remove-route','danger','type="button" data-id="'+esc(x.id)+'"'):'')),fd=>{const o=Object.fromEntries(fd);if(o.minutes!==''&&(!Number.isInteger(Number(o.minutes))||Number(o.minutes)<0)||o.km!==''&&(!Number.isFinite(Number(o.km))||Number(o.km)<0)){toast('Vul geldige reistijd en afstand in');return}if(o.buffer!=null&&o.buffer!==''&&(!Number.isInteger(Number(o.buffer))||Number(o.buffer)<0)){toast('Vul geldige buffer in');return}o.buffer=o.buffer==null||o.buffer===''?0:Number(o.buffer);o.sameZone=o.sameZone==='Ja';const changed=x&&['from','to','mode'].some(k=>x[k]!==o[k]);o.needsReview=o.confirmEstimate!=='Ja'&&!!(changed||x?.needsReview);delete o.confirmEstimate;if(x)Object.assign(x,o);else t.routeSegments.push({...o,id:uid(),date,fromEvent:fromId,toEvent:toId});change();closeModal();render();if(!(x?.fromEvent||fromId)||t.dayPlans?.[x?.date||date])dayPlanModal(t,x?.date||date)})
}
function orphanRoutes(t,d,used){const rows=t.routeSegments.filter(x=>x.date===d&&!used.has(x.fromEvent+'|'+x.toEvent));return rows.length?'<div class="day-context"><h3>Routes nog in te delen</h3><small>Kies Dag indelen om deze route vóór of na een activiteit te plaatsen.</small>'+rows.map(x=>'<div class="list-row"><div class="grow"><strong>'+esc(x.from||'Onbekend')+' – '+esc(x.to||'Onbekend')+'</strong><small style="display:block">'+esc([x.mode,durationLabel(x.minutes)].filter(Boolean).join(' · '))+'</small></div>'+btn('Bewerk','edit-route','subtle','data-id="'+esc(x.id)+'"')+'</div>').join('')+'</div>':''}
function itineraryEvents(t){
 const events=[];
 const add=(date,time,kind,id,title,detail,extra={})=>events.push({date:date||'',time:time||'',kind,id,key:kind+':'+id,title,detail,...extra});
 for(const l of t.legs){
   const route=[l.from,l.to].filter(Boolean).join(' – '),ref=l.ref||'',base={bookedVia:l.bookedVia,bookingPhone:l.bookingPhone,directPhone:l.directPhone,ref,info:l.info||'',status:l.status||'',route,fromPlace:l.from||'',toPlace:l.to||'',fromAddress:l.fromAddress||'',toAddress:l.toAddress||'',carrier:l.carrier||'',start:l.start||'',end:l.end||'',departure:l.time||'',arrival:l.arrival||''};
   add(l.start,l.time,'leg',l.id,'Vertrek · '+(l.name||l.type),l.type,{...base,stage:'departure',durationMinutes:l.durationMinutes,distance:l.distance!==''&&l.distance!=null?l.distance:null});
   add(l.end,l.arrival,'leg',l.id,'Aankomst · '+(l.name||l.type),l.type,{...base,stage:'arrival'});
 }
 for(const s of t.stays){
   const base={bookedVia:s.bookedVia,bookingPhone:s.bookingPhone,directPhone:s.directPhone,address:s.address||s.place||'',ref:s.ref||'',info:s.info||'',status:s.status||'',start:s.start||'',end:s.end||'',nights:nights(s),plannedCheckin:s.checkin||'',plannedCheckout:s.checkout||'',checkinFrom:s.checkinFrom||'',checkoutBy:s.checkoutBy||''};
   add(s.start,s.checkin,'stay',s.id,'Aankomst / inchecken · '+(s.name||s.type),s.type,{...base,stage:'checkin'});
   add(s.end,s.checkout,'stay',s.id,'Uitchecken · '+(s.name||s.type),s.type,{...base,stage:'checkout'});
 }
 for(const a of t.activities.filter(a=>a.discoveryStage!=='discarded'))add(a.date,a.time,'activity',a.id,a.title,a.type||'Activiteit',{bookedVia:a.bookedVia,bookingPhone:a.bookingPhone,directPhone:a.directPhone,address:a.address||a.place||'',ref:a.ref||'',info:a.info||'',endTime:a.endTime||'',status:a.status||'',stage:'activity'});
 return events.sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||(a.time||'99').localeCompare(b.time||'99'));
}
function itineraryDates(t,events){
 const ds=new Set([...events.map(e=>e.date),...t.routeSegments.map(e=>e.date)].filter(Boolean));let truncated=false;
 if(t.start&&t.end&&t.end>=t.start){let d=new Date(t.start+'T00:00:00Z'),end=new Date(t.end+'T00:00:00Z'),n=0;while(d<=end&&n<366){ds.add(d.toISOString().slice(0,10));d.setUTCDate(d.getUTCDate()+1);n++}truncated=d<=end}
 return {dates:[...ds].sort(),truncated}
}
function linkedInfoInline(t,key){return linkDocs(t,key)}

function isCompactMobile(){return typeof window!=='undefined'&&typeof window.matchMedia==='function'&&window.matchMedia('(max-width: 780px)').matches}
function mobileFoldAttrs(t,key,defaultOpen=false){
 const id=JSON.stringify([t.id,page,key]);const open=key.startsWith('docs:')&&key!=='docs:filters'&&key!=='docs:add-category'&&infoQuery?true:mobileFolds.has(id)?mobileFolds.get(id):(key.startsWith('day:')&&!!defaultOpen);
 return 'data-mobile-fold="'+esc(id)+'" '+(open?'open':'');
}
function groupTone(name,kind='category'){
 const colors={Documenten:'blue',Elektronica:'violet',Toiletartikelen:'teal',Schoenen:'ochre',Onderweg:'blue',Gezondheid:'green',Kleding:'plum',Honden:'ochre',Verblijf:'violet',Overig:'slate','Hotels en accommodaties':'violet','Vervoer':'blue','Evenementen en activiteiten':'plum','Officiële reisdocumenten':'blue','Abonnementen & toegangspassen':'teal','Reisverzekering':'green',Notities:'ochre','Ruim voor vertrek':'blue','Enkele weken voor vertrek':'violet','Kort voor vertrek':'ochre','Vertrekdag':'teal','Thuiskomst':'slate',Samen:'teal',Ikzelf:'blue',Partner:'violet'};
 if(kind==='phase'&&name==='Onderweg')return 'tone-green';
 return 'tone-'+(colors[name]||'slate');
}
function mobileFold(t,key,title,meta,body,cls='',defaultOpen=false){
 const symbol=cls==='filter-fold'?'filter':cls==='attachment-add'||cls==='mobile-add-menu'?'plus':cls==='doc-group'?(title==='Notities'?'note':categoryIcon(title)):cls.startsWith('compact-options')?'more':cls==='home-fold'?(key==='overview:tasks'||key.startsWith('today:tasks:')?'check':key==='quick-docs'?'folder':'route'):'';
 return '<details class="mobile-fold '+cls+((cls==='doc-group'||cls==='mobile-phase')?' group-tone '+groupTone(title,cls==='mobile-phase'?'phase':'category'):'')+'" '+mobileFoldAttrs(t,key,defaultOpen)+'><summary>'+(symbol?iconTile(symbol):'')+'<span class="fold-copy"><strong>'+esc(title)+'</strong>'+(meta?'<small>'+esc(meta)+'</small>':'')+'</span><span class="fold-chevron" aria-hidden="true">⌄</span></summary><div class="fold-body">'+body+'</div></details>';
}
function eventCard(t,e){return rm215EventCard(t,e)}
// A saved ordering is separate from bookings. Calculations are local estimates, never booking edits.
function clockMinutes(v){return /^([01]\d|2[0-3]):[0-5]\d$/.test(v||'')?Number(v.slice(0,2))*60+Number(v.slice(3)):null}
function minuteClock(n){return Number.isInteger(n)&&n>=0&&n<1440?String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0'):''}
function planDuration(v){return v!==''&&v!=null&&Number.isInteger(Number(v))&&Number(v)>=0?Number(v):null}
function dayPlanItems(t,d,plan){
 const es=itineraryEvents(t).filter(e=>e.date===d),rs=t.routeSegments.filter(r=>r.date===d);
 const entries=es.map(e=>{const a=e.kind==='activity'?t.activities.find(a=>a.id===e.id):null,flex=!!a&&(a.timeMode==='flex'&&!(a.status==='Bevestigd'&&e.time)||(!e.time&&a.timeMode!=='fixed'));const start=clockMinutes(e.time),end=clockMinutes(e.endTime);return {id:eventIdentity(e),e,flex,anchor:!flex?start:null,duration:flex?(planDuration(a.durationMinutes)??(start!==null&&end!==null&&end>=start?end-start:null)):null,title:e.title}});
 for(const r of rs){const row={id:'route:'+r.id,r,flex:true,title:(r.from||'Vertrek onbekend')+' – '+(r.to||'Aankomst onbekend'),duration:planDuration(r.minutes)===null?null:planDuration(r.minutes)+(planDuration(r.buffer)??0)};
 const i=entries.findIndex(x=>x.id===r.toEvent);entries.splice(i>=0&&entries[i-1]?.id===r.fromEvent?i:entries.length,0,row)}
 const ids=Array.isArray(plan?.order)?plan.order:[],by=new Map(entries.map(x=>[x.id,x]));
 const out=[...new Set(ids)].map(id=>by.get(id)).filter(Boolean);for(const x of entries)if(!out.includes(x))out.push(x);
 // Changed or added fixed times must not be shown out of chronological order.
 const fixed=out.filter(x=>!x.flex&&x.anchor!==null).sort((a,b)=>a.anchor-b.anchor);let k=0;for(let i=0;i<out.length;i++)if(!out[i].flex&&out[i].anchor!==null)out[i]=fixed[k++]
 return out
}
function calculateDay(t,d,plan){
 const rows=dayPlanItems(t,d,plan),zone=plan?.sameZone===true;let cursor=zone?clockMinutes(plan.start):null;
 for(let i=0;i<rows.length;i++){
  const x=rows[i];x.warning='';x.begin=null;x.end=null;
  if(x.e&&i>0&&rows[i-1].e&&x.e.key!==rows[i-1].e.key){const a=eventLocation(rows[i-1].e),b=eventLocation(x.e);if(!a||!b||a!==b)x.warning='Geen reistijd tussen deze stappen ingevoerd; aansluiting niet vastgesteld.'}
  if(x.r){const a=rows[i-1],b=rows[i+1],r=x.r;const prev=a?.r?a.r.to:a?.e?eventLocation(a.e):'',next=b?.r?b.r.from:b?.e?eventLocation(b.e):'';
   const mismatch=(r.fromEvent&&a?.id!==r.fromEvent)||(r.toEvent&&b?.id!==r.toEvent)||(prev&&r.from&&prev!==r.from)||(next&&r.to&&next!==r.to);
   if(r.needsReview||((r.fromEvent||r.toEvent)&&mismatch)){x.warning='Controleer route en reistijd bij deze volgorde.';x.duration=null}else if(mismatch){x.warning='Aansluiting op vorige of volgende locatie niet bevestigd; voeg zo nodig een tussenroute toe.'}
  }
 }
 for(let i=0;i<rows.length;i++){
  const x=rows[i];
  if(!x.flex){x.begin=x.anchor;const e=x.e,et=clockMinutes(e.endTime);x.end=et!==null&&x.anchor!==null&&et>=x.anchor?et:null;
   if(zone&&cursor!==null&&x.anchor!==null&&cursor>x.anchor)x.warning=(x.warning?x.warning+' ':'')+'Planning overlapt deze vaste tijd met '+(cursor-x.anchor)+' min. Vaste tijd blijft staan.';
   // A departure is not a free moment; an activity without an end has unknown duration.
   cursor=zone?(x.end??(e.stage==='arrival'||e.stage==='checkin'||e.stage==='checkout'?x.anchor:null)):null;continue}
  if(!zone){x.warning=x.warning||'Zelfde tijdzone niet bevestigd; geen berekende tijd.';continue}
  if(cursor===null&&i===0&&clockMinutes(plan.start)===null){
   const next=rows.findIndex(y=>!y.flex);const prefix=next>0?rows.slice(0,next):[];
   if(prefix.length&&prefix.every(y=>y.duration!==null)&&rows[next].anchor!==null){const start=rows[next].anchor-prefix.reduce((n,y)=>n+y.duration,0);if(start>=0){cursor=start;prefix.forEach(y=>y.latest=true)}}
  }
  if(x.duration===null){x.warning=x.warning||'Duur ontbreekt; volgende tijden niet berekend.';cursor=null;continue}
  if(cursor===null){x.warning=x.warning||'Begintijd niet vastgesteld.';continue}
  if(cursor+x.duration>=1440){x.warning='Deze stap past niet binnen dezelfde kalenderdag.';cursor=null;continue}
  x.begin=cursor;x.end=cursor+x.duration;cursor=x.end
 }
 return rows
}
let dayDraft=null;
function readDayDraft(){if(!dayDraft)return false;const v=normalizeClock($('#modal-dayStart')?.value||'');if(v===null){toast('Vul een geldige begintijd in');return false}dayDraft.start=v;dayDraft.sameZone=$('#modal-dayZone')?.value==='Ja';return true}
function moveDayDraft(t,id,delta){if(!readDayDraft()||![-1,1].includes(delta))return;const rows=dayPlanItems(t,dayDraft.date,dayDraft),i=rows.findIndex(x=>x.id===id),j=i+delta;if(i<0||j<0||j>=rows.length||!rows[i].flex)return;[rows[i],rows[j]]=[rows[j],rows[i]];dayDraft.order=rows.map(x=>x.id);dayPlanModal(t,dayDraft.date,dayDraft)}
function dayPlanModal(t,d,draft=null){
 if(!d)return;dayDraft=draft||{date:d,start:t.dayPlans?.[d]?.start||'',sameZone:t.dayPlans?.[d]?.sameZone===true,order:dayPlanItems(t,d,t.dayPlans?.[d]).map(x=>x.id)};
 const rows=calculateDay(t,d,dayDraft);
 const body=modalField('dayStart','Begin dag (optioneel)',dayDraft.start,'time')+modalSelect('dayZone','Alle stappen op deze dag in dezelfde tijdzone?',['Niet bevestigd','Ja'],dayDraft.sameZone?'Ja':'Niet bevestigd')+'<div class="field full-row"><small>Verplaats vrije activiteiten, parkeerplekken en routes. Vast geboekte tijden blijven staan. Zonder begintijd kan een volledig bekende reeks vóór de eerste vaste tijd terugrekenen. Alleen ingevoerde reis- en bezoekduur telt mee; ontbrekende verplaatsingen of wachttijden zitten niet in de schatting.</small>'+btn('Berekening vernieuwen','day-plan-preview','subtle','type="button"')+'</div><div class="full-row plan-list">'+rows.map((x,i)=>'<div class="plan-row" data-plan-row="'+esc(x.id)+'" '+(x.flex?'draggable="true" data-plan-drag="'+esc(x.id)+'"':'')+'><div class="grow"><strong>'+esc(x.title)+'</strong><small>'+esc(planRowLabel(x))+'</small>'+(x.warning?'<small class="route-alert">'+esc(x.warning)+'</small>':'')+'</div><div class="plan-controls">'+(x.flex?arrows('day-plan-move',x.id,i,rows.length).replaceAll('<button ','<button type="button" '):'<span class="fixed-tag">Vast</span>')+'</div></div>').join('')+'</div>';
 openModal('Dag indelen · '+formatDate(d),modalForm(body,'Dagindeling bewaren'),fd=>{
  dayDraft.start=fd.get('dayStart')||'';dayDraft.sameZone=fd.get('dayZone')==='Ja';
  t.dayPlans=t.dayPlans||{};t.dayPlans[d]={start:dayDraft.start,sameZone:dayDraft.sameZone,order:dayPlanItems(t,d,dayDraft).map(x=>x.id)};
  mobileFolds.set(JSON.stringify([t.id,page,'day:'+d]),true);
  change();closeModal();render();toast('Dagindeling bewaard; vaste tijden ongewijzigd')
 })
}
function planRowLabel(x){return [x.begin!==null?(x.latest?'Uiterlijk ':x.flex?'Geschat ':'')+minuteClock(x.begin)+(x.end!==null?' – '+minuteClock(x.end):''):'Tijd niet vastgesteld',x.r?[x.r.mode,durationLabel(x.r.minutes),Number(x.r.buffer)>0?'buffer '+durationLabel(x.r.buffer):''].filter(Boolean).join(' · '):x.flex?durationLabel(x.duration):'Vast moment'].filter(Boolean).join(' · ')}
function plannedDay(t,d){
 const rows=calculateDay(t,d,t.dayPlans[d]);
 return '<div class="planned-day">'+rows.map(x=>x.r?'<details class="plan-route mobile-fold" '+mobileFoldAttrs(t,'saved-route:'+d+':'+x.r.id)+'><summary>'+iconTile(typeIcon(x.r.mode))+'<span class="fold-copy"><strong>'+esc(x.title)+'</strong><small>'+esc(planRowLabel(x))+'</small>'+(x.warning?'<small class="route-alert">'+esc(x.warning)+'</small>':'')+'</span><span class="fold-chevron" aria-hidden="true">⌄</span></summary><div class="fold-body route-controls">'+btn('Bewerk','edit-route','subtle','data-id="'+esc(x.r.id)+'"')+externalMap(mapDirections(x.r.from,x.r.to,x.r.mode),'Maps')+'</div></details>':'<div class="planned-event">'+(x.flex?'<div class="planned-time"><small>'+esc(x.begin===null?'Tijd niet vastgesteld':x.latest?'Uiterlijk geschat op basis van ingevoerde duur':'Geschat op basis van ingevoerde duur')+'</small>'+(x.warning?'<small class="route-alert">'+esc(x.warning)+'</small>':'')+'</div>':x.warning?'<small class="route-alert">'+esc(x.warning)+'</small>':'')+eventCard(t,x.flex?{...x.e,time:minuteClock(x.begin),endTime:minuteClock(x.end),timeMode:'flex'}:x.e)+'</div>').join('')+'</div>'
}
function archiveDayEvents(t){const base=itineraryEvents(t),dates=itineraryDates(t,base).dates;return [...dates.flatMap(d=>t.dayPlans?.[d]?calculateDay(t,d,t.dayPlans[d]).map((x,i)=>({...x.e,date:d,time:minuteClock(x.begin),endTime:minuteClock(x.end),title:x.title,detail:x.r?x.r.mode:x.e.detail,stage:x.r?'route':x.e.stage,fromAddress:x.r?.from||x.e?.fromAddress,toAddress:x.r?.to||x.e?.toAddress,durationMinutes:x.r?x.r.minutes:x.e?.durationMinutes,planOrder:i+1,timeStatus:x.flex?(x.begin===null?'Niet vastgesteld':x.latest?'Uiterlijk geschat':'Geschat'):'Vast',warning:x.warning})):base.filter(e=>e.date===d)),...base.filter(e=>!e.date)]}
function dayCard(t,d,events,open=true){return rm215DayCard(t,d,events,open)}

function selectedDay(t){
 const now=new Date().toLocaleDateString('sv-SE');
 return dayView||(t.start&&t.end&&now>=t.start&&now<=t.end?now:t.start||now);
}
function adjacentDay(date,delta){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||![-1,1].includes(delta))return '';
 const d=new Date(date+'T12:00:00Z');
 if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==date)return '';
 d.setUTCDate(d.getUTCDate()+delta);
 const next=d.toISOString().slice(0,10);
 return /^\d{4}-\d{2}-\d{2}$/.test(next)&&!next.startsWith('0000')?next:'';
}
function today(t){return rm215Today(t)}

function context(t){
 return header('Reisgegevens','Leg de reisgegevens vast. Kies en wijzig de onderdelen in Modules.')+
 '<div class="grid grid-2"><section class="card"><h2>Bestemming en reisperiode</h2><div class="form-grid section-gap">'+field('name','Reisnaam',t.name)+field('dest','Bestemming / landen (komma tussen landen)',t.dest)+countryPanel(t)+field('start','Vertrekdatum',t.start,'date')+field('end','Terugdatum',t.end,'date')+profileSelect(t)+'</div>'+((t.start&&t.end&&t.end<t.start)?'<p class="warning-box">Terugdatum ligt vóór vertrek.</p>':'')+'</section><section class="card"><div class="section-caption"><h2>Reisgezelschap</h2>'+helpButton('Reisgezelschap','Persoonlijke kleding kan de partner zelf verzorgen. Gedeelde documenten en Items zijn apart herkenbaar. Kies per extra reisgenoot of de app kleding en reisdocumenten voorstelt.')+'</div><div class="form-grid section-gap">'+field('selfName','Mijn naam (demo)',t.selfName)+field('partnerName','Naam reispartner (demo)',t.partnerName)+'</div><div class="fieldset section-gap">'+checkbox('partner','Partner reist mee',t.partner)+'</div>'+peoplePanel(t)+'</section></div>'+
 '<section class="card section-gap"><div class="card-title"><h2>Reis verder invullen</h2></div><div class="module-grid">'+[['planning','Planning','Vervoer, verblijven en activiteiten'],['modules','Modules','Kenmerken en suggesties'],['pack','Paklijst','Items en bagage']].map(([a,b,c])=>'<button class="home-tile workflow-tile" data-action="'+a+'">'+iconTile(PAGE_ICONS[a])+'<span><strong>'+b+'</strong><small>'+c+'</small></span>'+icon('chevron')+'</button>').join('')+'</div></section>'
}
function modules(t){
 const blocks=[['base','Persoonlijke basis','Documenten, elektronica en toiletartikelen'],['cp','Gezondheid / CPAP','Persoonlijke hulpmiddelen'],['home','Huis afsluiten','Voorbereiding en subtaken'],['international','Internationaal reizen','Reisformaliteiten en BuZa controleren'],['cash','Geld en valuta','Valuta en contant geld voorbereiden (geen kaartgegevens)'],['sos','SOS','Noodinformatie thuis en op locatie']];
 return header('Modules','Kies de kenmerken van de reis. Nieuwe suggesties verschijnen bij Taken of Paklijst. Eerder gemaakte keuzes blijven behouden.',btn('Eigen regels','open-rules','subtle'))+rmOccasionPanel(t)+rmModulePanel(t)+'<section class="card"><div class="section-caption"><h2>Ingebouwde modules</h2>'+helpButton('Modules','Activeer de ingebouwde modules. Bekijk de inhoud hierboven.')+'</div><div class="module-grid section-gap">'+blocks.map(([key,title,desc])=>'<div class="module-card">'+checkbox(key,rmModules().find(m=>m.flag===key)?.name||title,t[key])+helpButton(title,desc)+'</div>').join('')+'<div class="module-card"><strong>Honden</strong><select data-ctx="dog">'+Object.entries(dogLabels).map(([k,v])=>'<option value="'+k+'" '+(t.dog===k?'selected':'')+'>'+v+'</option>').join('')+'</select></div><div class="module-card"><strong>Vervoer en verblijf</strong>'+btn('Naar planning','planning','subtle')+'</div></div></section>'+
 '<section class="card section-gap"><div class="card-title"><h2>Kleding</h2>'+helpButton('Kleding','Kies omstandigheden en activiteiten. Bekijk de berekening en voorgestelde aantallen bij Kledingbepaler.')+checkbox('clothing','Actief',t.clothing!==false)+'</div><div class="form-grid">'+selectField('season','Jaargetijde op bestemming',['Onbekend','Lente','Zomer','Herfst','Winter'],t.season)+selectField('climate','Verwacht klimaat',['Onbekend','Warm','Gematigd','Koud','Nat / wisselvallig'],t.climate)+selectField('wash','Wassen én drogen mogelijk?',['onbekend','ja','nee'],t.wash)+(t.wash==='ja'?field('interval','Ongeveer om de hoeveel dagen wassen?',t.interval,'number','min="1"'):'')+(t.partner?selectField('partnerClothes','Kleding partner',['own','details'],t.partnerClothes).replace('>own<','>Regelt zelf<').replace('>details<','>Samen samenstellen<'):'')+'</div><div class="fieldset section-gap">'+['Sporten','Wandelen','Zwemmen','Uitgaan','Formeel eten'].map(x=>'<label class="option"><input type="checkbox" data-tag="'+x+'" '+(t.activitiesTags.includes(x)?'checked':'')+'>'+x+'</label>').join('')+'</div></section>'+rmClothingPanel(t)+'<div class="section-gap">'+suggestionsPanel(t,'task')+suggestionsPanel(t,'item')+'</div>'
}

function planning(t){
 const row=(kind,x,i,len)=>{
  const leg=kind==='leg',stay=kind==='stay',id=x.id,key=kind+':'+id,title=x.name||x.title||x.type;
  const meta=leg?[x.type,x.from||x.to?[x.from||'?',x.to||'?'].join(' – '):'',formatDate(x.start)+' '+(x.time||'')+' – '+formatDate(x.end)+' '+(x.arrival||'')]:stay?[x.type,x.place,formatDate(x.start)+' – '+formatDate(x.end),(nights(x)??'–')+' nachten']:[formatDate(x.date),x.time,x.place,x.status];
  const count=attachmentCount(t,key);
  const controls=btn('Bewerk','edit-'+kind,'subtle','data-id="'+esc(id)+'"')+(kind==='activity'?'':(len>1?'<span class="reorder-controls">'+arrows('move-'+kind,id,i,len)+'</span><small>Verplaats in lijst, niet de datum.</small>':''));
  return '<details class="planning-entry" '+mobileFoldAttrs(t,'planning:'+key)+'><summary>'+iconTile(typeIcon(x.type,kind))+'<span class="fold-copy"><strong>'+esc(title)+'</strong><small>'+esc(meta.filter(Boolean).join(' · '))+'</small>'+(count?'<small class="attachment-summary">'+esc(count)+'</small>':'')+'</span><span class="fold-chevron" aria-hidden="true">⌄</span></summary><div class="planning-entry-body"><div class="planning-actions">'+controls+'</div>'+bookingContact(x)+rm215Actions(t,key,(x.address||x.place||x.toAddress||x.to||''),x.directPhone||x.bookingPhone)+linkDocs(t,key)+'</div></details>';
 };
 const panel=(name,action,label,kind,arr)=>'<section class="card planning-section"><div class="card-title"><h2>'+esc(name)+'</h2>'+btn(label,action,'subtle')+'</div>'+(arr.length?arr.map((x,i)=>row(kind,x,i,arr.length)).join(''):'<p class="small">Nog niets toegevoegd.</p>')+'</section>';
 return header('Planning','Open een onderdeel om het te bewerken of documenten te koppelen.',btn('Reisprogramma','dossier','button'))+'<div class="grid grid-2 planning-grid">'+panel('Vervoerstrajecten','new-leg','+ Traject','leg',t.legs)+panel('Accommodaties','new-stay','+ Verblijf','stay',t.stays)+'</div><div class="section-gap">'+panel('Activiteiten en evenementen','add-activity','+ Activiteit','activity',t.activities)+'</div>';
}

function planModal(kind,r,date=''){const t=trip(),is=kind==='stay',v=r||{},start=v.start||date||'',end=v.end||suggestedEnd(start,'',is), fields=modalSelect('type','Type',is?stayTypes:legTypes,v.type||(is?'Hotel':'Auto'))+modalField('name','Naam',v.name||'','text','required')+
 (is?modalField('place','Plaats',v.place||'')+modalField('address','Volledig adres',v.address||'')+modalField('roomType','Geboekt kamertype / accommodatie',v.roomType||'','text','maxlength="200"')+modalSelect('linen','Beddengoed',['onbekend','ja','nee'],v.linen||'onbekend'):modalField('from','Vertrekplaats / luchthaven',v.from||'')+modalField('fromAddress','Vertrekadres / terminal',v.fromAddress||'')+modalField('to','Aankomstplaats / luchthaven',v.to||'')+modalField('toAddress','Aankomstadres / terminal',v.toAddress||'')+modalField('carrier','Vervoerder / vluchtnummer',v.carrier||'')+modalField('distance','Afstand (km, handmatig)',v.distance??'','number','min="0" step="any"')+modalField('durationMinutes','Reistijd in minuten (optioneel)',v.durationMinutes??'','number','min="0" step="1"')+'<div class="field full-row">'+btn('Bekijk route in Google Maps','maps-leg','subtle','type="button"')+'<small>Voor auto, taxi, lopen, fiets, trein of bus. Neem de schatting zelf over.</small></div>')+
 modalField('start',is?'Aankomstdatum':'Vertrekdatum',start,'date','data-plan-start="'+(is?'stay':'leg')+'"')+modalField('end',is?'Vertrekdatum':'Aankomstdatum',end,'date','min="'+esc(earliestEnd(start,is))+'" data-plan-end')+(is?modalField('checkinFrom','Inchecken mogelijk vanaf',v.checkinFrom||'','time')+modalField('checkin','Geplande aankomst / inchecken',v.checkin||'','time')+modalField('checkoutBy','Uitchecken uiterlijk',v.checkoutBy||'','time')+modalField('checkout','Geplande uitchecktijd',v.checkout||'','time'):modalField('time','Vertrektijd lokaal',v.time||'','time')+modalField('arrival','Aankomsttijd lokaal',v.arrival||'','time'))+modalSelect('status','Boekingsstatus',['Onbekend','Voorlopig','Bevestigd'],v.status||'Onbekend')+modalField('ref','Boekingsreferentie (niet vertrouwelijk)',v.ref||'')+bookingFields(v)+'<div class="field full-row"><label>Bijzonderheden / boekingsinformatie</label><textarea name="info" rows="3">'+esc(v.info||'')+'</textarea></div>'+'<details class="record-options full-row"><summary>Links en bijlagen</summary><div class="form-grid">'+modalField('routeLink','Google Maps-route',v.routeLink||'','url','maxlength="8192"')+modalField('website','Website',v.website||'','url','maxlength="8192"')+planningAttachmentFields(t,r?kind+':'+r.id:'')+'</div></details>'+(r?btn('Verwijderen','remove-'+kind,'danger','type="button" data-id="'+esc(r.id)+'"'):'');
 pendingFiles=[];openModal(is?(r?'Verblijf aanpassen':'Verblijf toevoegen'):(r?'Traject aanpassen':'Traject toevoegen'),modalForm(fields),async fd=>{const x=Object.fromEntries(fd);if(is&&x.roomType&&x.roomType.length>200){toast('Kamertype maximaal 200 tekens.');return}if(x.routeLink&&!rm215MapsUrl(x.routeLink)||x.website&&!rm215SafeUrl(x.website)){toast('Ongeldige website of Google Maps-link');return}if(x.start&&x.end&&(is?x.end<=x.start:x.end<x.start)){toast(is?'Vertrekdatum moet na aankomst liggen':'Aankomstdatum mag niet voor vertrek liggen');return}if(!is&&x.durationMinutes!=null&&x.durationMinutes!==''&&(!Number.isInteger(Number(x.durationMinutes))||Number(x.durationMinutes)<0)){toast('Vul een geldige reistijd in');return}if(!is&&x.distance!==''&&(!Number.isFinite(Number(x.distance))||Number(x.distance)<0)){toast('Vul een geldige afstand in');return}await savePlanningWithAttachments(t,kind,r,x)})
}

let state=makeState();
function prepareState(s){s.trips.forEach(upgrade);s.central=Array.isArray(s.central)?s.central:[];for(const t of s.trips)for(const d of [t.sosLookups||{},t.adviceLookups||{}])for(const x of Object.values(d))if(x.status==='loading')x.status='error';s.offline=typeof navigator!=='undefined'&&!navigator.onLine;return s}
prepareState(state);
let safetyTab='countries',libraryTab='personal';
let navGroups=new Map(),mobileFolds=new Map(),responsivePending=false,compactReferences=false,menuOpen=false,menuReturnFocus=null,modalReturnFocus=null;
let selectionOpen=new Set(),packOpen=new Set(),dayView='',infoQuery='',infoSort='category',docFilter='all',infoView='timeline',pendingFiles=[];
let page=['health','emergency'].includes(state.page)?'safety':pageNames[state.page]?state.page:'overview',filter='active',group='cat',search='',taskFilter='open',taskPhase='Alle fasen',taskOwner='all',modalAction=null,toastTimer,localError=false;
const trip=()=>upgrade(state.trips.find(t=>t.id===state.active)||state.trips[0]);
let db=null,revision=0,saveQueue=Promise.resolve(true),pendingWrites=0,storageMessage='Lokale gegevens openen…',lastSaved='',ready=false,storageBlocked=false,offlineReady=false,restoring=false;
function localStatus(){return localError?'Opslagfout · niet bewaard':pendingWrites?'Lokaal bewaren…':ready?'Lokaal bewaard':'Nog niet bewaard'}
// Manual sync only. A durable content hash is compared to the last verified
// cloud hash. Navigation, network changes and opening a dialog do not create a
// new sync revision; remote modifications are unknown until a manual check.
const CHECK_AGE_MS=24*60*60*1000; // initial reminder interval; not a schedule for network access
function manualSyncStatus({error=false,saving=false,ready=false,offline=false,linked=false,conflict=false,busy=false,match=null,verified=false,connected=false,lastChecked='',now=Date.now()}){
 const age=now-Date.parse(lastChecked),recent=Number.isFinite(age)&&age>=0&&age<CHECK_AGE_MS;
 if(error)return {code:'error',label:'Opslagfout',short:'Opslagfout',message:'Lokale opslag niet bevestigd. Controleer de opslagstatus.'};
 if(saving||!ready)return {code:'saving',label:'Lokaal bewaren…',short:'Bewaren…',message:''};
 if(busy)return {code:'busy',label:'Synchroniseren…',short:'Sync…',message:''};
 if(conflict)return {code:'conflict',label:'Conflict',short:'Conflict',message:'Wijzigingen op meerdere apparaten. Bekijk het conflict; niets blind overschrijven.'};
 if(offline)return {code:'offline',label:'Offline',short:'Offline',message:linked?(match===false?'Wijzigingen lokaal bewaard. Synchroniseer zodra je online bent.':'Offline. Controleer Google Drive zodra je weer online bent.'):'Lokaal beschikbaar, geen internet.'};
 if(!linked)return {code:'local',label:'Lokaal bewaard · geen cloud',short:'Lokaal',message:''};
 if(match===false)return {code:'dirty',label:'Sync nodig',short:'Sync nodig',message:'Wijzigingen lokaal bewaard. Synchroniseer vóór je van apparaat wisselt.'};
 if(!connected)return {code:'connect',label:'Google verbinden',short:'Verbinden',message:'Verbind met Google om wijzigingen op beide apparaten te controleren.'};
 if(match===true&&verified&&recent)return {code:'synced',label:'Cloud bevestigd',short:'Cloud',message:''};
 return {code:'check',label:'Cloud controleren',short:'Controleren',message:recent?'Controleer of er wijzigingen op een ander apparaat zijn.':'De laatste cloudcontrole is langer geleden of onbekend. Synchroniseer.'};
}
function syncStatus(){
 return manualSyncStatus({error:localError||storageBlocked,saving:pendingWrites>0,ready,offline:state.offline,linked:!!state.cloudLink,conflict:cloudConflict,busy:cloudBusy,match:cloudMatch,verified:!!cloudVerified,connected:ReisCloud.connected(),lastChecked:state.cloudLink?.checked});
}
function updateStatus(){
 const x=syncStatus(),full=x.code==='error'||x.code==='saving'?localStatus():x.code==='local'?x.label:localStatus()+' · '+x.label;
 if($('#sync')){const markup='<button data-action="sync" class="status-btn rm220-sync-icon status-'+esc(x.code)+(x.code==='synced'?'':' off')+(x.code==='error'?' storage-error':'')+'" aria-label="'+esc(full)+'; opslag en synchronisatie" title="'+esc(full)+'"><span class="rm220-sync-symbol" aria-hidden="true">'+({error:'!',conflict:'!',saving:'↓',busy:'↻',offline:'×',local:'▣',dirty:'↑',connect:'↗',synced:'✓',check:'↻'}[x.code]||'?')+'</span></button>';if($('#sync').innerHTML!==markup)$('#sync').innerHTML=markup;}
 const el=$('#storage-detail');if(el)el.textContent=storageMessage;

}
async function checkLocalCloud(snap=state){
 // No network access. Recomputed after a confirmed save and on reopen.
 if(!snap.cloudLink){cloudMatch=null;return}
 const link=snap.cloudLink;let result=null;
 try{result=await ReisCloud.hash(snap)===link.hash}catch{}
 if(state.cloudLink?.sheet===link.sheet&&state.cloudLink?.base===link.base&&state.cloudLink?.hash===link.hash)cloudMatch=result;
}
function save(){
 if(!ready||restoring||storageBlocked||!db){localError=true;updateStatus();return Promise.resolve(false)}
 const snap=clone(state);pendingWrites++;storageMessage='Lokaal bewaren…';updateStatus();
 const job=saveQueue.then(async()=>{
   if(storageBlocked)return false;
   try{revision=await ReisSecure.write(db,snap,revision);lastSaved=new Date().toLocaleString('nl-NL');localError=false;storageMessage='Lokaal bevestigd om '+lastSaved;await checkLocalCloud(snap);return true}
   catch(e){localError=true;storageBlocked=true;storageMessage='Niet bewaard: '+e.message+' Exporteer eerst een herstelkopie.';return false}
 });
 saveQueue=job.then(ok=>{pendingWrites--;updateStatus();return ok});return saveQueue;
}
function change(){state.updated=true;if(!cloudConflict)cloudMessage='';return save()}
// The optional refresh capability is only held in service-worker RAM; sessionStorage
// contains a random tab token and expiry, never a passphrase or decrypted key.
const RM_SESSION_TOKEN='rm-refresh-token-v1';
let rmRefreshFailure='',rmSession=null,rmLastTouch=0,rmLastActivity=0,rmIdleMinutes=0,rmAutoLockPending=false;
function rmStoredSession(){try{const x=JSON.parse(sessionStorage.getItem(RM_SESSION_TOKEN));return x&&/^[a-f0-9]{64}$/.test(x.token)&&Number.isFinite(x.expires)?x:null}catch{return null}}
function rmStoreSession(x){try{if(x)sessionStorage.setItem(RM_SESSION_TOKEN,JSON.stringify(x));else sessionStorage.removeItem(RM_SESSION_TOKEN);return true}catch{return false}}
async function rmWorkerMessage(action,token,extra={}){
 const worker=navigator.serviceWorker?.controller;if(!worker||typeof MessageChannel==='undefined')return null;
 return new Promise(resolve=>{const channel=new MessageChannel(),timer=setTimeout(()=>{channel.port1.close();resolve(null)},1500);channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data?.ok?e.data:null)};try{worker.postMessage({protocol:'rm-refresh-1',action,token,...extra},[channel.port2])}catch{clearTimeout(timer);channel.port1.close();resolve(null)}})
}
async function rmRemember(minutes){
 rmIdleMinutes=minutes;rmLastActivity=Date.now();
 if(![5,15,30].includes(minutes)||!db?.refreshCapability)return false;
 const bytes=crypto.getRandomValues(new Uint8Array(32)),token=Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');
 const sw=navigator.serviceWorker;
 if(!sw?.controller&&sw?.addEventListener){
   await new Promise(resolve=>{let timer;const done=()=>{clearTimeout(timer);sw.removeEventListener?.('controllerchange',done);resolve()};sw.addEventListener('controllerchange',done,{once:true});timer=setTimeout(done,1800);if(sw.controller)done()});
 }
 let result=await rmWorkerMessage('store',token,{minutes,capability:db.refreshCapability()});
 if(!result&&sw?.controller)result=await rmWorkerMessage('store',token,{minutes,capability:db.refreshCapability()});
 if(!result){rmRefreshFailure=sw?.controller?'Sessie niet bevestigd':'Offline-app nog niet actief';return false;}
 rmSession={token,expires:result.expires,minutes};if(!rmStoreSession(rmSession)){await rmWorkerMessage('forget',token);rmRefreshFailure='Browseropslag niet beschikbaar';rmSession=null;return false}return true
}
async function rmForget(){
 const old=rmSession||rmStoredSession();rmSession=null;rmIdleMinutes=0;rmStoreSession(null);
 if(old)await rmWorkerMessage('forget',old.token);
}
async function rmResume(){
 const old=rmStoredSession();if(!old)return null;
 if(old.expires<=Date.now()){await rmForget();return null}
 const reply=await rmWorkerMessage('resume',old.token);if(!reply||reply.expires<=Date.now()){await rmForget();return null}
 try{
 const loaded=await db.resume(reply.capability);
 rmSession={token:old.token,expires:reply.expires,minutes:reply.minutes};rmIdleMinutes=reply.minutes;rmLastActivity=Date.now()-(reply.minutes*60000-(reply.expires-Date.now()));rmStoreSession(rmSession);return loaded
 }catch{await rmForget();return null}
}
function rmActivity(e){
 if(!ready||!rmIdleMinutes||e?.isTrusted===false||rmAutoLockPending)return;
 const now=Date.now();if(now-rmLastActivity>=rmIdleMinutes*60000){rmCheckIdle();return}rmLastActivity=now;
 if(!rmSession||now-rmLastTouch<5000)return;
 rmLastTouch=now;const token=rmSession.token;
 rmWorkerMessage('touch',token).then(reply=>{if(rmSession?.token!==token)return;if(reply){rmSession.expires=reply.expires;rmStoreSession(rmSession)}else{rmSession=null;rmStoreSession(null)}})
}
function rmCheckIdle(){
 if(!ready||!rmIdleMinutes||Date.now()-rmLastActivity<rmIdleMinutes*60000||rmAutoLockPending)return;
 if(gateBusy||cloudBusy||restoring||infoBusy)return;
 rmAutoLockPending=true;lockWorkspace(true).finally(()=>{rmAutoLockPending=false})
}
let gateBusy=false;
function gateForm(exists){
 const wrap=$('#vault-form');
 wrap.innerHTML=exists?'<form id="vault-unlock"><div><label for="vault-phrase">Kluiswachtzin</label><input id="vault-phrase" name="phrase" type="password" autocomplete="current-password" maxlength="256" required></div><label class="option"><input type="checkbox" name="remember"> Ontgrendeling tijdelijk onthouden op dit vertrouwde apparaat</label><label>Bij onthouden: vergrendel na inactiviteit <select name="idle"><option value="5">5 min</option><option value="15" selected>15 min</option><option value="30">30 min</option></select></label><p class="small">Optioneel. Bij inactiviteit sluit de kluis; onbewaarde formulierinvoer vervalt. Een refresh kan zonder wachtzin zolang de tijdelijke browsersessie bestaat. Wie toegang heeft tot deze geopende sessie kan de kluis zien. Niet gebruiken op een gedeeld apparaat.</p><button class="button" type="submit">Ontgrendelen</button></form>':
 '<form id="vault-setup"><div><label for="vault-source">Waar wil je mee beginnen?</label><select required name="source" id="vault-source"><option value="">Maak een keuze</option><option value="empty">Nieuwe lege reis</option><option value="legacy">Oude JSON-back-up overnemen</option><option value="encrypted">Bestaande versleutelde back-up openen</option></select></div><div id="vault-file-wrap" hidden><label for="vault-import">Back-upbestand</label><input id="vault-import" name="backup" type="file" accept=".json,.rmkluis.json,application/json"></div><div><label for="vault-phrase">Kluiswachtzin (20–256 tekens)</label><input id="vault-phrase" name="phrase" type="password" minlength="20" maxlength="256" autocomplete="new-password" required></div><div id="vault-repeat-wrap"><label for="vault-repeat">Herhaal de wachtzin</label><input id="vault-repeat" name="repeat" type="password" minlength="20" maxlength="256" autocomplete="new-password" required></div><p class="small" id="vault-source-help">Kies een lange, unieke wachtzin en bewaar die veilig.</p><button class="button" type="submit">Kluis openen / aanmaken</button></form>';
 if(!exists)$('#vault-source').addEventListener('change',()=>{
   const v=$('#vault-source').value,importing=v==='encrypted',file=v==='legacy'||importing;
   $('#vault-file-wrap').hidden=!file;$('#vault-import').required=file;
   $('#vault-repeat-wrap').hidden=importing;$('#vault-repeat').required=!importing;
   $('#vault-phrase').autocomplete=importing?'current-password':'new-password';
   $('#vault-source-help').textContent=v==='legacy'?'Kies een eerder gecontroleerde JSON-back-up van alle reizen. De oude lokale en Google-gegevens blijven behouden. De oude Google-koppeling wordt niet overgenomen.':importing?'Gebruik het versleutelde back-upbestand én dezelfde wachtzin van je andere apparaat. Maak niet opnieuw een kluis aan.':'Nieuwe lege reis; er worden geen bestaande gegevens overgenomen.';
 });
 wrap.querySelector('form').addEventListener('submit',async e=>{
   e.preventDefault();if(gateBusy)return;gateBusy=true;
   const f=e.currentTarget,fields=new FormData(f),phrase=String(fields.get('phrase')||''),source=fields.get('source');
   const button=f.querySelector('button[type=submit]');button.disabled=true;$('#vault-status').textContent='Bezig met controleren…';
   try{
     let loaded;
     if(exists)loaded=await db.unlock(phrase);
     else{
       if(!['empty','legacy','encrypted'].includes(source))throw Error('Kies eerst de bron.');
       if(source!=='encrypted'&&phrase!==fields.get('repeat'))throw Error('Wachtzinnen komen niet overeen.');
       if(source==='empty')loaded=await db.create(phrase,prepareState(makeEmptyState()));
       else{
         const file=fields.get('backup');
         if(!file||!file.size||file.size>ReisSecure.maxBackup)throw Error('Kies een geldig back-upbestand binnen de bestandsgroottelimiet.');
         const raw=await file.text();
         if(source==='encrypted')loaded=await db.importBackup(phrase,JSON.parse(raw));
         else{
           const original=await ReisArchive.validateBackup(raw);
           loaded=await db.create(phrase,original);
         }
       }
     }
     const remember=exists&&fields.get('remember')==='on',minutes=Number(fields.get('idle'));
     f.reset();
     await activateWorkspace(loaded);
     if(remember){const ok=await rmRemember(minutes);if(!ok)toast((rmRefreshFailure||'Tijdelijke sessie niet beschikbaar')+'. Bij herladen wachtzin nodig.')}
   }catch(err){
     ReisSecure.lock();$('#vault-phrase').value='';if($('#vault-repeat'))$('#vault-repeat').value='';
     $('#vault-status').textContent='Kluis niet geopend: '+err.message+'. Bestaande gegevens niet bewust vervangen.';
     // A write might have committed before a failed readback. Recheck before retry.
     try{if(!exists&&await db.exists()){gateForm(true);return}}catch{}
   }finally{gateBusy=false;button.disabled=false}
 });
}
async function activateWorkspace(loaded){
 if(!loaded?.state)throw Error('Geen gegevens gevonden.');
 revision=loaded.revision;state=prepareState(loaded.state);
 if(state.cloudLink&&state.cloudLink.format!=='reismanager-sync-v2-encrypted-dev')throw Error('Oude cloudkoppeling niet toegestaan.');
 ReisSecure.connect();ready=true;await checkLocalCloud(state);
 storageMessage='Versleutelde lokale kluis geopend';page=pageNames[state.page]&&!['health','emergency'].includes(state.page)?state.page:'overview';
 // Render while still hidden. A failed render must not reveal a half-open workspace.
 try{render()}catch(e){ready=false;throw e}
 $('#vault-form').replaceChildren();$('#vault-gate').hidden=true;
 document.querySelector('.shell').hidden=false;document.querySelector('.shell').inert=false;$('#mobile-nav').hidden=false;$('#mobile-nav').inert=false;
 if(page==='safety'&&typeof fetch==='function')loadPublicBz().then(()=>{if(ready&&page==='safety')render()});
}
async function boot(){
 try{
   db=await ReisSecure.open();const exists=await db.exists();
   $('#vault-status').textContent=exists?'Ontgrendel je lokale versleutelde kluis.':'Kies hoe je de reiskluis wilt inrichten.';
   const resumed=exists?await rmResume():null;if(resumed){try{await activateWorkspace(resumed)}catch{await rmForget();ReisSecure.lock();ready=false;gateForm(true);$('#vault-status').textContent='Tijdelijke sessie niet beschikbaar; ontgrendel met je wachtzin.'}}else gateForm(exists);
 }catch(e){$('#vault-status').textContent='Kluisopslag niet beschikbaar: '+e.message+'. Geen bestaande gegevens geopend of gewist.'}
 if('serviceWorker' in navigator){try{await navigator.serviceWorker.register('./sw.js');await navigator.serviceWorker.ready;offlineReady=true}catch(e){offlineReady=false}if(ready)updateStatus()}
}
async function lockWorkspace(automatic=false){
 if(!ready||cloudBusy||restoring||infoBusy||gateBusy){toast('Wacht tot de lopende handeling is afgerond.');return}
 if(modalAction&&!automatic){toast('Sluit of bewaar eerst het geopende formulier.');return}
 if(automatic&&modalAction){closeModal(false)}
 gateBusy=true;
 try{
   document.querySelector('.shell').inert=true;$('#mobile-nav').inert=true;$('#overlay').inert=true;
   const saved=await saveQueue;
   if(!saved||localError||storageBlocked){await rmForget();throw Error('Niet alle wijzigingen zijn bevestigd. Download eerst een versleutelde back-up. Tijdelijke refreshsessie beëindigd.');}
   ready=false;rm216Reset();document.querySelector('.shell').hidden=true;$('#mobile-nav').hidden=true;$('#overlay').hidden=true;clearItineraryPrint();
   await rmForget();ReisSecure.lock();location.reload();
 }catch(e){document.querySelector('.shell').inert=false;$('#mobile-nav').inert=false;$('#overlay').inert=false;toast(e.message)}
 finally{gateBusy=false}
}
function toast(s,undo=false){const el=$('#toast');el.textContent=s;if(undo&&document.createElement&&el.appendChild){const b=document.createElement('button');b.type='button';b.className='subtle';b.dataset.action='pack-undo';b.textContent='Ongedaan maken';el.appendChild(b)}el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,undo?8000:3200)}
function counts(t,kind){const a=t.records.filter(r=>r.kind===kind&&!r.retired&&(kind!=='task'||!r.parentKey));return {total:a.length,done:a.filter(r=>r.done).length}}
const percent=c=>c.total?Math.round(c.done/c.total*100):0;
function progress(c){return '<div class="progress" role="progressbar" aria-valuenow="'+percent(c)+'" aria-valuemin="0" aria-valuemax="100"><span style="width:'+percent(c)+'%"></span></div>'}
function chip(s,cls=''){return '<span class="chip '+cls+'">'+esc(s)+'</span>'}

const ICONS={
 flag:'<path d="M5 22V4m0 1c6-4 9 4 15 0v10c-6 4-9-4-15 0"/>',
 home:'<path d="M3 10 12 3l9 7v11h-7v-7h-4v7H3z"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2m-8 3h2"/>',
 route:'<circle cx="6" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><path d="M8 5h7a4 4 0 0 1 0 8H9a3 3 0 1 0 0 6h7"/>',
 user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
 users:'<circle cx="9" cy="7" r="3.5"/><path d="M2 21v-2a7 7 0 0 1 14 0v2m1-17a3.5 3.5 0 0 1 0 7m2 3a6 6 0 0 1 3 5v2"/>',
 check:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m8 8 1.5 1.5L12 7m-4 8 1.5 1.5L12 14m2-5h3m-3 7h3"/>',
 bag:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M7 7v13m10-13v13M7 20v1m10-1v1"/>',
 shopping:'<path d="m3 8 2 13h14l2-13zM8 8V6a4 4 0 0 1 8 0v2"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9H3z"/>',
 file:'<path d="M6 3h8l5 5v13H6zM14 3v6h5M9 13h7m-7 4h7"/>',
 note:'<path d="M5 3h14v13l-5 5H5zM14 21v-5h5M8 8h8m-8 4h8"/>',
 image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="2"/><path d="m3 18 5-5 4 4 4-6 5 7"/>',
 link:'<path d="m10 13 4-4M7 15l-1 1a4 4 0 0 0 6 6l4-4a4 4 0 0 0 0-6m1-3 1-1a4 4 0 0 0-6-6L8 6a4 4 0 0 0 0 6" transform="translate(0 -1)"/>',
 shield:'<path d="M12 2 21 6v6c0 5-3 8-9 10-6-2-9-5-9-10V6zM8 12l3 3 5-5"/>',
 health:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 7v10M7 12h10"/>',
 globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
 archive:'<rect x="3" y="3" width="18" height="5" rx="1"/><path d="M5 8v13h14V8m-10 5h6"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M10 3h4l1 3 3 1 3 3v4l-3 1-1 3-3 3h-4l-1-3-3-1-3-3v-4l3-1 1-3z"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 car:'<path d="m5 10 2-5h10l2 5M3 16v-3a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v3H3m2 0v3m14-3v3M6 13h2m8 0h2"/>',
 ship:'<path d="M3 14 12 10l9 4-2 5H5zM7 12V6h10v6M12 6V3M9 8h6M3 22h18"/>',
 plane:'<path d="M12 2c1.2 0 2 1 2 2.5V10l7 5v2l-7-3v5l2 2-4-1-4 1 2-2v-5l-7 3v-2l7-5V4.5C10 3 10.8 2 12 2Z"/>',
 train:'<rect x="5" y="3" width="14" height="15" rx="4"/><path d="M5 10h14m-7-7v7m-4 8-3 4m11-4 3 4M8 14h1m6 0h1"/>',
 bus:'<rect x="4" y="3" width="16" height="16" rx="3"/><path d="M4 11h16M8 19v3m8-3v3M7 15h2m6 0h2"/>',
 walk:'<circle cx="13" cy="4" r="2"/><path d="m12 8-3 6 4 3 2 5m-6-8-3 8m6-14 3 4 4 1M9 9l-5 4"/>',
 bike:'<circle cx="5" cy="17" r="4"/><circle cx="19" cy="17" r="4"/><path d="m5 17 5-9 5 9H5m14 0-4-12h3M8 8h4"/>',
 bed:'<path d="M3 18V6m18 12v-8a3 3 0 0 0-3-3H9v8m-6 0h18M3 20v-2m18 2v-2"/><rect x="4" y="9" width="5" height="6" rx="1"/>',
 tent:'<path d="M12 3 2 21h20L12 3zm0 9 5 9H7z"/>',
 ticket:'<path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4zM15 6v3m0 3h0m0 3v3"/>',
 pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
 restaurant:'<path d="M5 3v7a3 3 0 0 0 6 0V3M8 3v18M19 3c-3 3-4 6-4 10h4m0-10v18"/>',
 landmark:'<path d="M3 9 12 3l9 6H3zm2 12h14M6 11v7m6-7v7m6-7v7"/>',
 parking:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 18V7h5a3 3 0 0 1 0 6H9"/>',
 shirt:'<path d="m8 3-6 4 3 5 3-2v11h8V10l3 2 3-5-6-4a4 4 0 0 1-8 0z"/>',
 electronics:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>',
 toiletry:'<path d="M9 3h6m-3 0v4M8 7h8v4l3 3v7H5v-7l3-3zM5 15h14"/>',
 shoes:'<path d="m4 7 4 1 3 6 8 2 3 3v2H2v-5zM9 11l3-1m-2 4 3-1"/>',
 dog:'<ellipse cx="5" cy="8.5" rx="1.7" ry="2.3"/><ellipse cx="9.5" cy="5.5" rx="1.7" ry="2.3"/><ellipse cx="14.5" cy="5.5" rx="1.7" ry="2.3"/><ellipse cx="19" cy="8.5" rx="1.7" ry="2.3"/><path d="M12 12c-2.5 0-3.5 2-5.3 4a3 3 0 0 0 2.3 5c1.2 0 2-.8 3-.8s1.8.8 3 .8a3 3 0 0 0 2.3-5c-1.8-2-2.8-4-5.3-4Z"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 edit:'<path d="m4 16 12-12 4 4L8 20H4zM14 6l4 4"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h0"/>',
 filter:'<path d="M3 6h18M6 12h12m-9 6h6"/><circle cx="8" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/>',
 print:'<rect x="5" y="3" width="14" height="6"/><path d="M5 17H3V9h18v8h-2M6 14h12v8H6z"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 chevron:'<path d="m9 6 6 6-6 6"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
 search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
 more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.5 1.5m11.2 11.2 1.5 1.5M19.1 4.9l-1.5 1.5M6.4 17.6l-1.5 1.5"/>',
 moon:'<path d="M20.5 14.8A9 9 0 0 1 9.2 3.5 9 9 0 1 0 20.5 14.8Z"/>',
 display:'<rect x="3" y="4" width="18" height="13" rx="1.5"/><path d="M12 17v4m-5 0h10"/>'
};
const PAGE_ICONS={overview:'home',context:'users',travel:'route',manage:'settings',planning:'route',modules:'grid','review-modules':'grid',profiles:'users',selection:'bag','task-selection':'check',tasks:'check',pack:'bag',shopping:'shopping',discover:'pin',inplan:'calendar',discoverprefs:'settings',dossier:'calendar',documents:'folder',safety:'shield',health:'health',emergency:'shield',today:'clock',library:'folder',archive:'archive',settings:'settings',more:'menu'};
const TONES={home:'teal',users:'teal',user:'teal',route:'blue',calendar:'blue',clock:'blue',car:'blue',ship:'blue',plane:'blue',train:'blue',bus:'blue',walk:'blue',bike:'blue',bed:'plum',tent:'plum',ticket:'gold',pin:'blue',parking:'blue',check:'gold',bag:'plum',shopping:'plum',folder:'blue',file:'blue',note:'gold',image:'plum',link:'teal',shield:'teal',health:'teal',globe:'teal',shirt:'plum',electronics:'blue',toiletry:'teal',shoes:'gold',dog:'gold'};
function icon(name){return '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(ICONS[name]||ICONS.grid)+'</svg>'}
function iconTile(name){return '<span class="icon-tile tone-'+(TONES[name]||'teal')+'">'+icon(name)+'</span>'}
function typeIcon(type,kind=''){return ({Auto:'car',Huurauto:'car',Taxi:'car',Vliegtuig:'plane',Ferry:'ship',Trein:'train',Bus:'bus',Lopen:'walk',Fiets:'bike','Openbaar vervoer':'train',Hotel:'bed',Huurhuisje:'home',Camping:'tent','Bij familie':'home',Parkeerplek:'parking',Parkeerplaats:'parking',Restaurant:'restaurant',Bezienswaardigheid:'landmark',Activiteit:'ticket'})[type]||(kind==='stay'?'bed':kind==='activity'?'ticket':'route')}
function categoryIcon(cat){return ({Kleding:'shirt',Gezondheid:'health',Documenten:'folder',Elektronica:'electronics',Toiletartikelen:'toiletry',Onderweg:'route',Schoenen:'shoes',Honden:'dog',Verblijf:'bed',Vervoer:'route','Hotels en accommodaties':'bed','Evenementen en activiteiten':'ticket','Officiële reisdocumenten':'file','Abonnementen & toegangspassen':'ticket',Reisverzekering:'shield'})[cat]||'folder'}
function helpButton(title,desc){return '<button type="button" class="icon-button context-help" data-action="context-help" data-title="'+esc(title)+'" data-description="'+esc(desc)+'" aria-label="Uitleg: '+esc(title)+'" title="Uitleg">'+icon('info')+'</button>'}
function actionIcon(label,action){if(action==='info-timeline')return 'edit';if(action==='info-compact')return 'calendar';if(action==='reason'||label==='ⓘ')return 'info';if(action==='edit-record'&&label==='···')return 'more';if(/^Bewerk|^Aanpassen|^✎/.test(label))return 'edit';if(/^\+/.test(label))return '';if(/Afdrukken/.test(label))return 'print';if(/^Koppeling/.test(label))return 'link';if(/^Wis filters/.test(label))return 'filter';if(/vergrendelen/i.test(label))return 'lock';if(/downloaden|Bewaar bestand/i.test(label))return 'download';return PAGE_ICONS[action]||''}
function btn(label,action,cls='button',extra=''){const name=actionIcon(label,action),glyphOnly=['✎','ⓘ','···'].includes(label);return '<button class="'+cls+(name?' with-icon':'')+'" data-action="'+action+'" '+extra+'>'+(name?icon(name):'')+(glyphOnly&&name?'':esc(name==='plus'?label.replace(/^\+\s*/,''):label))+'</button>'}

function opts(values,value){return values.map(x=>'<option value="'+esc(x)+'" '+(x===value?'selected':'')+'>'+esc(x)+'</option>').join('')}
function header(title,desc,actions=''){return '<div class="header"><div class="header-main"><div class="heading-line"><h1>'+esc(title)+'</h1>'+(desc?helpButton(title,desc):'')+'</div></div>'+(actions?'<div class="header-actions">'+actions+'</div>':'')+'</div>'}

function field(name,label,value,type='text',extra=''){return '<div class="field"><label for="ctx-'+name+'">'+esc(label)+'</label><input id="ctx-'+name+'" data-ctx="'+name+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></div>'}
function selectField(name,label,values,value){return '<div class="field"><label for="ctx-'+name+'">'+esc(label)+'</label><select id="ctx-'+name+'" data-ctx="'+name+'">'+opts(values,value)+'</select></div>'}
function checkbox(name,label,checked){return '<label class="option"><input type="checkbox" data-ctx="'+name+'" '+(checked?'checked':'')+'>'+esc(label)+'</label>'}
function activeNav(id){return page===id||(id==='context'&&['travel','modules','review-modules','planning'].includes(page))||(id==='discover'&&['inplan','dossier'].includes(page))||(page==='emergency'&&id==='safety')||(page==='health'&&id==='safety')||(page==='selection'&&id==='pack')||(page==='task-selection'&&id==='tasks')}
function navMarkup(){
 const render=([id,,label])=>'<button class="nav-button '+(activeNav(id)?'active':'')+'" data-nav="'+id+'" '+(activeNav(id)?'aria-current="page"':'')+'>'+iconTile(PAGE_ICONS[id])+'<span>'+esc(labelFor[id]||label)+'</span></button>';
 const mobile=isCompactMobile(),journey=['documents','shopping','safety'];
 // On mobile the bottom bar is the only main navigation for its four destinations.
 const menus=[['Mijn reis','route',['context']],...(!mobile?[['Voor vertrek','check',['tasks','pack']]]:[]),['Onderweg','calendar',[...(!mobile?['today','discover']:[]),...journey]],['Beheer','settings',['manage','discoverprefs','library','archive','settings']]];
 const labelFor={context:'Reis voorbereiden',discover:'Uitjes & programma'};
 return render(pages.find(x=>x[0]==='overview'))+menus.map(([label,ico,ids])=>'<details class="nav-group" data-nav-group="'+esc(label)+'" '+((navGroups.has(label)?navGroups.get(label):ids.some(activeNav))?'open':'')+'><summary>'+icon(ico)+'<span>'+esc(label)+'</span>'+icon('chevron')+'</summary><div>'+ids.map(id=>render(pages.find(x=>x[0]===id))).join('')+'</div></details>').join('')
}
function updateMenuChrome(){
 const side=$('#sidebar'),scrim=$('#menu-scrim');
 side.classList?.[menuOpen?'add':'remove']('open');
 if(scrim)scrim.hidden=!menuOpen;
 const more=$('#mobile-nav [data-action="menu"]');
 more?.setAttribute?.('aria-expanded',String(menuOpen));
 // Menu visibility must not change the shell or mobile-nav security inert state.
 document.body?.classList?.[menuOpen?'add':'remove']('menu-open');
}
function setMenu(open,restoreFocus=true){
 if(open&&!isCompactMobile())return;
 if(open&&!menuOpen)menuReturnFocus=document.activeElement;
 menuOpen=Boolean(open);updateMenuChrome();
 if(menuOpen)$('#sidebar .mobile-close')?.focus?.({preventScroll:true});
 else if(restoreFocus){if(menuReturnFocus?.isConnected)menuReturnFocus.focus({preventScroll:true});else $('#mobile-nav [data-action="menu"]')?.focus?.({preventScroll:true});menuReturnFocus=null}
 else menuReturnFocus=null;
}
function refreshChrome(){
 $('#trip-picker').innerHTML=state.trips.map(t=>'<option value="'+esc(t.id)+'" '+(trip().id===t.id?'selected':'')+'>'+esc(t.name)+'</option>').join('');
 $('#nav').innerHTML=navMarkup();
 $('#breadcrumb').textContent=trip().name;
 const brand=$('.mobile-brand');if(brand){brand.textContent=trip().name;brand.title=trip().name;brand.setAttribute?.('aria-label','Actieve reis: '+trip().name+'; wissel van reis');}
 updateStatus();
 const quick=['today','tasks','pack','discover'];
 $('#mobile-nav').innerHTML=[['today','Vandaag'],['tasks','Taken'],['pack','Paklijst'],['discover','Ontdek'],['more','Meer']].map(([id,l])=>'<button data-quick="'+id+'" aria-label="'+(id==='safety'?'Veiligheid':l)+'" class="'+((id==='more'?!quick.some(activeNav):activeNav(id))?'active':'')+'" '+(id==='more'?'data-action="menu" aria-controls="sidebar" aria-expanded="'+menuOpen+'"':'data-nav="'+id+'" '+(activeNav(id)?'aria-current="page"':''))+'><span class="rm-nav-tile">'+icon(PAGE_ICONS[id])+'</span><span class="rm-nav-label">'+l+'</span></button>').join('');
 updateMenuChrome();
}
function basicTaskRow(r,short=false){return '<div class="task-row '+(r.done?'done':'')+'"><input class="check" type="checkbox" data-check="'+esc(r.id)+'" aria-label="'+esc(r.label)+'" '+(r.done?'checked':'')+' '+(r.retired?'disabled':'')+'><div class="grow"><div class="row-title">'+esc(r.label)+'</div><small>'+esc(r.phase||'Voor vertrek')+(r.due?' · '+esc(formatDate(r.due))+(r.dueTime?' '+esc(r.dueTime):''):'')+' · '+esc(ownerName(trip(),r.owner))+(r.taskStatus&&r.taskStatus!=='Niet nodig'?' · '+esc(r.taskStatus):'')+'</small></div>'+(!short?'<div class="row-actions">'+btn('ⓘ','reason','icon-button','data-id="'+esc(r.id)+'" aria-label="Reden bekijken"')+btn('···','edit-record','icon-button','data-id="'+esc(r.id)+'" aria-label="Taak aanpassen"')+'</div>':'')+'</div>'}

function taskMatches(t,r){
 return (taskFilter==='retired'?!!r.retired:!r.retired)&&(taskFilter==='open'?!r.done:taskFilter==='done'?!!r.done:true)&&(taskPhase==='Alle fasen'||r.phase===taskPhase)&&(taskOwner==='all'||(r.owner||'Ikzelf')===taskOwner);
}
function taskOwnerOptions(t){
 const map=new Map([['all','Alle verantwoordelijken'],['Samen','Samen'],...travelers(t).map(p=>[p.id,p.name])]);
 for(const r of t.records.filter(r=>r.kind==='task')){const k=r.owner||'Ikzelf';if(!map.has(k))map.set(k,ownerName(t,k)||k)}
 return [...map];
}
function mobileTaskRow(t,r,short=false,level=0,flat=false,sources=null){
 const kids=children(t,r),open=kids.filter(x=>!x.done).length,key='task:'+r.id;
 const parent=flat&&r.parentKey?t.records.find(x=>r.parentKey===(x.key||x.id)||r.parentKey===x.id):null;
 const meta=[r.due?formatDate(r.due)+(r.dueTime?' '+r.dueTime:''):'',ownerName(t,r.owner),r.taskStatus&&r.taskStatus!=='Niet nodig'?r.taskStatus:'',parent?'Subtaak van '+parent.label:'',kids.length?open+' van '+kids.length+' subtaken open':'',attachmentCount(t,'task:'+r.id),rm215ChecklistMeta(r)].filter(Boolean).join(' · ');
 const filtered=flat&&kids.some(c=>page==='today'?(c.retired||c.due!==selectedDay(t)):!taskMatches(t,c));
 const peers=!r.parentKey&&!r.retired?sortedTasks(t).filter(x=>!x.retired&&!x.parentKey&&x.phase===r.phase&&(x.due||'')===(r.due||'')&&(x.dueTime||'')===(r.dueTime||'')):[];
 const controls=btn('Bewerk','edit-record','link-button','data-id="'+esc(r.id)+'"')+btn('Waarom?','reason','link-button','data-id="'+esc(r.id)+'"')+(!r.parentKey&&!r.retired?btn('+ Subtaak','add-subtask','link-button','data-id="'+esc(r.id)+'"')+(peers.length>1?'<span class="reorder-controls">'+arrows('move-task',r.id,peers.findIndex(x=>x.id===r.id),peers.length)+'</span>':''):'')+'';
 if(sources){
 const src=sources.find(m=>r.flowSources?.includes(m.id))||sources.find(m=>m.items.some(p=>rfMatches(r,p))),topic=src?rfTopic(src):'other';
 return '<div class="rf-task-entry '+(r.done?'done':'')+'"><div class="rf-task-line"><label class="rf-checkhit"><input class="check" type="checkbox" data-check="'+esc(r.id)+'" aria-label="'+esc(r.label)+'" '+(r.done?'checked':'')+' '+(r.retired||filtered?'disabled':'')+'></label><button type="button" class="rf-task-name" data-action="edit-record" data-id="'+esc(r.id)+'" aria-label="Bewerk '+esc(r.label)+'"><strong class="row-title">'+esc(r.label)+'</strong><small><span class="rf-task-topic '+rfTone(topic)+'">'+esc(rfTopicLabel(topic))+'</span>'+(meta?' · '+esc(meta):'')+'</small>'+(filtered?'<small>Wis het filter om de gehele hoofdtaak af te vinken.</small>':'')+'</button></div><details class="rf-task-details" '+mobileFoldAttrs(t,key)+'><summary aria-label="Details '+esc(r.label)+'">'+icon('chevron')+'</summary><div class="rf-task-extra">'+controls.replace(btn('Bewerk','edit-record','link-button','data-id="'+esc(r.id)+'"'),'')+'</div>'+rm215TaskQuick(t,r)+(r.retired?attachmentTiles(t,key):'')+(!flat&&!level&&kids.length?'<div class="rf-task-kids">'+kids.map(c=>mobileTaskRow(t,c,false,level+1,false,sources)).join('')+'</div>':'')+'</details></div>';
 }
 return '<div class="mobile-task-row '+(r.done?'done':'')+'"><input class="check" type="checkbox" data-check="'+esc(r.id)+'" aria-label="'+esc(r.label)+'" '+(r.done?'checked':'')+' '+(r.retired||filtered?'disabled':'')+'><details class="mobile-task-detail" '+mobileFoldAttrs(t,key)+'><summary><span class="fold-copy"><strong class="row-title">'+esc(r.label)+'</strong>'+(meta?'<small>'+esc(meta)+'</small>':'')+(filtered?'<small>'+(page==='today'?'Bekijk deze hoofdtaak bij Taken om alle subtaken te zien.':'Wis het filter om de gehele hoofdtaak af te vinken.')+'</small>':'')+'</span><span class="fold-chevron" aria-hidden="true">⌄</span></summary><div class="task-detail-body">'+(!flat&&!level&&kids.length?'<div class="subtasks">'+kids.map(c=>mobileTaskRow(t,c,false,level+1)).join('')+'</div>':'')+'<div class="task-detail-actions">'+controls+'</div>'+rm215TaskQuick(t,r)+(r.retired?attachmentTiles(t,key):'')+'</div></details></div>'
}

function taskRow(r,short=false){const t=trip(),kids=children(t,r);if(!short)return mobileTaskRow(t,r);return '<div class="task-tree">'+basicTaskRow(r,short)+(short?'':('<div class="task-tools">'+btn('↑','move-task','link-button','data-id="'+esc(r.id)+'" data-delta="-1" aria-label="Taak omhoog"')+btn('↓','move-task','link-button','data-id="'+esc(r.id)+'" data-delta="1" aria-label="Taak omlaag"')+(!r.parentKey?btn('+ Subtaak','add-subtask','link-button','data-id="'+esc(r.id)+'"'):'')+linkDocs(t,'task:'+r.id)+'</div>'))+(kids.length?'<div class="subtasks">'+kids.map(c=>basicTaskRow(c,short)+(short?'':linkDocs(t,'task:'+c.id))).join('')+'</div>':'')+'</div>'}
function overview(t){
 const p=counts(t,'item'),a=counts(t,'task'),activities=t.activities.length;
 const tile=(id,title,sub,bar='')=>{const summary=['tasks','pack'].includes(id);return '<'+(summary?'div':'button type="button"')+' class="home-tile '+(summary?'home-status':'')+'" '+(summary?'data-status-kind="'+id+'"':'data-nav="'+id+'"')+'>'+iconTile(PAGE_ICONS[id])+'<span><strong>'+esc(title)+'</strong><small>'+esc(sub)+'</small>'+bar+'</span>'+(summary?'':icon('chevron'))+'</'+(summary?'div':'button')+'>'};
 const modes=[...new Set([...t.legs.map(l=>l.type),...t.stays.map(x=>x.type)].filter(Boolean))];
 return '<section class="home-hero"><div class="home-hero-heading"><div><div class="home-dates">'+icon('calendar')+esc(formatDate(t.start))+' – '+esc(formatDate(t.end))+'</div><h1>Reisoverzicht</h1><p>'+esc(t.countryCodes.map(countryLabel).join(' · ')||t.dest)+'</p></div><div class="home-days"><strong>'+esc(tripDays(t)??'–')+'</strong><span>reisdagen</span></div></div><div class="home-meta">'+icon('users')+' '+esc(travelers(t).map(x=>x.name).join(' · '))+' <span>· '+esc(profileLabel(t))+'</span></div><div class="home-modes">'+modes.map(x=>'<span>'+icon(typeIcon(x))+' '+esc(x)+'</span>').join('')+'</div><div class="home-actions">'+btn('Reisgegevens','context','subtle')+btn('Planning','planning','subtle')+'</div></section>'+
 '<div class="home-tiles">'+tile('tasks','Taken',(a.total-a.done)+' open',progress(a))+tile('pack','Paklijst',(p.total-p.done)+' te pakken',progress(p))+tile('dossier','Reisprogramma',activities+' activiteiten')+tile('documents','Documenten & notities',t.docs.length+' documenten · '+t.notes.length+' notities')+'</div>'+
 '<div class="overview-grid">'+mobileFold(t,'overview:tasks','Volgende taken','',sortedTasks(t).filter(r=>!r.done&&!r.retired&&!r.parentKey).slice(0,5).map(r=>taskRow(r,true)).join('')||'<p class="empty">Geen open taken.</p>','home-fold')+mobileFold(t,'overview:trip','Reis in vogelvlucht',t.legs.length+' trajecten · '+t.stays.length+' verblijven','<div class="timeline">'+[...t.legs,...t.stays].sort((a,b)=>(a.start||'9999').localeCompare(b.start||'9999')).map(l=>'<div class="list-row">'+iconTile(typeIcon(l.type))+'<div class="grow"><div class="row-title">'+esc(l.name||l.type)+'</div><small>'+esc(l.type)+' · '+esc(formatDate(l.start))+'</small></div></div>').join('')+'</div>','home-fold')+'</div>';
}

function packItemMeta(t,r,linkedIds=rmOccasionIds(t,r)){return [group!=='owner'?ownerName(t,r.owner):'',group!=='pouch'&&r.pouch&&r.pouch!=='Niet toegewezen'?r.pouch:'',group!=='bag'&&effectiveBag(t,r)!=='Niet toegewezen'?effectiveBag(t,r):'',...rmSelected(t).filter(o=>linkedIds.includes(o.id)).map(o=>o.name),r.separateId?'Apart meenemen':''].filter(Boolean).join(' · ')}
function packProgress(c,kind){return '<div class="pack-progress compact-progress"><div class="progress-label"><strong>'+(c.total-c.done)+(kind==='task'?' taken open':' nog te pakken')+'</strong><small>'+c.done+' van '+c.total+' '+(kind==='task'?'gereed':'ingepakt')+'</small></div>'+progress(c)+'</div>'}
const rm219ShowEmptyPack=new Set();
function packContent(t){
 const count=counts(t,'item'),occById=new Map(rmSelected(t).map(o=>[o.id,o.name])),candidateIndex=rm215OccIndex(t),rows=t.records.filter(r=>r.kind==='item'&&(filter==='retired'?r.retired:!r.retired)&&(filter==='open'?!r.done:filter==='done'?r.done:true)&&(!search||[r.label,r.cat,ownerName(t,r.owner),r.pouch,r.reason,...(candidateIndex.get(r.id)||[]).map(id=>occById.get(id))].join(' ').toLowerCase().includes(search.toLowerCase())));
 const occIndex=candidateIndex,selectedById=new Map(rmSelected(t).map(o=>[o.id,o]));
 const groups=new Map();if(group==='cat'&&filter==='active'&&!search)for(const cat of categories)groups.set(cat,[]);if(group==='occasion'){for(const o of selectedById.values())groups.set(o.id,[])}if(group==='pouch')for(const p of ['Niet toegewezen',...t.pouchNames])groups.set(p,[]);if(group==='bag')for(const b of ['Niet toegewezen',...t.bags])groups.set(b,[]);for(const r of rows){const names=group==='occasion'?(occIndex.get(r.id)||[]):[group==='bag'?effectiveBag(t,r):r[group]||'Niet toegewezen'];for(const k of names.length?new Set(names):['Niet aan gelegenheid gekoppeld']){if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r)}}

 const compact=true,emptyKey=t.id+':'+group,emptyCount=[...groups.values()].filter(rs=>!rs.length).length,showEmpty=rm219ShowEmptyPack.has(emptyKey),visibleGroups=[...groups].filter(([,rs])=>rs.length||showEmpty);
 const groupsLabel={cat:'Categorie',owner:'Persoon',pouch:'Pouch',bag:'Bagage',occasion:'Gelegenheid'},statusLabel={active:'Alle actieve Items',open:'Nog inpakken',done:'Ingepakt',retired:'Niet meer relevant'};
 const select=(id,lab,values,current)=>'<label>'+lab+'<select id="'+id+'" aria-label="'+lab+'">'+Object.entries(values).map(([v,l])=>'<option value="'+v+'" '+(current===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label>';
 return rfHeader('Paklijst','Tik een Item aan om te bewerken; veeg naar rechts om af te vinken of naar links voor acties. Op de computer gebruik je de drie puntjes.',btn('+ Item','add-item','rf-link'))+packProgress(count,'item')+(t.flow?'':checklistSuggestions(t,'item'))+(rmUndo?.tripId===t.id?'<div class="suggestion-strip">Items verwijderd '+btn('Ongedaan maken','pack-undo','subtle')+'</div>':'')+
 '<div class="list-tools"><label class="search-control">'+icon('search')+'<input id="pack-search" type="search" placeholder="Zoek Items…" aria-label="Zoeken in paklijst" value="'+esc(search)+'"></label>'+'<div class="rf-pack-filters">'+select('pack-group-select','Groeperen',groupsLabel,group)+select('pack-filter','Status',statusLabel,filter)+'</div>'+mobileFold(t,'pack:tools','Meer opties','', '<div class="toolbar">'+btn('Bagage beheren','bags','subtle')+btn('Items kiezen','selection','rf-link')+btn('Meerdere verwijderen','pack-bulk-remove','subtle')+btn('Alles uitklappen','pack-expand','subtle')+btn('Alles inklappen','pack-collapse','subtle')+(emptyCount?btn((showEmpty?'Verberg':'Toon')+' lege groepen · '+emptyCount,'rm219-pack-empty','subtle'):'')+'</div>','compact-options')+'</div>'+
 '<div class="pack-groups">'+visibleGroups.map(([name,rs])=>{const key=group+':'+name,occ=group==='occasion'?selectedById.get(name):null,display=occ?occ.groupName+' · '+occ.name:name,drop=['cat','pouch','bag'].includes(group)?'data-drop-kind="'+group+'" data-drop-name="'+esc(name)+'"':'';return '<details class="card compact-pack group-tone '+groupTone(name)+'" data-pack-group="'+esc(key)+'" '+(packOpen.has(key)||search?'open':'')+' '+drop+'><summary '+drop+'><strong class="group-name">'+iconTile(group==='cat'?categoryIcon(name):group==='owner'?'users':'bag')+esc(group==='owner'?ownerName(t,name):display)+'</strong><span>'+ (compact?(rs.length&&rs.every(x=>x.done)?'<span class="group-ready">✓ Gereed</span>':rs.length?rs.filter(x=>!x.done).length+' te pakken':'Leeg'):rs.filter(x=>!x.done).length+' open · '+rs.length+' '+(rs.length===1?'item':'Items'))+'</span></summary><div '+drop+'>'+((filter!=='retired'&&(group!=='occasion'||!!occ))?'<div class="group-add-toolbar">'+btn('+ Item','pack-local-add','rf-link','data-kind="'+group+'" data-name="'+esc(name)+'"')+btn('+ Meerdere','pack-local-bulk','rf-link','data-kind="'+group+'" data-name="'+esc(name)+'"')+'</div>':'')+rs.map(r=>rfPackRow(t,r,occIndex.get(r.id)||[])).join('')+(!rs.length?'<p class="small compact-empty">Nog geen Items.</p>':'')+'</div></details>'}).join('')+'</div>'+(!visibleGroups.length?'<div class="card empty">Geen Items in deze weergave.</div>':'')
}

function tasksContent(t){
 const owners=taskOwnerOptions(t);if(!owners.some(([k])=>k===taskOwner))taskOwner='all';
 const c=counts(t,'task'),flat=taskOwner!=='all'||taskFilter!=='active'||taskPhase!=='Alle fasen';
 const rows=sortedTasks(t).filter(r=>taskMatches(t,r)&&(flat||!r.parentKey)),sources=rfSources(t).tasks;
 const filterbar='<div class="rf-task-filters"><div class="rf-task-status" aria-label="Taakstatus">'+[['open','Open'],['active','Alle'],['done','Gereed'],['retired','Niet relevant']].map(([v,l])=>btn(l,'flow-task-filter','rf-status-button '+(taskFilter===v?'active':''),'data-value="'+v+'" aria-pressed="'+(taskFilter===v)+'"')).join('')+'</div><div class="rf-task-selects"><select id="task-phase" aria-label="Taakfase">'+opts(['Alle fasen',...phases],taskPhase)+'</select><select id="task-owner" aria-label="Verantwoordelijke">'+owners.map(([v,l])=>'<option value="'+esc(v)+'" '+(taskOwner===v?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></div></div>';
 return rfHeader('Takenlijst','Vink taken af en bekijk ze per tijdsfase. Tik op de naam om te bewerken; extra details zijn beschikbaar via het pijltje. Voorgestelde modules staan in stap 4.',btn('+ Taak','add-task','rf-link'))+packProgress(c,'task')+
 (t.flow?.taskReady?'':'<div class="rf-activate">Nog niet alle voorstellen toegepast. '+btn('Bekijk modules','review-modules','rf-link')+'</div>')+filterbar+((taskOwner!=='all'||taskPhase!=='Alle fasen')?'<p class="small task-result-count">'+rows.length+' passende taken</p>':'')+
 phases.filter(p=>rows.some(r=>r.phase===p)).map(p=>{const groupRows=rows.filter(r=>r.phase===p),body=groupRows.map(r=>mobileTaskRow(t,r,false,0,flat,sources)).join(''),count=groupRows.filter(r=>!r.done).length+' open · '+groupRows.length+' '+(flat?'taken':'hoofdtaken');return mobileFold(t,'tasks:'+p,p,count,body,'mobile-phase',false)}).join('')+(!rows.length?'<div class="empty card">Geen taken in deze weergave.</div>':'');
}

function pack(t){return packContent(t)+reusePanel('item')}
function tasks(t){return tasksContent(t)+reusePanel('task')}
// Read-only overview: uses the same itinerary and saved day ordering as the editor.
// No new persisted settings, no recalculation of booking times, no file contents.
function compactInfo(t,key,seen){
 const notes=t.notes.filter(n=>n.link===key&&!seen.has('note:'+n.id));
 const docs=t.docs.filter(d=>hasDocLink(d,key)&&!sensitiveCategory(docCategory(d))&&!seen.has('doc:'+key+':'+d.id));
 for(const n of notes)seen.add('note:'+n.id);for(const d of docs)seen.add('doc:'+key+':'+d.id);
 return (notes.length?'<div class="itinerary-notes">'+notes.map(n=>'<div class="compact-note"><strong>'+icon('note')+' '+esc(n.title)+'</strong>'+(n.body&&n.body!==n.title?'<p>'+esc(n.body)+'</p>':'')+'</div>').join('')+'</div>':'')+(docs.length?'<div class="itinerary-files"><span class="field-caption">Bijlagen</span><ul>'+docs.map(d=>'<li>'+icon('file')+' <span>'+esc(d.title)+'</span></li>').join('')+'</ul></div>':'');
}
function compactLine(parts,cls='compact-detail'){const values=parts.filter(v=>v!==undefined&&v!==null&&String(v).trim());return values.length?'<p class="'+cls+'">'+esc(values.join(' · '))+'</p>':''}
function itineraryFields(pairs){const values=pairs.filter(([,v])=>v!==undefined&&v!==null&&String(v).trim());return values.length?'<dl class="itinerary-fields">'+values.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>':''}
function compactRow(time,title,details='',kind='',symbol='calendar'){
 return '<div class="compact-entry '+kind+'"><div class="compact-time">'+esc(time||'—')+'</div><div class="compact-copy"><div class="itinerary-card-heading">'+icon(symbol)+'<strong>'+esc(title)+'</strong></div>'+details+'</div></div>';
}
function compactEvent(t,e,seen,calc=null){
 const estimate=calc?.flex, time=estimate?minuteClock(calc.begin):e.time, end=estimate?minuteClock(calc.end):e.endTime;
 const status=estimate?(time?(calc.latest?'Uiterlijk geschat':'Geschat'):'Tijd niet vastgesteld'):!time?(e.kind==='activity'&&e.date?'Vrij te plannen':'Tijd onbekend'):'';
 const key='booking:'+e.key,first=!seen.has(key);seen.add(key);
 const label=[time,end&&time?'– '+end:''].filter(Boolean).join(' ');
 const basic=[['Soort',e.detail],['Status',e.status],['Tijd',status]];
 const specifics=e.kind==='stay'?[['Adres / plaats',e.address],['Verblijfsperiode',e.start||e.end?formatDate(e.start)+' – '+formatDate(e.end):''],['Duur',e.nights!=null?e.nights+' nachten':''],['Inchecken gepland',e.plannedCheckin],['Uitchecken gepland',e.plannedCheckout],['Inchecken vanaf',e.checkinFrom],['Uitchecken uiterlijk',e.checkoutBy]]:e.kind==='leg'?[['Vertrek', [e.fromPlace,e.fromAddress].filter(Boolean).join(', ')],['Aankomst',[e.toPlace,e.toAddress].filter(Boolean).join(', ')],['Vervoerder',e.carrier],['Afstand',e.distance!=null?e.distance+' km':''],['Reistijd',e.durationMinutes!=null&&e.durationMinutes!==''?durationLabel(e.durationMinutes):'']]:[['Locatie',eventLocation(e)]];
 const booking=first?[['Boekingsreferentie',compactReferences?e.ref:''],['Geboekt via',e.bookedVia],['Boekingscontact',e.bookingPhone],['Direct contact',e.directPhone]]:[];
 return compactRow(label,e.title,itineraryFields([...basic,...specifics,...booking])+(first&&e.info?'<div class="compact-note"><strong>Bijzonderheden</strong><p>'+esc(e.info)+'</p></div>':'')+compactInfo(t,e.key,seen)+(calc?.warning?compactLine([calc.warning],'compact-warning'):''),'itinerary-'+e.kind,typeIcon(e.detail,e.kind));
}
function compactRoute(r,calc=null,warning=''){
 const label=calc?([minuteClock(calc.begin),calc.end!=null&&calc.begin!=null?'– '+minuteClock(calc.end):''].filter(Boolean).join(' ')):'';
 const timeStatus=calc?(label?(calc.latest?'Uiterlijk geschat':'Geschat'):'Tijd niet vastgesteld'):'';
 return compactRow(label,'Route · '+(r.from||'Vertrek onbekend')+' – '+(r.to||'Aankomst onbekend'),itineraryFields([['Vervoer',r.mode!=='Niet bepaald'?r.mode:''],['Reistijd',durationLabel(r.minutes)],['Afstand',r.km!=null&&r.km!==''?r.km+' km':''],['Extra tijd',Number(r.buffer)>0?'buffer '+durationLabel(r.buffer):''],['Tijd',timeStatus],['Bron',r.source]])+(r.note?'<div class="compact-note"><strong>Bijzonderheden</strong><p>'+esc(r.note)+'</p></div>':'')+compactLine([warning,calc?.warning,r.needsReview?'Reistijd opnieuw controleren':''].filter(Boolean),'compact-warning'),'compact-route',typeIcon(r.mode));
}
function compactDay(t,d,events,seen=new Set()){
 const rows=events.filter(e=>e.date===d),routes=t.routeSegments.filter(r=>r.date===d),used=new Set();
 const context=[...t.stays.filter(x=>x.start&&x.end&&x.start<d&&x.end>d).map(x=>compactRow('','Verblijf · '+(x.name||x.type),itineraryFields([['Adres / plaats',x.address||x.place],['Verblijfsperiode',formatDate(x.start)+' – '+formatDate(x.end)]]),'compact-context itinerary-stay',typeIcon(x.type,'stay'))),...t.legs.filter(x=>x.start&&x.end&&x.start<d&&x.end>d).map(x=>compactRow('','Onderweg · '+(x.name||x.type),itineraryFields([['Vervoer',x.type],['Traject',[x.from,x.to].filter(Boolean).join(' – ')]]),'compact-context itinerary-leg',typeIcon(x.type,'leg')))].join('');
 let body='';
 if(t.dayPlans?.[d]){
   body=calculateDay(t,d,t.dayPlans[d]).map(x=>x.r?compactRoute(x.r,x):compactEvent(t,x.e,seen,x)).join('');
 }else{
   const group=items=>items.map((e,i)=>{const a=items[i-1],r=routePair(a,e)?routeFor(t,d,a,e):null;let prefix='';if(r){used.add(r.id);const gap=routeGap(r,a,e);prefix=compactRoute(r,null,gap===null?'':gap<0?(-gap)+' min tekort volgens ingevoerde tijden en buffer':gap+' min over volgens ingevoerde tijden en buffer')}return prefix+compactEvent(t,e,seen)}).join('');
   body=group(rows.filter(e=>e.time))+group(rows.filter(e=>!e.time&&e.kind!=='activity'))+group(rows.filter(e=>!e.time&&e.kind==='activity'));
   body+=routes.filter(r=>!used.has(r.id)).map(r=>compactRoute(r,null,'Volgorde nog niet vastgesteld')).join('');
 }
 return '<section class="compact-day"><h2>'+esc(Number.isFinite(Date.parse(d+'T12:00:00Z'))?new Intl.DateTimeFormat('nl-NL',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z')):d)+'</h2>'+context+body+(!context&&!body?'<p class="compact-empty">Geen geplande momenten</p>':'')+'</section>';
}
function compactItinerary(t){
 const events=itineraryEvents(t),{dates,truncated}=itineraryDates(t,events),undated=events.filter(e=>!e.date),seen=new Set(),general=compactInfo(t,'trip',seen);
 const dated=dates.map(d=>compactDay(t,d,events,seen)).join('');
 const unknown=undated.map(e=>compactEvent(t,e,seen)).join('')+t.routeSegments.filter(r=>!r.date).map(r=>compactRoute(r,null,'Datum en volgorde nog niet vastgesteld')).join('');
 return '<article class="compact-itinerary"><header class="compact-trip"><h1>'+esc(t.name)+'</h1>'+compactLine([t.dest,t.start||t.end?formatDate(t.start)+' – '+formatDate(t.end):'Datum nog niet ingevuld'])+'<p class="compact-legend">Lokale tijden · geschatte tijden zijn gemarkeerd · bijlagen alleen bij naam.'+(compactReferences?'':' Het veld boekingsreferentie is verborgen; notities kunnen boekingsdetails bevatten.')+'</p></header>'+
 dated+(unknown?'<section class="compact-day"><h2>Datum nog niet ingevuld</h2>'+unknown+'</section>':'')+
 (general?'<section class="compact-day"><h2>Algemene reisinformatie</h2>'+general+'</section>':'')+(truncated?'<p class="compact-warning">Maximaal 366 opeenvolgende reisdagen, plus geplande data.</p>':'')+(!dates.length&&!unknown?'<p class="compact-empty">Nog geen reisplanning.</p>':'')+'</article>';
}
function prepareItineraryPrint(){if(!ready)return false;
 const el=$('#print-itinerary');if(!el||page!=='dossier'||infoView==='files')return false;
 el.innerHTML=compactItinerary(trip());document.body?.classList.add('printing-itinerary');return true;
}
function clearItineraryPrint(){const el=$('#print-itinerary');if(el)el.innerHTML='';document.body?.classList.remove('printing-itinerary')}
function printItinerary(){if(!window.confirm('Afdrukken of opslaan als PDF maakt een leesbare kopie buiten de kluis. Doorgaan?'))return;if(prepareItineraryPrint())try{window.print()}catch(e){clearItineraryPrint();toast('Afdrukken niet beschikbaar')}}
window.addEventListener('beforeprint',()=>{if(!prepareItineraryPrint())clearItineraryPrint()});
window.addEventListener('afterprint',clearItineraryPrint);
function dossier(t){
 if(infoView==='files')return documentRegister(t);
 if(infoView==='compact')return header('Reisprogramma','Compact, chronologisch overzicht zonder knoppen bij iedere regel. Afdrukken of PDF bewaren maakt een leesbare kopie buiten de kluis.',btn('Bewerken','info-timeline','subtle')+btn('Afdrukken / PDF','print-itinerary','button'))+mobileFold(t,'program:options','Weergaveopties',compactReferences?'Referenties zichtbaar':'Referenties verborgen',btn(compactReferences?'Referenties verbergen':'Referenties tonen','compact-refs','subtle','aria-pressed="'+compactReferences+'"'),'compact-options program-options')+compactItinerary(t);
 const events=itineraryEvents(t),{dates,truncated}=itineraryDates(t,events),undated=events.filter(e=>!e.date&&e.kind!=='activity');
 const general=t.docs.filter(x=>hasDocLink(x,'trip')).length+t.notes.filter(x=>x.link==='trip').length;
 return header('Reisprogramma','Chronologisch overzicht met boekingsdetails en gekoppelde informatie. Tijden zijn lokaal ingevoerd; afstanden worden niet automatisch berekend.',btn('Vandaag','today','subtle')+btn('+ Activiteit','add-activity','rf-link'))+rm216Nav(t,'dossier')+
 (rm219QueueRows(t).length>0?'<p class="small">Nog te plannen: '+rm219QueueRows(t).length+'</p>':'')+
 '<p class="small program-caveat">Tijden lokaal; afstanden niet automatisch berekend.</p><div class="toolbar">'+btn('Voorbeeld','info-compact','subtle')+btn('PDF / print','print-itinerary','subtle')+'</div><div class="day-list">'+dates.map(d=>dayCard(t,d,events)).join('')+'</div>'+
 (truncated?'<p class="warning-box">Voor deze lange reis worden maximaal 366 opeenvolgende reisdagen getoond, plus alle expliciet geplande data.</p>':'')+
 (undated.length?'<section class="card section-gap"><h2>Nog te plannen</h2>'+undated.map(e=>eventCard(t,e)).join('')+'</section>':'')+
 (!dates.length&&!undated.length?'<div class="empty card">Voeg vervoer, verblijven of activiteiten toe aan de planning.</div>':'')+
 '<section class="card section-gap"><h2>Algemene reisinformatie</h2>'+linkedInfoInline(t,'trip')+(!general?'<p class="small">Nog geen algemene notities of bijlagen.</p>':'')+'</section>'
}
const docCategories=['Hotels en accommodaties','Vervoer','Evenementen en activiteiten','Officiële reisdocumenten','Abonnementen & toegangspassen','Reisverzekering','Gezondheid','Overig'];
function categoryForLink(key){return ({leg:'Vervoer',stay:'Hotels en accommodaties',activity:'Evenementen en activiteiten'})[String(key||'').split(':')[0]]||'Overig'}
function docCategory(d){return blockedCategory(d.category)||docCategories.includes(d.category)?d.category:categoryForLink(d.link)}
function sensitiveCategory(c){return blockedCategory(c)||['Gezondheid','Reisverzekering'].includes(c)}
function quickDoc(d){return ['Officiële reisdocumenten','Abonnementen & toegangspassen'].includes(docCategory(d))}
function quickDocs(t){const docs=t.docs.filter(quickDoc);return docs.length?mobileFold(t,'quick-docs','Snel tonen',docs.length+' documenten','<div class="document-tiles">'+docs.map(d=>documentTile(t,d)).join('')+'</div>','home-fold'):''}

function documentRegister(t){
 const all=[...t.docs.map(x=>({...x,source:'doc'})),...t.notes.map(x=>({...x,source:'note'}))].filter(x=>(x.source==='note'||!blockedCategory(docCategory(x)))&&(!infoQuery||[x.title,x.body,docCategory(x),linkName(t,x)].join(' ').toLowerCase().includes(infoQuery.toLowerCase()))&&(docFilter==='all'||(docFilter==='notes'?x.source==='note':x.source==='doc'&&(docFilter==='refs'?x.type==='Verwijzing':docFilter==='files'?x.type!=='Verwijzing':true))));
 const groups=new Map();
 if(infoSort==='category')for(const c of docCategories.filter(c=>!sensitiveCategory(c)))groups.set(c,[]);
 all.sort((a,b)=>a.title.localeCompare(b.title,'nl'));
 for(const x of all){
  const name=infoSort==='date'?(linkDate(t,x.link)?formatDate(linkDate(t,x.link)):'Zonder datum / algemene informatie'):infoSort==='link'?linkName(t,x):x.source==='note'?'Notities':docCategory(x);
  if(!groups.has(name))groups.set(name,[]);groups.get(name).push(x)
 }
 const show=[...groups].filter(([,rows])=>rows.length),sorts={category:'Categorie',date:'Datum nodig',link:'Gekoppeld onderdeel'},types={all:'Alles',files:'Bestanden',notes:'Notities',refs:'Verwijzingen'};
 return header('Documenten & notities','Tik op een tegel voor de volledige titel, inhoud, koppelingen en bewerken. Zoek op naam, tekst of boeking.',btn('+ Informatie','add-doc','button')+btn('+ Link','rm215-link-add','subtle','data-link="trip"')+btn('+ Verwijzing','add-reference','subtle','data-category="Overig"'))+
 '<div class="warning-box">Geen identiteitskopieën, betaalgegevens, inloggegevens of vertrouwelijke boekingscodes. Medische documenten en polissen: gebruik een verwijzing.</div>'+
 '<div class="list-tools section-gap"><label class="search-control">'+icon('search')+'<input id="info-search" type="search" value="'+esc(infoQuery)+'" placeholder="Zoek document of notitie…" aria-label="Zoek documenten en notities"></label>'+mobileFold(t,'docs:filters','Filters',sorts[infoSort]+' · '+types[docFilter],'<div class="task-filterbar"><label>Groeperen<select id="info-sort">'+Object.entries(sorts).map(([v,l])=>'<option value="'+v+'" '+(v===infoSort?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label>Soort<select id="doc-filter">'+Object.entries(types).map(([v,l])=>'<option value="'+v+'" '+(v===docFilter?'selected':'')+'>'+l+'</option>').join('')+'</select></label>'+btn('Wis filters','clear-doc-filters','link-button')+'</div>','filter-fold',docFilter!=='all'||infoSort!=='category')+'</div>'+
 '<div class="document-groups">'+show.map(([name,rows])=>mobileFold(t,'docs:'+infoSort+':'+name,name,rows.length+' '+(rows.length===1?'onderdeel':'onderdelen'),'<div class="document-tiles">'+rows.map(x=>documentTile(t,x,x.source==='note')).join('')+'</div>','doc-group',!!infoQuery)).join('')+'</div>'+
 (!all.length?'<div class="card empty">Geen informatie in deze weergave.</div>':'')+mobileFold(t,'docs:add-category','Toevoegen per categorie','', '<div class="toolbar">'+docCategories.map(cat=>btn(cat,sensitiveCategory(cat)?'add-reference':'add-category-doc','subtle','data-category="'+esc(cat)+'"')).join('')+'</div>','compact-options');
}

function referenceModal(d=null,category='Gezondheid'){
 const t=trip();openModal(d?'Verwijzing bewerken':'Beveiligde documentverwijzing',modalForm(modalSelect('category','Categorie',docCategories,d?.category||category)+personSelect(t,'owner','Voor',d?.owner||'Ikzelf',true)+modalField('title','Documentnaam',d?.title||'','text','required')+modalField('body','Waar bewaard? (geen geheime gegevens)',d?.body||'')+'<div class="field full-row"><small>Bijvoorbeeld: in beveiligde kluis. Geen documentnummer, wachtwoord, BSN, kaartnummer, pincode of beveiligingscode invoeren.</small></div>'+(d?btn('Verwijder verwijzing','delete-reference','danger','type="button" data-id="'+esc(d.id)+'"'):'')),fd=>{const x=Object.fromEntries(fd);if(!x.title.trim()||blockedCategory(x.category)){toast('Deze categorie is uitgesloten');return}const item={...x,id:d?.id||uid(),type:'Verwijzing',link:d?.link||'trip'};if(d)Object.assign(d,item);else t.docs.push(item);change();closeModal();render()})
}
function informationIndex(t){return documentRegister(t)}

const vaccineFields=[['product','Vaccin / productnaam'],['manufacturer','Fabrikant'],['batch','Batch- / lotnummer'],['doseNumber','Dosis / herhaling (volgens boekje)'],['clinician','Naam behandelaar'],['clinicianRole','Functie behandelaar'],['center','Instelling / vaccinatiecentrum'],['centerAddress','Adres instelling'],['centerCountry','Land van toediening'],['validFrom','Geldig vanaf (volgens bewijs)','date'],['validUntil','Geldig tot (volgens bewijs)','date'],['validityText','Geldigheid zoals vermeld (optioneel)'],['signature','Handtekening aanwezig?','status'],['stamp','Officiële stempel aanwezig?','status'],['certificateRef','Verwijzing naar originele bewijs (geen ID-nummers)']];
function vaccineSummary(x){return '<div class="vaccine-detail"><dl>'+[['Toegediend',x.date?formatDate(x.date):''],['Vaccin',x.product],['Fabrikant',x.manufacturer],['Batch',x.batch],['Dosis',x.doseNumber],['Behandelaar',[x.clinician,x.clinicianRole].filter(Boolean).join(' · ')],['Instelling',[x.center,x.centerAddress,x.centerCountry].filter(Boolean).join(' · ')],['Geldig vanaf',x.validFrom?formatDate(x.validFrom):''],['Geldig tot',x.validUntil?formatDate(x.validUntil):''],['Geldigheid',x.validityText],['Handtekening',x.signature],['Stempel',x.stamp],['Bewijs',x.certificateRef],['Bevestigde vervolgdatum',x.next?formatDate(x.next):'']].filter(([,v])=>v).map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl></div>'}
function healthPage(t){
 const roles=[...new Set([...travelers(t).map(p=>p.id),...t.healthRecords.map(x=>x.owner)])];
 return '<div class="section-head"><h2>Medicijnen & inentingen</h2>'+btn('+ Toevoegen','add-health','button')+'</div>'+'<div class="warning-box">Bewaar hier geen vertrouwelijke medische gegevens. Gebruik algemene herinneringen of een verwijzing naar je beveiligde documenten. Dit overzicht is geen vaccinatiebewijs; Reismanager berekent geen medische geldigheid.</div>'+roles.map(owner=>'<section class="card section-gap"><div class="card-title"><h2>'+esc(ownerName(t,owner))+'</h2></div><div class="grid grid-2">'+['Medicijn','Inenting'].map(kind=>{const rows=t.healthRecords.filter(x=>x.owner===owner&&x.kind===kind).sort((a,b)=>(b.date||'').localeCompare(a.date||''));return '<div><div class="card-title"><h3>'+esc(kind==='Medicijn'?'Medicijnen':'Inentingen')+'</h3>'+btn('+ '+kind,'add-health','subtle','data-owner="'+esc(owner)+'" data-kind="'+kind+'"')+'</div>'+rows.map(x=>kind==='Inenting'?'<details class="vaccine-card"><summary><strong>'+esc(x.name)+'</strong><small>'+esc([x.date?formatDate(x.date):'Datum onbekend',x.product,x.doseNumber].filter(Boolean).join(' · '))+'</small></summary>'+vaccineSummary(x)+(x.note?'<p class="info-text">'+esc(x.note)+'</p>':'')+btn('Bewerk','edit-health','subtle','data-id="'+esc(x.id)+'"')+'</details>':'<div class="list-row"><div class="grow"><strong>'+esc(x.name)+'</strong><p>'+esc([x.dose,x.schedule,x.amount].filter(Boolean).join(' · '))+'</p>'+(x.note?'<small>'+esc(x.note)+'</small>':'')+'</div>'+btn('Bewerk','edit-health','subtle','data-id="'+esc(x.id)+'"')+'</div>').join('')+(!rows.length?'<p class="small section-gap">Nog niets vastgelegd.</p>':'')+'</div>'}).join('')+'</div></section>').join('');
}
function healthModal(x=null,owner='Ikzelf',kind='Medicijn'){
 const t=trip(),k=x?.kind||kind;openModal(x?'Gezondheidsitem bewerken':'Gezondheidsitem toevoegen',modalForm('<div class="full-row warning-box">Geen vertrouwelijke medische gegevens invullen. Gebruik een algemene herinnering of een verwijzing.</div>'+personSelect(t,'owner','Persoon',x?.owner||owner)+modalSelect('kind','Type',['Medicijn','Inenting'],k).replace('<select id="modal-kind"','<select data-health-kind id="modal-kind"')+modalField('name','Medicijn / inenting (geen persoonlijke medische gegevens)',x?.name||'','text','required')+'<div class="full-row health-medicine" '+(k==='Medicijn'?'':'hidden')+'><div class="form-grid">'+modalField('dose','Voorgeschreven dosering',x?.dose||'')+modalField('schedule','Gebruik / tijdschema',x?.schedule||'')+modalField('amount','Mee te nemen hoeveelheid',x?.amount||'')+'</div></div><div class="full-row health-vaccine" '+(k==='Inenting'?'':'hidden')+'><div class="form-grid"><div class="full-row warning-box">Eén registratie per toegediende dosis. Velden volgens het internationale vaccinatiebewijs, met aanvullende notitievelden. Laat onbekende informatie leeg.</div>'+modalField('date','Datum toediening',x?.date||'','date')+vaccineFields.map(([key,label,type])=>type==='status'?modalSelect(key,label,['Onbekend','Ja','Nee','Niet van toepassing'],x?.[key]||'Onbekend'):modalField(key,label,x?.[key]||'',type||'text')).join('')+modalField('next','Bevestigde vervolgdatum (optioneel)',x?.next||'','date')+'</div></div>'+modalField('note','Bron / bijzonderheden',x?.note||'')+(x?btn('Verwijder','delete-health','danger','type="button" data-id="'+esc(x.id)+'"'):'')),fd=>{const o=Object.fromEntries(fd);if(!o.name.trim())return;if(o.kind==='Medicijn'){for(const k of ['date','next',...vaccineFields.map(f=>f[0])])delete o[k]}else{delete o.dose;delete o.schedule;delete o.amount;if(o.validFrom&&o.validUntil&&o.validUntil<o.validFrom){toast('Geldig tot ligt vóór geldig vanaf; controleer het originele bewijs.');return}}const z={...o,id:x?.id||uid()};if(x)t.healthRecords=t.healthRecords.map(y=>y.id===x.id?z:y);else t.healthRecords.push(z);change();closeModal();render()})
}
const sosCategories=['Nooddiensten','Ambassade / consulaat','Zorg','Reisverzekering / alarmcentrale','Zorgverzekering','Familie / contactpersoon','Hondenopvang','Dierenarts','Huis / sleutelhouder','Pechhulp / verhuurder','Reisorganisatie','Overig'];
const bzDirectory='https://www.nederlandwereldwijd.nl/contact/ambassades-consulaten-generaal',bzContact='https://www.nederlandwereldwijd.nl/contact',bzApi='https://opendata.nederlandwereldwijd.nl/v2/sources/nederlandwereldwijd/infotypes/countries/';
const bzSnapshotDate='2026-12-27';
const thaiOffice={name:'Nederlandse ambassade Bangkok',phone:'+66 23 09 52 00',address:'Central Park Offices, 22nd floor, 92 Rama IV Road, Silom, Bangrak, Bangkok 10500, Thailand',hours:'Balie op afspraak',website:'https://www.netherlandsandyou.nl/web/thailand/about-us/contact-embassy-bangkok',category:'Ambassade / consulaat'};
const lookupCountries={
 irl:{name:'Ierland',slug:'ierland',aliases:['ierland','ireland'],emergency:[['Algemeen alarmnummer','112']],offices:[
 {name:'Nederlandse ambassade Dublin',phone:'+353 1 281 5864',phones:[{number:'+353 1 281 5864',comment:'Consulaire vragen'},{number:'+31 247 247 247',comment:'Vanuit Nederland / NederlandWereldwijd'}],address:'8 Claremont Road, Sandymount, Dublin 4, D04 XY86, Ierland',hours:'Balie op afspraak',website:bzDirectory+'/ierland/ambassade-dublin'},
 {name:'Honorair consul Cork, Kerry en Limerick',phone:'+353 87 230 8965',email:'Val.Cummins@simplybluegroup.com',address:'Centre Park House, Centre Park Road, Blackrock, Cork, T12 RKON, Ierland',website:'https://www.netherlandsandyou.nl/web/ireland/honorary-consul-cork-kerry-and-limerick',note:'Geen aanvraag van reisdocumenten of visa bij de honorair consul.'}],note:'Momentopname van officiële websites; raadpleeg voor consulaire dienstverlening de ambassade.'},
 gbr:{name:'Verenigd Koninkrijk',slug:'verenigd-koninkrijk',aliases:['uk','vk','verenigd koninkrijk','united kingdom','great britain','engeland','schotland','wales','noord ierland'],emergency:[['Algemeen alarmnummer','112']],offices:[
 {name:'Nederlandse ambassade Londen',phone:'+44 20 75 90 32 00',address:'38 Hyde Park Gate, Londen SW7 5DP, Verenigd Koninkrijk',hours:'Alleen op afspraak',website:bzDirectory+'/verenigd-koninkrijk/ambassade-londen'},
 {name:'Honorair consul Dover',phone:'01304 248 322',email:'dover@nlhonoraryconsul.nl',hours:'Afspraak telefonisch; ontvangstadres op afspraak',website:'https://www.netherlandsandyou.nl/web/united-kingdom/about-us/honorary-consuls-united-kingdom'},
 {name:'Honorair consul Stirling (Schotland)',phone:'+44 7531 799153',email:'stirling@nlhonoraryconsul.nl',hours:'Afspraak telefonisch; ontvangstadres op afspraak',website:'https://www.netherlandsandyou.nl/web/united-kingdom/about-us/honorary-consuls-united-kingdom'}],note:'Voor andere regio’s: raadpleeg het overzicht van honoraire consuls; dit is geen volledige lijst.'},
 khm:{name:'Cambodja',slug:'cambodja',aliases:['cambodja','cambodia'],emergency:[['Politie','117'],['Ambulance','119'],['Brandweer','118']],offices:[thaiOffice,{name:'Honorair consul Siem Reap',phone:'+855 70 439 058',address:'Wat Polanka Road, Phum Boeng Dounpa, Sangkat Slorkram, Siem Reap, Cambodja',hours:'Op afspraak',website:'https://www.netherlandsandyou.nl/web/thailand/about-us/honorary-consul-siem-reap'},{name:'Honorair consul Phnom Penh',address:'M92, Street 121, Prey Kray Village, Snaor Commune, Kambol District, Phnom Penh, Cambodja',hours:'Op afspraak',website:'https://www.netherlandsandyou.nl/web/thailand/about-us/honorary-consul-phnom-penh',note:'Geen telefoon gepubliceerd; gebruik het contactformulier op de website.'}],note:'Geen Nederlandse ambassade in Cambodja; de ambassade in Bangkok verzorgt consulaire hulp.'},
 lao:{name:'Laos',slug:'laos',aliases:['laos','lao'],emergency:[['Algemeen alarmnummer','1191'],['Politie','212703'],['Ambulance','1623'],['Brandweer','1190']],offices:[thaiOffice,{name:'Honorair consul Vientiane',phone:'+856 20 555 297 87',address:'Wat Haysoke, 079/01 Rue Sethatirat, Hom 2, Chanthabouly, Vientiane, Laos',hours:'Alleen op afspraak',website:'https://www.netherlandsandyou.nl/web/laos/contact'}],note:'Geen Nederlandse ambassade in Laos; de ambassade in Bangkok verzorgt consulaire hulp. Controleer lokale bereikbaarheid voor je verblijfsplaats.'},
 tha:{name:'Thailand',slug:'thailand',aliases:['thailand','thai'],emergency:[['Algemeen alarmnummer','191'],['Toeristenpolitie','1155'],['Medische noodgevallen','1669'],['Brandweer','199']],offices:[thaiOffice,{name:'Honorair consul Chiang Mai',phone:'+66 946 152 399',address:'180/9 Village No. 7, T. San Phi Suea, A. Muang Chiang Mai, 50300 Thailand',hours:'Op afspraak',website:'https://www.netherlandsandyou.nl/web/thailand/honorary-consul-chiang-mai'}],note:'Niet alle honoraire consulaten hebben op dit moment volledige contactgegevens gepubliceerd.'}
};
function countryPanel(t){const parts=countryParts(t.dest);return '<div class="full-row country-panel"><label>Geselecteerde landen</label><div class="country-chips">'+t.countryCodes.map(c=>'<div class="country-chip">'+esc(countryLabel(c))+btn('×','remove-country','icon-button','data-country="'+esc(c)+'" aria-label="Verwijder '+esc(countryLabel(c))+'"')+'</div>').join('')+(!t.countryCodes.length?'<small>Geen land geselecteerd</small>':'')+'</div>'+(parts.unknown.length?'<small>Niet herkend als land: '+esc(parts.unknown.join(', '))+'. Selecteer de landen hieronder.</small>':'')+'<div class="toolbar country-add"><select id="country-add" aria-label="Land toevoegen"><option value="">Kies land of gebied</option>'+countryOptions.filter(c=>!t.countryCodes.includes(c.code)).map(c=>'<option value="'+esc(c.code)+'">'+esc(c.name)+'</option>').join('')+'</select>'+btn('+ Land','add-country','subtle')+btn('Landen herkennen','recognize-countries','subtle')+'</div><small>Controleer ook tussenlanden. De selectie bepaalt welke reisadviezen en consulaire gegevens zichtbaar zijn.</small></div>'}
function webLink(url,label){const x=String(url||'').trim();return /^https?:\/\/[^\s]+$/i.test(x)?'<a class="subtle map-link" href="'+esc(x)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>':''}
function phoneLink(n,comment=''){const x=String(n||'').trim(),clean=x.replace(/[\s().-]/g,'');return !/whats\s*app|sms|fax/i.test(comment)&&!(/^[+]\d.*\(0\)/.test(x))&&/^\+?\d{3,18}$/.test(clean)?'<a class="contact-phone" href="tel:'+esc(clean)+'">'+esc(x)+'</a>':esc(x)}
function mapsAddress(a){return a?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(a):''}
function contactPreview(x,options=''){const phones=x.phones?.length?x.phones:[{number:x.phone,comment:''},{number:x.altPhone,comment:'Alternatief'}];return '<div class="sos-contact"><div class="grow"><strong>'+esc(x.name)+'</strong><small class="sos-meta">'+esc([x.category,x.country,x.location,x.contactPerson].filter(Boolean).join(' · '))+'</small>'+phones.filter(p=>p.number).map(p=>'<div class="phone-line">'+phoneLink(p.number,p.comment)+(p.comment?'<small>'+esc(p.comment)+'</small>':'')+'</div>').join('')+(x.whatsapp?'<p>WhatsApp: '+esc(x.whatsapp)+'</p>':'')+(x.email?'<p>'+esc(x.email)+'</p>':'')+(x.address?'<p class="info-text">'+esc(x.address)+'</p>':'')+(x.hours?'<small class="sos-meta">'+esc(x.hours)+'</small>':'')+(x.reference?'<small class="sos-meta">Referentie: '+esc(x.reference)+'</small>':'')+(x.note?'<p class="info-text">'+esc(x.note)+'</p>':'')+'<div class="contact-links">'+webLink(x.website||x.source,'Website / officiële bron')+webLink(mapsAddress(x.address),'Kaart')+(x.source&&x.source!==x.website?webLink(x.source,'Bron'):'')+'</div><small class="sos-meta">'+esc(x.checked?'Geraadpleegd: '+formatDate(x.checked):'Niet gecontroleerd')+(x.lastmodified?' · Bronwijziging: '+esc(x.lastmodified):'')+'</small></div>'+options+'</div>'}
function snapshotContacts(code){const c=lookupCountries[code];if(!c){const d=publicBz?.officeDetails?.[code];if(!Array.isArray(d))return [];return d.map(x=>{const r=apiOffice(x,x,code,countryLabel(code),publicBz.retrievedAt.slice(0,10));return r&&{...r,origin:'Officiële API-momentopname',note:'Adres uit gedateerde API-momentopname; contact en openingstijden controleren via de officiële website.'}}).filter(Boolean)}const base={scope:'Op locatie',country:c.name,checked:bzSnapshotDate,origin:'Officiële webbron (momentopname)'};return [...c.emergency.map(([name,phone])=>({...base,name,phone,category:'Nooddiensten',source:'https://www.nederlandwereldwijd.nl/reisadvies/'+c.slug})),...c.offices.map(x=>({...base,...x,category:'Ambassade / consulaat',source:x.website}))]}
function bzContactCard(){return contactPreview({name:'NederlandWereldwijd / BZ-contactcenter',category:'Consulaire hulp voor Nederlanders',phone:'+31 247 247 247',whatsapp:'+31 857 737 400 (alleen berichten)',hours:'Telefonisch 24/7 bereikbaar',source:bzContact,checked:bzSnapshotDate})}
function safeBzDetailUrl(raw,code,id){try{const u=new URL(raw);if(u.hostname==='opendata.nederlandwereldwijd.nl'&&u.pathname.startsWith('/v2/sources/nederlandwereldwijd/infotypes/countries/')&&u.pathname.includes('/nl-representation/')){u.protocol='https:';u.search='?output=json&lang=nl';u.hash='';return u.href}}catch{}return /^[a-zA-Z0-9-]+$/.test(String(id||''))?bzApi+encodeURIComponent(code)+'/nl-representation/'+encodeURIComponent(id)+'?output=json&lang=nl':''}
function apiText(x){return typeof x==='string'?x.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim():''}
function apiPhones(x){const entries=Array.isArray(x.phonenumbers)?x.phonenumbers:[];const items=entries.map(p=>({number:apiText(p?.phone?.number),comment:apiText(p?.phone?.comment)})).filter(p=>p.number);if(!items.length){for(const [field,comment] of [['telephonenumbers','Telefoon'],['consulartelephonenumbers','Consulaire telefoon']])for(const n of Array.isArray(x[field])?x[field]:[])if(apiText(n))items.push({number:apiText(n),comment})}return [...new Map(items.map(p=>[p.number,p])).values()]}
function apiOffice(summary,detail,code,label,checked){const d=detail||summary;if(!d||!apiText(d.title||summary.title))return null;const phones=apiPhones(d).length?apiPhones(d):apiPhones(summary),address=Array.isArray(d.address)?d.address.map(apiText).filter(Boolean).join(', '):'',canonical=apiText(d.canonical||summary.canonical);return {name:apiText(d.title||summary.title),category:'Ambassade / consulaat',country:label,scope:'Op locatie',address,phones,phone:phones[0]?.number||'',email:apiText(d.emailaddress||summary.emailaddress),hours:apiText(d.consularopeningtimes),website:/^https:\/\/(?:www\.)?(?:nederlandwereldwijd\.nl|netherlandsworldwide\.nl|netherlandsandyou\.nl)(?:\/|$)/i.test(canonical)?canonical:bzDirectory,source:safeBzDetailUrl(summary.dataurl,code,summary.id)||bzDirectory,lastmodified:apiText(d.lastmodified||summary.lastmodified).slice(0,10),checked,origin:'Open data BZ',note:detail?'Gegevens rechtstreeks uit de API; controleer de bron voor vertrek.':'Detail niet opgehaald; controleer adres en openingstijden op de bron.'}}
async function fetchBzJson(url){const c=new AbortController(),timer=setTimeout(()=>c.abort(),12000);try{const resp=await fetch(url,{signal:c.signal,credentials:'omit',cache:'no-store',headers:{Accept:'application/json'}});if(!resp.ok)throw Error('HTTP '+resp.status);return await resp.json()}finally{clearTimeout(timer)}}
async function loadBzOffices(code,label,reader=fetchBzJson){if(!/^[a-z]{3}$/.test(code))throw Error('Ongeldige landcode');const endpoint=bzApi+code+'/nl-representation?output=json&lang=nl&rows=200',raw=await reader(endpoint);if(!Array.isArray(raw))throw Error('Onverwacht gegevensformaat');if(!raw.length)throw Error('Geen gegevens ontvangen');if(raw.length>200||raw.some(x=>!x||typeof x!=='object'||!apiText(x.title)))throw Error('Onverwachte contactrecords');let partial=false;const checked=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Amsterdam'});const rows=[];for(const summary of raw){let d=null;const u=safeBzDetailUrl(summary.dataurl,code,summary.id);if(u){try{const response=await reader(u);if(response&&typeof response==='object'&&!Array.isArray(response)&&apiText(response.title))d=response;else partial=true}catch{partial=true}}else partial=true;const item=apiOffice(summary,d,code,label,checked);if(item)rows.push(item)}return {checked,rows,partial,endpoint}}
function sosLookupModal(preset=''){const t=trip(),known=t.countryCodes;let code=preset||known[0]||'';openModal('Nederlandse ambassade of consulaat opzoeken',modalForm('<div class="field full-row"><small>Gebruik de officiële open-data-API van Buitenlandse Zaken. Alleen de gekozen landcode wordt verzonden; geen namen of reisdossier. Live ophalen kan mislukken; controleer de officiële bron.</small></div>'+'<div class="field"><label for="modal-known">Land</label><select id="modal-known" name="known"><option value="">Kies land</option>'+countryOptions.map(c=>'<option value="'+esc(c.code)+'" '+(code===c.code?'selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select></div>'+modalField('other','Of ISO-landcode (3 letters, bv. FRA)','')+'<div class="field full-row">'+webLink(bzDirectory,'Officieel landenoverzicht')+' '+webLink('https://www.nederlandwereldwijd.nl/open-data','API-documentatie')+'</div>','Online ophalen'),async fd=>{const code=String(fd.get('other')||fd.get('known')||'').trim().toLowerCase(),label=countryLabel(code);if(!countryOptions.some(c=>c.code===code)){toast('Kies een geldige drieletterige ISO-landcode');return}if(!t.countryCodes.includes(code))t.countryCodes.push(code);closeModal();t.sosLookups=t.sosLookups||{};const old=t.sosLookups[code];t.sosLookups[code]={...old,label,status:'loading'};render();try{const result=await loadBzOffices(code,label);t.sosLookups[code]={...result,label,status:'ok'};change()}catch{t.sosLookups[code]={...old,label,status:'error'};change()}if(trip()===t)render()})}
function countryContactRecords(t,code){
 const snap=snapshotContacts(code),live=t.sosLookups?.[code];
 // Keep the dated source when remote access fails, and when a verified web
 // snapshot has richer information than an incomplete live API result.
 if(!live?.rows?.length)return snap;
 if(lookupCountries[code]||live.partial){
   const seen=new Set(snap.map(x=>normalizedCountry(x.name)));
   return [...snap,...live.rows.filter(x=>!seen.has(normalizedCountry(x.name)))];
 }
 return [...snap.filter(x=>x.category==='Nooddiensten'),...live.rows];
}
function countryCard(t,code){const c=lookupCountries[code],live=t.sosLookups?.[code],label=c?.name||live?.label||countryLabel(code),snap=snapshotContacts(code),records=countryContactRecords(t,code);
 const snapshot=snap.length?'Bronmomentopname · '+formatDate(snap[0].checked)+' · geen live controle':'Geen contactmomentopname beschikbaar';
 const provenance=live?.status==='loading'?'Bezig met ophalen… · '+snapshot:live?.status==='error'?(snap.length?snapshot:records.length?'Eerder opgehaalde gegevens · live controle mislukt':'Live ophalen mislukt · gebruik de officiële website'):live?.status==='ok'?'API opgehaald op '+formatDate(live.checked)+(live.partial?' · Onvolledige details':'')+(snap.length?' · ook opgeslagen brongegevens':''):snapshot;
 const directory=code==='irl'?bzDirectory+'/ierland':bzDirectory;
 return '<details class="card day-card" '+(isCompactMobile()?mobileFoldAttrs(t,'country:'+code):'open')+'><summary><div><strong>'+esc(label)+'</strong><small>'+esc(provenance)+'</small></div></summary><div class="day-content">'+(c?.note?'<p class="small">'+esc(c.note)+'</p>':'')+'<div class="toolbar">'+btn('Bronbestand vernieuwen','refresh-office-bundle','subtle','data-country="'+esc(code)+'"')+webLink(adviceUrl(t,code),'Officieel reisadvies')+webLink(directory,'Ambassades & consulaten')+'</div>'+(!records.length?'<p>Geen contactgegevens in de bronbundel voor dit land. Open de officiële website of probeer live ophalen.</p>':'')+records.map((x,i)=>contactPreview(x,btn('Overnemen','adopt-sos','subtle','data-country="'+esc(code)+'" data-index="'+i+'"'))).join('')+'<details class="source-details"><summary>Meer bronopties</summary>'+(live?.status==='error'?'<p class="small">Laatste live poging mislukt. Gebruik de officiële website voor actuele gegevens.</p>':'')+'<div class="toolbar">'+btn('Live ophalen proberen','refresh-office','subtle','data-country="'+esc(code)+'"')+(publicBz?.representation?.[code]?webLink(bzApi+code+'/nl-representation?output=json','Ruwe contactbron (JSON)'):'')+'</div></details></div></details>'}
function quickContact(x){const phones=x.phones?.length?x.phones:[{number:x.phone,comment:''},{number:x.altPhone,comment:'Alternatief'}];return '<div class="quick-contact"><strong>'+esc(x.name)+'</strong>' +phones.filter(p=>p.number).map(p=>'<div class="phone-line">'+phoneLink(p.number,p.comment)+(p.comment?'<small>'+esc(p.comment)+'</small>':'')+'</div>').join('')+(x.whatsapp?'<small>WhatsApp: '+esc(x.whatsapp)+'</small>':'')+(x.country?'<small>'+esc(x.country)+'</small>':'')+(x.address?'<small>'+esc(x.address)+'</small>':'')+(x.hours?'<small>'+esc(x.hours)+'</small>':'')+(x.email?'<small>'+esc(x.email)+'</small>':'')+(x.source||x.website?webLink(x.website||x.source,x.origin?'Officiële bron':'Website / bron'):'')+(x.checked?'<small>Geraadpleegd: '+esc(formatDate(x.checked))+'</small>':'<small>Niet gecontroleerd</small>')+'</div>'}
function emergencyQuick(t){
 const countrySections=t.countryCodes.map(code=>{const rows=snapshotContacts(code).filter(x=>x.category==='Nooddiensten');return '<section class="card sos-quick-card"><h2>'+esc(countryLabel(code))+'</h2>'+(rows.length?rows.map(quickContact).join(''):'<p class="small">Geen lokaal noodnummer opgeslagen.</p>')+webLink(adviceUrl(t,code),'Officiële informatie per land')+'</section>'}).join('');
 const insurers=t.insuranceRecords.filter(x=>x.alarm||x.phone).map(x=>quickContact({name:x.name,phones:[{number:x.alarm,comment:'Alarmcentrale'},{number:x.phone,comment:'Verzekeraar algemeen'}],checked:x.checked,website:x.website}));
 const locals=t.sosContacts.filter(x=>x.scope==='Op locatie'),home=t.sosContacts.filter(x=>x.scope==='Thuis');
 const offices=t.countryCodes.map(code=>{const rows=countryContactRecords(t,code).filter(x=>x.category!=='Nooddiensten');return '<details class="card section-gap"><summary>'+esc(countryLabel(code))+' · ambassade / consulaat</summary>'+(rows.length?rows.map(quickContact).join(''):'<p>Geen contact opgeslagen.</p>')+webLink(bzDirectory,'Officieel landenoverzicht')+'</details>'}).join('');
 return '<div class="compact-head sos-quick-head"><h1>SOS</h1>'+btn('Beheer','safety-tab','subtle','data-value="sos"')+'</div><div class="warning-box sos-quick-warning">Kies het land waar je bent. Bij direct gevaar: lokale hulpdienst. Opgeslagen nummers zijn momentopnamen; niet live gecontroleerd.</div><h2 class="section-gap">Lokale hulpdiensten</h2>'+ (countrySections||'<p>Geen reisland geselecteerd. '+btn('Landen kiezen','context','subtle')+'</p>')+'<section class="card section-gap"><h2>NederlandWereldwijd</h2>'+bzContactCard()+'</section><section class="card section-gap"><h2>Alarmcentrale reisverzekering</h2>'+ (insurers.join('')||'<p>Geen verzekeringscontact opgeslagen.</p>')+'</section>'+[['Op locatie',locals],['Thuis',home]].map(([scope,items])=>'<section class="card section-gap"><h2>'+scope+' · eigen contacten</h2>'+ (items.length?items.map(quickContact).join(''):'<p>Geen contact opgeslagen.</p>')+'</section>').join('')+'<h2 class="section-gap">Ambassades & consulaten</h2>'+offices+btn('Alle veiligheidsinformatie','safety-tab','subtle','data-value="sos"');
}
function bookingEntries(t){
 return [...t.legs.map(x=>({record:x,kind:'leg',type:'Vervoer',label:x.name||x.type})),...t.stays.map(x=>({record:x,kind:'stay',type:'Verblijf',label:x.name||x.type})),...t.activities.map(x=>({record:x,kind:'activity',type:'Activiteit',label:x.title}))];
}
function bookingContactPanel(t){
 const entries=bookingEntries(t),filled=entries.filter(({record:x})=>x.bookedVia||x.bookingPhone||x.directPhone),missing=entries.filter(x=>!filled.includes(x));
 const row=({record:x,kind,type,label})=>'<div class="list-row contact-booking-row"><div class="grow"><strong>'+esc(label)+'</strong><small class="sos-meta">'+esc(type)+'</small>'+((x.bookedVia||x.bookingPhone||x.directPhone)?'<p>'+esc(x.bookedVia||'Aanbieder niet ingevuld')+(x.bookingPhone?' · '+phoneLink(x.bookingPhone):'')+'</p>'+(x.directPhone?'<p>Direct contact: '+phoneLink(x.directPhone)+'</p>':''):'<small>Geen contact ingevuld</small>')+'</div>'+btn(x.bookedVia||x.bookingPhone||x.directPhone?'Bewerk':'Contact invullen','edit-booking-contact','subtle','data-kind="'+kind+'" data-id="'+esc(x.id)+'"')+'</div>';
 const insurers=t.insuranceRecords.map(x=>'<div class="list-row contact-booking-row"><div class="grow"><strong>'+esc(x.name)+'</strong>'+(x.alarm?'<p>Alarmcentrale: '+phoneLink(x.alarm)+'</p>':'')+(x.phone?'<p>Verzekeraar: '+phoneLink(x.phone)+'</p>':'')+(x.website?webLink(x.website,'Website'):'')+(!x.alarm&&!x.phone&&!x.website?'<small>Geen contactgegevens ingevuld</small>':'')+'</div>'+btn('Bewerk','edit-insurance','subtle','data-id="'+esc(x.id)+'"')+'</div>').join('');
 return '<section class="card section-gap"><h2>Verzekerings- en boekingscontacten</h2><p class="small">De contactgegevens van je verzekeringen en boekingen voor deze reis. Je wijzigt de oorspronkelijke gegevens; ze worden niet dubbel opgeslagen.</p><div class="section-head contact-subhead"><h3>Verzekeringen</h3>'+btn('+ Verzekering','add-insurance','subtle')+'</div>'+ (insurers||'<p class="small">Nog geen verzekering gekoppeld.</p>')+'<div class="section-head contact-subhead"><h3>Vervoer, verblijf en activiteiten</h3>'+btn('Planning openen','planning','subtle')+'</div>'+filled.map(row).join('')+(!filled.length?'<p class="small">Nog geen boekingscontacten ingevuld.</p>':'')+(missing.length?'<details class="source-details" '+(!filled.length?'open':'')+'><summary>Contact invullen ('+missing.length+')</summary>'+missing.map(row).join('')+'</details>':'')+(!entries.length?'<p class="small">Voeg eerst een boeking of activiteit toe aan je planning.</p>':'')+'</section>';
}
function bookingContactModal(t,kind,id){
 const e=bookingEntries(t).find(x=>x.kind===kind&&x.record.id===id);if(!e)return;
 const x=e.record;
 openModal('Contact · '+e.label,modalForm(bookingFields(x)),fd=>{for(const key of ['bookedVia','bookingPhone','directPhone'])x[key]=String(fd.get(key)||'').trim();change();closeModal();render()});
}
function sosPage(t){
 const countries=t.countryCodes;
 return '<div class="section-head"><h2>SOS · noodinformatie</h2>'+btn('+ Contact toevoegen','add-sos','button')+'</div>'+'<div class="warning-box">Geen noodhulpdienst. Controleer brongegevens vóór vertrek. Bij direct gevaar: lokale hulpdienst.</div><section class="card section-gap"><div class="card-title"><h2>Officiële hulp per land</h2>'+btn('Land opzoeken','lookup-sos','subtle')+'</div><p class="small">Nederlandse consulaire hulp; kies een andere vertegenwoordiging handmatig indien van toepassing. De geselecteerde reislanden staan hieronder. Contactgegevens zijn niet voor alle landen beschikbaar; gebruik zo nodig de officiële bron. Voeg tussenlanden toe bij Reisgegevens.</p>'+bzContactCard()+'</section>'+countries.map(code=>countryCard(t,code)).join('')+'<p class="small">'+(!countries.length?'Geen land geselecteerd. Gebruik Land opzoeken. ':'')+'Officiële nummers zijn niet allemaal opgenomen; controleer bron en regio.</p>'+['Op locatie','Thuis'].map(scope=>'<section class="card section-gap"><div class="card-title"><h2>'+scope+' · eigen contacten</h2>'+btn('+ Contact','add-sos','subtle','data-scope="'+scope+'"')+'</div>'+t.sosContacts.filter(x=>x.scope===scope).map(x=>contactPreview(x,btn('Bewerk','edit-sos','subtle','data-id="'+esc(x.id)+'"'))).join('')+(!t.sosContacts.some(x=>x.scope===scope)?'<p class="small">Nog geen contacten toegevoegd.</p>':'')+'</section>').join('')+bookingContactPanel(t);
}
function adoptSos(t,code,i){const rows=countryContactRecords(t,code),x=rows[i];if(!x)return false;const key=code+':'+x.name;if(t.sosContacts.some(c=>c.importKey===key))return false;t.sosContacts.push({...x,id:uid(),importKey:key});return true}
function sosModal(x=null,scope='Op locatie'){
 const t=trip();openModal(x?'SOS-contact bewerken':'SOS-contact toevoegen',modalForm(modalSelect('scope','Waar',['Op locatie','Thuis'],x?.scope||scope)+modalSelect('category','Type contact',sosCategories,x?.category||'Overig')+modalField('name','Naam / organisatie',x?.name||'','text','required')+modalField('contactPerson','Contactpersoon (optioneel)',x?.contactPerson||'')+modalField('country','Land',x?.country||'')+modalField('location','Plaats / regio',x?.location||'')+modalField('address','Volledig adres',x?.address||'')+modalField('phone','Telefoon',x?.phone||'','tel')+modalField('altPhone','Alternatief / alarmnummer',x?.altPhone||'','tel')+modalField('whatsapp','WhatsApp (optioneel)',x?.whatsapp||'')+modalField('email','E-mail',x?.email||'','email')+modalField('website','Website (https://...)',x?.website||'','url')+modalField('hours','Bereikbaarheid / openingstijden',x?.hours||'')+modalField('reference','Referentie (niet vertrouwelijk)',x?.reference||'')+modalField('source','Bron / contactpagina',x?.source||'')+modalField('checked','Laatst gecontroleerd',x?.checked||'','date')+'<div class="field full-row"><label>Bijzonderheden / instructies</label><textarea name="note" rows="3">'+esc(x?.note||'')+'</textarea><small>Vermijd vertrouwelijke gegevens; wijzig officiële gegevens alleen na controle.</small></div>'+(x?btn('Verwijder','delete-sos','danger','type="button" data-id="'+esc(x.id)+'"'):'')),fd=>{const o=Object.fromEntries(fd);if(!o.name.trim())return;if(x){if(x.phone!==o.phone||x.altPhone!==o.altPhone)delete x.phones;Object.assign(x,o)}else t.sosContacts.push({...o,id:uid()});change();closeModal();render()})
}
let publicBz=null,publicBzPending=null,publicBzFailure=false;
async function loadPublicBz(force=false){
 if(publicBz&&!force)return publicBz;if(publicBzPending)return publicBzPending;
 publicBzPending=(async()=>{try{const d=await fetchBzJson('./bz-public.json');if(d.format!=='reismanager-bz-public-v1'||!/^\d{4}-\d{2}-\d{2}T/.test(d.retrievedAt)||!Number.isFinite(Date.parse(d.retrievedAt))||!d.advice||!Object.keys(d.advice).length||!d.representation)throw Error('Onbekende bronbundel');publicBz=d;publicBzFailure=false;return d}catch{publicBzFailure=true;return publicBz}finally{publicBzPending=null}})();return publicBzPending;
}
function bundledAdvice(code,data=publicBz){
 const d=data?.advice?.[code];if(!d||String(d.isocode).toLowerCase()!==code||!apiText(d.introduction)||!/^https:\/\/www\.nederlandwereldwijd\.nl\/reisadvies\/[a-z0-9-]+(?:\/|$)/i.test(d.canonical||''))return null;
 return {status:'snapshot',checked:data.retrievedAt.slice(0,10),title:apiText(d.title),intro:apiText(d.introduction),sourceDate:apiText(d.lastmodified).slice(0,10),canonical:d.canonical,endpoint:d.dataurl,modifications:''};
}
function shownAdvice(t,code){const x=t.adviceLookups[code],b=bundledAdvice(code);return b&&(!x?.intro||x.status==='error'||x.checked<b.checked)?b:x||b}
function adviceUrl(t,code){const x=shownAdvice(t,code);return x?.canonical||(lookupCountries[code]?'https://www.nederlandwereldwijd.nl/reisadvies/'+lookupCountries[code].slug:'https://www.nederlandwereldwijd.nl/reisadvies')}
function localDate(){return new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Amsterdam'})}
async function loadAdvice(code,reader=fetchBzJson){
 if(!countryOptions.some(c=>c.code===code))throw Error('Landcode onbekend');
 const endpoint=bzApi+code+'/traveladvice?output=json',d=await reader(endpoint);
 if(!d||Array.isArray(d)||String(d.isocode||'').trim().toLowerCase()!==code||!apiText(d.title)||!apiText(d.introduction))throw Error('Onverwacht reisadvies of landcode');
 const canonical=String(d.canonical||'');return {checked:localDate(),title:apiText(d.title),intro:apiText(d.introduction),modifications:apiText(d.modifications),sourceDate:apiText(d.modificationdate||d.lastmodified),canonical:/^https:\/\/www\.nederlandwereldwijd\.nl\/reisadvies\/[a-z0-9-]+(?:\/|$)/i.test(canonical)?canonical:'',endpoint};
}
async function refreshAdvice(t,codes,reader=fetchBzJson){
 if(reader===fetchBzJson){await loadPublicBz(true);if(trip()===t)render();return}
 const list=[...new Set(codes)].filter(c=>countryOptions.some(x=>x.code===c)&&t.adviceLookups[c]?.status!=='loading');
 for(const code of list)t.adviceLookups[code]={...t.adviceLookups[code],status:'loading'};if(trip()===t)render();
 await Promise.all(list.map(async code=>{const old=t.adviceLookups[code];try{t.adviceLookups[code]={...(await loadAdvice(code,reader)),status:'ok'}}catch(e){t.adviceLookups[code]={...old,status:'error',failure:e?.name==='AbortError'?'Time-out':/^HTTP \d{3}$/.test(e?.message||'')?e.message:e?.message==='Onverwacht reisadvies of landcode'?'Onverwacht bronformaat':e?.name==='SyntaxError'?'Bronantwoord geen JSON':'Verbinding of browserbeperking (oorzaak onbekend)'}}change();if(trip()===t)render()}));
}
async function refreshOfficeBundle(t,code){
 await loadPublicBz(true);
 if(trip()!==t)return;
 render();
 toast(publicBzFailure?'Bronbundel vernieuwen mislukt; opgeslagen gegevens behouden.':lookupCountries[code]?'Beschikbare bronbundel geladen. Webbron-momentopname: controleer de officiële website.':snapshotContacts(code).length?'Gepubliceerde bronbundel geladen.':'Geen contactdetails in de gepubliceerde bronbundel; open de officiële website.');
}
async function refreshOffice(t,code){if(!countryOptions.some(x=>x.code===code)||t.sosLookups[code]?.status==='loading')return;const old=t.sosLookups[code];t.sosLookups[code]={...old,label:countryLabel(code),status:'loading'};render();try{t.sosLookups[code]={...(await loadBzOffices(code,countryLabel(code))),label:countryLabel(code),status:'ok'}}catch{t.sosLookups[code]={...old,label:countryLabel(code),status:'error'}}change();if(trip()===t)render()}
function adviceCard(t,code){const x=shownAdvice(t,code),status=x?.status==='snapshot'?'Bronmomentopname · '+formatDate(x.checked)+' · geen live controle':x?.status==='loading'?'Bezig met ophalen…':x?.status==='error'?'Ophalen mislukt. Controleer het actuele officiële advies.':x?.status==='ok'?'Opgehaald op '+formatDate(x.checked):'Nog niet opgehaald';return '<section class="card section-gap"><div class="card-title"><div><h2>'+esc(countryLabel(code))+'</h2><small>'+esc(status)+'</small></div>'+btn('Bronbestand vernieuwen','refresh-advice','subtle','data-country="'+esc(code)+'" '+(x?.status==='loading'?'disabled':''))+'</div>'+(x?.intro?'<div class="advice-text"><small>'+esc((x.status==='snapshot'?'Openbaar bronbestand · ':x.status!=='ok'?'Eerder opgehaalde informatie · ':'')+'Bronwijziging: '+(x.sourceDate||'onbekend')+' · Geraadpleegd: '+formatDate(x.checked))+'</small><p>'+esc(x.intro)+'</p>'+(x.modifications?'<details><summary>Laatste wijzigingen volgens bron</summary><p>'+esc(x.modifications)+'</p></details>':'')+'</div>':'<p class="small">Geen actuele informatie in Reismanager. Open de officiële bron.</p>')+'<div class="toolbar section-gap">'+webLink(adviceUrl(t,code),(x?.canonical||lookupCountries[code])?'Volledig officieel reisadvies':'Zoek '+countryLabel(code)+' op officiële site')+btn('Ambassade & SOS','safety-tab','subtle','data-value="sos"')+'</div><details class="source-details"><summary>Technische broninformatie</summary>'+(x?.failure?'<p class="small">Technische melding: '+esc(x.failure)+'</p>':'')+webLink(bzApi+code+'/traveladvice?output=json','Open ruwe brondata (JSON)')+'</details></section>'}
function countriesPage(t){return '<div class="section-head"><h2>Reisadviezen per land</h2>'+btn('Bronmomentopname vernieuwen','refresh-all-advice','button')+'</div><p class="small">Controleer het volledige officiële advies, inclusief regionale verschillen. De app toont een gedateerde openbare BZ-bronmomentopname, geen live veiligheidsstatus. Actualiseer via het officiële reisadvies. Verversen haalt de laatst gepubliceerde bronbundel op.</p>'+(!t.countryCodes.length?'<div class="card empty">Geen landen geselecteerd. '+btn('Landen kiezen','context','subtle')+'</div>':'')+t.countryCodes.map(c=>adviceCard(t,c)).join('')+(publicBzFailure?'<div class="warning-box">'+(publicBz?'Vernieuwen mislukt; vorige bronmomentopname blijft zichtbaar.':'Openbare bronmomentopname kon niet worden geladen.')+' Gebruik de officiële website.</div>':'')+'<details class="card section-gap source-details"><summary>Meer bronnen en instellingen</summary><div class="toolbar section-gap">'+webLink('https://www.nederlandwereldwijd.nl/reisadvies','Alle reisadviezen')+webLink('https://www.nederlandwereldwijd.nl/informatieservice','Informatieservice Buitenlandse Zaken')+webLink('https://www.nederlandwereldwijd.nl/open-data','API-bron')+btn('Landen aanpassen','context','subtle')+'</div></details>'}
const safetyTabs=[['countries','Landen & adviezen'],['health','Medicijnen & inentingen'],['insurance','Reisverzekering'],['sos','SOS & ambassades']];
function tabs(nav,active,action){const tabIcons={countries:'globe',health:'health',insurance:'shield',sos:'shield',personal:'folder',rules:'grid'};return '<div class="section-tabs" role="group">'+nav.map(([key,label])=>'<button type="button" class="'+(key===active?'active':'')+'" data-action="'+action+'" data-value="'+key+'" aria-pressed="'+(key===active)+'">'+icon(tabIcons[key]||'grid')+'<span>'+esc(label)+'</span></button>').join('')+'</div>'}

function safetyPage(t){return header('Zorg & veiligheid','Reisadviezen, medische informatie, verzekeringen en noodcontacten voor deze reis.')+tabs(safetyTabs,safetyTab,'safety-tab')+(safetyTab==='health'?healthPage(t)+promotePanel(t,'health')+refsPanel(t,'Gezondheid'):safetyTab==='insurance'?insurancePage(t):safetyTab==='sos'?sosPage(t)+promotePanel(t,'sos'):countriesPage(t))}
const insuranceFields=[['name','Verzekeraar / polisnaam'],['coverage','Dekking (zoals vermeld in polis)'],['from','Geldig vanaf','date'],['until','Geldig tot','date'],['phone','Telefoon verzekeraar','tel'],['alarm','Alarmcentrale (telefoon)','tel'],['website','Website / alarmcentrale','url'],['reference','Vindplaats polis (geen geheimen)'],['note','Bijzonderheden / beperkingen (volgens polis)']];
function insuranceForm(x={}){return insuranceFields.map(([k,label,kind])=>modalField(k,label,x[k]||'',kind||'text',k==='name'?'required':'')).join('')}
function insuranceModal(x=null){const t=trip();openModal(x?'Verzekering bewerken':'Verzekering toevoegen',modalForm(personSelect(t,'owner','Verzekerde(n)',x?.owner||'Samen',true)+insuranceForm(x||{})+'<div class="full-row warning-box">Gebruik een verwijzing naar de beveiligde polis, geen polisnummers of vertrouwelijke documenten.</div>'+(x?btn('Verwijder','delete-insurance','danger','type="button" data-id="'+esc(x.id)+'"'):'')),fd=>{const o=Object.fromEntries(fd);if(!String(o.name||'').trim())return;if(o.from&&o.until&&o.until<o.from){toast('Controleer de geldigheidsdata');return}if(x)Object.assign(x,o);else t.insuranceRecords.push({...o,id:uid()});change();closeModal();render()})}
function insurancePage(t){return '<div class="section-head"><h2>Reisverzekering</h2>'+btn('+ Verzekering','add-insurance','button')+'</div>'+t.insuranceRecords.map(x=>'<section class="card section-gap"><div class="card-title"><div><h2>'+esc(x.name)+'</h2><small>'+esc(ownerName(t,x.owner))+'</small></div>'+btn('Bewerk','edit-insurance','subtle','data-id="'+esc(x.id)+'"')+'</div><dl class="detail-grid">'+insuranceFields.filter(([k])=>k!=='name'&&x[k]).map(([k,label])=>'<div><dt>'+esc(label)+'</dt><dd>'+(k==='phone'||k==='alarm'?phoneLink(x[k]):k==='website'?webLink(x[k],x[k]):esc(x[k]))+'</dd></div>').join('')+'</dl>'+centralSaveButton('insurance',x.id)+'</section>').join('')+(!t.insuranceRecords.length?'<div class="card empty">Nog geen reisverzekering aan deze reis gekoppeld. Voeg een verzekeraar en contactgegevens toe of gebruik de centrale bibliotheek.</div>':'')+refsPanel(t,'Reisverzekering')+reusePanel('insurance')}
function refsPanel(t,category){const rows=t.docs.filter(d=>docCategory(d)===category);return '<section class="card section-gap"><div class="card-title"><h2>'+esc(category==='Gezondheid'?'Gele boekje & andere medische bewijzen':'Polis & verzekeringsbewijs')+'</h2>'+btn('+ Beveiligde verwijzing','add-reference','subtle','data-category="'+esc(category)+'"')+'</div>'+rows.map(d=>'<div class="list-row"><div class="grow"><strong>'+esc(d.title)+'</strong><p>'+esc(d.body||'')+'</p></div>'+btn('Bekijk','view-doc','subtle','data-id="'+esc(d.id)+'"')+centralSaveButton('reference',d.id)+'</div>').join('')+'<small>Gebruik uitsluitend een verwijzing. Geen medische documenten of polisbestanden uploaden.</small></section>'+reusePanel('reference',category)}
const centralTypes={health:'Medicijnen en inentingen',insurance:'Reisverzekeringen',sos:'Noodcontacten',reference:'Beveiligde verwijzingen',item:'Standaard Items',task:'Standaard taken'};
function centralCollection(t,type){return ({health:t.healthRecords,insurance:t.insuranceRecords,sos:t.sosContacts,reference:t.docs,item:t.records,task:t.records})[type]||[]}
function centralEligible(type,x){return type==='reference'?x.type==='Verwijzing'&&['Gezondheid','Reisverzekering'].includes(x.category):type==='item'||type==='task'?x.kind===type:true}
function centralSaveButton(type,id){return btn('Bewaar centraal','central-save','subtle','type="button" data-type="'+type+'" data-id="'+esc(id)+'"')}
function promotePanel(t,type){const rows=centralCollection(t,type).filter(x=>centralEligible(type,x)&&!x.importKey);return (rows.length?'<details class="card section-gap"><summary>Gegevens bewaren voor volgende reizen</summary>'+rows.map(x=>'<div class="list-row"><div class="grow">'+esc(x.name||x.title)+'</div>'+centralSaveButton(type,x.id)+'</div>').join('')+'</details>':'')+reusePanel(type)}
function reusePanel(type,category=''){const rows=state.central.filter(x=>x.type===type&&(!category||x.data.category===category));return rows.length?'<details class="card section-gap"><summary>Gebruik uit centrale bibliotheek ('+rows.length+')</summary>'+rows.map(x=>centralRow(x,true)).join('')+'</details>':''}
function centralRow(x,useOnly=false){return '<div class="list-row central-row"><div class="grow"><strong>'+esc(x.data.name||x.data.title||x.data.label)+'</strong><small>'+esc([x.personLabel,x.type==='health'?x.data.kind:'',x.data.category||x.data.cat||'',x.updated?'Gewijzigd '+formatDate(x.updated):''].filter(Boolean).join(' · '))+'</small></div>'+btn('Gebruik in reis','central-use','button','data-id="'+esc(x.id)+'"')+(useOnly?'':btn('Bewerk','central-edit','subtle','data-id="'+esc(x.id)+'"'))+'</div>'}
function savedSourceKey(t,type,x){return t.id+':'+type+':'+x.id}
function saveCentral(t,type,id){const x=centralCollection(t,type).find(r=>r.id===id&&centralEligible(type,r));if(!x)return;if(x.centralId&&state.central.some(y=>y.id===x.centralId)||state.central.some(y=>y.sourceKey===savedSourceKey(t,type,x))){toast('Al centraal bewaard. Bewerk in Bibliotheek.');return}const data=clone(x);for(const k of ['id','owner','centralId','centralVersion','parentKey','key','done','retired','manualSelected','order','due','dueTime','link','additionalLinks','data','fileName','context','importKey','profileLinks'])delete data[k];const item={id:uid(),type,data,sourceKey:savedSourceKey(t,type,x),personLabel:x.owner?ownerName(t,x.owner):'',version:1,updated:localDate()};state.central.push(item);change();closeModal();render();toast('Centraal bewaard voor volgende reizen')}
function centralFields(type,d){if(type==='health'){return modalSelect('kind','Type',['Medicijn','Inenting'],d.kind||'Medicijn').replace('<select id="modal-kind"','<select data-health-kind id="modal-kind"')+modalField('name','Medicijn / ziekte',d.name||'','text','required')+'<div class="full-row health-medicine" '+(d.kind==='Inenting'?'hidden':'')+'><div class="form-grid">'+[['dose','Voorgeschreven dosering'],['schedule','Gebruik / tijdschema']].map(([k,l])=>modalField(k,l,d[k]||'')).join('')+'</div></div><div class="full-row health-vaccine" '+(d.kind==='Inenting'?'':'hidden')+'><div class="form-grid">'+modalField('date','Datum toediening',d.date||'','date')+vaccineFields.map(([k,l,f])=>f==='status'?modalSelect(k,l,['Onbekend','Ja','Nee','Niet van toepassing'],d[k]||'Onbekend'):modalField(k,l,d[k]||'',f||'text')).join('')+modalField('next','Bevestigde vervolgdatum',d.next||'','date')+'</div></div>'+modalField('note','Bijzonderheden',d.note||'')}
 if(type==='insurance')return insuranceForm(d);
 if(type==='sos')return modalSelect('scope','Waar',['Thuis','Op locatie'],d.scope||'Thuis')+modalSelect('category','Type contact',sosCategories,d.category||'Overig')+[['name','Naam'],['contactPerson','Contactpersoon'],['country','Land'],['location','Plaats / regio'],['address','Adres'],['phone','Telefoon'],['altPhone','Alarmnummer'],['whatsapp','WhatsApp'],['email','E-mail'],['website','Website'],['hours','Bereikbaarheid'],['source','Bron'],['checked','Gecontroleerd','date'],['note','Bijzonderheden']].map(([k,l,kind])=>modalField(k,l,d[k]||'',kind||'text',k==='name'?'required':'')).join('');
 if(type==='reference')return modalSelect('category','Categorie',['Gezondheid','Reisverzekering'],d.category||'Gezondheid')+modalField('title','Documentnaam',d.title||'','text','required')+modalField('body','Vindplaats in beveiligde opslag',d.body||'');
 return modalField('label','Naam',d.label||'','text','required')+(type==='item'?modalField('qty','Standaardaantal (optioneel)',d.qty??'','number','min="0" max="999"')+modalSelect('unit','Eenheid',['stuk','paar','set','lijst',''],d.unit||'stuk')+modalSelect('cat','Categorie',categories,d.cat||'Overig')+modalField('pouch','Gewenste pouch',d.pouch||'')+modalField('bag','Gewenste bagage',d.bag||''):modalSelect('phase','Fase',phases,d.phase||'Ruim voor vertrek')+modalSelect('taskStatus','Bevestiging',['Niet nodig','Nog regelen','Bevestigd'],d.taskStatus||'Niet nodig'));
}
function centralModal(x=null,type='health'){const k=x?.type||type;if(!centralTypes[k])return;openModal(x?'Centraal item bewerken':'Centraal item toevoegen',modalForm('<div class="full-row warning-box">Neem geen vertrouwelijke gegevens op. Een wijziging in de bibliotheek wijzigt eerdere reisgegevens niet.</div>'+modalField('personLabel','Voor wie? (naam of Samen)',x?.personLabel||'')+centralFields(k,x?.data||{})+(x?btn('Verwijder uit bibliotheek','central-delete','danger','type="button" data-id="'+esc(x.id)+'"'):'')),fd=>{const d=Object.fromEntries(fd),personLabel=d.personLabel;delete d.personLabel;if(!String(d.name||d.title||d.label||'').trim())return;if(k==='health'){if(d.kind==='Medicijn'){for(const [key] of vaccineFields)delete d[key];delete d.date;delete d.next}else{delete d.dose;delete d.schedule;delete d.amount;if(d.validFrom&&d.validUntil&&d.validUntil<d.validFrom){toast('Controleer de geldigheidsdata');return}}}if(k==='insurance'&&d.from&&d.until&&d.until<d.from){toast('Controleer de geldigheidsdata');return}if(k==='reference'){if(!['Gezondheid','Reisverzekering'].includes(d.category))return;d.type='Verwijzing'}if(k==='item')d.qty=d.qty===''?null:Number(d.qty);
 const next={id:x?.id||uid(),type:k,data:d,personLabel,sourceKey:x?.sourceKey||'',version:(x?.version||0)+1,updated:localDate()};if(x)Object.assign(x,next);else state.central.push(next);change();closeModal();render()})}
function useCentral(t,x,owner){const type=x.type,collection=centralCollection(t,type);if(collection.some(y=>y.centralId===x.id))return false;const d={...clone(x.data),id:uid(),centralId:x.id,centralVersion:x.version};if(type!=='sos')d.owner=owner;if(type==='reference'){d.link='trip';d.type='Verwijzing'}if(type==='item'||type==='task'){d.kind=type;d.manual=true;d.done=false;d.retired=false;d.override=true;d.reason='Uit centrale bibliotheek';if(type==='item'){if(!t.pouchNames.includes(d.pouch))d.pouch='Niet toegewezen';if(!t.bags.includes(d.bag))d.bag='Niet toegewezen'}}collection.push(d);return true}
function centralUseModal(t,x){if(centralCollection(t,x.type).some(y=>y.centralId===x.id)){toast('Dit item is al aan deze reis toegevoegd');return}const shared=x.type!=='health';openModal('Gebruik in '+t.name,modalForm('<div class="full-row"><strong>'+esc(x.data.name||x.data.title||x.data.label)+'</strong><p>Centraal vastgelegd voor: '+esc(x.personLabel||'Niet ingevuld')+'. Controleer aan wie het item in deze reis gekoppeld wordt. Er wordt een afzonderlijke reiskopie gemaakt.</p></div>'+(x.type==='sos'?'':personSelect(t,'owner','Toewijzen aan','',shared,false,true)),'Toevoegen aan reis'),fd=>{const owner=String(fd.get('owner')||'');if(x.type!=='sos'&&!owner){toast('Kies de juiste persoon');return}if(useCentral(t,x,owner)){change();closeModal();render();toast('Toegevoegd aan deze reis; bibliotheek blijft behouden')}else toast('Al toegevoegd')})}
function library(t){return header('Bibliotheek','Bewaar informatie, reisprofielen en regels voor hergebruik.',btn('Reisprofielen','profiles','subtle')+(libraryTab==='rules'?btn('Modules instellen','modules','subtle'):''))+tabs([['personal','Persoonlijke bibliotheek'],['rules','Regels']],libraryTab,'library-tab')+(libraryTab==='rules'?rulesLibrary(t):'<div class="warning-box">Hergebruik maakt een afzonderlijke reiskopie, zodat historische gegevens behouden blijven. Geen legitimatie of betaalgegevens.</div>'+Object.entries(centralTypes).map(([k,label])=>{const rows=state.central.filter(x=>x.type===k);return '<details class="card day-card section-gap" '+mobileFoldAttrs(t,'library:'+k)+'><summary><div><strong>'+esc(label)+'</strong><small>'+rows.length+' centraal bewaard</small></div></summary><div class="day-content">'+rows.map(x=>centralRow(x)).join('')+btn('+ Toevoegen','central-add','subtle','data-type="'+k+'"')+'</div></details>'}).join('')+(t.excludedOld?.length?'<section class="card section-gap"><p>'+t.excludedOld.length+' oude uitgesloten gegevens zijn verborgen en niet opgenomen in reisexports. Je kunt deze wissen.</p>'+btn('Wis oude uitgesloten gegevens','clear-excluded','danger')+'</section>':''))}


function ownProfiles(){return state.central.filter(x=>x.type==='travel-profile')}
function profileChoices(t){
 const choices=builtinProfiles.map(x=>[x,x]).concat(ownProfiles().map(x=>[profileToken(x.id),x.data.name]));
 if(t.profile&&!choices.some(([v])=>v===t.profile))choices.push([t.profile,profileLabel(t)+' (reiskopie)']);
 return choices;
}
function chooseTravelProfile(t,value){if(t.profile===value)return false;const p=ownProfiles().find(x=>profileToken(x.id)===value);if(!p&&!builtinProfiles.includes(value))return false;
 t.profile=value;if(p)t.profileSnapshot={id:p.id,...clone(p.data)};else delete t.profileSnapshot;t.dirty=true;return true;
}
function refreshProfile(t){const p=ownProfiles().find(x=>profileToken(x.id)===t.profile);if(!p)return false;t.profileSnapshot={id:p.id,...clone(p.data)};t.dirty=true;return true}
function profileSelect(t){
 const p=ownProfiles().find(x=>profileToken(x.id)===t.profile);
 const stale=p&&JSON.stringify(t.profileSnapshot)!==JSON.stringify({id:p.id,...p.data});
 return '<div class="field"><label for="travel-profile">Reisprofiel</label><select id="travel-profile">'+profileChoices(t).map(([v,l])=>'<option value="'+esc(v)+'" '+(v===t.profile?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select><div class="profile-select-actions">'+btn('Profielen beheren','profiles','link-button')+(stale?btn('Profiel vernieuwen','refresh-profile','subtle'):'')+'</div></div>';
}
function profilePanel(t){
 const ps=ownProfiles();
 return '<section class="card section-gap profile-catalog"><div class="card-title"><h2>Mijn reisprofielen</h2></div><p class="small">Maak bijvoorbeeld Weekend weg of Golftrip. Kies één profiel per reis. Een toegepast profiel draagt bij aan de voorgestelde modules.</p>'+ps.map(p=>{
 const d=p.data,entries=d.entries;
 return '<details class="profile-card group-tone tone-violet" '+mobileFoldAttrs(t,'profile:'+p.id,t.profile===profileToken(p.id))+'><summary><span class="fold-copy"><strong>'+esc(d.name)+'</strong><small>'+esc(d.base)+' · '+entries.filter(e=>e.kind==='task').length+' taken · '+entries.filter(e=>e.kind==='item').length+' Items'+(t.profile===profileToken(p.id)?' · Gekozen voor deze reis':'')+'</small></span><span class="fold-chevron" aria-hidden="true">⌄</span></summary><div class="profile-body"><div class="profile-actions">'+btn('Naam / basis bewerken','profile-edit','subtle','data-id="'+esc(p.id)+'"')+(d.base==='Stedentrip'&&d.baseRules!==false?btn('Dagrugzakregel bewerkbaar maken','profile-unlock-base','subtle','data-id="'+esc(p.id)+'"'):'')+btn(t.profile===profileToken(p.id)?'Vernieuw in deze reis':'Kies voor deze reis','profile-select','subtle','data-id="'+esc(p.id)+'"')+btn('Verwijder profiel','central-delete','link-button','data-id="'+esc(p.id)+'"')+'</div>'+['task','item'].map(kind=>'<div class="profile-group"><h3>'+(kind==='task'?'Taken':'Items')+'</h3>'+entries.filter(e=>e.kind===kind).map(e=>'<div class="profile-entry"><div class="grow"><strong>'+esc(e.label)+'</strong><small>'+esc([e.owner,kind==='task'?e.phase:e.cat,kind==='item'?(e.qty===null?'Aantal bepalen':e.qty+' '+e.unit):''].filter(Boolean).join(' · '))+'</small></div>'+btn('Bewerk','profile-entry-edit','link-button','data-id="'+esc(p.id)+'" data-entry="'+esc(e.id)+'"')+'</div>').join('')+btn(kind==='task'?'+ Taak':'+ Item','profile-entry-add','subtle','data-id="'+esc(p.id)+'" data-kind="'+kind+'"')+'</div>').join('')+'</div></details>';
 }).join('')+(ps.length?'':'<p class="empty">Nog geen eigen reisprofielen. Maak een profiel of bewaar een bestaande taak of Item in een profiel.</p>')+'</section>';
}
function profilesPage(t,embedded=false){
 const descriptions={'Zelf samenstellen':'Zonder specifieke profielregel','Rondreis':'Suggesties uit planning en modules','Stedentrip':'Planning en modules + dagrugzak','Weekend':'Suggesties uit planning en modules'};
 return (embedded?'<div class="rf-manage-actions">'+btn('+ Profiel','profile-add','rf-link')+'</div>':header('Reisprofielen','Bekijk taken en Items per profiel. Eigen profielen zijn bewerkbaar; bestaande reizen houden hun eigen kopie.',btn('+ Profiel','profile-add','button')))+
 '<section class="active-profile"><div>'+iconTile('users')+'<span><small>Profiel van deze reis</small><strong>'+esc(profileLabel(t))+'</strong></span></div>'+ (ownProfiles().some(p=>profileToken(p.id)===t.profile)?btn('Bewerk profiel','profile-edit','subtle','data-id="'+esc(ownProfiles().find(p=>profileToken(p.id)===t.profile).id)+'"'):builtinProfiles.includes(t.profile)?btn('Maak bewerkbare eigen versie','profile-copy-base','subtle','data-value="'+esc(t.profile)+'"'):'')+'</section>'+
 (t.profileSnapshot?'<details class="card section-gap"><summary>Inhoud actieve reiskopie · '+esc(t.profileSnapshot.name)+'</summary>'+t.profileSnapshot.entries.map(e=>'<div class="list-row"><strong class="grow">'+esc(e.label)+'</strong><span>'+esc(e.kind==='task'?e.phase:e.cat)+'</span></div>').join('')+(t.profileSnapshot.base==='Stedentrip'&&t.profileSnapshot.baseRules!==false?'<p>Dagrugzak · ingebouwde basisregel</p>':'')+'</details>':'')+profilePanel(t)+'<section class="card section-gap profile-catalog"><h2>Standaardprofielen</h2><p class="small">Maak een eigen versie om taken en Items te beheren. Standaardregels en modules blijven behouden.</p><div class="profile-base-grid">'+builtinProfiles.map((name,i)=>'<div class="profile-base group-tone '+['tone-slate','tone-blue','tone-violet','tone-teal'][i]+'"><div class="profile-base-heading">'+icon(['grid','route','pin','calendar'][i])+'<strong>'+esc(name)+'</strong>'+(t.profile===name?'<span class="active-label">Actief</span>':'')+'</div><p>'+esc(descriptions[name])+'</p><details class="profile-standard-detail"><summary>Bekijk inhoud</summary><p>Specifieke profielregels: '+(name==='Stedentrip'?'Dagrugzak (1 stuk, Ikzelf).':'Geen extra profielartikelen.')+'</p><p>Modules en reisomstandigheden geven aanvullende suggesties.</p>'+btn('Bekijk modules','modules','link-button')+'</details><div class="profile-actions">'+btn(t.profile===name?'Gekozen':'Kies','choose-profile','subtle','data-value="'+esc(name)+'" '+(t.profile===name?'disabled':''))+btn('Eigen versie maken','profile-copy-base','link-button','data-value="'+esc(name)+'"')+'</div></div>').join('')+'</div></section>';
}
function profileModal(p=null,source=null,base='Zelf samenstellen'){
 const d=p?.data||{};
 openModal(p?'Reisprofiel bewerken':'Nieuw reisprofiel',modalForm(modalField('name','Naam',d.name||(!p&&base!=='Zelf samenstellen'?base+' – eigen':''),'text','required maxlength="100"')+modalSelect('base','Gebaseerd op',builtinProfiles,d.base||base)+'<div class="full-row small">De basis bepaalt de ingebouwde profielregels. Eigen taken en Items voeg je afzonderlijk toe. Bestaande reizen houden hun eigen kopie.</div>'),fd=>{
 const name=String(fd.get('name')||'').trim(),base=fd.get('base');if(!name||!builtinProfiles.includes(base))return;
 if(ownProfiles().some(x=>x.id!==p?.id&&x.data.name.toLowerCase()===name.toLowerCase())||builtinProfiles.some(x=>x.toLowerCase()===name.toLowerCase())){toast('Kies een unieke profielnaam');return}
 if(!p){p={id:uid(),type:'travel-profile',data:{name,base,version:1,entries:base==='Stedentrip'?[{id:uid(),kind:'item',label:'Dagrugzak',owner:'Ikzelf',qty:1,unit:'stuk',cat:'Onderweg'}]:[],...(base==='Stedentrip'?{baseRules:false}:{})}};state.central.push(p)}else Object.assign(p.data,{name,base,version:p.data.version+1});
 change();closeModal();if(source){profileEntryModal(p,source.kind,null,source);return}mobileFolds.set(JSON.stringify([trip().id,page==='manage'?'manage':'profiles','profile:'+p.id]),true);if(page==='manage')render();else showPage('profiles');
 });
}
function profileEntryModal(p,kind,e=null,source=null){
 if(!p||!['task','item'].includes(kind))return;
 const x=e||source||{},isItem=kind==='item',roles=['Ikzelf','Samen','Partner'],role=roles.includes(x.owner)?x.owner:'';
 const fields=modalField('label',isItem?'Naam van voorwerp':'Naam van taak',x.label||'','text','required maxlength="100"')+modalSelect('owner','Standaard verantwoordelijk',['',...roles],role).replace('value=""','value=""').replace('></option>','>Maak een keuze</option>')+(isItem?modalField('qty','Aantal (leeg = zelf bepalen)',x.qty??'','number','min="0" max="999" step="1"')+modalSelect('unit','Eenheid',['stuk','paar','set','lijst',''],x.unit||'stuk')+modalSelect('cat','Categorie',categories,x.cat||'Overig'):modalSelect('phase','Fase',phases,x.phase||phases[0]));
 openModal(e?'Profielonderdeel bewerken':'Toevoegen aan '+p.data.name,modalForm(fields+'<div class="full-row small">Een profiel bevat geen afvinkstatus, boekingsgegevens, documenten, notities of deadlines van een bestaande reis. De verantwoordelijke is een voorstel per reis.</div>'+(e?btn('Verwijder uit profiel','profile-entry-remove','danger','type="button" data-id="'+esc(p.id)+'" data-entry="'+esc(e.id)+'"'):'')),fd=>{
 const label=String(fd.get('label')||'').trim(),owner=fd.get('owner');if(!label||!roles.includes(owner)){toast('Vul de naam en verantwoordelijke in');return}
 const y={id:e?.id||uid(),kind,label,owner};
 if(isItem){Object.assign(y,{qty:fd.get('qty')===''?null:Number(fd.get('qty')),unit:fd.get('unit'),cat:fd.get('cat')});if(y.qty!==null&&(!Number.isInteger(y.qty)||y.qty<0||y.qty>999)||!categories.includes(y.cat)||!['stuk','paar','set','lijst',''].includes(y.unit))return}
 else {y.phase=fd.get('phase');if(!phases.includes(y.phase))return}
 if(!e&&p.data.entries.some(z=>z.kind===kind&&z.owner===owner&&z.label.toLowerCase()===label.toLowerCase())){toast('Dit onderdeel bestaat al in het profiel');return}
 if(!e&&p.data.entries.length>=500){toast('Maximum van 500 profielonderdelen bereikt');return}
 if(e)Object.assign(e,y);else p.data.entries.push(y);p.data.version++;
 if(source){const key=profileEntryKey(p.id,y.id);source.profileLinks=[...new Set([...(source.profileLinks||[]),key])]}
 change();closeModal();render();toast('Profiel bewaard. Vernieuw het profiel in een bestaande reis indien gewenst.');
 });
}
function profileFromRecord(r){
 if(!r)return;const ps=ownProfiles();openModal('Bewaar in reisprofiel','<p>'+esc(r.label)+'</p><div class="profile-actions">'+ps.map(p=>btn(p.data.name,'profile-from-existing','subtle','data-id="'+esc(p.id)+'" data-record="'+esc(r.id)+'"')).join('')+btn('+ Nieuw profiel','profile-from-new','button','data-id="'+esc(r.id)+'"')+'</div>');
}
function rulePanel(t){
 const rows=t.customRules||[],templates=state.central.filter(x=>x.type==='rule');
 return '<section class="card section-gap"><div class="card-title"><h2>Eigen regels voor deze reis</h2>'+btn('+ Regel','rule-add','button')+'</div><p class="small">Een regel stelt een taak óf een voorwerp voor als een gekozen kenmerk klopt. Je kiest deze zelf in Taken kiezen of Items kiezen.</p>'+rows.map(r=>'<div class="list-row rule-row"><div class="grow"><strong>'+esc(r.label)+'</strong><small>'+esc((r.kind==='task'?'Taak':'Item')+' · '+ruleConditionLabel(r)+' · versie '+(r.version||1)+' · '+(r.active===false?'Uitgeschakeld':ruleMatches(t,r)?'Van toepassing':'Niet van toepassing'))+'</small></div>'+btn('Bewerk','rule-edit','subtle','data-id="'+esc(r.id)+'"')+btn(r.active===false?'Activeer':'Schakel uit','rule-toggle','subtle','data-id="'+esc(r.id)+'"')+btn('Opslaan als sjabloon','rule-template','subtle','data-id="'+esc(r.id)+'"')+(t.records.some(x=>x.key==='custom:'+r.id&&!x.retired)?btn('Bestaande keuze bewerken','edit-record','subtle','data-id="'+esc(t.records.find(x=>x.key==='custom:'+r.id&&!x.retired).id)+'"'):'')+'</div>').join('')+(!rows.length?'<p class="empty">Nog geen eigen regels.</p>':'')+'</section><section class="card section-gap"><h2>Herbruikbare regels</h2><p class="small">Een sjabloon wordt gekopieerd naar deze reis. Latere wijzigingen beïnvloeden eerdere reizen niet.</p>'+templates.map(x=>'<div class="list-row rule-row"><div class="grow"><strong>'+esc(x.data.label)+'</strong><small>'+esc(ruleConditionLabel(x.data))+'</small></div>'+btn('Gebruik in deze reis','rule-use','subtle','data-id="'+esc(x.id)+'" '+(rows.some(r=>r.templateId===x.id)?'disabled':''))+btn('Verwijder sjabloon','central-delete','subtle','data-id="'+esc(x.id)+'"')+'</div>').join('')+(!templates.length?'<p class="empty">Nog geen opgeslagen regels.</p>':'')+'</section>'
}
function ruleModal(r=null,template=null,kind='task'){
 const t=trip(),x=r||template?.data||{},k=r?.kind||template?.data.kind||kind;
 const conditions=[['always','Altijd',''],...profileChoices(t).map(([v,l])=>['profile','Reisprofiel · '+l,v]),...legTypes.map(v=>['transport','Vervoer · '+v,v]),...stayTypes.map(v=>['stay','Verblijf · '+v,v]),...['Warm','Gematigd','Koud','Nat / wisselvallig'].map(v=>['climate','Klimaat · '+v,v]),...['Sporten','Wandelen','Zwemmen','Uitgaan','Formeel eten'].map(v=>['activity','Activiteit · '+v,v]),...countryOptions.map(c=>['country','Land · '+c.name,c.code])];
 const choices=conditions.map(([c,l,v])=>'<option value="'+esc(c+'|'+v)+'" '+(c===(x.condition||'always')&&v===(x.value||'')?'selected':'')+'>'+esc(l)+'</option>').join('');
 openModal(r?'Eigen regel bewerken':template?'Regel overnemen':'Eigen '+(k==='task'?'taak':'Item-')+'regel',modalForm(modalField('label','Naam van '+(k==='task'?'taak':'voorwerp'),x.label||'','text','required maxlength="100"')+'<div class="field"><label for="modal-condition">Van toepassing als</label><select id="modal-condition" name="condition">'+choices+'</select></div>'+personSelect(t,'owner','Voor wie?',template?'Samen':x.owner||'Samen',true)+(k==='task'?modalSelect('phase','Fase',phases,x.phase||phases[0]):modalField('qty','Aantal (leeg = zelf bepalen)',x.qty??'','number','min="1" max="999" step="1"')+modalSelect('unit','Eenheid',['stuk','paar','set',''],x.unit||'stuk')+modalSelect('cat','Categorie',categories,x.cat||'Overig'))+'<div class="field full-row"><small>Bestaande taken en Items worden niet automatisch verwijderd of aangepast. Kies voorgestelde items in de betreffende lijst.</small></div>'),fd=>{
 const label=String(fd.get('label')||'').trim(),[condition,value]=String(fd.get('condition')||'').split('|'),owner=fd.get('owner');
 if(!label||!conditions.some(([c,,v])=>c===condition&&v===value)||!['Samen',...travelers(t).map(p=>p.id)].includes(owner))return;
 const y={id:r?.id||uid(),version:r?(Number(r.version)||1)+1:1,kind:k,label,condition,value,owner,active:r?.active!==false,...(r?.templateId||template?{templateId:r?.templateId||template.id}:{} )};
 if(k==='task'){y.phase=fd.get('phase');if(!phases.includes(y.phase))return}else{y.qty=fd.get('qty')===''?null:Number(fd.get('qty'));y.unit=fd.get('unit');y.cat=fd.get('cat');if(y.qty!==null&&(!Number.isInteger(y.qty)||y.qty<1||y.qty>999)||!categories.includes(y.cat))return}
 t.customRules=t.customRules||[];if(r)Object.assign(r,y);else t.customRules.push(y);t.dirty=true;change();closeModal();render()
 });
}
function rulesLibrary(t){
 const items=[['Persoonlijke basis','Documenten, elektronica en toiletartikelen'],['Kledingregels','Reisduur, wassen, klimaat en activiteiten'],['Honden','Opvang, mee of thuis'],['Vervoer en verblijf','Trajecten en voorzieningen'],['Extra modules','Internationaal, valuta en SOS']];
 return rulePanel(t)+'<details class="card section-gap"><summary>Ingebouwde regels</summary><div class="day-content">'+items.map(([a,b])=>'<div class="list-row"><div class="grow"><strong>'+esc(a)+'</strong><small>'+esc(b)+'</small></div></div>').join('')+'</div></details>';
}
function archive(t){
 return rfHeader('Archief en back-up','Bewaar een zelfstandige map van deze reis en een herstelkopie van alle lokale gegevens.')+
 '<div class="rf-archive-grid"><section class="card rf-archive-card rf-tone-blue"><div class="rf-archive-head"><h2>Reisarchief</h2>'+helpButton('Reisarchief','ZIP van deze reis: CSV voor Numbers, tekst, originele bijlagen en een controlemanifest. Bestanden zonder origineel worden vermeld. Oude uitgesloten gegevens zijn niet opgenomen.')+'</div><p>Leesbare ZIP van deze reis.</p>'+btn('Download reisarchief (.zip)','export-trip','rf-link')+'<p class="rf-important">Niet-versleutelde export.</p></section><section class="card rf-archive-card rf-tone-teal"><div class="rf-archive-head"><h2>Back-up van alle reizen</h2>'+helpButton('Back-up','Versleutelde volledige lokale herstelkopie, inclusief centrale bibliotheek, bijlagen en eventueel verborgen oude uitgesloten gegevens. Dezelfde kluiswachtzin is vereist.')+'</div><p>Versleutelde volledige herstelkopie.</p>'+btn('Download back-up','export-backup','rf-link')+btn('Back-up herstellen','restore-backup','rf-link')+'<p class="rf-important">Herstellen vervangt lokale gegevens na bevestiging. Dezelfde kluiswachtzin is vereist.</p></section></div>';
}

function appearancePanel(){
 const choices=[['light','sun','Licht'],['dark','moon','Donker'],['system','display','Apparaat volgen']];
 return '<section class="card appearance-panel"><div class="section-caption">'+iconTile('display')+'<h2>Weergave</h2>'+helpButton('Weergave','De keuze geldt alleen voor deze browser of geïnstalleerde webapp. Reisgegevens en synchronisatie veranderen niet. Afdrukken en PDF blijven licht.')+'</div><fieldset class="appearance-choices"><legend class="sr-only">Kies de kleurmodus</legend>'+choices.map(([value,symbol,label])=>'<label class="appearance-choice"><input type="radio" name="app-theme" value="'+value+'" '+(appearance===value?'checked':'')+'><span>'+icon(symbol)+'<strong>'+label+'</strong></span></label>').join('')+'</fieldset><p id="appearance-feedback" class="small" role="status">'+(appearanceStored?'Voorkeur op dit apparaat.':'Voorkeur bewaren in deze browser is niet gelukt.')+'</p></section>';
}
function settings(t){
 return header('Instellingen','Weergave, lokale opslag, privacy en synchronisatie.')+appearancePanel()+
 '<div class="grid grid-2"><section class="card"><h2>Opslag en verbinding</h2><p id="storage-detail">'+esc(storageMessage)+'</p><p>Synchronisatie met Google start uitsluitend op jouw verzoek.</p>'+btn('Bekijk opslagstatus','sync','subtle')+' '+btn('Kluis vergrendelen','vault-lock','subtle')+(rmIdleMinutes?'<p class="small">Tijdelijke sessie · '+rmIdleMinutes+' minuten inactiviteit</p>':'')+'</section><section class="card"><h2>Privacy en gegevens</h2><p>Gebruik Reismanager voor gewone, niet-vertrouwelijke reisgegevens. De kluis versleutelt lokale reisgegevens, bijlagen, cloudinhoud en volledige back-ups. GitHub bevat alleen appcode en openbare BZ-brondata. Oude onversleutelde gegevens en exports worden niet gewist. Losse exports en afdrukken zijn leesbaar. Een geopende kluis beschermt niet tegen schadelijke code of een onbeveiligd apparaat. De beveiliging is niet onafhankelijk getoetst. Bewaar geen identiteitskopieën, betaalgegevens, inloggegevens, vertrouwelijke medische gegevens, polisnummers of toegangscodes / vertrouwelijke boekingsreferenties. Gebruik een sterke, unieke kluiswachtzin.</p>'+btn('Hulp','help','subtle')+'</section></div>';
}
function focusToken(el){
 if(!el||!el.getAttribute||!el.tagName)return null;
 const attrs=['id','data-action','data-nav','data-id','data-value','data-delta','data-check','data-select-key','data-ctx','data-kind','data-type','data-date','data-flow-choice','data-flow-dog','data-flow-answer','data-flow-task-answer','data-flow-module','data-flow-kind','data-flow-custom','value'];
 const values=attrs.map(k=>[k,el.getAttribute(k)]).filter(([,v])=>v!==null);
 return values.length?{tag:el.tagName,values}:null;
}
function restoreFocusToken(token,scope){
 if(!token||!scope?.querySelectorAll)return;
 const matches=[...scope.querySelectorAll(token.tag)].filter(el=>token.values.every(([k,v])=>el.getAttribute(k)===v)&&!el.disabled&&el.getClientRects().length);
 if(matches.length===1)matches[0].focus({preventScroll:true});
}
function render(focus=false){
 if(!ready)return;
 const content=$('#content'),before=document.activeElement,token=content.contains?.(before)?focusToken(before):null;
 const t=trip();refreshChrome();const f={overview,context:rfContext,travel:rfTravel,modules:rfChoices,'review-modules':rfReviewPage,manage:rfManagePage,discover:rm216Discover,inplan:rm216Queue,discoverprefs:rm216PrefsPage,profiles:profilesPage,safety:safetyPage,selection,'task-selection':taskSelection,tasks,pack,dossier,documents:documentRegister,health:healthPage,emergency:emergencyQuick,planning,shopping,today,library,archive,settings,bookings:rm221Bookings}[page]||overview;content.setAttribute?.('data-page',page);content.innerHTML=rfBar(t)+f(t)+(localError?'<div class="warning-box">Lokale opslag niet beschikbaar; wijzigingen zijn NIET bevestigd. Exporteer je gegevens vóór je dit venster sluit.</div>':'');state.page=page;rm219rViewport();if(focus){window.scrollTo(0,0);content.focus({preventScroll:true})}else if($('#overlay').hidden)restoreFocusToken(token,content);
}
function showPage(id){if(!pageNames[id]||cloudBusy)return;if(id==='dossier'&&infoView==='files')infoView='timeline';clearItineraryPrint();if(id==='health'){safetyTab='health';id='safety'}if(page!==id){navGroups.clear();mobileFolds.clear();packOpen.clear();selectionOpen.clear();}if(!$('#overlay').hidden)closeModal(false);page=id;state.page=id;save();setMenu(false,false);render(true);if((id==='safety'||id==='emergency')&&typeof fetch==='function'&&!publicBz){const t=trip();loadPublicBz().then(()=>{if(trip()===t&&['safety','emergency'].includes(page))render()})}}
function rm219rViewport(){const top=document.querySelector('.topbar'),nav=document.querySelector('#mobile-nav'),root=document.documentElement;if(!root?.style)return;if(top?.getBoundingClientRect)root.style.setProperty('--rm-header-height',Math.ceil(top.getBoundingClientRect().height)+'px');if(nav?.getBoundingClientRect)root.style.setProperty('--rm-bottom-height',Math.ceil(nav.getBoundingClientRect().height)+'px')}
function rfDialogViewport(){
 const overlay=$('#overlay'),v=window.visualViewport;
 if(!overlay?.style||!v)return;
 if(v.width>0&&v.height>0){
  overlay.style.setProperty('--rm-vv-width',v.width+'px');overlay.style.setProperty('--rm-vv-height',v.height+'px');
  overlay.style.setProperty('--rm-vv-top',v.offsetTop+'px');overlay.style.setProperty('--rm-vv-left',v.offsetLeft+'px');
 }
}
function openModal(title,body,action=null){
 const overlay=$('#overlay'),heading=$('#modal-title'),dialog=$('#overlay .dialog'),same=!overlay.hidden&&heading.textContent===title,scroller=$('#modal-form.rm-dialog-form > .form-grid')||$('#modal-body'),scroll=same?(scroller.scrollTop||0):0;
 if(overlay.hidden){modalReturnFocus=menuOpen?menuReturnFocus:document.activeElement;if(menuOpen)setMenu(false,false)}
 dialog?.classList?.toggle('rf-compact-dialog',/^(Aanpassen|Item toevoegen|Items toevoegen|Verplaatsen|Taak toevoegen|Taak bewerken|Subgroep bewerken|Nieuwe subgroep|Taakmodule bewerken|Taakvraag bewerken|Nieuwe taakvraag|Nieuwe taakmodule)/.test(title));heading.textContent=title;$('#modal-body').innerHTML=body;overlay.hidden=false;modalAction=action;
 document.body?.classList?.add('dialog-open');
 ($('#modal-form.rm-dialog-form > .form-grid')||$('#modal-body')).scrollTop=scroll;
 rfDialogViewport();
 heading.focus?.({preventScroll:true});
}
function closeModal(restoreFocus=true){
 if(cloudBusy)return;$('#overlay').hidden=true;modalAction=null;document.body?.classList?.remove('dialog-open');
 const target=modalReturnFocus;modalReturnFocus=null;
 if(responsivePending){responsivePending=false;render()}
 if(restoreFocus){if(target?.isConnected&&target.getClientRects().length)target.focus({preventScroll:true});else $('#content').focus?.({preventScroll:true})}
}
function focusScope(){
 if(!$('#overlay').hidden)return $('#overlay .dialog');
 if(menuOpen&&isCompactMobile())return $('#sidebar');
 return null;
}
function scopeTabStops(scope){
 return [...(scope?.querySelectorAll?.('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),summary,[tabindex="0"]')||[])].filter(el=>el.getClientRects().length&&el.tabIndex>=0);
}
function normalizeClock(v){const x=String(v??'').trim();if(!x)return '';const m=x.match(/^(\d{1,2}):([0-9]{2})$/)||x.match(/^(\d{1,2})([0-9]{2})$/);if(!m||Number(m[1])>23||Number(m[2])>59)return null;return m[1].padStart(2,'0')+':'+m[2]}
function modalField(name,label,value='',type='text',extra=''){if(type==='time'){type='text';extra+=' data-clock inputmode="numeric" placeholder="2335 of 23:35" maxlength="5" autocomplete="off"';}return '<div class="field"><label for="modal-'+name+'">'+esc(label)+'</label><input id="modal-'+name+'" name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></div>'}
function modalSelect(name,label,values,value){return '<div class="field"><label for="modal-'+name+'">'+esc(label)+'</label><select id="modal-'+name+'" name="'+name+'">'+opts(values,value)+'</select></div>'}
function modalForm(body,submit='Bewaren'){return '<form id="modal-form" class="rm-dialog-form"><div class="form-grid">'+body+'</div><div class="dialog-actions">'+btn('Annuleren','close','subtle','type="button"')+'<button type="submit" class="button">'+esc(submit)+'</button></div></form>'}
function recordModal(kind,r=null,parent=null){
 const isItem=kind==='item',t=trip(),body=modalField('label',isItem?'Naam van het item':'Naam van de taak',r?.label||'','text','required maxlength="100"')+personSelect(t,'owner','Voor',r?.owner||parent?.owner||'Ikzelf',true,true)+(isItem?modalField('qty','Aantal (leeg = onbekend)',r?.qty??'','number','min="0" max="999"')+modalSelect('unit','Eenheid',['stuk','paar','set','lijst',''],r?.unit||'stuk')+'<details class="record-options full-row"><summary>Categorie, pouch en bagage</summary><div class="form-grid">'+modalSelect('cat','Categorie',categories,r?.cat||'Overig')+modalSelect('pouch','Pouch',['Niet toegewezen',...trip().pouchNames],r?.pouch||'Niet toegewezen')+modalSelect('bag','Bagage',['Niet toegewezen',...t.bags],r?.bag||'Niet toegewezen')+'</div></details>':modalSelect('phase','Fase',phases,r?.phase||parent?.phase||'Ruim voor vertrek')+'<details class="record-options full-row"><summary>Deadline en bevestiging'+(r?.due?' · '+esc(formatDate(r.due)):'')+'</summary><div class="form-grid">'+modalField('due','Deadline (optioneel)',r?.due||'','date')+modalField('dueTime','Tijd (optioneel)',r?.dueTime||'','time')+modalSelect('taskStatus','Bevestiging',['Niet nodig','Nog regelen','Bevestigd'],r?.taskStatus||'Niet nodig')+'</div></details>')+(r?(isItem?'<div class="full-row rm215-inline">'+btn('Gelegenheden · '+rmOccasionIds(t,r).length,'rm215-occ-edit','rf-link','type="button" data-id="'+esc(r.id)+'"')+'</div>':rm215TaskQuick(t,r))+'<details class="record-options full-row"><summary>Meer opties</summary><div class="record-option-actions"><small>Handmatige aanpassingen blijven bij herberekening behouden.</small>'+(r.kind==='item'&&r.key==='partner-kleding'?btn('Naar voorbereidingen verplaatsen','convert-partner-task','subtle','type="button" data-id="'+esc(r.id)+'"'):'')+btn('Bewaar in bibliotheek','central-save','subtle','type="button" data-type="'+kind+'" data-id="'+esc(r.id)+'"')+btn('Bewaar in reisprofiel','profile-from-record','subtle','type="button" data-id="'+esc(r.id)+'"')+btn(r.retired?'Opnieuw activeren':'Niet meer relevant maken',r.retired?'unretire':'suppress','subtle','type="button" data-id="'+esc(r.id)+'"')+'</div></details>':'');
 openModal(r?'Aanpassen':isItem?'Items toevoegen':'Taak toevoegen',modalForm(body),fd=>{const values=Object.fromEntries(fd);const label=values.label.trim();if(!label)return;const next={label,owner:values.owner};if(isItem)Object.assign(next,{qty:values.qty===''?null:Number(values.qty),unit:values.unit,cat:values.cat,pouch:values.pouch,bag:values.bag});else Object.assign(next,{phase:values.phase,due:values.due,dueTime:values.dueTime,taskStatus:values.taskStatus});if(r){if(isItem&&!r.occasionItemId){const match=rmRequirements(t).find(p=>rmMatches(r,p));if(match)r.occasionItemId=match.occasionItemId}if(isItem&&r.qty!==next.qty&&r.done&&(next.qty===null||Number(next.qty)>Number(r.qty)))r.done=false;Object.assign(r,next);if(isItem&&Object.hasOwn(t.clothesQty,r.key))delete t.clothesQty[r.key];r.override=true;r.edited=true}else t.records.push({...next,...(parent?{parentKey:parent.key||parent.id}:{}),id:uid(),kind,reason:'Handmatig door gebruiker toegevoegd.',manual:true,done:false,retired:false,override:true});if(parent)parent.done=false;change();closeModal();render();toast('Opgeslagen')});
}
function activityModal(a=null,date='',preset=''){rm215ActivityModal(a,date,preset)}

function noteModal(n=null,key='trip'){infoModal(n,'note',key)}
let cloudBusy=false,cloudMessage='',cloudList=[],cloudSelected='',cloudPending=null,cloudGISReady=false,cloudClient='',cloudVerified=false,cloudConflict=false,cloudMatch=null;
let cloudReview=null,cloudChoices=Object.create(null),cloudRecoveryKeys=[];
try{cloudClient=localStorage.getItem('reismanager-cloud-client-v1')||''}catch{}
function cloudLabel(){return syncStatus().label}
function cloudConflictPanel(){
 if(!cloudReview)return '';
 const m=ReisCloud.merge(cloudReview.base,cloudReview.local,cloudReview.remote,cloudChoices);
 const summary=s=>esc(String(s).slice(0,600));
 return '<section class="warning-box cloud-review"><h3>Wijzigingen samenvoegen</h3><p>De oorspronkelijke lokale versie, cloudversie en gemeenschappelijke basis worden als lokale herstelkopieën bewaard vóór bevestiging.</p>'+
 (m.changes.length?'<h4>Onafhankelijke wijzigingen</h4><ul>'+m.changes.slice(0,80).map(x=>'<li><strong>'+esc(x.side)+'</strong> · '+summary(x.label)+'<br>'+summary(x.detail)+'</li>').join('')+'</ul>'+(m.changes.length>80?'<p>'+m.changes.length+' wijzigingen in totaal; overige in herstelkopieën.</p>':''):'')+
 (m.conflicts.length?'<h4>Overlappende wijzigingen: kies per onderdeel</h4>'+m.conflicts.map(x=>'<div class="cloud-conflict-card"><strong>'+summary(x.label)+'</strong><p>Dit apparaat: '+summary(x.local)+'</p><p>Cloud: '+summary(x.remote)+'</p><div class="editor-actions">'+[['local','Dit apparaat'],['remote','Cloud'],...(x.keepBoth?[['both','Beide als aparte kopieën']]:[])].map(([value,label])=>btn(label,'cloud-choice',x.choice===value?'button':'subtle','data-id="'+esc(x.key)+'" data-choice="'+value+'" aria-pressed="'+(x.choice===value)+'"')).join('')+'</div></div>').join(''):'<p>Geen overlappende wijzigingen gevonden.</p>')+
 (m.issues.length?'<p><strong>Samenvoegen niet mogelijk:</strong> '+esc(m.issues.join(' '))+'</p>':'')+
 '<div class="vertical">'+btn('Originele versies downloaden (.zip)','cloud-export-review','subtle')+(m.complete?btn('Samenvoegen en synchroniseren','cloud-resolve','button'):'<p>Kies eerst de overlappende wijzigingen. Bij ongeldige koppelingen wordt niets vervangen.</p>')+btn('Annuleren','cloud-review-cancel','subtle')+'</div></section>';
}
function reconnectSummary(local,remote){
 const counts=t=>[t.records.filter(r=>r.kind==='item'&&!r.retired).length+' Items',t.records.filter(r=>r.kind==='task'&&!r.retired).length+' taken',t.activities.length+' activiteiten',t.docs.length+' documenten'].join(' · ');
 const map=new Map(remote.trips.map(t=>[t.id,t])),rows=[];
 for(const t of local.trips){const r=map.get(t.id);map.delete(t.id);rows.push({name:t.name,local:counts(t),remote:r?counts(r):'Niet aanwezig',different:!r||ReisCloud.canonical(t)!==ReisCloud.canonical(r)})}
 for(const r of map.values())rows.push({name:r.name,local:'Niet aanwezig',remote:counts(r),different:true});
 return {rows,centralLocal:local.central.length,centralRemote:remote.central.length,centralDifferent:ReisCloud.canonical(local.central)!==ReisCloud.canonical(remote.central)};
}
function reconnectPanel(){
 if(!cloudPending)return '';
 const p=cloudPending,s=p.summary;
 const detail='<details class="sync-details"><summary>Reizen en bibliotheek vergelijken</summary>'+s.rows.map(r=>'<div class="reconnect-trip"><strong>'+esc(r.name)+'</strong><p>Dit apparaat: '+esc(r.local)+'</p><p>Cloud: '+esc(r.remote)+'</p><small>'+(r.different?'Inhoud verschilt':'Identieke inhoud')+'</small></div>').join('')+'<p>Bibliotheek: '+s.centralLocal+' lokaal · '+s.centralRemote+' cloud · '+(s.centralDifferent?'verschilt':'identiek')+'</p><small>Gelijke aantallen betekenen niet automatisch gelijke inhoud.</small></details>';
 return '<section class="warning-box reconnect-review"><h3>'+(p.same?'Dezelfde gegevens':'Lokale en cloudversie verschillen')+'</h3>'+(p.same?'<p>Beide versies zijn inhoudelijk identiek. Koppel zonder gegevens te vervangen.</p>': '<p>Geen bevestigde gemeenschappelijke basis. Dit apparaat naar de cloud sturen maakt de lokale versie de nieuwste cloudversie; cloud overnemen vervangt dit apparaat. Geen automatische samenvoeging. Beide versies worden eerst versleuteld bewaard.</p>')+detail+'<div class="vertical">'+(p.same?btn('Werkruimte koppelen','cloud-confirm','button'):btn('Dit apparaat behouden en naar cloud','cloud-keep-local','button')+btn('Cloudversie overnemen','cloud-confirm','danger')+btn('Download beide versies (.zip)','cloud-export-reconnect','subtle'))+btn('Annuleren','cloud-cancel','subtle')+'</div></section>';
}
function syncModal(){
 const acc=ReisCloud.account(),link=state.cloudLink,selected=link?.sheet||cloudSelected,x=syncStatus();
 let review='';try{review=cloudConflictPanel()}catch(e){review='<div class="warning-box"><p>Voorstel niet geldig: '+esc(e.message)+'</p>'+btn('Originele versies downloaden (.zip)','cloud-export-review','subtle')+btn('Andere keuzes opnieuw bekijken','cloud-review-cancel','subtle')+'</div>'}
 const dated=link&&Number.isFinite(Date.parse(link.checked))?new Date(link.checked).toLocaleString('nl-NL'):'Niet vastgesteld';
 const connectLabel=()=>cloudGISReady?(link?'Verbinden en synchroniseren':'Verbinden met Google'):'Google voorbereiden';
 const connect=state.offline?'':btn(connectLabel(),'cloud-connect','button');
 const primary=cloudPending?'':link?(state.offline?'<p>Geen internet. Wijzigingen blijven op dit apparaat.</p>':acc?(cloudConflict?btn('Conflicten bekijken en oplossen','cloud-review','button')+btn('Opnieuw controleren','cloud-sync','subtle'):btn('Nu synchroniseren','cloud-sync','button')):connect):(acc?(state.offline?'':btn('Bestaande werkruimte zoeken','cloud-list','button')+(!cloudSelected?'<details class="sync-details"><summary>Nieuwe werkruimte</summary>'+btn('Nieuwe werkruimte maken','cloud-create','subtle')+'</details>':'')):connect);
 openModal('Opslag en synchronisatie','<div class="manual-sync-card status-'+esc(x.code)+'"><strong>'+esc(x.label)+'</strong><p>'+esc(x.message||storageMessage)+'</p>'+(link?'<small>Laatste bevestigde cloudcontrole: '+esc(dated)+'</small>':'')+'<div class="vertical">'+primary+'</div></div>'+
 (!acc&&!state.offline?'<details class="sync-details" '+(!cloudClient?'open':'')+'><summary>Google-instellingen</summary>'+modalField('cloud-client','OAuth-webclient-ID',cloudClient,'text','autocomplete="off"')+'</details>':'')+
 reconnectPanel()+(acc?'<div class="sync-account"><span>Verbonden: '+esc(acc.email||'Google-account')+'</span>'+btn('Verbinding sluiten','cloud-disconnect','subtle')+'</div>':'')+
 (!link&&cloudList.length&&!cloudPending?cloudList.map(y=>'<div class="list-row"><strong class="grow">'+esc(String(y.name||'').replace(/^Reismanager TEST /,'Reismanager '))+'</strong>'+btn(y.id===cloudSelected?'Gekozen':'Kiezen','cloud-select',y.id===cloudSelected?'button':'subtle','data-id="'+esc(y.id)+'"')+'</div>').join(''):'')+
 (!link&&selected&&!cloudPending&&!state.offline&&acc?btn('Versies vergelijken','cloud-sync','button'):'')+
 review+
 (cloudMessage?'<p role="status">'+esc(cloudMessage)+'</p>':'')+
 '<p class="small">Versie '+esc(DEV_VERSION)+'</p><p class="small">Je bepaalt zelf wanneer er gesynchroniseerd wordt. Wijzigingen op een ander apparaat zijn pas bekend na een geslaagde cloudcontrole.</p><details class="sync-details"><summary>Opslagdetails en herstelkopieën</summary><p>'+esc(storageMessage)+'</p><p>Netwerk: '+(state.offline?'offline':'beschikbaar')+'</p><p>Offline-appcache: '+(offlineReady?'serviceworker actief':'nog niet bevestigd')+'</p><p class="small">De kluis: lokale opslag, cloudinhoud en volledige back-ups worden versleuteld. Oude opslag en eerdere exports blijven bestaan. Afdrukken en losse document- of ZIP-export zijn leesbaar buiten de kluis.</p><div class="vertical">'+btn('Lokale back-up downloaden','export-backup','subtle')+btn('Opgeslagen conflictkopieën','cloud-recovery-list','subtle')+'</div></details><div class="dialog-actions">'+btn('Kluis vergrendelen','vault-lock','subtle')+(rmIdleMinutes?'<p class="small">Tijdelijke sessie · '+rmIdleMinutes+' minuten inactiviteit</p>':'')+btn('Gereed','close')+'</div>');
 if(!acc&&!cloudGISReady&&!state.offline)ReisCloud.loadGIS().then(()=>{cloudGISReady=true;const b=$('[data-action="cloud-connect"]');if(b)b.textContent=state.cloudLink?'Verbinden en synchroniseren':'Verbinden met Google'}).catch(()=>{});
}
async function reconnectRecord(c,id){
 const [local,remote]=await Promise.all([ReisArchive.backup(c.local),ReisArchive.backup(c.remote)]);
 return {id,type:'reconnect',created:new Date().toISOString(),sheet:c.sheet,baseRow:null,head:c.head,local,remote,base:null};
}
function assertCloudAccount(){const acc=ReisCloud.account();if(!acc)throw Error('Verbind eerst met Google.');if(state.cloudLink&&state.cloudLink.account!==acc.id)throw Error('Ander Google-account dan de gekoppelde werkruimte. Geen gegevens gewijzigd.');return acc}
function cloudReady(){if(state.offline)throw Error('Geen internetverbinding.');if(state.trips.some(t=>t.excludedOld?.length))throw Error('Oude uitgesloten gegevens aanwezig. Wis ze bewust in Bibliotheek voordat je synchroniseert.');if(!db||!ready||storageBlocked||localError||restoring||infoBusy)throw Error('Lokale opslag of bijlagen zijn nog niet gereed.');if(state.trips.some(t=>[t.sosLookups||{},t.adviceLookups||{}].some(d=>Object.values(d).some(x=>x.status==='loading'))))throw Error('Wacht tot de landeninformatie is opgehaald.')}
async function recoveryRecord(c,id){
 const [local,remote,base]=await Promise.all([ReisArchive.backup(c.local),ReisArchive.backup(c.remote),ReisArchive.backup(c.base)]);
 return {id,created:new Date().toISOString(),sheet:c.sheet,baseRow:c.baseRow,head:c.head,local,remote,base};
}
async function verifyRecovery(r,c=null){
 const [l,h]=await Promise.all([ReisArchive.validateBackup(JSON.stringify(r.local)),ReisArchive.validateBackup(JSON.stringify(r.remote))]);
 const reconnect=r.type==='reconnect'&&r.base===null;
 const b=reconnect?null:await ReisArchive.validateBackup(JSON.stringify(r.base));
 if(c&&(r.sheet!==c.sheet||r.head!==c.head||r.baseRow!==c.baseRow||await ReisCloud.hash(l)!==c.localHash||await ReisCloud.hash(h)!==await ReisCloud.hash(c.remote)||(!reconnect&&await ReisCloud.hash(b)!==await ReisCloud.hash(c.base))||(reconnect&&c.base!==null)))throw Error('Conflictkopie wijkt af.');
 return r;
}
async function downloadRecovery(r){
 const enc=new TextEncoder(),entries=[];
 for(const [name,value] of [['Dit-apparaat.rmkluis.json',r.local],['Google-cloud.rmkluis.json',r.remote],...(r.base?[['Gemeenschappelijke-basis.rmkluis.json',r.base]]:[])]){
   const original=await ReisArchive.validateBackup(JSON.stringify(value));
   const b=await db.backup(original,revision);
   entries.push([name,enc.encode(JSON.stringify(b))]);
 }
 ReisArchive.download(ReisArchive.zip(entries),'Reismanager-versleutelde-conflictkopie.zip');
}
async function cloudRun(action,id,choice){
 if(cloudBusy){toast('Er loopt een synchronisatiecontrole. Wacht even.');return}
 if(action==='cloud-choice'){if(cloudReview&&['local','remote','both'].includes(choice)){cloudChoices[id]=choice;syncModal()}return}
 if(action==='cloud-review-cancel'){cloudReview=null;cloudChoices=Object.create(null);syncModal();return}
 if(action==='cloud-cancel'){cloudPending=null;cloudMessage='Lokale gegevens behouden.';syncModal();return}
 if(action==='cloud-disconnect'){ReisCloud.disconnect();cloudList=[];cloudPending=null;cloudSelected='';cloudReview=null;cloudChoices=Object.create(null);cloudMessage='Google-verbinding gesloten.';syncModal();return}
 if(action==='cloud-select'){if(state.cloudLink||!cloudList.some(x=>x.id===id))return;cloudSelected=id;cloudPending=null;cloudMessage='Werkruimte gekozen. Vergelijk de gegevens.';return cloudRun('cloud-sync')}
 if(action==='cloud-recovery-list'){
   try{cloudRecoveryKeys=await ReisSecure.recoveryKeys(db);openModal('Lokale conflictkopieën','<p>Originele versies vóór samenvoegen of opnieuw koppelen. Iedere ZIP bevat twee of drie versleutelde herstelbestanden met bijlagen; pak uit en kies één .rmkluis.json-bestand om te herstellen. Bewaar zo nodig buiten de browser.</p>'+cloudRecoveryKeys.map((key,i)=>btn('Download conflictkopie '+(i+1),'cloud-recovery-download','subtle','data-id="'+esc(key)+'"')).join(' ')+(cloudRecoveryKeys.length?'':'<p>Geen opgeslagen conflictkopieën.</p>')+'<div class="dialog-actions">'+btn('Terug','sync','subtle')+'</div>')}catch(e){toast(e.message)}return;
 }
 if(action==='cloud-export-reconnect'){
   try{
     const p=cloudPending;
     if(!p||state.cloudLink||p.sheet!==cloudSelected||p.account!==assertCloudAccount().id||p.local!==ReisCloud.fingerprint(state))throw Error('Vergelijk de versies opnieuw.');
     const c={sheet:p.sheet,head:p.rev,baseRow:null,base:null,local:clone(state),remote:p.remote,localHash:await ReisCloud.hash(state)};
     const r=await reconnectRecord(c,'preview');await verifyRecovery(r,c);await downloadRecovery(r);toast('Beide versleutelde versies aangeboden aan browser');
   }catch(e){toast('Download niet uitgevoerd: '+e.message)}return;
 }
 if(action==='cloud-recovery-download'||action==='cloud-export-review'){
   try{if(action==='cloud-export-review'&&!cloudReview)throw Error('Geen conflict bekeken.');const r=action==='cloud-export-review'?await recoveryRecord(cloudReview,'preview'):await ReisSecure.getRecovery(db,id);await verifyRecovery(r);await downloadRecovery(r);toast('Conflictkopie aangeboden aan browser')}catch(e){toast('Download niet uitgevoerd: '+e.message)}return;
 }
 if(action==='cloud-connect'){
  cloudClient=($('#modal-cloud-client')?.value||cloudClient).trim();
  if(!cloudGISReady){try{await ReisCloud.loadGIS();cloudGISReady=true;cloudMessage='Google geladen. Tik op de verbindingsknop om verder te gaan.'}catch(e){cloudMessage=e.message}syncModal();return}
 }
 let success=false;
 try{
  cloudReady();cloudBusy=true;updateStatus();document.querySelector('.shell').inert=true;$('#mobile-nav').inert=true;$('#overlay').inert=true;
  const msg=$('#modal-body');msg.innerHTML='<p role="status">'+(action==='cloud-connect'?'Wachten op Google-aanmelding…':'Google-werkruimte controleren…')+'</p><p>Sluit de app niet.</p>';
  if(action==='cloud-connect'){const acc=await ReisCloud.authorize(cloudClient);if(state.cloudLink&&state.cloudLink.account!==acc.id){ReisCloud.disconnect();throw Error('Verkeerd Google-account. Verbind met het oorspronkelijke account.')}try{localStorage.setItem('reismanager-cloud-client-v1',cloudClient)}catch{}if(!state.cloudLink){cloudMessage='Google verbonden. Kies of maak de werkruimte.';return}action=cloudConflict?'cloud-review':'cloud-sync';msg.innerHTML='<p role="status">Google verbonden. Cloudgegevens controleren…</p>'}
  const acc=assertCloudAccount();
  await saveQueue;if(storageBlocked||localError)throw Error('Lokale opslag niet bevestigd.');
  if(action==='cloud-list'){cloudList=await ReisCloud.list();cloudMessage=cloudList.length?'Kies de werkruimte van je andere apparaat.':'Geen eigen werkruimte gevonden.';return}
  if(action==='cloud-create'&&(state.cloudLink||cloudSelected))throw Error('Een werkruimte is al gekozen.');
  const before=ReisCloud.fingerprint(state),savedRevision=revision,snap=clone(state);
  if((await ReisSecure.load(db)).revision!==savedRevision)throw Error('Een ander venster heeft nieuwere lokale gegevens. Herlaad eerst.');
  if(action==='cloud-create'){cloudSelected=await ReisCloud.create()}
  const sheet=state.cloudLink?.sheet||cloudSelected;
  if(!sheet)throw Error('Kies eerst een werkruimte.');
  const reconnectChoice=action==='cloud-confirm'||action==='cloud-keep-local';
  if(reconnectChoice&&(state.cloudLink||!cloudPending||cloudPending.sheet!==sheet||cloudPending.account!==acc.id||cloudPending.local!==before))throw Error('Lokale gegevens of account gewijzigd. Vergelijk de versies opnieuw.');
  if(action==='cloud-review'){
    if(!state.cloudLink)throw Error('Geen bestaande werkruimte gekoppeld.');
    const review=await ReisCloud.conflict(ReisCloud.api,sheet,state.cloudLink,snap);
    if(before!==ReisCloud.fingerprint(state)||revision!==savedRevision)throw Error('Lokale gegevens gewijzigd. Bekijk opnieuw.');
    cloudReview=review;cloudChoices=Object.create(null);cloudConflict=true;cloudMessage='Bekijk de voorgestelde samenvoeging.';return;
  }
  let result;
  if(action==='cloud-resolve'){
    if(!cloudReview||cloudReview.sheet!==sheet||cloudReview.localHash!==await ReisCloud.hash(snap)||!ReisCloud.merge(cloudReview.base,cloudReview.local,cloudReview.remote,cloudChoices).complete)throw Error('Voorstel onvolledig of gewijzigd. Bekijk opnieuw.');
    const r=await recoveryRecord(cloudReview,'recovery:'+uid());
    await ReisSecure.saveRecovery(db,r,savedRevision);
    await verifyRecovery(await ReisSecure.getRecovery(db,r.id),cloudReview);
    if(before!==ReisCloud.fingerprint(state)||revision!==savedRevision||localError||storageBlocked)throw Error('Lokale gegevens gewijzigd na conflictkopie.');
    result=await ReisCloud.resolve(ReisCloud.api,sheet,state.cloudLink,snap,cloudReview,cloudChoices);
  }else result=await ReisCloud.sync(ReisCloud.api,sheet,state.cloudLink,snap,action==='cloud-create');
  if(before!==ReisCloud.fingerprint(state)||revision!==savedRevision||localError||storageBlocked)throw Error('Lokale gegevens intussen gewijzigd. Synchronisatie lokaal niet bevestigd.');
  if(result.mode==='first-pull'&&!reconnectChoice){
    cloudPending={sheet,account:acc.id,local:before,rev:result.row[1],hash:result.row[3],same:await ReisCloud.hash(snap)===result.row[3],remote:result.state,summary:reconnectSummary(snap,result.state)};
    cloudMessage='Versies gecontroleerd. Nog niets vervangen.';return
  }
  if(reconnectChoice){
    const p=cloudPending;
    if(result.mode!=='first-pull'||result.row[1]!==p.rev||result.row[3]!==p.hash)throw Error('Cloud intussen gewijzigd. Vergelijk opnieuw.');
    const localHash=await ReisCloud.hash(snap);
    if(localHash===result.row[3])result={...result,mode:'relinked',state:snap};
    else{
      // Save both authentic originals with no fictitious common base.
      const c={sheet,head:result.row[1],baseRow:null,base:null,local:snap,remote:result.state,localHash};
      const r=await reconnectRecord(c,'recovery:'+uid());
      await ReisSecure.saveRecovery(db,r,savedRevision);
      await verifyRecovery(await ReisSecure.getRecovery(db,r.id),c);
      if(before!==ReisCloud.fingerprint(state)||revision!==savedRevision||localError||storageBlocked)throw Error('Lokale gegevens gewijzigd na herstelkopie.');
      if((await ReisSecure.load(db)).revision!==savedRevision)throw Error('Lokale gegevens op een ander venster gewijzigd. Herlaad eerst.');
      if(action==='cloud-keep-local')result=await ReisCloud.reconnectKeepLocal(ReisCloud.api,sheet,snap,p.rev,p.hash);
      else{
        // Recheck after recovery storage; never adopt a cloud revision not reviewed.
        result=await ReisCloud.sync(ReisCloud.api,sheet,null,snap);
        if(result.mode!=='first-pull'||result.row[1]!==p.rev||result.row[3]!==p.hash)throw Error('Cloud intussen gewijzigd. Vergelijk opnieuw.');
      }
    }
    if(before!==ReisCloud.fingerprint(state)||revision!==savedRevision||localError||storageBlocked)throw Error('Lokale gegevens intussen gewijzigd. Synchronisatie lokaal niet bevestigd.');
  }
  await commitCloudResult(result,acc,sheet,savedRevision);
  cloudMessage=cloudMatch===false?'Cloudversie gecontroleerd. Lokale versieaanpassing bewaard; synchroniseer opnieuw om die naar de cloud te sturen.':result.mode==='resolved'?'Conflict opgelost. Samengevoegde gegevens gecontroleerd; oorspronkelijke versies lokaal bewaard.':result.mode==='relinked'?'Werkruimte gekoppeld. Identieke gegevens behouden.':result.mode==='reconnect-push'?'Werkruimte gekoppeld. Dit apparaat is nu de bevestigde cloudversie; beide oorspronkelijke versies zijn bewaard.':'Synchronisatie geslaagd. Cloudrevisie, gegevens en bijlagen gecontroleerd.';success=true;
 }catch(e){cloudVerified='';cloudPending=null;cloudConflict=cloudConflict||/conflict/i.test(e.message);if(action==='cloud-review'&&e.message==='Geen afwijkende wijzigingen meer. Synchroniseer normaal.')cloudConflict=false;cloudMessage='Niet bevestigd: '+e.message;if(action==='cloud-create')cloudSelected='';if(action==='cloud-resolve'||action==='cloud-review'){cloudReview=null;cloudChoices=Object.create(null);}}
 finally{restoring=false;cloudBusy=false;document.querySelector('.shell').inert=false;$('#mobile-nav').inert=false;$('#overlay').inert=false;if(success)render();updateStatus();syncModal()}
}
async function commitCloudResult(result,acc,sheet,savedRevision){
 const adopt=['pull','first-pull','resolved'].includes(result.mode);
 const original=adopt?clone(result.state):clone(state);
 if(await ReisCloud.hash(original)!==result.row[3])throw Error('Cloudgegevens wijken af; niets lokaal vervangen.');
 const candidate=adopt?prepareState(clone(original)):original;
 const matches=await ReisCloud.hash(candidate)===result.row[3];
 // Verified raw content may be upgraded by this app version. Keep the verified
 // raw cloud revision as the base; require a separate explicit sync to publish
 // the normalized local content rather than rejecting every older cloud copy.
 if(!matches&&!adopt)throw Error('Gegevensversie niet compatibel; niets lokaal vervangen.');
 candidate.active=candidate.trips.some(t=>t.id===state.active)?state.active:candidate.trips[0].id;candidate.page=page;candidate.offline=state.offline;
 candidate.cloudLink={format:ReisCloud.FORMAT,account:acc.id,sheet,base:result.row[1],hash:result.row[3],checked:new Date().toISOString()};
 restoring=true;revision=await ReisSecure.write(db,candidate,savedRevision);state=candidate;ready=true;cloudVerified=true;cloudMatch=matches;cloudConflict=false;cloudPending=null;cloudSelected='';cloudList=[];cloudReview=null;cloudChoices=Object.create(null);
 storageMessage=matches?'Lokaal en cloud bevestigd om '+new Date().toLocaleString('nl-NL'):'Cloudrevisie gecontroleerd; lokale versieaanpassing bewaard, sync nodig.';
}
async function exportBackup(){
 try{const b=await db.backup(clone(state),revision);ReisArchive.download(new Blob([JSON.stringify(b)],{type:'application/json'}),'Reismanager-backup.rmkluis.json');toast('Versleutelde back-up aangeboden aan browser; bewaar ook de wachtzin veilig.')}catch(e){toast('Back-up mislukt: '+e.message)}
}
async function exportTrip(){
 if(!window.confirm('Dit reisarchief is een leesbare ZIP buiten de kluis. Bevat reisgegevens en originele bijlagen. Doorgaan?'))return;
 try{const t=clone(trip());if(typeof fetch==='function'&&!publicBz)await loadPublicBz();const source=publicBz?{retrievedAt:publicBz.retrievedAt,source:publicBz.source,advice:Object.fromEntries(t.countryCodes.map(c=>[c,bundledAdvice(c)]).filter(([,v])=>v)),offices:Object.fromEntries(t.countryCodes.map(c=>[c,snapshotContacts(c)]))}:null,b=await ReisArchive.tripZip(t,archiveDayEvents(t),source);ReisArchive.download(b,ReisArchive.safeName(t.name)+'-reisarchief.zip');toast('Reisarchief aangeboden aan browser')}catch(e){toast('Archief mislukt: '+e.message)}
}
let restoreCandidate=null;
async function previewRestore(file){
 try{if(!file||file.size>ReisSecure.maxBackup)throw Error('Kies een versleutelde back-up binnen de bestandsgroottelimiet');const candidate=await db.readBackup(JSON.parse(await file.text()));delete candidate.cloudLink;prepareState(candidate);for(const t of candidate.trips){proposal(t);itineraryEvents(t)}restoreCandidate=candidate;openModal('Back-up controleren','<p>'+candidate.trips.length+' reis/reizen en '+candidate.central.length+' bibliotheekitem(s) gevonden.</p><p>'+esc(candidate.trips.map(t=>t.name).join(', '))+'</p><p>Dit vervangt alle huidige lokale gegevens. Google-gegevens worden hierbij niet gewijzigd. Download eerst een back-up van de huidige gegevens.</p><div class="dialog-actions">'+btn('Annuleren','close','subtle')+btn('Lokale gegevens vervangen','confirm-restore','danger')+'</div>')}catch(e){restoreCandidate=null;toast('Herstel niet uitgevoerd: '+e.message)}
}
async function commitRestore(){
 if(!restoreCandidate||!db||storageBlocked||restoring){toast('Herstel niet mogelijk; controleer lokale opslagstatus');return}
 restoring=true;document.querySelector('.shell').inert=true;$('#mobile-nav').inert=true;$('#overlay').inert=true;const c=restoreCandidate;restoreCandidate=null;
 try{await saveQueue;if(storageBlocked)throw Error('Opslag niet beschikbaar');revision=await ReisSecure.write(db,c,revision);state=c;ReisCloud.disconnect();cloudMatch=null;cloudConflict=false;cloudReview=null;cloudChoices=Object.create(null);cloudSelected='';cloudPending=null;cloudVerified='';cloudList=[];ready=true;localError=false;storageMessage='Back-up lokaal hersteld. Koppel de bestaande cloudwerkruimte opnieuw.';page='overview';state.page=page;closeModal();render();toast('Back-up hersteld')}catch(e){storageMessage='Herstel niet uitgevoerd: '+e.message;toast(storageMessage)}finally{restoring=false;document.querySelector('.shell').inert=false;$('#mobile-nav').inert=false;$('#overlay').inert=false;updateStatus()}
}
function newModal(){openModal('Nieuwe reis',modalForm(modalField('name','Naam van de reis','','text','required maxlength="100"')+modalField('dest','Bestemming','','text','maxlength="100"')+modalField('start','Vertrekdatum','','date')+modalField('end','Terugdatum','','date'),'Reis aanmaken'),fd=>{const v=Object.fromEntries(fd);if(v.start&&v.end&&v.end<v.start){toast('Terugdatum mag niet vóór vertrek liggen');return}const t=upgrade(createTrip(v.name,v.dest));t.start=v.start;t.end=v.end;state.trips.push(t);state.active=t.id;change();closeModal();showPage('context');toast('Reis aangemaakt; ga naar Planning')})}
function bagModal(){const t=trip();openModal('Bagage en pouches beheren','<h3>Bagage</h3>'+t.bags.map(n=>'<div class="list-row"><strong class="grow">'+esc(n)+'</strong>'+btn('Hernoem','edit-container','subtle','data-kind="bag" data-name="'+esc(n)+'"')+btn('Verwijder','delete-container','danger','data-kind="bag" data-name="'+esc(n)+'"')+'</div>').join('')+btn('+ Bagage','add-container','subtle','data-kind="bag"')+'<h3 class="section-gap">Pouches</h3>'+t.pouchNames.map(n=>'<div class="list-row"><div class="grow"><strong>'+esc(n)+'</strong><small style="display:block">'+esc(t.pouchBags[n]||'Geen vaste bagage')+'</small></div>'+btn('Bewerk','edit-container','subtle','data-kind="pouch" data-name="'+esc(n)+'"')+btn('Verwijder','delete-container','danger','data-kind="pouch" data-name="'+esc(n)+'"')+'</div>').join('')+btn('+ Pouch','add-container','subtle','data-kind="pouch"')+'<p class="small section-gap">Verwijderen laat Items, afvinkstatus en aantallen intact. Je kiest een andere bestemming of Niet toegewezen.</p><div class="dialog-actions">'+btn('Gereed','close')+'</div>')}
function deleteContainerModal(kind,name){const t=trip(),is=kind==='pouch',arr=is?t.pouchNames:t.bags;const count=t.records.filter(r=>r.kind==='item'&&(is?r.pouch===name:effectiveBag(t,r)===name||r.bag===name)).length;const pc=is?0:Object.values(t.pouchBags).filter(x=>x===name).length;openModal((is?'Pouch':'Bagage')+' verwijderen',modalForm('<div class="field full-row"><p><strong>'+esc(name)+'</strong> wordt uit deze reis verwijderd. '+count+' gekoppelde Items'+(pc?' en '+pc+' pouches':'')+' blijven behouden. Aantallen en afvinkingen veranderen niet.</p></div>'+modalSelect('replacement',is?'Items verplaatsen naar':'Items en pouches verplaatsen naar',['Niet toegewezen',...arr.filter(x=>x!==name)],'Niet toegewezen'),'Verwijderen'),fd=>{if(deleteContainer(t,kind,name,fd.get('replacement'))){change();render();bagModal();toast('Verwijderd; Items behouden')}})}
function containerModal(kind,old=''){const t=trip(),is=kind==='pouch',arr=is?t.pouchNames:t.bags;openModal(is?'Pouch':'Bagage',modalForm(modalField('name','Naam',old,'text','required maxlength="60"')+(is?modalSelect('bag','In bagage',['Niet toegewezen',...t.bags],t.pouchBags[old]||'Niet toegewezen'):'')),fd=>{const n=String(fd.get('name')).trim();if(!n||n==='Niet toegewezen'||arr.includes(n)&&n!==old){toast('Kies een unieke naam');return}if(old){arr[arr.indexOf(old)]=n;for(const r of t.records)if(r[kind]===old)r[kind]=n;if(is){delete t.pouchBags[old];t.pouchAliases=t.pouchAliases||{};for(const k of Object.keys(t.pouchAliases))if(t.pouchAliases[k]===old)t.pouchAliases[k]=n;t.pouchAliases[old]=n}else for(const k of Object.keys(t.pouchBags))if(t.pouchBags[k]===old)t.pouchBags[k]=n}else{arr.push(n);if(is&&t.pouchAliases)delete t.pouchAliases[n]}if(is){const bag=fd.get('bag');if(bag!=='Niet toegewezen')t.pouchBags[n]=bag;else delete t.pouchBags[n]}change();render();bagModal()})}
function shopping(t){return header('Onderweg kopen','Aankopen tijdens de reis staan los van de paklijst.',btn('+ Toevoegen','add-buy','button'))+'<section class="card section-gap">'+t.shopping.map(x=>'<div class="list-row"><input class="check" type="checkbox" data-buy="'+esc(x.id)+'" '+(x.done?'checked':'')+' aria-label="'+esc(x.title)+'"><div class="grow"><strong>'+esc(x.title)+'</strong><small style="display:block">'+esc(x.place||'Locatie nog niet bepaald')+'</small></div>'+btn('Bewerk','edit-buy','subtle','data-id="'+esc(x.id)+'"')+'</div>').join('')+(!t.shopping.length?'<p>Bijvoorbeeld whisky op de ferry. Staat los van de inpakvoortgang.</p>':'')+'</section>'}
function buyModal(r){const t=trip();openModal('Onderweg kopen',modalForm(modalField('title','Wat kopen?',r?.title||'','text','required')+modalField('place','Waar / bij welk traject?',r?.place||'')),fd=>{const x=Object.fromEntries(fd);if(r)Object.assign(r,x);else t.shopping.push({...x,id:uid(),done:false});change();closeModal();render()})}
function docModal(d=null,key='trip',category='Automatisch'){if(blockedCategory(d?.category||category)){toast('Deze categorie is uitgesloten');return}if(d?.type==='Verwijzing'){referenceModal(d);return}infoModal(d,'doc',key,category)}
const demoFileLimit=2000000;let infoBusy=false;
function planningAttachmentFields(t,key){
 const ds=key?t.docs.filter(d=>hasDocLink(d,key)):[],ns=key?t.notes.filter(n=>n.link===key):[];
 return '<section class="field full-row booking-attachments"><h3>Boekingsbevestigingen, tickets en bijlagen</h3>'+(ds.length||ns.length?'<ul class="attached-list">'+[...ds,...ns].map(d=>'<li>'+esc(d.title)+'</li>').join('')+'</ul>':'')+'<label for="info-files" id="info-drop" class="info-drop">Sleep / plak een bestand hier of kies bestanden<input id="info-files" type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.txt,application/pdf,image/png,image/jpeg,text/plain"></label><small id="info-file-list">Geen nieuwe bestanden geselecteerd</small><small>Wordt bij Bewaren direct gekoppeld. PDF, PNG, JPEG, TXT, max. 2 MB per bestand. Geen vertrouwelijke documenten of toegangscodes.</small></section>';
}
async function savePlanningWithAttachments(t,kind,r,x){
 if(infoBusy)return;const selected=[...pendingFiles];
 if(selected.some(f=>!docType(f)||f.size>demoFileLimit||!f.size)){toast('Kies ondersteunde bestanden van maximaal 2 MB');return}
 const coll=kind==='leg'?'legs':kind==='stay'?'stays':'activities',id=r?.id||uid(),key=kind+':'+id,action=modalAction;
 infoBusy=true;
 try{
  const newDocs=[];for(const f of selected)newDocs.push({id:uid(),title:f.name||'Geplakt bestand',type:docType(f),data:await fileData(f),link:key});
  if(action!==modalAction||trip().id!==t.id)return;
  const before=t[coll],docs=t.docs,dirty=t.dirty,updated=state.updated;
  const next={...(r||{}),...x,id};if(r)rm215InvalidateChanged(t,kind,r,next);t[coll]=r?before.map(y=>y.id===id?next:y):[...before,next];t.docs=[...docs,...newDocs];t.dirty=true;if(t.flow)rfSync(t);const ok=await change();
  if(!ok){closeModal();render();toast('Niet lokaal bevestigd. Wijzigingen alleen in geheugen; exporteer een back-up.');return}
  pendingFiles=[];closeModal();render();toast('Bewaard'+(newDocs.length?' met '+newDocs.length+' gekoppelde bijlage(n)':''));
 }catch{toast('Bestand onleesbaar; niets opgeslagen')}finally{infoBusy=false}
}
function docType(file){const m=(file.type||'').toLowerCase(),name=(file.name||'').toLowerCase();if(m==='application/pdf'||(!m&&name.endsWith('.pdf')))return 'PDF';if(m==='image/png'||(!m&&name.endsWith('.png')))return 'PNG';if(m==='image/jpeg'||(!m&&/\.jpe?g$/.test(name)))return 'JPEG';if(m==='text/plain'||(!m&&name.endsWith('.txt')))return 'TXT';return ''}
function fileData(file){return new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsDataURL(file)})}
function infoModal(existing=null,kind='doc',key='trip',category='Automatisch'){
 const t=trip(),choices=links(t);pendingFiles=[];
 if(existing?.link&&!choices.some(x=>x[0]===existing.link))choices.push([existing.link,'Oude koppeling – opnieuw koppelen']);
 const link=existing?.link||key;
 openModal(existing?'Informatie bewerken':'Informatie toevoegen',modalForm('<div class="field full-row"><label>Primaire koppeling</label><select name="link">'+choices.map(([k,v])=>'<option value="'+esc(k)+'" '+(k===link?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></div>'+modalSelect('category','Documentcategorie',['Automatisch',...docCategories],existing?.category||category)+personSelect(t,'owner','Voor wie?',existing?.owner||'',true,false,true)+modalField('title','Naam (optioneel)',existing?.title||'')+'<div class="field full-row"><label>Tekst, link of notitie</label><textarea name="body" rows="5" maxlength="5000" placeholder="Typ of plak informatie…">'+esc(existing?.body||'')+'</textarea></div><div class="field full-row"><label for="info-files" id="info-drop" class="info-drop">Sleep / plak bestanden hier of selecteer bestanden<input id="info-files" type="file" name="files" multiple accept=".pdf,.png,.jpg,.jpeg,.txt,application/pdf,image/png,image/jpeg,text/plain"></label><small id="info-file-list">'+(existing?.data?'Bestaand bestand blijft behouden.':'Geen bestanden geselecteerd')+'</small><small>PDF, PNG, JPEG of TXT, maximaal 2 MB per bestand. Geen vertrouwelijke documenten of toegangscodes.</small></div>'),async fd=>{
   const selected=[...pendingFiles],body=String(fd.get('body')||'').trim(),title=String(fd.get('title')||'').trim(),link=String(fd.get('link')||'trip'),category=String(fd.get('category')||'Automatisch'),owner=String(fd.get('owner')||'');
   if(blockedCategory(category)){toast('Legitimatie en betaalgegevens zijn uitgesloten.');return}if(sensitiveCategory(category)){toast('Gebruik voor deze categorie een beveiligde documentverwijzing, geen bijlage of vrije notitie.');return}
   if(!existing&&!body&&!selected.length){toast('Voeg tekst of een bestand toe');return}
   if(selected.some(f=>!docType(f)||f.size>demoFileLimit||!f.size)){toast('Kies ondersteunde bestanden van maximaal 2 MB');return}
   if(infoBusy){toast('Bestanden worden gelezen');return}infoBusy=true;let docs=clone(t.docs),notes=clone(t.notes);
   try{
    if(existing){const list=kind==='note'?notes:docs;const obj=list.find(x=>x.id===existing.id);Object.assign(obj,{title:title||obj.title,link,body,category,owner});}
    else if(body)notes.push({id:uid(),title:title||body.split('\n')[0].slice(0,70),body,link,category,owner});
    for(const f of selected){const data=await fileData(f);docs.push({id:uid(),title:(selected.length===1&&title)||f.name||'Geplakt bestand',fileName:f.name||'',type:docType(f),data,link,category,owner})}
    t.docs=docs;t.notes=notes;const ok=await change();
    if(!ok){closeModal();render();toast('Niet lokaal bevestigd. Wijzigingen alleen in geheugen; exporteer een back-up.');return}
    closeModal();render();toast('Informatie lokaal bewaard – niet gesynchroniseerd');
   }catch{toast('Bestand onleesbaar; niets opgeslagen')}finally{infoBusy=false}
 })
}
function addPendingFiles(files){pendingFiles.push(...files);const el=$('#info-file-list');if(el)el.textContent=pendingFiles.map(f=>f.name||'Geplakt bestand').join(', ')||'Geen bestanden geselecteerd'}
function openDocFile(d){if(!window.confirm('PDF wordt buiten de kluis in een browservenster geopend. Doorgaan?'))return;if(!d?.data||d.type!=='PDF'){toast('PDF niet beschikbaar');return}const m=d.data.match(/^data:application\/pdf;base64,([A-Za-z0-9+/=]+)$/i);if(!m){toast('Bestand niet beschikbaar');return}try{const bytes=Uint8Array.from(atob(m[1]),c=>c.charCodeAt(0)),url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'})),a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),120000)}catch{toast('PDF kan niet worden geopend; gebruik Bewaar bestand')}}
function downloadDoc(d){if(!d?.data)return;if(!window.confirm('Dit losse bestand wordt leesbaar buiten de kluis bewaard. Doorgaan?'))return;const m=d.data.match(/^data:([^;,]+);base64,([A-Za-z0-9+/=]+)$/);if(!m){toast('Bestand niet beschikbaar');return}const bytes=Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0)),url=URL.createObjectURL(new Blob([bytes],{type:({PDF:'application/pdf',PNG:'image/png',JPEG:'image/jpeg',TXT:'text/plain'})[d.type]||'application/octet-stream'})),a=document.createElement('a');a.href=url;a.download=d.fileName||d.title;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
function handleAction(b){
 if(!ready||gateBusy)return;
 const t=trip(),a=b.dataset.action,id=b.dataset.id,r=t.records.find(x=>x.id===id);
 if(cloudBusy)return;if((a?.startsWith('rm216-')||a?.startsWith('rm217-')||a?.startsWith('rm219-')||a?.startsWith('rm220-')||a?.startsWith('rm221-')||a?.startsWith('rm221b-')||a?.startsWith('rm222-')||a?.startsWith('rm223-'))&&rm216Action(a,b,t))return;if(a?.startsWith('rm215-')&&rm215Action(a,b,t,r))return;if(a?.startsWith('cloud-')){cloudRun(a,id,b.dataset.choice);return}
 if(pageNames[a]){if(a==='dossier')infoView='timeline';rfEnter(t,a);showPage(a);return}
 if(a.startsWith('flow-')&&rfAction(a,b,t))return;
 if(a.startsWith('occ-')&&rmOccAction(a,b,t))return;
 if(a.startsWith('module-')&&rmModuleAction(a,b,t))return;
 if(a.startsWith('pack-')&&rmPackAction(a,b,t,r))return;
 if(a==='clothing-rules'){rmClothingRules(t);return}
 switch(a){
 case 'add-person':personModal();break;
 case 'safety-tab':safetyTab=b.dataset.value;showPage('safety');break;
 case 'library-tab':libraryTab=b.dataset.value;showPage('library');break;
 case 'add-country':{const c=$('#country-add').value;if(c&&!t.countryCodes.includes(c)){t.countryCodes.push(c);if(t.flow)rfSync(t);change();render()}break}
 case 'remove-country':t.countryCodes=t.countryCodes.filter(c=>c!==b.dataset.country);if(t.flow)rfSync(t);change();render();break;
 case 'recognize-countries':t.countryCodes=countrySuggestions(t.dest);if(t.flow)rfSync(t);change();render();break;
 case 'refresh-advice':refreshAdvice(t,[b.dataset.country]);break;
 case 'refresh-all-advice':refreshAdvice(t,t.countryCodes);break;
 case 'refresh-office':refreshOffice(t,b.dataset.country);break;
 case 'refresh-office-bundle':refreshOfficeBundle(t,b.dataset.country);break;
 case 'add-insurance':insuranceModal();break;
 case 'edit-booking-contact':bookingContactModal(t,b.dataset.kind,id);break;
 case 'edit-insurance':{const x=t.insuranceRecords.find(r=>r.id===id);if(x)insuranceModal(x);break}
 case 'delete-insurance':t.insuranceRecords=t.insuranceRecords.filter(r=>r.id!==id);change();closeModal();render();break;
 case 'open-rules':libraryTab='rules';showPage('library');break;
 case 'rule-add':openModal('Wat wil je voorstellen?',btn('Taak','rule-new-task','button')+btn('Items','rule-new-item','subtle'));break;
 case 'rule-new-task':ruleModal(null,null,'task');break;
 case 'rule-new-item':ruleModal(null,null,'item');break;
 case 'rule-edit':{const r=(t.customRules||[]).find(x=>x.id===id);if(r)ruleModal(r);break}
 case 'rule-toggle':{const r=(t.customRules||[]).find(x=>x.id===id);if(r){r.active=r.active===false;t.dirty=true;change();render()}break}
 case 'rule-template':{const r=(t.customRules||[]).find(x=>x.id===id);if(r){const data={...r,owner:'Samen'};delete data.id;delete data.templateId;state.central.push({id:uid(),type:'rule',data});change();render();toast('Regel als afzonderlijk sjabloon bewaard')}break}
 case 'rule-use':{const x=state.central.find(r=>r.id===id&&r.type==='rule');if(x&&!(t.customRules||[]).some(r=>r.templateId===id))ruleModal(null,x);break}
 case 'central-save':saveCentral(t,b.dataset.type,id);break;
 case 'central-add':centralModal(null,b.dataset.type);break;
 case 'central-edit':{const x=state.central.find(r=>r.id===id);if(x)centralModal(x);break}
 case 'central-use':{const x=state.central.find(r=>r.id===id);if(x)centralUseModal(t,x);break}
 case 'central-delete':{const x=state.central.find(r=>r.id===id);if(x)openModal('Bibliotheekitem verwijderen?', '<p>Reeds overgenomen reisgegevens blijven behouden.</p>'+btn('Verwijder','confirm-central-delete','danger','data-id="'+esc(id)+'"')+btn('Annuleren','close','subtle'));break}
 case 'confirm-central-delete':state.central=state.central.filter(r=>r.id!==id);change();closeModal();render();break;
 case 'clear-excluded':openModal('Oude uitgesloten gegevens wissen?', '<p>Dit verwijdert alleen oude categorieën legitimatie en betaalmiddelen in deze reis.</p>'+btn('Definitief wissen','confirm-clear-excluded','danger')+btn('Annuleren','close','subtle'));break;
 case 'confirm-clear-excluded':t.excludedOld=[];change();closeModal();render();break;
 case 'edit-person':{const p=t.extraPeople.find(x=>x.id===id);if(p)personModal(p);break}
 case 'toggle-person':{const p=t.extraPeople.find(x=>x.id===id);if(p){p.active=p.active===false;if(t.flow)rfSync(t);change();render()}break}
 case 'add-health':healthModal(null,b.dataset.owner,b.dataset.kind);break;
 case 'edit-health':{const x=t.healthRecords.find(x=>x.id===id);if(x)healthModal(x);break}
 case 'delete-health':t.healthRecords=t.healthRecords.filter(x=>x.id!==id);change();closeModal();render();break;
 case 'add-sos':sosModal(null,b.dataset.scope);break;
 case 'lookup-sos':sosLookupModal(b.dataset.country);break;
 case 'adopt-sos':if(adoptSos(t,b.dataset.country,Number(b.dataset.index))){change();render();toast('Contact toegevoegd aan deze reis')}else toast('Contact is al overgenomen of niet beschikbaar');break;
 case 'edit-sos':{const x=t.sosContacts.find(x=>x.id===id);if(x)sosModal(x);break}
 case 'delete-sos':t.sosContacts=t.sosContacts.filter(x=>x.id!==id);change();closeModal();render();break;
 case 'menu':setMenu(!menuOpen);break;
 case 'trip-switch':openModal('Kies reis','<div class="trip-switch-list">'+state.trips.map(x=>btn(x.name,'switch-trip','subtle','data-id="'+esc(x.id)+'" '+(x.id===t.id?'disabled':''))).join('')+'</div><div class="dialog-actions">'+btn('+ Nieuwe reis','new','subtle')+btn('Sluiten','close')+'</div>');break;
 case 'switch-trip':if(state.trips.some(x=>x.id===id)){closeModal();state.active=id;dayView='';navGroups.clear();selectionOpen.clear();packOpen.clear();mobileFolds.clear();search='';filter='active';group='cat';showPage('overview');change()}break;
 case 'day-step':{const next=adjacentDay(selectedDay(t),Number(b.dataset.delta));if(next){dayView=next;render()}break}
 case 'close':closeModal();break;
 case 'new':newModal();break;
 case 'context-help':openModal(b.dataset.title||'Uitleg','<p>'+esc(b.dataset.description)+'</p><div class="dialog-actions">'+btn('Gereed','close')+'</div>');break;
 case 'help':openModal('Hulp','<div class="vertical"><p>Maak een reis aan en vul Reisgegevens en Planning in. Kies taken en Items bij Taken en Paklijst.</p><p>Bekijk het Reisprogramma voor onderweg. Koppel notities en niet-vertrouwelijke bijlagen aan je planning.</p><p>Synchroniseer handmatig via de opslagstatus en maak regelmatig een versleutelde back-up via Archief.</p></div><div class="dialog-actions">'+btn('Gereed','close')+'</div>');break;
 case 'accept-kind':if(['item','task'].includes(b.dataset.kind))reviewSuggestions(t,b.dataset.kind);break;
 case 'suggest-all':document.querySelectorAll('#modal-form select[name$="-choice"]').forEach(x=>x.value='Toevoegen');rmReviewUpdate();break;
 case 'suggest-none':document.querySelectorAll('#modal-form select[name$="-choice"]').forEach(x=>x.value='Overslaan');rmReviewUpdate();break;
 case 'day-plan':dayPlanModal(t,b.dataset.date);break;
 case 'day-plan-move':moveDayDraft(t,b.dataset.id,Number(b.dataset.delta));break;
 case 'day-plan-preview':if(readDayDraft())dayPlanModal(t,dayDraft.date,dayDraft);break;
 case 'compact-refs':compactReferences=!compactReferences;render();break;
 case 'info-compact':infoView='compact';showPage('dossier');break;
 case 'print-itinerary':printItinerary();break;
 case 'info-timeline':infoView='timeline';showPage('dossier');break;
 case 'info-files':showPage('documents');break;
 case 'clear-doc-filters':infoSort='category';docFilter='all';infoQuery='';render();break;
 case 'day-add-leg':planModal('leg',null,b.dataset.date);break;
 case 'day-add-stay':planModal('stay',null,b.dataset.date);break;
 case 'day-add-activity':activityModal(null,b.dataset.date);break;
 case 'day-add-parking':activityModal(null,b.dataset.date,'Parkeerplaats');break;
 case 'add-route':routeModal(null,b.dataset.date,b.dataset.from,b.dataset.to);break;
 case 'day-add-route':routeModal(null,b.dataset.date);break;
 case 'edit-route':{const x=t.routeSegments.find(x=>x.id===id);if(x)routeModal(x);break}
 case 'remove-route':t.routeSegments=t.routeSegments.filter(x=>x.id!==id);change();closeModal();render();break;
 case 'maps-route':{const url=mapDirections($('#modal-from')?.value,$('#modal-to')?.value,$('#modal-mode')?.value);if(url)window.open(url,'_blank','noopener,noreferrer');else toast('Vul beide locaties in en kies Auto, Lopen, Fiets of Openbaar vervoer');break}
 case 'maps-leg':{const mode={'Auto':'Auto','Huurauto':'Auto','Taxi':'Auto','Lopen':'Lopen','Fiets':'Fiets','Trein':'Openbaar vervoer','Bus':'Openbaar vervoer'}[$('#modal-type')?.value];const f=[$('#modal-from')?.value,$('#modal-fromAddress')?.value].filter(Boolean).join(', '),to=[$('#modal-to')?.value,$('#modal-toAddress')?.value].filter(Boolean).join(', '),url=mapDirections(f,to,mode);if(url)window.open(url,'_blank','noopener,noreferrer');else toast('Vul beide locaties in en kies een ondersteunde vervoerwijze');break}
 case 'maps-parking':{const url=mapParking($('#modal-address')?.value||$('#modal-place')?.value);if(url)window.open(url,'_blank','noopener,noreferrer');else toast('Vul een plaats of adres in om te zoeken');break}
 case 'add-leg':t.legs.push({id:uid(),type:'Auto',name:''});t.dirty=true;change();render();break;
 case 'remove-leg':t.legs=t.legs.filter(l=>l.id!==id);t.dirty=true;if(t.flow)rfSync(t);change();closeModal();render();break;
 case 'add-stay':t.stays.push({id:uid(),type:'Hotel',name:'',linen:'onbekend'});t.dirty=true;change();render();break;
 case 'remove-stay':t.stays=t.stays.filter(s=>s.id!==id);t.dirty=true;if(t.flow)rfSync(t);change();closeModal();render();break;
 case 'group':group=b.dataset.value;render();break;
 case 'pack-expand':document.querySelectorAll('[data-pack-group]').forEach(x=>{x.open=true;packOpen.add(x.dataset.packGroup)});break;
 case 'pack-collapse':document.querySelectorAll('[data-pack-group]').forEach(x=>{x.open=false;packOpen.delete(x.dataset.packGroup)});break;
 case 'qty':if(r){const old=r.qty;r.qty=Math.max(0,Math.min(999,(r.qty??0)+Number(b.dataset.delta)));r.override=true;if(Object.hasOwn(t.clothesQty,r.key))delete t.clothesQty[r.key];if(r.done&&r.qty>Number(old??0))r.done=false;change();render()}break;
 case 'add-item':recordModal('item');break;
 case 'add-task':recordModal('task');break;
 case 'edit-record':if(r)recordModal(r.kind,r);break;
 case 'convert-partner-task':if(r&&r.kind==='item'&&r.key==='partner-kleding'){openModal('Naar voorbereidingen verplaatsen?','<p>Eigen kleding verzorgen wordt een taak in Kort voor vertrek. De naam, verantwoordelijke en afvinkstatus blijven behouden. De paklijst telt deze niet meer mee.</p><div class="dialog-actions">'+btn('Annuleren','close','subtle')+btn('Verplaatsen','confirm-partner-task','button','data-id="'+esc(r.id)+'"')+'</div>')}break;
 case 'confirm-partner-task':if(r&&r.kind==='item'&&r.key==='partner-kleding'){r.kind='task';r.phase='Kort voor vertrek';r.edited=true;r.override=true;change();closeModal();render();toast('Verplaatst naar Voorbereiden')}break;
 case 'reason':if(r)openModal('Waarom staat dit op de lijst?','<h3>'+esc(r.label)+'</h3><p class="section-gap">'+esc(r.reason)+'</p>'+(r.override?'<div class="warning-box">Handmatig aangepast. Je keuze blijft behouden.</div>':'')+'<div class="dialog-actions">'+btn('Sluiten','close')+'</div>');break;
 case 'suppress':if(r){r.retired=true;if(r.key&&!t.suppressed.includes(r.key))t.suppressed.push(r.key);change();closeModal();render();toast('Niet meer relevant; historie blijft behouden')}break;
 case 'unretire':if(r){r.retired=false;t.suppressed=t.suppressed.filter(k=>k!==r.key);change();closeModal();render();toast('Opnieuw geactiveerd')}break;
 case 'add-note':noteModal();break;
 case 'edit-note':{const n=t.notes.find(x=>x.id===id);if(n){if(n.webKind)rm215LinkModal(t,n.link,n);else noteModal(n)}break}
 case 'view-note':{const n=t.notes.find(x=>x.id===id);if(n)openModal(n.title,'<p>'+esc(linkName(t,n))+'</p><p class="info-text section-gap">'+rm215Linkify(n.body)+'</p><div class="dialog-actions">'+btn('Bewerk','edit-note','subtle','data-id="'+esc(n.id)+'"')+btn('Sluiten','close')+'</div>');break}
 case 'open-doc':openDocFile(t.docs.find(x=>x.id===id));break;
 case 'download-doc':downloadDoc(t.docs.find(x=>x.id===id));break;
 case 'add-doc':docModal();break;
 case 'doc-links':multiLinkModal(t.docs.find(x=>x.id===id));break;
 case 'link-existing-doc':existingDocModal(b.dataset.link);break;
 case 'add-category-doc':docModal(null,'trip',b.dataset.category);break;
 case 'add-reference':referenceModal(null,b.dataset.category);break;
 case 'edit-reference':{const d=t.docs.find(x=>x.id===id&&x.type==='Verwijzing');if(d)referenceModal(d);break}
 case 'delete-reference':t.docs=t.docs.filter(x=>x.id!==id||x.type!=='Verwijzing');change();closeModal();render();break;
 case 'add-doc-linked':docModal(null,b.dataset.link);break;
 case 'edit-doc':docModal(t.docs.find(x=>x.id===id));break;
 case 'view-doc':{const d=t.docs.find(x=>x.id===id);if(!d)break;openModal(d.title,'<p>'+esc(linkName(t,d))+'</p>'+(d.fileName&&d.fileName!==d.title?'<p><strong>Bestandsnaam:</strong> '+esc(d.fileName)+'</p>':'')+(d.body?'<p class="info-text">'+rm215Linkify(d.body)+'</p>':'')+(d.data&&/^data:image\/(png|jpeg);base64,/.test(d.data)?'<img class="doc-preview" alt="Afbeelding bij document" src="'+esc(d.data)+'">':(d.data?'<div class="section-gap">'+(d.type==='PDF'?btn('Toon PDF','open-doc','button','data-id="'+esc(d.id)+'"'):btn('Bewaar / open bestand','download-doc','button','data-id="'+esc(d.id)+'"'))+'</div>':(d.type==='Verwijzing'?'<div class="empty">Verwijzing naar externe beveiligde opslag; geen kopie in Reismanager.</div>':'<div class="empty">Geen lokaal bestand toegevoegd.</div>')))+'<div class="dialog-actions">'+(d.data?btn('Bewaar bestand','download-doc','subtle','data-id="'+esc(d.id)+'"'):'')+btn('Koppelingen beheren','doc-links','subtle','data-id="'+esc(d.id)+'"')+btn('Bewerk',d.type==='Verwijzing'?'edit-reference':'edit-doc','subtle','data-id="'+esc(d.id)+'"')+btn('Sluiten','close')+'</div>');break}
 case 'edit-modules':closeModal();showPage('modules');break;
 case 'new-leg':planModal('leg');break;
 case 'new-stay':planModal('stay');break;
 case 'edit-leg':planModal('leg',t.legs.find(x=>x.id===id));break;
 case 'edit-stay':planModal('stay',t.stays.find(x=>x.id===id));break;
 case 'move-activity':if(moveFlexibleActivity(t,id,Number(b.dataset.delta))){change();render()}break;
 case 'move-leg':move(t.legs,id,Number(b.dataset.delta));change();render();break;
 case 'move-stay':move(t.stays,id,Number(b.dataset.delta));change();render();break;
 case 'move-task':{if(!r||r.retired||r.parentKey)break;const peers=sortedTasks(t).filter(x=>!x.retired&&!x.parentKey&&x.phase===r.phase&&(x.due||'')===(r.due||'')&&(x.dueTime||'')===(r.dueTime||''));move(peers,id,Number(b.dataset.delta));peers.forEach((x,i)=>x.order=i);change();render();break}
 case 'clear-pack-filters':filter='active';group='cat';search='';render();break;
 case 'clear-task-filters':taskOwner='all';taskPhase='Alle fasen';taskFilter='open';render();break;
 case 'add-subtask':recordModal('task',null,r);break;
 case 'bags':bagModal();break;
 case 'add-container':containerModal(b.dataset.kind);break;
 case 'delete-container':deleteContainerModal(b.dataset.kind,b.dataset.name);break;
 case 'edit-container':containerModal(b.dataset.kind,b.dataset.name);break;
 case 'add-buy':buyModal();break;
 case 'edit-buy':buyModal(t.shopping.find(x=>x.id===id));break;
 case 'add-activity':activityModal();break;
 case 'edit-activity':{const x=t.activities.find(x=>x.id===id);if(x)activityModal(x);break}
 case 'choose-profile':if(chooseTravelProfile(t,b.dataset.value)){if(t.flow)rfSync(t);change();showPage('context');toast('Profiel gekozen; suggesties staan bij Taken en Paklijst')}break;
 case 'profile-add':profileModal();break;
 case 'profile-copy-base':profileModal(null,null,b.dataset.value);break;
 case 'profile-edit':{const p=ownProfiles().find(x=>x.id===id);if(p)profileModal(p);break}
 case 'profile-select':{const p=ownProfiles().find(x=>x.id===id);if(p){if(t.profile===profileToken(id))refreshProfile(t);else chooseTravelProfile(t,profileToken(id));if(t.flow)rfSync(t);change();showPage('context');toast('Profiel gekopieerd. Bekijk de suggesties.')}break}
 case 'refresh-profile':if(refreshProfile(t)){if(t.flow)rfSync(t);change();render();toast('Profiel vernieuwd; eerdere keuzes blijven behouden')}break;
 case 'profile-unlock-base':{const p=ownProfiles().find(x=>x.id===id);if(p&&p.data.base==='Stedentrip'&&p.data.baseRules!==false){p.data.baseRules=false;if(!p.data.entries.some(e=>e.kind==='item'&&rmNorm(e.label)==='dagrugzak'&&e.owner==='Ikzelf'))p.data.entries.push({id:uid(),kind:'item',label:'Dagrugzak',owner:'Ikzelf',qty:1,unit:'stuk',cat:'Onderweg'});p.data.version++;change();render();toast('Basisregel nu bewerkbaar; vernieuw de reiskopie indien gewenst')}break}
 case 'profile-entry-add':profileEntryModal(ownProfiles().find(x=>x.id===id),b.dataset.kind);break;
 case 'profile-entry-edit':{const p=ownProfiles().find(x=>x.id===id),e=p?.data.entries.find(x=>x.id===b.dataset.entry);if(e)profileEntryModal(p,e.kind,e);break}
 case 'profile-entry-remove':{const p=ownProfiles().find(x=>x.id===id),e=p?.data.entries.find(x=>x.id===b.dataset.entry);if(e)openModal('Uit profiel verwijderen?','<p>'+esc(e.label)+' blijft in bestaande reizen behouden.</p>'+btn('Verwijder','confirm-profile-entry-remove','danger','data-id="'+esc(id)+'" data-entry="'+esc(e.id)+'"')+btn('Annuleren','close','subtle'));break}
 case 'confirm-profile-entry-remove':{const p=ownProfiles().find(x=>x.id===id);if(p){p.data.entries=p.data.entries.filter(x=>x.id!==b.dataset.entry);p.data.version++;change();closeModal();render()}break}
 case 'profile-from-record':profileFromRecord(r);break;
 case 'profile-from-new':if(r)profileModal(null,r);break;
 case 'profile-from-existing':{const source=t.records.find(x=>x.id===b.dataset.record),p=ownProfiles().find(x=>x.id===id);if(source&&p)profileEntryModal(p,source.kind,null,source);break}
 case 'sync':syncModal();break;
 case 'export-trip':exportTrip();break;
 case 'vault-lock':lockWorkspace();break;
 case 'export-backup':exportBackup();break;
 case 'restore-backup':$('#restore-file').click();break;
 case 'confirm-restore':commitRestore();break;
 }
}
document.addEventListener('click',e=>{if(!ready||gateBusy||cloudBusy)return;const b=e.target.closest('button');if(!b)return;if(b.dataset.nav){e.preventDefault();if(b.dataset.nav==='dossier')infoView='timeline';rfEnter(trip(),b.dataset.nav);showPage(b.dataset.nav);return}if(b.dataset.action){e.preventDefault();handleAction(b)}});
document.addEventListener('input',e=>{if(!ready||gateBusy)return;const el=e.target,t=trip();if(el.dataset.ctx){let value=el.type==='checkbox'?el.checked:el.type==='number'?(el.value===''?'':Number(el.value)):el.value;t[el.dataset.ctx]=value;t.dirty=true;change();const w=$('#dirty-context');if(w)w.hidden=false;refreshChrome();return}if(el.dataset.leg||el.dataset.stay){const collection=el.dataset.leg?t.legs:t.stays,x=collection.find(s=>s.id===(el.dataset.leg||el.dataset.stay));if(x){x[el.dataset.field]=el.value;t.dirty=true;change();const w=$('#dirty-context');if(w)w.hidden=false;refreshChrome()}return}if(el.id==='info-search'){infoQuery=el.value;const pos=el.selectionStart;render();const ne=$('#info-search');ne.focus();try{ne.setSelectionRange(pos,pos)}catch{}return}if(el.id==='pack-search'){const start=el.selectionStart;search=el.value;render();const ne=$('#pack-search');ne.focus();try{ne.setSelectionRange(start,start)}catch{}return}});
document.addEventListener('change',e=>{if(!ready||gateBusy)return;const el=e.target,t=trip();if(el.dataset?.flowDog){if(rfSetDog(t,el.value)){rfSync(t);change();render()}return}if(el.dataset?.flowTaskAnswer){if(rfSetTaskAnswer(t,el.dataset.flowTaskAnswer,el.value)){change();render()}return}if(el.dataset?.flowChoice){if(rfToggleChoice(t,el.dataset.flowChoice,el.checked)){if(page==='modules')rfState(t).packReady=true;rfSync(t);change();render()}return}if(el.dataset?.flowAnswer){const f=rfState(t),k=el.dataset.flowAnswer;if(RF_ANSWERS.includes(k)&&['yes','no','unknown'].includes(el.value)){f.answers[k]=el.value;if(el.value==='no')f.packOff=f.packOff.filter(x=>x!=='availability:'+k);if(k==='home'&&el.value!=='unknown')t.home=el.value==='no';rfSync(t);change();render()}return}if(el.dataset?.flowModule){rfSetModule(t,el.dataset.flowModule,el.dataset.flowKind,el.checked);change();render();return}if(el.dataset?.flowManageGroup!==undefined){rfManageGroup=el.value;render();return}if(el.dataset?.flowCustom){const m=rmModule(el.dataset.flowCustom);if(m&&!m.flag){let snap=rmModuleSnapshots(t).find(x=>x.id===m.id);if(!snap){snap={...m,selected:false};t.moduleSnapshots=[...rmModuleSnapshots(t),snap]}snap.selected=el.checked;rfState(t).packReady=true;rfSync(t);change();render()}return}if(el.dataset?.reviewChoice){const choice=document.querySelector('#modal-form select[name="'+el.dataset.reviewChoice+'"]');if(choice)choice.value=el.checked?'Toevoegen':'Overslaan';rmReviewUpdate();return}if(el.name?.endsWith('-choice')&&$('#review-selection-count')){rmReviewUpdate();return}if(el.dataset?.occSelect){if(rmToggle(t,el.dataset.occSelect,el.checked)){change();render()}return}if(el.name==='app-theme'){setAppearance(el.value);return}if(el.id==='restore-file'){const f=el.files[0];el.value='';if(f)previewRestore(f);return}if(el.dataset.ctx==='dest'){t.countryCodes=countrySuggestions(t.dest);if(t.flow)rfSync(t);change();const cp=$('.country-panel');if(cp)cp.outerHTML=countryPanel(t);refreshChrome();return}if(el.hasAttribute('data-health-kind')){const m=$('.health-medicine'),v=$('.health-vaccine');if(m)m.hidden=el.value!=='Medicijn';if(v)v.hidden=el.value!=='Inenting';return}if(el.hasAttribute('data-clock')){const v=normalizeClock(el.value);if(v!==null)el.value=v;return}if(el.dataset.planStart){const end=$('#modal-end');if(end){const isStay=el.dataset.planStart==='stay';end.min=earliestEnd(el.value,isStay);end.value=suggestedEnd(el.value,end.value,isStay)}return}if(el.id==='trip-picker'){taskOwner='all';taskFilter='open';taskPhase='Alle fasen';state.active=el.value;dayView='';navGroups.clear();selectionOpen.clear();packOpen.clear();mobileFolds.clear();infoView='compact';compactReferences=false;infoQuery='';infoSort='category';docFilter='all';search='';filter='active';showPage('overview');return}if(el.id==='info-files'){addPendingFiles([...el.files]);el.value='';return}if(el.id==='day-view'){dayView=el.value;render();return}if(el.id==='info-sort'){infoSort=el.value;render();return}if(el.id==='doc-filter'){docFilter=el.value;render();return}if(el.dataset.selectKey){selectRecord(t,el.dataset.selectKey,el.checked);change();render();return}if(el.dataset.selectQty){const r=t.records.find(x=>(x.key||x.id)===el.dataset.selectQty);if(r){const value=el.value===''?null:Math.max(0,Math.min(999,Number(el.value)));if(r.done&&(value===null||value>Number(r.qty)))r.done=false;r.qty=value;r.override=true;if(r.key)delete t.clothesQty[r.key];change();render()}return}if(el.dataset.check){const r=t.records.find(x=>x.id===el.dataset.check);if(r&&!r.retired){setDone(t,r,el.checked);change();render()}return}if(el.dataset.tag){t.activitiesTags=el.checked?[...new Set([...t.activitiesTags,el.dataset.tag])]:t.activitiesTags.filter(x=>x!==el.dataset.tag);t.dirty=true;change();render();return}if(el.dataset.clothes){t.clothesSelected[el.dataset.clothes]=el.checked;const r=t.records.find(x=>x.key===el.dataset.clothes);if(el.checked){t.suppressed=t.suppressed.filter(k=>k!==el.dataset.clothes)}t.dirty=true;if(t.flow)rfSync(t);change();render();return}if(el.dataset.clothesQty){const k=el.dataset.clothesQty;if(el.value==='')delete t.clothesQty[k];else t.clothesQty[k]=Math.max(0,Number(el.value));t.dirty=true;if(t.flow)rfSync(t);change();return}if(el.dataset.bag){const r=t.records.find(x=>x.id===el.dataset.bag);if(r){r.bag=el.value;change();render()}return}if(el.dataset.buy){const b=t.shopping.find(x=>x.id===el.dataset.buy);if(b){b.done=el.checked;change();render()}return}if(el.dataset.ctx&&['context','travel','modules'].includes(page)&&(t.flow||page==='modules'||el.dataset.ctx==='dog')){if(!t.flow)rfState(t);if(el.dataset.ctx==='dog'){rfSetDog(t,el.value)}if(el.dataset.ctx==='wash')rfToggleChoice(t,'occasion:7:4',t.wash==='ja');if(page==='modules')rfState(t).packReady=true;rfSync(t);change();render();return}if(el.dataset.pouch){const r=t.records.find(x=>x.id===el.dataset.pouch);if(r){r.pouch=el.value;r.edited=true;change();render()}return}if(el.id==='travel-profile'){if(chooseTravelProfile(t,el.value)){if(t.flow)rfSync(t);change();render();toast('Profiel gekozen; bekijk de suggesties')}return}if(el.id==='pack-group-select'){group=el.value;render()}if(el.id==='pack-filter'){filter=el.value;render()}if(el.id==='task-filter'){taskFilter=el.value;render()}if(el.id==='task-phase'){taskPhase=el.value;render()}if(el.id==='task-owner'){taskOwner=el.value;render()}});
// Expand a collapsed optional section if native form validation needs it.
document.addEventListener('invalid',e=>{if(!$('#overlay').hidden){for(let p=e.target?.closest?.('details');p;p=p.parentElement?.closest?.('details'))p.open=true}},true);
if(window.visualViewport?.addEventListener){for(const event of ['resize','scroll'])window.visualViewport.addEventListener(event,()=>{if(!$('#overlay').hidden)rfDialogViewport()})}
document.addEventListener('submit',e=>{if(!ready||gateBusy)return;if(e.target.id==='modal-form'){e.preventDefault();const fd=new FormData(e.target);if(e.submitter?.name)fd.set(e.submitter.name,e.submitter.value);for(const el of e.target.querySelectorAll('[data-clock]')){const v=normalizeClock(el.value);if(v===null){toast('Vul een geldige tijd in, bijvoorbeeld 2335 of 23:35');el.focus();return}fd.set(el.name,v);el.value=v}modalAction?.(fd)}});
document.addEventListener('keydown',e=>{
 if(!ready||cloudBusy||gateBusy)return;
 const scope=focusScope();if(!scope)return;
 if(e.key==='Escape'){e.preventDefault();if(!$('#overlay').hidden)closeModal();else setMenu(false);return}
 if(e.key!=='Tab')return;
 const stops=scopeTabStops(scope),i=stops.indexOf(document.activeElement);
 if(!stops.length){e.preventDefault();$('#modal-title')?.focus?.();return}
 if(i<0||(e.shiftKey?i===0:i===stops.length-1)){e.preventDefault();stops[e.shiftKey?stops.length-1:0].focus()}
});
document.addEventListener('focusin',e=>{if(!ready||cloudBusy||gateBusy||restoring)return;const scope=focusScope();if(scope&&!scope.contains(e.target)){const target=scopeTabStops(scope)[0];target?.focus?.({preventScroll:true})}});
$('#menu-scrim')?.addEventListener('click',()=>{if(menuOpen&&!gateBusy&&!cloudBusy)setMenu(false)});
$('#overlay').addEventListener('click',e=>{if(e.target===$('#overlay')&&!modalAction)closeModal()});
document.addEventListener('dragstart',e=>{const plan=e.target.closest('[data-plan-drag]');if(plan&&!e.target.closest('input,button,select')){e.dataTransfer.setData('application/x-reisplan',plan.dataset.planDrag);e.dataTransfer.effectAllowed='move';return}const row=e.target.closest('[data-drag-item]');if(!row||e.target.closest('input,button,select')){e.preventDefault();return}e.dataTransfer.setData('text/plain',row.dataset.dragItem);e.dataTransfer.effectAllowed='move'});
document.addEventListener('click',e=>{const group=e.target.closest?.('summary')?.parentElement;if(group?.dataset.navGroup){navGroups.set(group.dataset.navGroup,!group.open)}});
function rm220RememberFolds(target){
 for(let d=target?.closest?.('details');d;d=d.parentElement?.closest?.('details')){
  if(d.dataset.mobileFold)mobileFolds.set(d.dataset.mobileFold,d.open);
  if(d.dataset.packGroup){if(d.open)packOpen.add(d.dataset.packGroup);else packOpen.delete(d.dataset.packGroup)}
  if(d.dataset.category){if(d.open)selectionOpen.add(d.dataset.category);else selectionOpen.delete(d.dataset.category)}
 }
}
document.addEventListener('change',e=>rm220RememberFolds(e.target),true);
document.addEventListener('click',e=>rm220RememberFolds(e.target),true);
document.addEventListener('toggle',e=>{if(e.target.dataset?.mobileFold&&e.target.isConnected!==false)mobileFolds.set(e.target.dataset.mobileFold,e.target.open);if(e.target.dataset?.packGroup){if(e.target.open)packOpen.add(e.target.dataset.packGroup);else packOpen.delete(e.target.dataset.packGroup)}if(e.target.dataset?.category){if(e.target.open)selectionOpen.add(e.target.dataset.category);else selectionOpen.delete(e.target.dataset.category)}},true);
document.addEventListener('paste',e=>{if(!$('#overlay').hidden&&$('#info-file-list')&&e.clipboardData?.files?.length){e.preventDefault();addPendingFiles([...e.clipboardData.files])}});
document.addEventListener('dragover',e=>{if(e.target.closest('[data-plan-row]')&&e.dataTransfer.types.includes('application/x-reisplan')){e.preventDefault();e.dataTransfer.dropEffect='move';return}if(e.target.closest('#info-drop')){e.preventDefault();e.dataTransfer.dropEffect='copy';return}if(e.target.closest('[data-drop-kind]')){e.preventDefault();e.dataTransfer.dropEffect='move'}});
document.addEventListener('drop',e=>{const targetPlan=e.target.closest('[data-plan-row]'),dragged=e.dataTransfer.getData('application/x-reisplan');if(targetPlan&&dragged){e.preventDefault();if(!readDayDraft())return;const t=trip(),rows=dayPlanItems(t,dayDraft.date,dayDraft),i=rows.findIndex(x=>x.id===dragged),j=rows.findIndex(x=>x.id===targetPlan.dataset.planRow);if(i>=0&&j>=0&&rows[i].flex&&i!==j){const [x]=rows.splice(i,1);rows.splice(j,0,x);dayDraft.order=rows.map(x=>x.id);dayPlanModal(t,dayDraft.date,dayDraft)}return}if(e.target.closest('#info-drop')){e.preventDefault();addPendingFiles([...e.dataTransfer.files]);return}const target=e.target.closest('[data-drop-kind]');if(!target)return;e.preventDefault();const t=trip(),r=t.records.find(x=>x.id===e.dataTransfer.getData('text/plain'));if(!r||r.retired)return;const k=target.dataset.dropKind,n=target.dataset.dropName;if(rmPackMove(t,r,k,n)){packOpen.add(k+':'+n);change();render()}});
// v0.2.15 — travel usage, local occasion associations and single-module application.
// All new durable state is part of the existing encrypted workspace.
function rm215OccIndex(t,rows=t.records){
 const subs=rmSelected(t),ids=new Set(subs.map(s=>s.id)),byName=new Map(),byIdentity=new Map(),result=new Map();
 const push=(map,k,v)=>{const a=map.get(k)||[];a.push(v);map.set(k,a)};
 const nameKey=x=>JSON.stringify([rmNorm(x.label),x.owner||'Ikzelf',x.separateId||'']);
 const idKey=x=>JSON.stringify([rmCatalogId(x),x.owner||'Ikzelf',x.separateId||'']);
 for(const sub of subs){
  if(t.flow&&!rfIsDirect(sub)&&t.flow.packOff.includes('occ:'+sub.id))continue;
  for(const item of sub.items||[]){const pair={id:sub.id,item};push(byName,nameKey(item),pair);if(rmCatalogId(item))push(byIdentity,idKey(item),pair)}
 }
 for(const r of rows){
  if(r.kind!=='item')continue;
  if(Array.isArray(r.occasionLinks)){result.set(r.id,[...new Set(r.occasionLinks.filter(id=>ids.has(id)))]);continue}
  const grouped=new Set();
  for(const {id,item} of [...(byName.get(nameKey(r))||[]),...(rmCatalogId(r)?byIdentity.get(idKey(r))||[]:[])])if(rmExact(r,item))grouped.add(id);
  for(const source of r.flowSources||[])if(source.startsWith('occ:')&&ids.has(source.slice(4)))grouped.add(source.slice(4));
  result.set(r.id,[...grouped])
 }
 return result
}
function rm215OccKey(x){return JSON.stringify([x.id,x.owner||'Ikzelf',x.separateId||''])}
function rm215Snapshot(t,g,s){
 const snap=rmSnapshot(g,s);
 for(const edit of t.occasionItemEdits||[])if(edit.subId===snap.id){
  snap.items=snap.items.filter(x=>rm215OccKey(x)!==edit.key);
  if(edit.item)snap.items.push(clone(edit.item))
 }
 return snap
}
function rm215EditSnapshot(t,sub,old,item){
 if(item&&sub.items.length>=500&&!old)return false;
 const commit=(key,value)=>{
  t.occasionItemEdits=(t.occasionItemEdits||[]).filter(e=>e.subId!==sub.id||e.key!==key);
  t.occasionItemEdits.push({subId:sub.id,key,item:value?clone(value):null});
 };
 if(old){sub.items=sub.items.filter(x=>rm215OccKey(x)!==rm215OccKey(old));commit(rm215OccKey(old),null)}
 if(item){sub.items=sub.items.filter(x=>rm215OccKey(x)!==rm215OccKey(item));sub.items.push(clone(item));commit(rm215OccKey(item),item)}
 return true
}
function rm215OccTemplate(r){
 return {id:rmCatalogId(r)||rmItem(r.label,r.owner).id,kind:'item',label:r.label,owner:r.owner||'Ikzelf',cat:r.cat||'Overig',qty:r.qty??null,unit:r.unit||'',pouch:r.pouch||'Niet toegewezen',bag:r.bag||'Niet toegewezen',...(r.separateId?{separateId:r.separateId}:{}),...(r.catalogDistinct?{catalogDistinct:true}:{})}
}
function rm215RecordLinks(t,r,ids,keep){
 const selected=rmSelected(t),next=[...new Set(ids)].filter(id=>selected.some(s=>s.id===id)),previous=rmOccasionIds(t,r);
 if(selected.some(s=>next.includes(s.id)&&!previous.includes(s.id)&&s.items.length>=500&&!s.items.some(x=>rmExact(r,x))))return false;
 // Explicit local changes only modify the selected travel copy, not the catalog.
 const template=rm215OccTemplate(r);
 if(selected.some(s=>next.includes(s.id)&&!s.items.some(x=>rmExact(r,x))&&s.items.some(x=>x.id===template.id&&x.owner===template.owner)))return false;
 for(const s of selected){
  if(previous.includes(s.id)&&!next.includes(s.id)){
   const matches=s.items.filter(x=>rmExact(r,x));
   for(const x of matches)rm215EditSnapshot(t,s,x,null)
  }
  if(next.includes(s.id)&&!s.items.some(x=>rmExact(r,x)))rm215EditSnapshot(t,s,null,template)
 }
 r.occasionLinks=next;r.occasionItemId=template.id;r.edited=true;r.override=true;
 if(!next.length&&previous.length){r.manualSelected=keep;r.manual=keep;r.retired=!keep;if(!keep&&r.key&&!t.suppressed.includes(r.key))t.suppressed.push(r.key)}
 if(t.flow)rfSync(t);
 return true
}
function rm215SplitOccasion(t,r,subId){
 const previous=rmOccasionIds(t,r),sub=rmSelected(t).find(x=>x.id===subId);
 if(!sub||!previous.includes(subId)||r.retired)return false;
 const old=sub.items.find(x=>rmExact(r,x));
 if(!old&&sub.items.length>=500)return false;
 const remaining=previous.filter(id=>id!==subId),variant='separate:'+uid(),keepOriginal=remaining.length>0||(r.flowSources||[]).some(s=>!s.startsWith('occ:'));
 const copy=keepOriginal?{...clone(r),id:uid(),key:'manual:'+uid(),done:false,flowSources:[],flowCreated:false,flowAutoRetired:false,manual:true,manualSelected:true,edited:true,override:true,retired:false}:r;
 delete copy.flowIdentity;copy.separateId=variant;copy.occasionLinks=[subId];copy.occasionItemId=rmCatalogId(r)||rmItem(r.label,r.owner).id;
 const template={...(old||rm215OccTemplate(copy)),id:copy.occasionItemId,separateId:variant};rm215EditSnapshot(t,sub,old,template);
 if(keepOriginal){r.occasionLinks=remaining;r.edited=true;r.override=true;t.records.push(copy)}else{if(/^(flow:item:|occasion-item:)/.test(r.key||''))r.key='manual:'+uid();r.edited=true;r.override=true}
 if(t.flow)rfSync(t);
 return true
}
function rm215OccModal(t,r){
 if(!r||r.kind!=='item'||r.retired)return;
 const subs=rmSelected(t),current=rmOccasionIds(t,r),possible=t.records.filter(x=>x.id!==r.id&&!x.retired&&x.kind==='item'&&rmNorm(x.label)===rmNorm(r.label)&&x.owner===r.owner);
 openModal('Gelegenheden · '+r.label,modalForm('<div class="full-row rm215-choices"><p class="small">Wijzig alleen '+esc(t.name)+'. Vink aan waar ditzelfde Item nodig is.</p>'+(!subs.length?'<p>Kies eerst gelegenheden bij Reiskeuzes.</p>':subs.map(s=>'<label class="rm215-choice"><input type="checkbox" name="occ" value="'+esc(s.id)+'" '+(current.includes(s.id)?'checked':'')+'><span>'+esc(s.name)+'<small>'+esc(s.groupName)+'</small></span></label>').join(''))+'</div>'+(current.length?modalSelect('last','Als alle koppelingen vervallen',['Item behouden','Item verwijderen'],'Item behouden'):'')+(current.length?'<details class="record-options full-row"><summary>Apart meenemen</summary><p class="small">Maak een afzonderlijke paklijstregel voor één gelegenheid. Andere gelegenheden blijven gekoppeld aan het oorspronkelijke Item.</p>'+current.map(id=>btn(subs.find(s=>s.id===id)?.name||id,'rm215-occ-split','rf-link','type="button" data-id="'+esc(r.id)+'" data-value="'+esc(id)+'"')).join('')+'</details>':'')+(possible.length?'<div class="full-row small">Mogelijk dubbel: '+esc(possible.map(x=>[x.label,x.qty??'–',x.unit,effectiveBag(t,x)].filter(Boolean).join(' · ')).join('; '))+'. Niets wordt automatisch samengevoegd.</div>':'')),fd=>{
  if(!rm215RecordLinks(t,r,fd.getAll('occ'),fd.get('last')!=='Item verwijderen')){toast('Koppeling niet mogelijk: controleer verschillende eenheden of het maximum van 500 Items');return}
  change();closeModal();render();toast('Gelegenheden voor deze reis bewaard')
 })
}
function rm215ConfirmModule(t,m){
 const on=m.flag?(m.flag==='base'?t.base!==false:!!t[m.flag]):!!rmModuleSnapshots(t).find(x=>x.id===m.id)?.selected;
 openModal('Toepassen op '+t.name,'<p><strong>'+esc(m.name)+'</strong> · '+m.items.length+' onderdelen.</p><p>'+(!m.active?'Deze module is uitgeschakeld. De nieuwe kopie levert geen voorstellen op.':!on?'De module wordt ook geselecteerd voor deze reis.':'Alleen deze modulekopie wordt vernieuwd.')+'</p><p class="small">Handmatige aanpassingen, andere modulekopieën en andere reizen blijven behouden. Aantallen kunnen veranderen.</p><div class="dialog-actions">'+btn('Alleen centraal bewaren','close','subtle')+btn('Toepassen','rm215-module-apply','button','data-id="'+esc(m.id)+'"')+'</div>')
}
function rm215ApplyModule(t,m){
 if(!m)return false;
 const old=rmModuleSnapshots(t),snapshot={...clone(m),selected:m.active!==false};
 t.moduleSnapshots=[...old.filter(x=>x.id!==m.id),snapshot];
 if(m.flag&&m.active!==false)t[m.flag]=true;
 const f=rfState(t),ids=['item','task'].map(k=>k+':legacy:'+ (m.flag||'module:'+m.id));
 f.singleModules=[...new Set([...(f.singleModules||[]),...ids])];
 f.packOff=f.packOff.filter(x=>x!==ids[0]);f.taskOff=f.taskOff.filter(x=>x!==ids[1]);
 rfSync(t);return true
}
// Task-owned sub-checklists are separate from task completion and subtask logic.
function rm215ChecklistMeta(r){const xs=r.checklist||[];return xs.length?xs.filter(x=>x.done).length+'/'+xs.length+' lijst gereed':''}
function rm215Button(label,action,cls,attrs='',ico=''){return '<button type="button" class="'+cls+'" data-action="'+action+'" '+attrs+'>'+(ico?icon(ico):'')+'<span>'+esc(label)+'</span></button>'}
function rm215TaskQuick(t,r){if(!r||r.kind!=='task'||r.retired)return '';const key='task:'+r.id,meta=rm215ChecklistMeta(r),count=t.docs.filter(d=>hasDocLink(d,key)).length+t.notes.filter(n=>n.link===key).length;
 return '<div class="rm215-taskquick">'+rm215Button('Afvinklijst','rm215-checklist','rf-link','data-id="'+esc(r.id)+'"','check')+rm215Button('Bijlagen & links','rm215-information','rf-link','data-link="'+esc(key)+'"','file')+'</div>'
}
function rm215Checklist(t,r){
 if(!r||r.kind!=='task'||r.retired)return;
 const rows=r.checklist||[];
 openModal('Afvinklijst · '+r.label,modalForm('<div class="full-row rm215-checklist"><p class="small">'+rows.filter(x=>x.done).length+' van '+rows.length+' gereed · taakstatus staat hier los van</p>'+rows.map(x=>'<div class="rm215-checkrow"><button type="button" class="rm215-checktoggle '+(x.done?'checked':'')+'" aria-pressed="'+!!x.done+'" data-action="rm215-check-toggle" data-id="'+esc(r.id)+'" data-value="'+esc(x.id)+'"><span class="rm215-checkmark">'+(x.done?'✓':'')+'</span><span>'+esc(x.label)+'</span></button>'+btn('✎','rm215-check-edit','rf-link','type="button" data-id="'+esc(r.id)+'" data-value="'+esc(x.id)+'" aria-label="Bewerk '+esc(x.label)+'"')+btn('×','rm215-check-delete','rf-link rf-danger-link','type="button" data-id="'+esc(r.id)+'" data-value="'+esc(x.id)+'" aria-label="Verwijder '+esc(x.label)+'"')+'</div>').join('')+'</div><div class="field full-row"><label>Nieuwe regels (één per regel)</label><textarea rows="2" name="names" maxlength="12000" placeholder="Boodschappen…"></textarea></div>','Toevoegen'),fd=>{
  const labels=String(fd.get('names')||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!labels.length||labels.some(x=>x.length>200)||rows.length+labels.length>500){toast('Vul regels in (maximaal 200 tekens, 500 regels)');return}
  r.checklist=[...rows,...labels.map(label=>({id:uid(),label,done:false}))];r.edited=true;change();render();rm215Checklist(t,r)
 })
}
function rm215EditCheck(t,r,id){const x=r?.checklist?.find(y=>y.id===id);if(!x)return;openModal('Lijstregel bewerken',modalForm(modalField('label','Naam',x.label,'text','required maxlength="200"')),fd=>{const label=String(fd.get('label')||'').trim();if(!label||label.length>200)return;x.label=label;r.edited=true;change();render();rm215Checklist(t,r)})}
function rm215SafeUrl(input){
 const value=String(input||'').trim();
 if(!value||value.length>8192||/[\u0000-\u0020\u007f]/.test(value))return '';
 try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)&&u.hostname&&!u.username&&!u.password?value:''}catch{return ''}
}
function rm215MapsUrl(input){
 const value=rm215SafeUrl(input);if(!value)return '';
 const u=new URL(value),h=u.hostname.toLowerCase();
 return u.protocol==='https:'&&(h==='maps.app.goo.gl'||h==='goo.gl'&&u.pathname.startsWith('/maps')||/^(?:www\.|maps\.)?google\.(?:com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(h)&&(h.startsWith('maps.')||u.pathname.startsWith('/maps')))?value:''
}
function rm215LinkLabel(kind){return ({route:'Maps-route',location:'Locatie',website:'Website'})[kind]||'Link'}
function rm215Linkify(body){
 const s=String(body||''),re=/https?:\/\/[^\s<>"']+/gi;let text='',start=0;
 for(const m of s.matchAll(re)){
  text+=esc(s.slice(start,m.index));const raw=m[0],url=raw.replace(/[.,;!?]+$/,''),safe=rm215SafeUrl(url);
  text+=safe?'<a class="rm215-textlink" target="_blank" rel="noopener noreferrer" href="'+esc(safe)+'">'+esc(url)+'</a>'+esc(raw.slice(url.length)):esc(raw);start=m.index+raw.length
 }
 return text+esc(s.slice(start))
}
function rm215External(url,label,ico='link'){
 const safe=rm215SafeUrl(url);return safe?'<a class="rm215-action" href="'+esc(safe)+'" target="_blank" rel="noopener noreferrer" title="'+esc(new URL(safe).hostname)+'">'+icon(ico)+'<span>'+esc(label)+'</span></a>':''
}
function rm215Navigate(address){const value=String(address||'').trim();if(!value)return '';if(rm215MapsUrl(value))return value;if(/^[a-z][a-z0-9+.-]*:/i.test(value))return '';const url='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(value);return url.length<=2048?url:''}
function rm215Target(t,key){const all=[...t.legs.map(x=>['leg:'+x.id,x]),...t.stays.map(x=>['stay:'+x.id,x]),...t.activities.map(x=>['activity:'+x.id,x])];return all.find(x=>x[0]===key)?.[1]}
function rm215LinkModal(t,key='trip',existing=null){
 const linksHere=links(t);if(!linksHere.some(x=>x[0]===key)){toast('Onderdeel niet meer beschikbaar');return}
 openModal(existing?'Link bewerken':'Link toevoegen',modalForm(modalSelect('kind','Soort',['Website','Locatie in Google Maps','Google Maps-route'],existing?({website:'Website',location:'Locatie in Google Maps',route:'Google Maps-route'})[existing.webKind]:'Website')+modalField('title','Naam',existing?.title||'','text','required maxlength="100"')+modalField('url','Plak volledige link',existing?.body||'','url','required maxlength="8192"')+'<p class="small full-row">Gebruik geen links met vertrouwelijke codes. Externe informatie wordt alleen bij aantikken geopend.</p>'+(existing?btn('Verwijder link','rm215-link-delete','danger','type="button" data-id="'+esc(existing.id)+'"'):'')),fd=>{
  const kind=({'Website':'website','Locatie in Google Maps':'location','Google Maps-route':'route'})[fd.get('kind')],url=kind==='website'?rm215SafeUrl(fd.get('url')):rm215MapsUrl(fd.get('url')),title=String(fd.get('title')||'').trim();
  if(!kind||!url||!title||title.length>100){toast('Vul een geldige web- of Google Maps-link en naam in');return}
  const note={id:existing?.id||uid(),link:key,title,body:url,webKind:kind,category:categoryForLink(key),owner:existing?.owner||''};
  if(existing)Object.assign(existing,note);else t.notes.push(note);
  change();closeModal();render();toast('Link bewaard')
 })
}
function rm215Actions(t,key,address='',phone='',options={}){
 const x=rm215Target(t,key),notes=t.notes.filter(n=>n.link===key&&n.webKind),direct=notes.filter(n=>n.webKind==='website'?rm215SafeUrl(n.body):rm215MapsUrl(n.body));
 const nav=(options.noNav?'':rm215MapsUrl(x?.mapsLink)||rm215Navigate(address));
 const docs=t.docs.filter(d=>hasDocLink(d,key)),plain=t.notes.filter(n=>n.link===key&&!n.webKind);
 let html=(nav?rm215External(nav,rm215MapsUrl(x?.mapsLink)===nav?'Maps':'Navigeer','pin'):'')+(x?.routeLink?rm215External(rm215MapsUrl(x.routeLink),'Opgeslagen route','route'):'')+(x?.website?rm215External(x.website,'Website','globe'):'');
 html+=direct.map(n=>rm215External(n.body,n.title,n.webKind==='website'?'globe':'route')).join('');
 if(phone)html+='<span class="rm215-phone">'+icon('phone')+phoneLink(phone)+'</span>';
 if(docs.length===1&&!plain.length){const d=docs[0];html+=rm215Button(d.purpose||d.title,'view-doc','rm215-action','data-id="'+esc(d.id)+'" title="'+esc(d.title)+'"','file')}
 else if(docs.length||plain.length)html+=rm215Button('Bijlagen · '+(docs.length+plain.length),'rm215-information','rm215-action','data-link="'+esc(key)+'"','file');
 return html?'<div class="rm215-actions">'+html+'</div>':''
}
function rm215Information(t,key){
 const name=links(t).find(x=>x[0]===key)?.[1];if(!name){toast('Onderdeel niet meer beschikbaar');return}
 const docs=t.docs.filter(d=>hasDocLink(d,key)),notes=t.notes.filter(n=>n.link===key);
 openModal('Informatie · '+name,'<div class="rm215-info-tools">'+btn('+ Bijlage','rm215-attach','rf-link','data-link="'+esc(key)+'"')+btn('+ Notitie','rm215-note','rf-link','data-link="'+esc(key)+'"')+btn('+ Link','rm215-link-add','rf-link','data-link="'+esc(key)+'"')+existingDocButton(key)+'</div>'+(!docs.length&&!notes.length?'<p class="small">Nog geen informatie gekoppeld.</p>':'')+docs.map(d=>documentTile(t,d,false,false)).join('')+notes.map(n=>n.webKind?'<div class="rm215-info-link">'+rm215External(n.body,n.title,n.webKind==='website'?'globe':'route')+btn('Bewerk','edit-note','rf-link','data-id="'+esc(n.id)+'"')+'</div>':documentTile(t,n,true,false)).join('')+'<div class="dialog-actions">'+btn('Gereed','close')+'</div>')
}
function rm215QuickAttach(t,key,note=false){
 const name=links(t).find(x=>x[0]===key)?.[1];if(!name)return;pendingFiles=[];
 openModal(note?'Notitie toevoegen':'Bijlage toevoegen',modalForm(modalField('title','Naam (optioneel)','','text','maxlength="100"')+modalSelect('purpose','Soort informatie',['Bevestiging','Ticket','Menu','Route','Extra informatie'],'Extra informatie')+(note?'<div class="field full-row"><label>Notitie</label><textarea name="body" rows="3" maxlength="10000" required></textarea></div>':planningAttachmentFields(t,''))+'<p class="small full-row">'+esc(name)+' · Geen vertrouwelijke documenten of toegangscodes.</p>'),async fd=>{
  if(infoBusy)return;const title=String(fd.get('title')||'').trim(),purpose=fd.get('purpose'),body=String(fd.get('body')||'').trim(),files=[...pendingFiles],modal=modalAction;
  if(note&&!body||!note&&!files.length){toast('Voeg informatie toe');return}
  if(files.some(f=>!docType(f)||!f.size||f.size>demoFileLimit)){toast('Kies PDF, PNG, JPEG of TXT, maximaal 2 MB per bestand');return}
  infoBusy=true;
  try{
   const added=[];for(const f of files){added.push({id:uid(),title:title&&files.length===1?title:f.name||purpose,fileName:f.name||'',type:docType(f),data:await fileData(f),link:key,category:categoryForLink(key),purpose})}
   if(modal!==modalAction||trip().id!==t.id)return;
   if(note)t.notes.push({id:uid(),title:title||purpose,body,link:key,category:categoryForLink(key),purpose});else t.docs.push(...added);
   const ok=await change();closeModal();render();toast(ok?'Gekoppeld aan '+name:'Niet lokaal bevestigd; exporteer back-up')
  }catch{toast('Bijlage kon niet worden gelezen')}finally{infoBusy=false}
 })
}
function rm215ActivityModal(a=null,date='',preset=''){
 const t=trip();pendingFiles=[];
 const kind=a?.type||preset||'Activiteit';
 const body=modalField('title','Naam',a?.title||'','text','required maxlength="100"')+modalSelect('type','Soort',['Activiteit','Bezienswaardigheid','Voorstelling','Evenement','Restaurant','Tussenstop','Parkeerplaats','Afspraak','Overig'],kind)+modalField('address','Adres of Maps-link',a?.address||a?.mapsLink||'','text','maxlength="8192"')+modalField('date','Datum (leeg = nog te plannen)',a?.date||date,'date')+modalField('time','Tijd (optioneel)',a?.time||'','time')+modalSelect('timeMode','Tijdtype',['Automatisch','Vast','Flexibel'],a?.timeMode==='flex'?'Flexibel':a?.timeMode==='fixed'?'Vast':'Automatisch')+
 '<details class="record-options full-row"><summary>Reservering en details</summary><div class="form-grid">'+modalField('place','Plaats',a?.place||'')+modalField('mapsLink','Maps-locatielink',a?.mapsLink||'','url','maxlength="8192"')+modalField('routeLink','Google Maps-route',a?.routeLink||'','url','maxlength="8192"')+modalField('website','Website',a?.website||'','url','maxlength="8192"')+modalField('durationMinutes','Bezoekduur (minuten)',a?.durationMinutes??'','number','min="0" step="1"')+modalField('endTime','Eindtijd lokaal',a?.endTime||'','time')+modalSelect('status','Boekingsstatus',['Onbekend','Voorlopig','Bevestigd'],a?.status||'Voorlopig')+modalField('ref','Boekingsreferentie (niet vertrouwelijk)',a?.ref||'')+bookingFields(a||{})+'<div class="field full-row"><label>Bijzonderheden</label><textarea name="info" rows="3">'+esc(a?.info||'')+'</textarea></div>'+'</div></details><details class="record-options full-row"><summary>Bijlage toevoegen</summary><div class="form-grid">'+planningAttachmentFields(t,a?'activity:'+a.id:'')+'</div></details>'+
 (a?'<div class="full-row rm215-inline">'+btn('Bijlagen en links','rm215-information','rf-link','type="button" data-link="activity:'+esc(a.id)+'"')+'</div>':'');
 openModal(a?'Activiteit aanpassen':'Activiteit toevoegen',modalForm(body).replace('class="rm-dialog-form"','class="rm-dialog-form rm215-activityform"'),async fd=>{
  const x=Object.fromEntries(fd);
  if(!String(x.title||'').trim()){toast('Vul een naam in');return}
  const addr=String(x.address||'').trim();if(/^https?:\/\//i.test(addr)){const url=rm215MapsUrl(addr);if(!url){toast('Gebruik bij adres een adres of geldige Google Maps-link');return}x.mapsLink=url;x.address=addr===a?.mapsLink?(a?.address||''):''}
  for(const k of ['mapsLink','routeLink','website'])if(x[k]&&!(k==='website'?rm215SafeUrl(x[k]):rm215MapsUrl(x[k]))){toast('Ongeldige '+(k==='website'?'website':'Google Maps-link'));return}
  x.timeMode=x.timeMode==='Flexibel'?'flex':x.timeMode==='Vast'?'fixed':'';
  if(x.timeMode==='fixed'&&!x.time){toast('Vul een tijd in voor een vaste afspraak, of kies Flexibel');return}
  if(x.status==='Bevestigd'&&x.time&&x.timeMode==='flex'){toast('Een bevestigde afspraak met ingevulde tijd blijft vast. Kies Vast of verwijder de tijd.');return}
  if(x.time&&x.endTime&&x.endTime<x.time){toast('Eindtijd ligt vóór de begintijd');return}
  if(a?.date&&!x.date){x.previousPlan={date:a.date,time:a.time||'',endTime:a.endTime||'',timeMode:a.timeMode||''};x.time='';x.endTime='';x.timeMode='flex'}
  await savePlanningWithAttachments(t,'activity',a,x)
 })
}
function rm215InvalidateChanged(t,kind,old,next){
 const keys=kind==='leg'?['start','end','from','fromAddress','to','toAddress','type']:kind==='stay'?['start','end','address','place']:['date','address','place','mapsLink'];
 if(keys.some(k=>(old[k]||'')!==(next[k]||'')))for(const r of t.routeSegments)if([r.fromEvent,r.toEvent].some(id=>id?.startsWith(kind+':'+old.id+':')))r.needsReview=true
}
function rm215MarkRouteOrder(t,d,plan){
 const rows=dayPlanItems(t,d,plan);
 for(let i=0;i<rows.length;i++){const r=rows[i].r;if(r&&(r.fromEvent&&rows[i-1]?.id!==r.fromEvent||r.toEvent&&rows[i+1]?.id!==r.toEvent))r.needsReview=true}
}
let rm215Reorder=null,rm215Pointer=null;
function rm215Ordering(t,d){return rm215Reorder?.trip===t.id&&rm215Reorder?.date===d}
function rm215Move(t,d,id,target){
 const plan=t.dayPlans?.[d]||{start:'',sameZone:false,order:[]},rows=dayPlanItems(t,d,plan),i=rows.findIndex(x=>x.id===id),j=typeof target==='number'?i+target:rows.findIndex(x=>x.id===target);
 if(i<0||j<0||j>=rows.length||i===j||!rows[i].flex)return false;
 const [x]=rows.splice(i,1);rows.splice(j,0,x);t.dayPlans=t.dayPlans||{};t.dayPlans[d]={...plan,order:rows.map(x=>x.id)};rm215MarkRouteOrder(t,d,t.dayPlans[d]);return true
}
function rm215MoveDate(t,a){
 if(!a)return;
 openModal('Verplaats · '+a.title,modalForm(modalField('date','Nieuwe datum',a.date||'','date','required')+(a.time?'<p class="small full-row">De ingevoerde tijd blijft '+esc(a.time)+'. Controleer eventuele reserveringen voordat je een andere datum kiest.</p>':'') ,'Verplaatsen'),fd=>{
  const date=String(fd.get('date')||'');if(!rm216Date(date)){toast('Kies een datum of gebruik Terug naar Inplanlijst.');return}
  if(t.start&&date<t.start||t.end&&date>t.end){toast('Kies een datum binnen de reis.');return}
  const finish=()=>{if(date!==a.date){rm215InvalidateChanged(t,'activity',a,{...a,date});a.date=date}change();closeModal();render();toast('Datum gewijzigd; controleer de routes')};
  const issues=date!==a.date&&(a.discovery||a.time||a.ref)?rm217PlanIssues(a,date):[];
  if(issues.length)openModal('Controle nieuwe dag',modalForm('<div class="full-row"><p>'+esc(issues.join(' · '))+'</p><label class="rm217-check"><input type="checkbox" name="confirm" required> Ik verplaats bewust; reserveringen worden niet gewijzigd.</label></div>','Verplaatsen'),confirm=>{if(confirm.get('confirm'))finish()});else finish()
 })
}
function rm215EventTone(e){return e.kind==='leg'?'transport':e.kind==='stay'?'stay':e.detail==='Restaurant'?'home':e.detail==='Parkeerplaats'?'transport':e.detail==='Bezienswaardigheid'||e.detail==='Evenement'||e.detail==='Voorstelling'?'clothing':'outdoor'}
function rm215EventCard(t,e,row=null,d='',idx=-1,total=0){
 const x=rm215Target(t,e.key)||{},address=eventLocation(e),kind=e.kind,visit=kind==='activity'?(x.visitStatus||'Nog te doen'):'',edit=kind==='activity'?'edit-activity':kind==='leg'?'edit-leg':'edit-stay';
 const time=row?.flex?(row.begin!==null?'Geschat '+minuteClock(row.begin):x.time?'Flexibel · '+x.time:'Flexibel'):(e.time||'Tijd onbekend');
 const range=!row?.flex&&e.endTime?' – '+e.endTime:'',tone=rm215EventTone(e),ordering=d&&rm215Ordering(t,d),eid=eventIdentity(e);
 const status=[e.detail,e.status==='Bevestigd'?'Bevestigd':e.status==='Voorlopig'?'Voorlopig':'',visit!=='Nog te doen'?visit:''].filter(Boolean).join(' · ');
 const controls=ordering?(row?.flex?'<div class="rm215-order-actions"><button type="button" class="rm215-grip" data-rm215-grip="'+esc(eid)+'" data-date="'+esc(d)+'" aria-label="Sleep '+esc(e.title)+'">☰</button>'+btn('↑','rm215-order-move','rf-link','data-id="'+esc(eid)+'" data-date="'+esc(d)+'" data-delta="-1" '+(idx===0?'disabled':''))+btn('↓','rm215-order-move','rf-link','data-id="'+esc(eid)+'" data-date="'+esc(d)+'" data-delta="1" '+(idx===total-1?'disabled':''))+'</div>':'<small class="rm215-fixed">Vast</small>'):'';
 return '<article class="rm215-event '+rfTone(tone)+(visit==='Overgeslagen'?' rm215-skipped':'')+'" data-rm215-row="'+esc(eid)+'" data-date="'+esc(d||e.date)+'"><div class="rm215-event-top"><div class="rm215-eventicon">'+icon(typeIcon(e.detail,e.kind))+'</div><div class="rm215-eventcopy"><div class="rm215-eventtime">'+esc(time+range)+(status?' · '+esc(status):'')+'</div><button type="button" class="rm215-eventname" data-action="rm215-event-detail" data-link="'+esc(e.key)+'" data-value="'+esc(eid)+'">'+esc(e.title)+'</button></div>' +controls+(!ordering?'<span class="rm219r-eventarrow" aria-hidden="true">›</span>':'')+'</div>'+
 (kind==='activity'&&x.discovery?'<div class="rm219-program-group">'+rm219GroupLabel(x.discovery.category)+'</div>':'')+(page==='today'&&address?'<div class="rm215-address">'+icon('pin')+' '+esc(address)+'</div>':'')+
 (row?.warning?'<p class="rm215-warning">'+esc(row.warning.startsWith('Geen reistijd')?'Reistijd onbekend':row.warning)+'</p>':'')+
 (!ordering&&page==='today'?rm215Actions(t,e.key,address,e.directPhone||e.bookingPhone):'')+'</article>'
}
function rm215EventDetail(t,key,eid){
 const e=itineraryEvents(t).find(e=>eventIdentity(e)===eid)||itineraryEvents(t).find(e=>e.key===key),x=rm215Target(t,key);if(!e||!x)return;
 const edit=e.kind==='activity'?'edit-activity':e.kind==='leg'?'edit-leg':'edit-stay',address=eventLocation(e);
 const date=e.date?formatDate(e.date):'Nog te plannen';
 openModal(e.title,'<div class="rm215-detail"><p><strong>'+esc(date+(e.time?' · '+e.time:''))+'</strong> · '+esc(e.detail)+'</p>'+(address?'<p>'+esc(address)+'</p>':'')+rm215Actions(t,key,address,e.directPhone||e.bookingPhone)+(e.ref?'<p><strong>Referentie: </strong>'+esc(e.ref)+'</p>':'')+bookingContact(e)+(e.info?'<p class="info-text">'+rm215Linkify(e.info)+'</p>':'')+(e.kind==='activity'?(x.discovery?.photo||x.discoveryPhoto?rm217Image(x.discovery||{name:x.title,photo:x.discoveryPhoto,category:'scenery'},rm216View(t)):'')+((x.discovery?.photo||x.discoveryPhoto)&&!rm216View(t).photos?btn('Foto tonen','rm217-saved-photos','rf-link','data-id="'+esc(x.id)+'"'):'')+btn(x.discovery?.photo||x.discoveryPhoto?'Foto wijzigen':'Foto toevoegen','rm217-saved-photo','rf-link','data-id="'+esc(x.id)+'"'):'')+(x.discovery?'<details class="rm216-detail"><summary>Bezoekinformatie & bronnen</summary>'+rm216Facts(x.discovery)+rm216SourceLines(x.discovery)+(x.discovery.why?'<p>'+esc(x.discovery.why)+'</p>':'')+'<p class="small">Controleer informatie voor de actuele bezoekdatum.</p></details>':'')+'<div class="rm215-info-tools">'+btn('Bewerk',edit,'rf-link','data-id="'+esc(e.id)+'"')+btn('Bijlagen & links','rm215-information','rf-link','data-link="'+esc(key)+'"')+(e.kind==='activity'?(e.date?btn('Andere dag','rm215-move-date','rf-link','data-id="'+esc(e.id)+'"')+btn('Terug naar Inplanlijst','rm216-unplan','rf-link','data-id="'+esc(e.id)+'"'):btn('Inplannen','rm216-plan-one','rf-link','data-id="'+esc(e.id)+'"'))+((x.discoveryStage==='discover')?btn('Naar Inplanlijst','rm219-return-save','rf-link','data-id="'+esc(e.id)+'"'):btn('Naar Ontdek','rm219-return','rf-link','data-id="'+esc(e.id)+'"'))+btn('Verwijder uit reis','rm216-delete-one','rf-link','data-id="'+esc(e.id)+'"'):'')+'</div>'+(e.kind==='activity'?'<div class="rm215-visit"><strong>Bezoekstatus</strong><div class="rm215-info-tools">'+['Nog te doen','Bezocht','Overgeslagen'].map(v=>btn(v,'rm215-visit','rf-link '+((x.visitStatus||'Nog te doen')===v?'rm215-active':''),'data-id="'+esc(e.id)+'" data-value="'+v+'" aria-pressed="'+((x.visitStatus||'Nog te doen')===v)+'"')).join('')+'</div></div>':'')+((e.kind==='leg'&&e.route||e.kind==='stay'&&e.nights!==null)?'<p class="small">'+esc(e.route||e.nights+' nachten')+'</p>':'')+'</div><div class="dialog-actions">'+btn('Gereed','close')+'</div>')
}
function rm215DayRows(t,d){
 const plan=t.dayPlans?.[d];
 return calculateDay(t,d,plan||{start:'',sameZone:false,order:[]})
}
function rm215RouteLine(t,row,d,i,total){
 const r=row.r,order=rm215Ordering(t,d);
 const html='<article class="rm215-transit" data-rm215-row="'+esc(row.id)+'" data-date="'+esc(d)+'"><div class="grow"><strong>'+icon(typeIcon(r.mode))+' '+esc(r.mode==='Niet bepaald'?'Route':r.mode)+' · '+esc(row.title)+'</strong><small>'+esc(planRowLabel(row))+'</small>'+(row.warning?'<p class="rm215-warning">'+esc(row.warning)+'</p>':'')+'</div>';
 return html+(order?'<div class="rm215-order-actions"><button type="button" class="rm215-grip" data-rm215-grip="'+esc(row.id)+'" data-date="'+esc(d)+'" aria-label="Sleep route">☰</button>'+btn('↑','rm215-order-move','rf-link','data-date="'+esc(d)+'" data-id="'+esc(row.id)+'" data-delta="-1" '+(i===0?'disabled':''))+btn('↓','rm215-order-move','rf-link','data-date="'+esc(d)+'" data-id="'+esc(row.id)+'" data-delta="1" '+(i===total-1?'disabled':''))+'</div>':'<div class="rm215-actions">'+btn('Bewerk','edit-route','rm215-action','data-id="'+esc(r.id)+'"')+rm215External(mapDirections(r.from,r.to,r.mode),'Maps','route')+'</div>')+'</article>'
}
function rm215DayCard(t,d,events,open=true){
 const rows=rm215DayRows(t,d),stays=t.stays.filter(s=>s.start&&s.end&&s.start<d&&s.end>d),legs=t.legs.filter(l=>l.start&&l.end&&l.start<d&&l.end>d),ordering=rm215Ordering(t,d),isToday=page==='today';
 const names=[...new Set([...rows.filter(x=>x.e).map(x=>x.e.title),...stays.map(x=>x.name||x.type)])],preview=names.slice(0,3).join(' · ')+(names.length>3?' · +'+(names.length-3):'');
 const context=stays.map(s=>'<div class="rm215-context">'+icon('bed')+'<div><strong>'+esc(s.name||s.type)+'</strong>'+(s.address||s.place?'<small>'+esc(s.address||s.place)+'</small>':'')+rm215Actions(t,'stay:'+s.id,s.address||s.place,s.directPhone||s.bookingPhone)+'</div>'+btn('···','rm215-event-detail','rm215-more','data-link="stay:'+esc(s.id)+'" aria-label="Verblijfdetails"')+'</div>').join('')+legs.map(l=>'<div class="rm215-context">'+icon(typeIcon(l.type))+'<div><strong>'+esc(l.name||l.type)+'</strong>'+rm215Actions(t,'leg:'+l.id,l.toAddress||l.to,l.directPhone||l.bookingPhone)+'</div>'+btn('···','rm215-event-detail','rm215-more','data-link="leg:'+esc(l.id)+'" aria-label="Trajectdetails"')+'</div>').join('');
 const tools='<div class="rm215-daytools">'+btn(ordering?'Gereed':'+ Activiteit',ordering?'rm215-order-toggle':'day-add-activity','rm215-primary','data-date="'+esc(d)+'"')+(!ordering?rm215Button('Volgorde','rm215-order-toggle','rf-link','data-date="'+esc(d)+'"','route')+rm215Button('Route','rm215-day-route','rf-link','data-date="'+esc(d)+'"','route')+btn('Kaart','rm217-day-map','rf-link','data-date="'+esc(d)+'"')+btn('···','rm215-day-options','rf-link','data-date="'+esc(d)+'" aria-label="Dagopties"'):'<small>Sleep of gebruik ↑ ↓. Vaste tijden blijven staan.</small>')+'</div>';
 const dayActivities=t.activities.filter(a=>a.date===d&&a.visitStatus!=='Overgeslagen'),knownDuration=dayActivities.filter(a=>Number.isInteger(a.discovery?.durationMinutes)),durationNote=knownDuration.length?'<p class="rm217-note">Bezoekduur '+knownDuration.reduce((sum,a)=>sum+a.discovery.durationMinutes,0)+' min'+(knownDuration.length<dayActivities.length?' · '+(dayActivities.length-knownDuration.length)+' onbekend':'')+' · zonder reistijd</p>':'';
 const contents='<div class="rm215-daybody">'+(ordering?'':tools+context+durationNote)+(ordering?tools:'')+rows.map((row,i)=>row.r?rm215RouteLine(t,row,d,i,rows.length):rm215EventCard(t,row.e,row,d,i,rows.length)).join('')+(!rows.length&&!context?'<p class="small rm215-empty">Nog geen geplande momenten.</p>':'')+'</div>';
 
 return '<details class="rm215-day rm215-program-day" '+mobileFoldAttrs(t,'day:'+d,ordering)+'><summary><div><strong>'+esc(isToday?'Programma':formatDate(d))+'</strong><small>'+esc(preview||'Nog niets gepland')+'</small></div><span>'+rows.length+'</span>'+icon('chevron')+'</summary>'+contents+'</details>'
}
function rm215Today(t){
 const selected=selectedDay(t),today=new Date().toLocaleDateString('sv-SE'),date=new Date(selected+'T12:00:00'),label=Number.isNaN(date.getTime())?selected:new Intl.DateTimeFormat('nl-NL',{weekday:'long'}).format(date);
 const tasks=sortedTasks(t).filter(r=>r.kind==='task'&&!r.retired&&!r.done&&(r.due===selected||!r.due&&r.phase==='Onderweg'));
 const step=(delta)=>btn(delta===-1?'‹':'›','day-step','rm215-daystep','data-delta="'+delta+'" aria-label="'+(delta===-1?'Vorige dag':'Volgende dag')+'"');
 return rfHeader('Vandaag','Kies een reisdag. De datum volgt de lokale apparaatdatum; boekingstijden blijven onveranderd.',btn('Reisprogramma','dossier','rf-link'))+'<div class="rm215-datehead">'+step(-1)+'<div><strong>'+esc(label)+'</strong><div class="rm215-dateactions"><input id="day-view" type="date" value="'+esc(selected)+'" aria-label="Reisdag">'+(today!==selected?btn('Vandaag','rm215-today','rf-link'):'')+'</div></div>'+step(1)+'</div>'+rm215DayCard(t,selected,itineraryEvents(t),false)+ (tasks.length?mobileFold(t,'today:tasks:'+selected,'Nog te regelen',tasks.length+' open',tasks.map(r=>mobileTaskRow(t,r,false,0,true)).join(''),'home-fold',false):'')+quickDocs(t)+(rm219QueueRows(t).length>0?'<div class="rm215-ideas">'+btn('Inplanlijst · '+rm219QueueRows(t).length,'inplan','rf-link')+'</div>':'')
}
function rm215DayRoute(t,d){
 const rows=rm215DayRows(t,d).filter(x=>x.e),points=rows.map(x=>({id:x.id,label:x.title,address:eventLocation(x.e),skip:t.activities.find(a=>a.id===x.e.id&&x.e.kind==='activity')?.visitStatus==='Overgeslagen'}));
 const missing=points.filter(p=>!p.address||/^[a-z][a-z0-9+.-]*:\/\//i.test(p.address));
 openModal('Route · '+formatDate(d),modalForm(modalSelect('mode','Vervoer',['Auto','Lopen','Fiets','Openbaar vervoer'],'Auto')+'<div class="full-row rm215-choices"><p class="small">Kies de locaties in de huidige dagvolgorde. Google Maps ontvangt de adressen pas als je een deel opent.</p>'+points.map(p=>'<label class="rm215-choice"><input type="checkbox" name="point" value="'+esc(p.id)+'" '+(missing.includes(p)?'disabled':p.skip?'':'checked')+'><span>'+esc(p.label)+'<small>'+esc(p.address||'Adres ontbreekt')+(missing.includes(p)?' · niet routeerbaar':'')+'</small></span></label>').join('')+(missing.length?'<label class="rm215-choice"><input type="checkbox" name="skipMissing" required><span>Ik sla de '+missing.length+' niet-routeerbare locaties bewust over.</span></label>':'')+'</div>','Route tonen'),fd=>{
  if(missing.length&&!fd.get('skipMissing'))return;
  const chosen=points.filter(p=>fd.getAll('point').includes(p.id)&&!missing.includes(p)).map(p=>p.address),mode=fd.get('mode');
  if(chosen.length<2){toast('Kies minimaal twee locaties');return}
  const parts=[];for(let i=0;i<chosen.length-1;i+=4){const part=chosen.slice(i,i+5);parts.push({part,url:mapDirections(part[0],part.at(-1),mode,part.slice(1,-1))})}
  if(parts.some(p=>!p.url)){toast('Route bevat te lange of onbruikbare adressen');return}
  openModal('Route vandaag','<p class="small">De volgorde is overgenomen, niet geoptimaliseerd. Controleer de route in Google Maps.</p>'+parts.map((p,i)=>'<div class="rm215-routepart"><strong>'+esc(p.part[0]+' → '+p.part.at(-1))+'</strong>'+rm215External(p.url,'Open route'+(parts.length>1?' · deel '+(i+1):''),'route')+'</div>').join('')+'<div class="dialog-actions">'+btn('Gereed','close')+'</div>')
 })
}
function rm215Action(a,b,t,r){
 const v=b.dataset.value,d=b.dataset.date,key=b.dataset.link,id=b.dataset.id;
 switch(a){
 case 'rm215-module-apply':{const m=rmModule(id);if(rm215ApplyModule(t,m)){change();closeModal();render();toast('Alleen deze modulekopie toegepast op '+t.name)}break}
 case 'rm215-occ-edit':rm215OccModal(t,r);break;
 case 'rm215-occ-split':if(r&&rm215SplitOccasion(t,r,v)){change();closeModal();render();toast('Afzonderlijk Item; overige koppelingen behouden')}break;
 case 'rm215-checklist':rm215Checklist(t,r);break;
 case 'rm215-check-toggle':{const x=r?.checklist?.find(y=>y.id===v);if(x){x.done=!x.done;r.edited=true;change();render();rm215Checklist(t,r)}break}
 case 'rm215-check-edit':rm215EditCheck(t,r,v);break;
 case 'rm215-check-delete':if(r?.checklist?.some(y=>y.id===v)){r.checklist=r.checklist.filter(y=>y.id!==v);r.edited=true;change();render();rm215Checklist(t,r)}break;
 case 'rm215-information':rm215Information(t,key);break;
 case 'rm215-attach':rm215QuickAttach(t,key);break;
 case 'rm215-note':rm215QuickAttach(t,key,true);break;
 case 'rm215-link-add':rm215LinkModal(t,key);break;
 case 'rm215-link-delete':if(t.notes.some(n=>n.id===id&&n.webKind)){t.notes=t.notes.filter(n=>n.id!==id);change();closeModal();render();toast('Link verwijderd')}break;
 case 'rm215-event-detail':rm215EventDetail(t,key,v);break;
 case 'rm215-visit':{const x=t.activities.find(x=>x.id===id);if(x&&['Nog te doen','Bezocht','Overgeslagen'].includes(v)){x.visitStatus=v;change();render();rm215EventDetail(t,'activity:'+id,'activity:'+id+':activity')}break}
 case 'rm215-today':dayView=new Date().toLocaleDateString('sv-SE');rm215Reorder=null;render();break;
 case 'rm215-order-toggle':{const on=rm215Ordering(t,d);rm215Reorder=on?null:{trip:t.id,date:d};if(page==='dossier')mobileFolds.set(JSON.stringify([t.id,page,'day:'+d]),true);render();break}
 case 'rm215-order-move':if(rm215Move(t,d,id,Number(b.dataset.delta))){change();render()}break;
 case 'rm215-move-date':rm215MoveDate(t,t.activities.find(a=>a.id===id));break;
 case 'rm215-day-route':rm215DayRoute(t,d);break;
 case 'rm215-day-options':openModal('Dagopties · '+formatDate(d),'<div class="rm215-info-tools">'+btn('+ Parkeerplek','day-add-parking','rf-link','data-date="'+esc(d)+'"')+btn('+ Vervoer','day-add-leg','rf-link','data-date="'+esc(d)+'"')+btn('+ Verblijf','day-add-stay','rf-link','data-date="'+esc(d)+'"')+btn('+ Reistijd / route','day-add-route','rf-link','data-date="'+esc(d)+'"')+btn('Dagindeling en tijden','day-plan','rf-link','data-date="'+esc(d)+'"')+'</div><div class="dialog-actions">'+btn('Gereed','close')+'</div>');break;
 case 'rm215-ideas':openModal('Nog te plannen',t.activities.filter(x=>!x.date&&!x.discoveryStage).map(x=>'<div class="rm215-idea"><strong>'+esc(x.title)+'</strong>'+btn('Kies dag','rm215-move-date','rf-link','data-id="'+esc(x.id)+'"')+btn('Bewerk','edit-activity','rf-link','data-id="'+esc(x.id)+'"')+'</div>').join('')+'<div class="dialog-actions">'+btn('+ Idee','add-activity','rf-link')+btn('Gereed','close')+'</div>');break;
 default:return false;
 }
 return true
}
// Dedicated pointer grip works for touch/mouse without interfering with normal vertical scrolling.
document.addEventListener('input',e=>{if(e.target.id==='rm215-catalog-search'){const q=rmNorm(e.target.value);document.querySelectorAll('#modal-form .multi-links .link-choice').forEach(x=>x.hidden=!rmNorm(x.textContent).includes(q))}});
document.addEventListener('pointerdown',e=>{const g=e.target.closest?.('[data-rm215-grip]');if(!g||!e.isPrimary||!ready||!rm215Ordering(trip(),g.dataset.date))return;rm215Pointer={id:e.pointerId,item:g.dataset.rm215Grip,date:g.dataset.date,startY:e.clientY,grip:g};try{g.setPointerCapture(e.pointerId)}catch{}});
document.addEventListener('pointermove',e=>{const p=rm215Pointer;if(!p||e.pointerId!==p.id)return;if(Math.abs(e.clientY-p.startY)>8){p.target=document.elementFromPoint?.(e.clientX,e.clientY)?.closest?.('[data-rm215-row]');if(p.target&&p.target.dataset.date!==p.date)p.target=null;if(e.cancelable)e.preventDefault()}},{passive:false});
document.addEventListener('pointercancel',()=>{rm215Pointer=null});
document.addEventListener('pointerup',e=>{const p=rm215Pointer;rm215Pointer=null;if(!p||p.id!==e.pointerId||!p.target)return;const t=trip();if(rm215Ordering(t,p.date)&&rm215Move(t,p.date,p.item,p.target.dataset.rm215Row)){change();render()}});

// 0.2.16 — discovery and undated planning, no external request on startup.
const RM216_GROUPS={
 heritage:['Historische huizen & kastelen','globe','tourism.sights'],
 culture:['Musea & cultuur','ticket','entertainment.museum,entertainment.culture'],
 nature:['Natuur & landschap','walk','leisure.park.nature_reserve'],
 garden:['Tuinen & parken','globe','leisure.park.garden'],
 scenery:['Bijzondere plekken & uitzicht','pin','tourism.attraction,tourism.sights'],
 activity:['Activiteiten & recreatie','bike','entertainment.activity_park,entertainment.zoo,entertainment.theme_park'],
 event:['Evenementen & markten','calendar',''],
 food:['Eten & drinken','shopping',''],
 walk:['Wandelen & fietsen (oud)','walk',''],
 walking:['Wandelen','walk',''],
 cycling:['Fietsen','bike',''],
 town:['Steden & dorpen','pin',''],
 shop:['Winkelen & lokaal','shopping','']
};
const RM220_INTERESTS=['walking','cycling','nature','garden','scenery','heritage','culture','town','activity','event','food','shop'];
const RM220_LABELS={walking:'Wandelen',cycling:'Fietsen',nature:'Natuur',garden:'Tuinen & parken',scenery:'Uitzicht & bijzonder',heritage:'Historische huizen',culture:'Musea & cultuur',town:'Steden & dorpen',activity:'Recreatie',event:'Evenementen',food:'Eten & drinken',shop:'Winkelen'};
const RM216_PREF_ID='rm216:preferences',RM216_WEIGHTS={interest:25,value:25,source:20,date:15,distance:10,benefit:5};
const RM216_SOURCE=['official','heritage','tourism','editorial','geoapify','other'];
const rm216Text=(x,n=500)=>typeof x==='string'?x.trim().slice(0,n):'';
const rm216Date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(new Date(x+'T00:00:00Z').getTime())&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x?x:'';
const rm216Coord=(lat,lon)=>typeof lat==='number'&&typeof lon==='number'&&Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=85.05112878&&Math.abs(lon)<=180;
function rm216Url(v){const x=rm215SafeUrl(rm216Text(v,2000));if(!x)return '';try{const u=new URL(x);return u.username||u.password?'':u.href}catch{return ''}}
function rm216Defaults(){return {version:1,interests:Object.fromEntries(Object.keys(RM216_GROUPS).map(k=>[k,'normal'])),cards:'Historic Houses',geoKey:'',photos:false}}
function rm216Prefs(){const p=state.central.find(x=>x.id===RM216_PREF_ID)?.data;const inherited=p?.interests?.walk||'normal';return {...rm216Defaults(),...p,interests:{...rm216Defaults().interests,walking:inherited,cycling:inherited,...p?.interests}}}
let rm216Key='',rm216Views=new Map(),rm216Request=0;
function rm216Reset(){rm216Key='';rm216Views.clear();rm216Request++}
function rm216View(t){if(!rm216Views.has(t.id))rm216Views.set(t.id,{place:t.dest||'',country:'',radius:10,date:'',category:'all',categories:[],dog:false,offLeashOnly:false,timeLimit:'',setting:'',openOnly:false,benefitOnly:false,view:'list',queueView:'list',queueSort:'name',queueFilter:'all',center:null,choices:[],results:[],selected:new Set(),queue:new Set(),status:'',pending:false,mapOnline:false,photos:!!rm216Prefs().photos,source:'',rejected:0});return rm216Views.get(t.id)}
function rm216KeyValue(){return rm216Key||rm216Prefs().geoKey||''}
function rm216Dist(a,b){if(!a||!b||!rm216Coord(a.lat,a.lon)||!rm216Coord(b.lat,b.lon))return null;const r=Math.PI/180,dlat=(b.lat-a.lat)*r,dlon=(b.lon-a.lon)*r,h=Math.sin(dlat/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dlon/2)**2;return 6371*2*Math.asin(Math.sqrt(Math.min(1,h)))}
function rm216Normalize(x,origin='import'){
 if(!x||typeof x!=='object'||!rm216Text(x.name,140)||!Object.hasOwn(RM216_GROUPS,x.category)||!rm216Coord(x.lat,x.lon))return null;
 const sources=Array.isArray(x.sources)?x.sources.slice(0,24).filter(s=>s&&rm216Url(s.url)&&RM216_SOURCE.includes(s.kind)).map(s=>({kind:s.kind,label:rm216Text(s.label,240)||s.kind,url:rm216Url(s.url),checkedOn:rm216Date(s.checkedOn)})):[];
 const access=['public','private','unknown'].includes(x.access)?x.access:'unknown';
 const opening=x.opening&&typeof x.opening==='object'?{text:rm216Text(x.opening.text,3000),status:['open','closed','unknown'].includes(x.opening.status)?x.opening.status:'unknown',date:rm216Date(x.opening.date),source:rm216Url(x.opening.source)}:{text:'',status:'unknown',date:'',source:''};
 const membership=x.membership&&typeof x.membership==='object'?{card:rm216Text(x.membership.card,120),status:['yes','no','unknown'].includes(x.membership.status)?x.membership.status:'unknown',text:rm216Text(x.membership.text,3000),source:rm216Url(x.membership.source),checkedOn:rm216Date(x.membership.checkedOn)}:{card:'',status:'unknown',text:'',source:'',checkedOn:''};
 const row={id:origin==='geoapify'&&rm216Text(x.id,300)?rm216Text(x.id,300):('import:'+rmNorm(rm216Text(x.name,140))+':'+x.lat.toFixed(5)+':'+x.lon.toFixed(5)+(['walking','cycling'].includes(x.category)?':'+x.category:'')+(x.category==='event'&&rm216Date(x.eventFrom)?':'+rm216Date(x.eventFrom):'')),name:rm216Text(x.name,140),category:x.category,lat:x.lat,lon:x.lon,address:rm216Text(x.address,500),description:rm216Text(x.description,700),why:rm216Text(x.why,500),website:rm216Url(x.website),access,opening,price:rm216Text(x.price,1500),priceSource:rm216Url(x.priceSource),membership,dog:['yes','no','unknown'].includes(x.dog)?x.dog:'unknown',dogSource:rm216Url(x.dogSource),duration:rm216Text(x.duration,1000),eventFrom:rm216Date(x.eventFrom),eventTo:rm216Date(x.eventTo),sources,origin,checked:false,photo:rm217Photo(x.photo),durationMinutes:Number.isInteger(x.durationMinutes)&&x.durationMinutes>0&&x.durationMinutes<=1440?x.durationMinutes:null,setting:['indoor','outdoor','mixed'].includes(x.setting)?x.setting:'unknown',booking:['available','unavailable','required','unknown'].includes(x.booking)?x.booking:'unknown',parking:rm216Text(x.parking,1500),parkingSource:rm216Url(x.parkingSource),accessibility:rm216Text(x.accessibility,1500),accessibilitySource:rm216Url(x.accessibilitySource),phone:rm216Text(x.phone,80),providerIds:Array.isArray(x.providerIds)?x.providerIds.filter(y=>typeof y==='string'&&y.length<=300).slice(0,12):[]};
 if(origin==='geoapify'){row.why='';row.checked=false;row.opening.status='unknown'}
 if(origin==='geoapify'&&!row.providerIds.includes(row.id))row.providerIds.push(row.id);return row
}
function rm216Import(raw){
 if(typeof raw!=='string'||raw.length>250000)throw Error('JSON maximaal 250.000 tekens.');
 let clean=raw.trim().replace(/^\uFEFF/,'').replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,'');
 let o,repaired=false;
 try{o=JSON.parse(clean)}catch(e){
   // Only repair typographic delimiters/escaped array brackets outside quoted text.
   const fixed=rm217Repair(clean);
   if(fixed!==clean)try{o=JSON.parse(fixed);repaired=true}catch{}
   if(!o){if(!clean.endsWith('}'))throw Error('JSON lijkt onvolledig. Gebruik het volledige JSON-bestand; vraag geen nieuw onderzoek.');const pos=String(e.message).match(/position\s+(\d+)/i);throw Error('Ongeldige JSON'+(pos?' rond teken '+pos[1]:'')+'. Gebruik het volledige JSON-bestand; controleer met name bronlijsten [ … ] en afsluitende tekst.')}
 }
 if(!o||!Array.isArray(o.places)||o.places.length>100)throw Error('JSON moet een places-array met maximaal 100 locaties bevatten.');
 const rows=[],warnings=[];
 for(let i=0;i<o.places.length;i++){
   const x=o.places[i],label=rm216Text(x?.name,140)||'Locatie '+(i+1);
   if(x?.sources!==undefined&&(!Array.isArray(x.sources)||x.sources.length>24||x.sources.some(y=>!y||!RM216_SOURCE.includes(y.kind)||!rm216Url(y.url)||typeof y.label!=='string'||y.label.length>240||(y.checkedOn&&!rm216Date(y.checkedOn)))))throw Error(label+': bronnen moeten een geldige lijst van maximaal 24 URL-bronnen zijn. Geen bron stilzwijgend verwijderd.');
   if(x?.opening?.windows!==undefined&&(!Array.isArray(x.opening.windows)||rm219Windows(x).length!==x.opening.windows.length))throw Error(label+': ongeldige openingstijden.');
   if(x?.openingHistory!==undefined)throw Error(label+': openingshistorie alleen intern beheerd.');const row=rm216Normalize(x);
   if(!row){warnings.push(label+': ongeldige naam, categorie of coördinaten');continue}
   const checks=[[x.name,140],[x.address,500],[x.description,700],[x.why,500],[x.price,1500],[x.duration,1000],[x.opening?.text,3000],[x.membership?.text,3000],[x.parking,1500],[x.accessibility,1500],[x.dogText,1500],[x.dogOffLeashText,1500],[x.priceShort,60],[x.membership?.card,120]];
   if(checks.some(([value,max])=>typeof value==='string'&&value.trim().length>max))(()=>{throw Error(label+': tekst overschrijdt de invoerlimiet; kort deze bewust in en importeer opnieuw.')})();
   if(x.photo&&!row.photo)warnings.push(label+': foto niet geladen (bron, licentie of URL ontbreekt)');
   if(!row.sources.length)warnings.push(label+': geen bronnen opgegeven');
   rows.push(row)
 }
 if(!rows.length&&o.places.length)throw Error('Geen geldige locaties met naam, categorie en coördinaten.');
 const center=rm216Coord(o.center?.lat,o.center?.lon)?{lat:o.center.lat,lon:o.center.lon,label:rm216Text(o.center.label,250),country:rm216Text(o.center.country,100)}:null;
 return {rows,center,queryId:rm216Text(o.queryId,100),rejected:o.places.length-rows.length,warnings,repaired}
}
function rm216Authoritative(x){return x.sources.some(s=>['official','heritage','tourism'].includes(s.kind)&&s.checkedOn)}
function rm216Evidence(x,url){return !!url&&x.sources.some(s=>s.url===url&&['official','heritage','tourism'].includes(s.kind)&&s.checkedOn)}
function rm216Same(a,b){
 if((a.category==='event')!==(b.category==='event'))return false;
 if(a.category!==b.category&&[a.category,b.category].some(k=>['walking','cycling'].includes(k)))return false;
 if(a.category==='event'&&b.category==='event'&&a.eventFrom&&b.eventFrom&&a.eventFrom!==b.eventFrom)return false;
 if(a.id===b.id||a.providerIds?.some(id=>b.providerIds?.includes(id)))return true;
 return rmNorm(a.name)===rmNorm(b.name)&&((a.address&&b.address&&rmNorm(a.address)===rmNorm(b.address))||rm216Dist(a,b)!==null&&rm216Dist(a,b)<.08)
}
function rm216Rank(rows,v,p=rm216Prefs()){
 const valid=rows.filter(x=>!rm217IsHidden(v,x)&&rm217ExtraFilter(v,x)&&x.access!=='private'&&(rm217Category(v,x.category))&&!(v.date&&x.opening.date===v.date&&x.opening.status==='closed'&&rm216Evidence(x,x.opening.source))&&!(v.date&&x.eventFrom&&v.date<x.eventFrom)&&!(v.date&&x.eventTo&&v.date>x.eventTo)&&!(v.dog&&x.dog==='no'&&rm216Evidence(x,x.dogSource))).map(x=>{
  const km=rm216Dist(v.center,x),auth=rm216Authoritative(x),dateOK=!!v.date&&x.opening.date===v.date&&x.opening.status==='open'&&rm216Evidence(x,x.opening.source),benefit=!!(x.price&&rm216Evidence(x,x.priceSource)||x.membership.status==='yes'&&x.membership.checkedOn&&rm216Evidence(x,x.membership.source));
  const verified=x.checked&&auth&&x.access==='public'&&x.booking!=='unavailable'&&!!x.why&&(!v.date||dateOK)&&(!v.dog||x.dog==='yes'&&rm216Evidence(x,x.dogSource));
  const score=(p.interests[x.category]==='high'?25:p.interests[x.category]==='off'?0:12.5)+(auth&&x.why?25:0)+(auth?20:0)+(dateOK?15:0)+(km===null?0:10*Math.max(0,1-km/v.radius))+(benefit?5:0);
  return {...x,km,verified,score,auth,dateOK,benefit}
 }).filter(x=>x.km===null||x.km<=v.radius).sort((a,b)=>Number(b.verified)-Number(a.verified)||b.score-a.score||a.name.localeCompare(b.name,'nl'));
 const unique=[];for(const x of valid)if(!unique.some(y=>rm216Same(x,y)))unique.push(x);
 // Do not pad the recommendation list: at most 20, and a separate limited candidate lane.
 const top=unique.filter(x=>x.verified).slice(0,20),candidates=unique.filter(x=>!x.verified&&x.origin!=='geoapify').slice(0,20-top.length);
 const geo=unique.filter(x=>!x.verified&&x.origin==='geoapify').slice(0,Math.min(10,20-top.length-candidates.length));
 return [...top,...candidates,...geo]
}
function rm216FromGeo(f){
 const p=f?.properties||{},raw=p.datasource?.raw||{},cats=Array.isArray(p.categories)?p.categories:[],has=s=>cats.some(k=>k===s||k.startsWith(s+'.'));
 if(!p.name||!p.place_id||['private','no'].includes(String(raw.access||p.access||'').toLowerCase())||has('tourism.sights.memorial')&&!raw.wikipedia&&!raw.wikidata)return null;
 if(/^(bench|bankje|information board|informatiebord|signpost|wegwijzer|private|unnamed|viewpoint|uitzichtpunt)$/i.test(p.name.trim()))return null;
 let category=has('entertainment.museum')||has('entertainment.culture')?'culture':has('leisure.park.garden')?'garden':has('leisure.park')?'nature':has('entertainment')?'activity':has('tourism.sights')?'heritage':has('tourism.attraction')?'scenery':'';
 if(!category)return null;
 return rm216Normalize({id:'geo:'+p.place_id,name:p.name,category,lat:p.lat??f.geometry?.coordinates?.[1],lon:p.lon??f.geometry?.coordinates?.[0],address:p.formatted,website:raw.website||p.website,opening:{text:raw.opening_hours||p.opening_hours},access:'unknown',sources:[{kind:'geoapify',label:'Geoapify / OpenStreetMap',url:'https://www.openstreetmap.org/',checkedOn:''}]},'geoapify')
}
function rm216Read(t){
 const v=rm216View(t);v.hidden=new Set(t.discoveryDismissed||[]);
 if(page!=='discover')return v;
 const el=k=>$('#rm216-'+k),placeField=el('place');
 if(placeField){
   const place=placeField.value.trim(),country=el('country')?.value.trim()||'';
   if(place!==v.place||country!==v.country){if(v.selected.size&&typeof window.confirm==='function'&&!window.confirm('Niet opgeslagen zoekselectie wissen en een andere plaats kiezen?')){placeField.value=v.place;el('country').value=v.country;return v}rm217ClearSearch(v);v.status='Bevestig de nieuwe plaats en zoek opnieuw.'}
   v.place=place;v.country=country;v.radius=Number(el('radius').value);v.date=el('date').value;v.dog=el('dog').checked;
   if(!v.date)v.openOnly=false;v.offLeashOnly=v.dog&&!!(el('offleash')?.checked??v.offLeashOnly);
 }
 return v
}
function rm216Api(path,params){const key=rm216KeyValue();if(!key)throw Error('Voeg eerst een Geoapify-sleutel toe bij Interesses & zoekbronnen.');const url=new URL('https://api.geoapify.com'+path);for(const [k,v] of Object.entries({...params,apiKey:key}))url.searchParams.set(k,String(v));return fetch(url,{cache:'no-store',credentials:'omit'}).then(r=>{if(!r.ok)throw Error('Geoapify antwoordde met HTTP '+r.status+'. Controleer sleutel, limiet en verbinding.');return r.json()})}
async function rm216Search(t,choose=false){
 const v=rm216Read(t);if(v.pending)return;if(!Number.isFinite(v.radius)||v.radius<1||v.radius>200){toast('Kies 1–200 km.');return}if(!v.place&&!v.center){toast('Vul eerst een plaats in.');return}if(navigator.onLine===false){toast('Offline. Kaartzoeken is niet beschikbaar.');return}if(!rm216KeyValue()){toast('Geen Geoapify-sleutel. Gebruik Uitgebreid ontdekken of stel een sleutel in.');return}
 const request=++rm216Request,still=()=>ready&&trip().id===t.id&&request===rm216Request;v.pending=true;v.status='Locaties zoeken…';render();
 try{
  if(!v.center&&!choose){const g=await rm216Api('/v1/geocode/search',{text:[v.place,v.country].filter(Boolean).join(', '),format:'json',limit:5});if(!still())return;v.choices=(g.results||[]).filter(x=>rm216Coord(x.lat,x.lon)).map(x=>({lat:x.lat,lon:x.lon,label:rm216Text(x.formatted,250),country:rm216Text(x.country,100)}));if(!v.choices.length)throw Error('Geen plaats gevonden.');v.status='Kies de juiste plaats.';return}
  if(!v.center)throw Error('Kies eerst een plaats.');
  const p=rm216Prefs(),groups=Object.entries(RM216_GROUPS).filter(([k,g])=>g[2]&&rm217Category(v,k));
  if(!groups.length)throw Error('Deze categorie vereist uitgebreid bronnenonderzoek; gebruik Uitgebreid ontdekken.');
  const cats=[...new Set(groups.flatMap(([k,g])=>g[2].split(',')))];
  // Query each focused category independently; don't let dense tourism POIs crowd out other groups.
  const all=await Promise.allSettled(cats.map(categories=>rm216Api('/v2/places',{categories,filter:'circle:'+v.center.lon+','+v.center.lat+','+Math.round(v.radius*1000),bias:'proximity:'+v.center.lon+','+v.center.lat,limit:30})));
  if(!still())return;const ok=all.filter(x=>x.status==='fulfilled');if(!ok.length)throw Error(all[0]?.reason?.message||'Zoeken niet gelukt.');
  const incoming=ok.flatMap(x=>(x.value.features||[]).map(rm216FromGeo).filter(Boolean));rm217Merge(v,v.ringMin!==undefined?incoming.filter(x=>rm219Ring(v,x)):incoming,'geoapify');v.searchedMax=Math.max(v.searchedMax||0,v.radius);v.mapOnline=false;v.status=incoming.length+' kaartkandidaten opgehaald; geen bewezen toplocaties.'+(ok.length<all.length?' Enkele categorieën konden niet worden opgehaald.':'')+' Gebruik Uitgebreid ontdekken voor brononderzoek.';
 }catch(e){if(still())v.status=rm216Text(e.message,300)||'Zoeken niet gelukt.'}
 finally{if(still()){v.pending=false;if(page==='discover')render()}}
}
function rm216SourceLines(x){return x.sources.map(s=>'<div class="rm216-source">'+rm215External(s.url,s.label,'link')+(s.checkedOn?'<small>Bron vermeld: '+esc(s.checkedOn)+'</small>':'')+'</div>').join('')}
function rm216Facts(x){return '<dl class="rm216-facts"><dt>Opening</dt><dd>'+esc(x.opening.text||'Niet vastgesteld')+(x.opening.date?' · '+esc(x.opening.date):'')+'</dd><dt>Kosten</dt><dd>'+esc(x.price||'Niet vastgesteld')+'</dd><dt>'+esc(x.membership.card||'Historic Houses')+'</dt><dd>'+esc(x.membership.text||(x.membership.status==='yes'?'Voordeel gemeld':x.membership.status==='no'?'Geen voordeel gemeld':'Niet vastgesteld'))+'</dd><dt>Honden</dt><dd>'+({yes:'Toegestaan volgens bron',no:'Niet toegestaan volgens bron',unknown:'Niet vastgesteld'}[x.dog])+'</dd>'+(x.duration?'<dt>Duur</dt><dd>'+esc(x.duration)+'</dd>':'')+(x.parking?'<dt>Parkeren</dt><dd>'+esc(x.parking)+'</dd>':'')+(x.accessibility?'<dt>Toegankelijkheid</dt><dd>'+esc(x.accessibility)+'</dd>':'')+(x.phone?'<dt>Telefoon</dt><dd>'+esc(x.phone)+'</dd>':'')+'</dl>'}
function rm216Detail(t,x){
 const v=rm216View(t),rank=rm216Rank(v.results,v).find(y=>y.id===x.id),existing=t.activities.find(a=>a.discovery&&rm216Same(a.discovery,x));
 openModal(x.name,'<div class="rm216-detail">'+rm217Image(x,v)+(x.photo&&!v.photos?btn('Foto tonen','rm217-photos-detail','rf-link','data-id="'+esc(x.id)+'"'):'')+btn(x.photo?'Foto wijzigen':'Foto toevoegen','rm217-photo-edit','rf-link','data-id="'+esc(x.id)+'"')+(x.description?'<p>'+esc(x.description)+'</p>':'')+(x.why?'<p><strong>Waarom bezoeken?</strong> '+esc(x.why)+'</p>':'')+'<p>'+esc(x.address||x.lat.toFixed(5)+', '+x.lon.toFixed(5))+'</p>'+rm216Facts(x)+rm217FactSummary(x,v.date)+'<details><summary>Bronnen & selectiegrond</summary>'+rm216SourceLines(x)+(rank?'<p>'+esc([rank.km===null?'Afstand onbekend':rank.km.toFixed(1)+' km hemelsbreed',rank.auth?'Bron vermeld':'Geen officiële bron gedocumenteerd',v.date?(rank.dateOK?'Open op datum volgens bron':'Bezoekdatum niet bevestigd'):'Geen bezoekdatum gekozen'].join(' · '))+'</p>':'')+'<p>Bronclaims uit import zijn niet automatisch geverifieerd.</p></details><div class="rm215-info-tools">'+(x.website?rm215External(x.website,'Website','link'):'')+rm215External('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(x.lat+','+x.lon),'Maps','pin')+'</div>'+(x.origin==='import'&&rm216Authoritative(x)?btn(x.checked?'Broncontrole intrekken':'Ik heb bronnen gecontroleerd','rm216-verify','rf-link','data-id="'+esc(x.id)+'"'):'')+'</div><div class="dialog-actions">'+btn('Gereed','close','subtle')+(existing?'<span>Al bewaard</span>':btn('Naar Inplanlijst','rm216-add-one','button','data-id="'+esc(x.id)+'"'))+'</div>')
}
function rm216Prompt(v,p){
 const cats=(v.categories?.length?v.categories:v.category!=='all'?[v.category]:Object.keys(RM216_GROUPS));
 const seed=v.results.filter(x=>x.origin==='geoapify').slice(0,10).map(x=>({name:x.name,category:x.category,lat:x.lat,lon:x.lon,website:x.website}));
 return 'Zoek maximaal 20 onderscheidende, werkelijk bezoekbare uitstapjes bij '+v.place+(v.country?', '+v.country:'')+' binnen '+v.radius+' km hemelsbreed. '+(v.center?'Bevestigd/gebruiker gekozen centrum '+v.center.lat+', '+v.center.lon+'. ':'Verifieer plaats, land en coördinaten. ')+(v.date?'Bezoekdatum '+v.date+'. ':'Geen bezoekdatum; meld onzekerheid. ')+'Interessegroepen: '+cats.map(k=>k+' ('+RM216_GROUPS[k][0]+')').join(', ')+'. '+(v.dog?'Honden moeten mee. ':'')+(v.timeLimit?'Bezoekduur maximaal '+v.timeLimit+' minuten. ':'')+(v.setting?'Voorkeur '+v.setting+'. ':'')+(v.openOnly?'Alleen onderbouwd open op gekozen datum. ':'')+(v.benefitOnly?'Alleen onderbouwd kaartvoordeel. ':'')+'Kaarten: '+p.cards+'. Raadpleeg officiële bezoekerssites, erfgoedorganisaties, toeristische organisaties, evenementenkalenders en wandelroutebronnen; aanvullend deze onbeoordeelde kaartkandidaten (geen bewijs van kwaliteit): '+JSON.stringify(seed)+'. Controleer elke belangrijke claim per bron; onbekend is onbekend. Geen fictieve plekken of foto’s. Lever één downloadbaar UTF-8 .json-bestand of uitsluitend een geldig JSON-codeblok met rechte dubbele aanhalingstekens, alle bronnen als arrays, geen tekst ervoor of erna. Schema: {"center":{"label":"plaats, regio, land","country":"land","lat":0,"lon":0},"places":[{"id":"...","name":"...","category":"'+RM220_INTERESTS.join('|')+'","lat":0,"lon":0,"address":"...","description":"kort","why":"onderscheidend en onderbouwd","website":"https://...","access":"public|private|unknown","opening":{"text":"...","status":"open|closed|unknown","date":"YYYY-MM-DD of leeg","source":"https://..."},"booking":"available|unavailable|required|unknown","price":"...","priceSource":"https://...","membership":{"card":"...","status":"yes|no|unknown","text":"voorwaarden","source":"https://...","checkedOn":"YYYY-MM-DD"},"dog":"yes|no|unknown","dogSource":"https://...","duration":"...","durationMinutes":null,"parking":"","parkingSource":"","accessibility":"","accessibilitySource":"","phone":"","setting":"indoor|outdoor|mixed|unknown","eventFrom":"","eventTo":"","photo":null,"sources":[{"kind":"official|heritage|tourism|editorial|other","label":"...","url":"https://...","checkedOn":"YYYY-MM-DD"}]}]}. Voor elke locatie/event zoek een echte representatieve foto met aantoonbare hergebruiklicentie (CC0, Public Domain, CC BY, CC BY-SA) of expliciete toestemming. Indien beschikbaar vervang photo:null door {"url":"rechtstreekse HTTPS-afbeelding","source":"fotopagina","credit":"maker / titel","license":"exacte licentie","checkedOn":"YYYY-MM-DD"}. Gebruik geen beschermde foto zonder toestemming of onjuiste foto; anders photo:null. Vermeld datum, kaartvoorwaarden, en ticketbeschikbaarheid afzonderlijk. Per claim exacte URL opgenomen in sources (max 24 per locatie). Liever minder werkelijk goede resultaten.';
}
function rm216ImportModal(t){
 const v=rm216Read(t),p=rm216Prefs();
 if(!v.place||!Number.isFinite(v.radius)||v.radius<1||v.radius>200){toast('Vul plaats en 1–200 km in.');return}
 const captured={place:v.place,country:v.country,center:v.center,request:rm216Request};
 openModal('Uitgebreid ontdekken',modalForm('<div class="full-row rm217-import"><p>Kopieer de opdracht naar ChatGPT. Geoapify-sleutel niet nodig. Als kaartkandidaten beschikbaar zijn, gaan die mee in de opdracht.</p><textarea id="rm216-prompt" readonly rows="2">'+esc(rm216Prompt(v,p))+'</textarea>'+btn('Kopieer opdracht','rm216-copy','rf-link','type="button"')+rm215External('https://chatgpt.com/','Open ChatGPT','link')+'<label for="rm217-json-file">JSON- of tekstbestand</label><input id="rm217-json-file" name="file" type="file" accept=".json,.txt,application/json,text/plain"><label for="rm216-import">Of plak het resultaat</label><textarea name="json" id="rm216-import" rows="4" placeholder="Plak JSON hier"></textarea></div>','Voorbeeld bekijken'),async fd=>{
 try{
   const file=fd.get('file'),pasted=String(fd.get('json')||'');
   if(file?.size&&pasted.trim())throw Error('Kies één bestand óf plak de tekst.');
   if(file?.size>250000)throw Error('Bestand maximaal 250 kB.');
   const parsed=rm216Import(file?.size?await file.text():pasted);
   if(!ready||trip()!==t||page!=='discover'||$('#overlay').hidden||v.place!==captured.place||v.country!==captured.country||rm216Request!==captured.request)return;
   if(!v.center&&!parsed.center)throw Error('Centrumcoördinaten ontbreken; kies eerst een zoekcentrum.');
   if(v.center&&parsed.center&&rm216Dist(v.center,parsed.center)>1)throw Error('Onderzoekscentrum wijkt meer dan 1 km af van gekozen locatie.');
   const center=v.center||parsed.center, distancePass=parsed.rows.filter(x=>rm216Dist(center,x)<=v.radius).length;
   openModal('Import controleren',modalForm('<div class="full-row rm217-preview"><p><strong>'+esc(center.label||v.place)+'</strong><br>'+esc(center.lat.toFixed(5)+', '+center.lon.toFixed(5))+' · '+v.radius+' km</p><p>'+parsed.rows.length+' geldige locaties · '+distancePass+' binnen straal · '+parsed.rows.reduce((n,x)=>n+x.sources.length,0)+' bronvermeldingen · '+parsed.rows.filter(x=>x.photo).length+' fotoverwijzingen.</p>'+(parsed.rows.some(x=>x.photo)?'<label class="rm217-check"><input type="checkbox" name="loadPhotos" checked> Foto’s van externe bronnen laden (bron en licentie niet automatisch geverifieerd).</label>':'')+(parsed.repaired?'<p class="warning-box">Typografische JSON-delimiters gecorrigeerd; controleer de inhoud.</p>':'')+(parsed.rejected?'<p class="warning-box">'+parsed.rejected+' locatie(s) geweigerd.</p>':'')+(parsed.warnings.length?'<details><summary>'+parsed.warnings.length+' opmerkingen bekijken</summary>'+parsed.warnings.map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>':'')+(v.country?'<p>Ingevoerde land: '+esc(v.country)+'.</p>':'')+'<p>Bronclaims en locatie zijn niet automatisch extern geverifieerd. Controleer plaats en land; bestaande kaartkandidaten blijven behouden; overeenkomstige zoekkandidaten worden bijgewerkt. Opgeslagen activiteiten blijven ongewijzigd.</p><label class="rm217-check"><input name="confirm" type="checkbox" required> Dit is het bedoelde zoekcentrum.</label></div>','Resultaten toevoegen'),confirm=>{
     if(!confirm.get('confirm')||!ready||trip()!==t||v.place!==captured.place||v.country!==captured.country||rm216Request!==captured.request)return;
     v.center=center;if(parsed.rows.some(x=>x.photo))v.photos=!!confirm.get('loadPhotos');rm217Merge(v,parsed.rows,'import');v.rejected=parsed.rejected;v.status=parsed.rows.length+' locaties geïmporteerd; '+distancePass+' binnen zoekstraal. Broncontrole blijft nodig.';closeModal();render()
   })
 }catch(e){toast(e.message)}
 })
}
function rm216Map(rows,v,action='rm216-detail',offerOnline=true){
 const coords=rows.filter(r=>rm216Coord(r.lat,r.lon));if(!coords.length)return '<p>Geen coördinaten voor de kaart.</p>';
 const proj=(lat,lon)=>[(lon+180)/360,(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2],base=(v.center?.lon??coords[0].lon),unwrap=lon=>base+((lon-base+540)%360)-180;
 const pts=coords.map(x=>({x,p:proj(x.lat,unwrap(x.lon))}));const xs=pts.map(x=>x.p[0]),ys=pts.map(x=>x.p[1]);
 const cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2,span=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys),.0001),z=Math.max(0,Math.min(15,Math.floor(Math.log2(1.4/span)))),n=2**z,left=cx*n-1,top=cy*n-1,tiles=[];
 const key=rm216KeyValue();
 if(v.mapOnline)for(let yy=Math.floor(top);yy<Math.ceil(top+2);yy++)for(let xx=Math.floor(left);xx<Math.ceil(left+2);xx++){if(yy<0||yy>=n)continue;const x=(xx%n+n)%n,u=key?'https://maps.geoapify.com/v1/tile/osm-bright/'+z+'/'+x+'/'+yy+'.png?apiKey='+encodeURIComponent(key):'https://tile.openstreetmap.org/'+z+'/'+x+'/'+yy+'.png';tiles.push('<img class="rm216-tile" alt="" referrerpolicy="strict-origin-when-cross-origin" src="'+esc(u)+'" style="left:'+((xx-left)*50)+'%;top:'+((yy-top)*50)+'%">')}
 return '<div class="rm216-map" aria-label="Locatieoverzicht">'+tiles.join('')+pts.map(({x,p},i)=>btn(String(i+1),action,'rm216-pin '+esc(x.category)+' '+(v.selected.has(x.id)?'chosen':''),'data-id="'+esc(x.id)+'" style="left:'+((p[0]*n-left)*50)+'%;top:'+((p[1]*n-top)*50)+'%" aria-label="'+esc(x.name)+'"')).join('')+'</div><small>'+(v.mapOnline?(key?'Geoapify · © OpenMapTiles · ':'')+'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap-bijdragers</a>. Ontbrekende tegels: alleen relatieve posities.':'Schematische locaties, geen achtergrondkaart. Alleen onderlinge posities.')+'</small>'+(!v.mapOnline&&offerOnline&&navigator.onLine!==false?btn('Laad kaartachtergrond','rm216-map-online','rf-link'):'')+'<div class="rm216-map-legend">'+coords.map((x,i)=>btn((i+1)+'. '+x.name,action,'rf-link','data-id="'+esc(x.id)+'"')).join('')+'</div>'
}
function rm216Nav(t,which){
 return '<nav class="rm216-subnav rm219-process" aria-label="Proces voor uitstapjes">'+[['discover','Ontdekken'],['inplan','Inplanlijst'],['dossier','Programma']].map(([k,l],i)=>'<button class="rm216-tab '+(which===k?'active':'')+'" data-action="'+k+'" aria-current="'+(which===k?'step':'false')+'"'+(k==='inplan'?' aria-label="Inplanlijst: '+rm219QueueRows(t).length+' ideeën"':'')+'><span class="rm219-step-number">'+(i+1)+'</span><span>'+l+'</span></button>').join('')+'</nav>'
}
function rm216Card(t,x,v){
 const existing=t.activities.find(a=>a.discovery&&rm216Same(a.discovery,x));
 return '<article class="rm216-card rm217-result">'+rm217Image(x,v)+'<div class="rm217-resultbody"><button class="rm216-cardbody" data-action="rm216-detail" data-id="'+esc(x.id)+'"><strong>'+esc(x.name)+'</strong><span class="rm217-category"><span class="rm216-icon '+x.category+'">'+icon(RM216_GROUPS[x.category][1])+'</span>'+esc(RM216_GROUPS[x.category][0])+(x.km!==null?' · '+x.km.toFixed(1).replace('.',',')+' km':'')+'</span>'+(x.why?'<p>'+esc(x.why)+'</p>':x.description?'<p>'+esc(x.description)+'</p>':'')+'</button>'+rm217FactSummary(x,v.date)+'<small class="'+(x.verified?'rm216-confirmed':'')+'">'+(x.verified?'Door jou gecontroleerd':x.origin==='geoapify'?'Kaartkandidaat':'Bronnen nog controleren')+'</small><div class="rm217-cardactions">'+btn(existing?(existing.discoveryPreference==='maybe'?'Alternatief ✓':'Bewaard ✓'):v.selected.has(x.id)?'Geselecteerd ✓':'+ Selecteer','rm216-select','rm217-pick '+(v.selected.has(x.id)||existing?'chosen':''),'data-id="'+esc(x.id)+'" '+(existing?'disabled':'')+' aria-pressed="'+v.selected.has(x.id)+'"')+(!existing?btn('Misschien','rm217-maybe','rf-link','data-id="'+esc(x.id)+'"'):'')+(!existing?btn('Verberg','rm217-hide','rf-link','data-id="'+esc(x.id)+'" aria-label="Niet interessant: '+esc(x.name)+'"'):'')+'</div></div></article>'
}
function rm216Discover(t){
 const v=rm216View(t);v.hidden=new Set(t.discoveryDismissed||[]);
 const rows=rm216Rank(v.results,v),top=rows.filter(x=>x.verified),others=rows.filter(x=>!x.verified);
 return rfHeader('Ontdekken','Vind uitstapjes rond je zoeklocatie.',btn('Interesses & bronnen','discoverprefs','rf-link'))+rm216Nav(t,'discover')+
 (navigator.onLine===false?'<p class="rm217-note">Offline · eerder bewaarde locaties en Reisprogramma blijven beschikbaar. Zoeken en externe foto’s vereisen internet.</p>':'')+
 '<section class="rm216-search"><div class="rm217-location"><label>Plaats<input id="rm216-place" value="'+esc(v.place)+'" placeholder="Plaats of regio"></label><label>Land<input id="rm216-country" value="'+esc(v.country)+'" placeholder="Land"></label><label>Km<input id="rm216-radius" type="number" min="1" max="200" step="1" value="'+esc(v.radius)+'"></label></div><div class="rm217-date"><label>Datum<input id="rm216-date" type="date" value="'+esc(v.date)+'"></label>'+btn('Wis','rm217-clear-date','rf-link','aria-label="Wis zoekdatum"')+btn('Huidige locatie','rm216-gps','rf-link')+'</div><h3>Interesses</h3><div class="rm217-interests">'+btn('Alle','rm217-category','rm217-interest all '+(!v.categories.length?'chosen':''),'data-value="all" aria-pressed="'+(!v.categories.length)+'"')+Object.entries(RM216_GROUPS).map(([k,g])=>'<button class="rm217-interest '+k+(v.categories.includes(k)?' chosen':'')+'" data-action="rm217-category" data-value="'+k+'" aria-pressed="'+v.categories.includes(k)+'">'+icon(g[1])+'<span>'+esc(g[0])+'</span>'+(v.categories.includes(k)?'<span aria-hidden="true">✓</span>':'')+'</button>').join('')+'</div><details class="rm217-options" '+(v.timeLimit||v.setting||v.openOnly||v.benefitOnly?'open':'')+'><summary>Extra voorkeuren</summary><div class="rm217-extra"><label>Beschikbare tijd<select id="rm217-time">'+[['','Onbeperkt'],['120','1–2 uur'],['240','Halve dag'],['480','Hele dag']].map(([k,l])=>'<option value="'+k+'" '+(v.timeLimit===k?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label>Binnen / buiten<select id="rm217-setting">'+[['','Alle'],['indoor','Binnen'],['outdoor','Buiten']].map(([k,l])=>'<option value="'+k+'" '+(v.setting===k?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label class="rm217-check"><input id="rm217-open" type="checkbox" '+(v.openOnly?'checked':'')+(!v.date?' disabled':'')+'> Open op datum</label><label class="rm217-check"><input id="rm217-benefit" type="checkbox" '+(v.benefitOnly?'checked':'')+'> Kaartvoordeel</label></div></details><label class="rm217-check"><input type="checkbox" id="rm216-dog" '+(v.dog?'checked':'')+'> Honden mee</label><div class="rm217-searchactions">'+btn(v.pending?'Zoeken…':'Zoek kaartlocaties','rm216-search','subtle',v.pending?'disabled':'')+btn('Uitgebreid ontdekken','rm216-research','button')+'</div>'+(!rm216KeyValue()?'<p class="rm217-note">Kaartzoeken vereist een Geoapify-sleutel. Uitgebreid ontdekken werkt zonder sleutel. '+btn('Sleutel instellen','rm217-geo-settings','rf-link')+'</p>':'')+(v.choices.length?'<div class="rm216-geocodes"><strong>Kies plaats en land</strong>'+v.choices.map((x,i)=>btn(x.label,'rm216-center','rf-link','data-index="'+i+'"')).join('')+'</div>':'')+(v.center?'<small>Zoekcentrum: '+esc(v.center.label||v.place)+(v.center.country?' · '+esc(v.center.country):'')+'</small>':'')+(v.status?'<p class="rm216-status" role="status">'+esc(v.status)+'</p>':'')+'</section>'+
 '<div class="rm216-resulthead"><h2>'+rows.length+' '+(rows.length===1?'locatie':'locaties')+'</h2><div class="rm216-toggle">'+btn('Lijst','rm216-view','rm216-tab '+(v.view==='list'?'active':''),'data-value="list"')+btn('Kaart','rm216-view','rm216-tab '+(v.view==='map'?'active':''),'data-value="map"')+'</div></div>'+
 (v.results.length?'<div class="rm217-resulttools">'+btn(v.photos?'Foto’s uit':'Foto’s tonen','rm217-photos','rf-link')+btn('Nieuwe zoeklijst','rm217-new-search','rf-link')+(v.hidden.size?btn('Verborgen herstellen ('+v.hidden.size+')','rm217-unhide','rf-link'):'')+'</div><p class="rm217-note">'+v.results.length+' kandidaten uit '+esc(v.source||'onderzoek')+'; '+rows.filter(x=>rm217Photo(x.photo)).length+' met fotoverwijzing; '+rows.length+' getoond na filters, dubbelingen en limiet. Geen garantie dat alle locaties zijn gevonden.'+(v.mergeOmitted?' '+v.mergeOmitted+' extra bronverwijzingen niet samengevoegd vanwege de limiet; oorspronkelijke onderzoeksbronnen behouden.':'')+(v.photos?' Foto’s worden bij de bron geladen.':'')+'</p>':'')+
 (rows.length?(v.view==='map'?rm216Map(rows,v):'')+(top.length?'<h3>Onderbouwde aanbevelingen</h3>'+top.map(x=>rm216Card(t,x,v)).join(''):'')+(others.length?'<h3>Nog controleren</h3>'+others.map(x=>rm216Card(t,x,v)).join(''):''):'<p class="rm216-empty">'+(v.pending?'Zoeken…':v.results.length?'Geen kandidaten voldoen aan de huidige filters. Pas ze aan of doe nieuw onderzoek.':v.status?'Geen resultaten beschikbaar. Bekijk de status bij het zoekformulier.':'Kies een zoekmethode.')+'</p>')+
 (v.source.includes('geoapify')?'<p class="small">Kaartdata: '+rm215External('https://www.geoapify.com/','Geoapify','link')+' · '+rm215External('https://www.openstreetmap.org/copyright','© OpenStreetMap-bijdragers','link')+'</p>':'')+
 (rows.some(x=>v.selected.has(x.id))?'<div class="rm216-selection">'+btn('Naar Inplanlijst · '+rows.filter(x=>v.selected.has(x.id)).length,'rm216-add','button')+btn('Wis selectie','rm216-clear','rf-link')+'</div>':'')
}
function rm216Add(t,rows,preference='yes'){
 let n=0;for(const x of rows){if(t.activities.some(a=>a.discovery&&rm216Same(a.discovery,x)))continue;const d=rm216Normalize(x,x.origin);if(!d)continue;d.checked=!!x.checked;t.activities.push({id:uid(),title:d.name,type:d.category==='food'?'Restaurant':d.category==='event'?'Evenement':['activity','walking','cycling'].includes(d.category)?'Activiteit':'Bezienswaardigheid',date:'',time:'',endTime:'',timeMode:'flex',status:'Voorlopig',address:d.address||d.lat+','+d.lon,website:d.website,mapsLink:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(d.lat+','+d.lon),info:d.description,directPhone:d.phone||'',discovery:d,discoveryPreference:preference});n++}return n
}
function rm216Queue(t){
 const v=rm216View(t),all=t.activities.filter(x=>!x.date);
 const rows=all.filter(x=>v.queueFilter==='all'||(x.discoveryPreference==='maybe'?'maybe':'yes')===v.queueFilter).sort((a,b)=>{
   if(v.queueSort==='category')return (a.discovery?.category||a.type||'').localeCompare(b.discovery?.category||b.type||'')||a.title.localeCompare(b.title);
   if(v.queueSort==='duration')return (a.discovery?.durationMinutes??Infinity)-(b.discovery?.durationMinutes??Infinity)||a.title.localeCompare(b.title);
   if(v.queueSort==='distance'&&v.center)return (rm216Dist(v.center,a.discovery)??Infinity)-(rm216Dist(v.center,b.discovery)??Infinity)||a.title.localeCompare(b.title);
   return a.title.localeCompare(b.title,'nl')
 });
 for(const id of v.queue)if(!all.some(x=>x.id===id))v.queue.delete(id);
 const pins=rows.filter(x=>x.discovery).map(x=>({...x.discovery,id:x.id,name:x.title}));
 return rfHeader('Inplanlijst','Bewaar ideeën en plan ze later in.',btn('+ Locatie of link','rm217-link','rf-link')+btn('+ Idee','add-activity','rf-link'))+rm216Nav(t,'inplan')+'<div class="rm216-resulthead"><h2>'+all.length+' ideeën</h2><div class="rm216-toggle">'+btn('Lijst','rm217-queue-view','rm216-tab '+(v.queueView==='list'?'active':''),'data-value="list"')+btn('Kaart','rm217-queue-view','rm216-tab '+(v.queueView==='map'?'active':''),'data-value="map"')+'</div></div><div class="rm217-resulttools">'+[['all','Alle'],['yes','Wil bezoeken'],['maybe','Misschien']].map(([k,l])=>btn(l,'rm217-queue-filter','rm217-inline '+(v.queueFilter===k?'active':''),'data-value="'+k+'"')).join('')+'</div><div class="rm217-resulttools"><span>Sorteer:</span>'+[['name','Naam'],['category','Groep'],['duration','Duur'],...(v.center?[['distance','Afstand']]:[])].map(([k,l])=>btn(l,'rm217-queue-sort','rm217-inline '+(v.queueSort===k?'active':''),'data-value="'+k+'"')).join('')+btn(v.photos?'Foto’s uit':'Foto’s tonen','rm217-photos','rf-link')+btn(rows.length&&rows.every(a=>v.queue.has(a.id))?'Deselecteer getoonde':'Selecteer getoonde','rm217-queue-all','rf-link')+'</div>'+(v.queueView==='map'?(pins.length?rm216Map(pins,{...v,selected:v.queue},'rm217-activity-map'):'<p>Geen bekende coördinaten in deze selectie.</p>'):'')+
 rows.map(x=>'<article class="rm216-card rm217-result">'+(x.discovery?rm217Image(x.discovery,v):x.discoveryPhoto?rm217Image({name:x.title,photo:x.discoveryPhoto,category:'scenery'},v):'<div class="rm217-photo-placeholder">Geen foto beschikbaar</div>')+'<div class="rm217-resultbody"><button class="rm216-cardbody" data-action="rm215-event-detail" data-link="activity:'+esc(x.id)+'"><strong>'+esc(x.title)+'</strong><span>'+esc(x.address||x.type||'')+'</span>'+(x.previousPlan?.date?'<small>Eerder: '+esc(formatDate(x.previousPlan.date))+'</small>':'')+'</button>'+(x.discovery?rm217FactSummary(x.discovery,''):'')+'<div class="rm217-cardactions">'+btn(v.queue.has(x.id)?'Geselecteerd ✓':'Selecteer','rm216-queue-pick','rm217-pick '+(v.queue.has(x.id)?'chosen':''),'data-id="'+esc(x.id)+'" aria-pressed="'+v.queue.has(x.id)+'"')+btn(x.discoveryPreference==='maybe'?'Misschien':'Wil bezoeken','rm217-queue-review','rf-link','data-id="'+esc(x.id)+'"')+'</div></div></article>').join('')+(!rows.length?'<p class="rm216-empty">Geen ideeën in deze selectie.</p>':'')+(v.queue.size?'<div class="rm216-selection">'+btn('Inplannen · '+v.queue.size,'rm216-plan','button')+btn('Verwijder','rm216-delete-batch','rf-link')+'</div>':'')
}
function rm216Plan(t,ids,date){if(!rm216Date(date)||t.start&&date<t.start||t.end&&date>t.end)return 0;let n=0;for(const x of t.activities.filter(x=>ids.includes(x.id)&&!x.date&&x.discoveryStage!=='discarded')){rm215InvalidateChanged(t,'activity',x,{...x,date});x.date=date;x.time='';x.endTime='';x.timeMode='flex';n++}return n}
function rm216PlanModal(t,ids){
 if(!ids.length)return;
 const finish=date=>{const n=rm216Plan(t,ids,date);if(!n){toast('Kies een geldige reisdag.');return}rm216View(t).queue.clear();change();closeModal();render();toast(n+' ingepland')};
 openModal('Inplannen · '+ids.length,modalForm(modalField('date','Reisdag',selectedDay(t)||t.start||'','date','required '+(t.start?'min="'+esc(t.start)+'" ':'')+(t.end?'max="'+esc(t.end)+'"':''))+'<p class="small full-row">Flexibel, zonder automatisch tijdstip. Controle per gekozen dag volgt.</p>','Controleer dag'),fd=>{
   const date=String(fd.get('date')||'');
   if(!rm216Date(date)||t.start&&date<t.start||t.end&&date>t.end){toast('Kies een geldige reisdag.');return}
   const checks=t.activities.filter(a=>ids.includes(a.id)&&!a.date).map(a=>({name:a.title,issues:rm217PlanIssues(a,date)})).filter(x=>x.issues.length);
   if(!checks.length){finish(date);return}
   openModal('Controle '+formatDate(date),modalForm('<div class="full-row">'+checks.map(x=>'<p><strong>'+esc(x.name)+'</strong><br>'+esc(x.issues.join(' · '))+'</p>').join('')+'<label class="rm217-check"><input type="checkbox" name="confirm" required> Ik plan bewust voorlopig in.</label></div>','Toch inplannen'),confirm=>{if(confirm.get('confirm'))finish(date)})
 })
}
function rm216Unplan(t,x){if(!x?.date)return false;x.previousPlan={date:x.date,time:x.time||'',endTime:x.endTime||'',timeMode:x.timeMode||''};rm215InvalidateChanged(t,'activity',x,{...x,date:''});x.date='';x.time='';x.endTime='';x.timeMode='flex';return true}
function rm216Remove(t,ids){const keys=ids.map(id=>'activity:'+id);for(const x of t.activities.filter(a=>ids.includes(a.id)))for(const r of t.routeSegments)if([r.fromEvent,r.toEvent].some(id=>id?.startsWith('activity:'+x.id+':')))r.needsReview=true;
 for(const d of t.docs){const all=docLinkKeys(d);if(all.some(k=>keys.includes(k)))setDocLinks(t,d,all.filter(k=>!keys.includes(k)))}
 for(const n of t.notes)if(keys.includes(n.link))n.link='trip';
 t.activities=t.activities.filter(x=>!ids.includes(x.id));rm216View(t).queue.clear()
}
function rm216ConfirmRemove(t,ids){openModal('Uit reis verwijderen?','<p>'+ids.length+' activiteit(en) worden verwijderd. Bijlagen en notities blijven behouden als reisinformatie. Externe reserveringen worden niet geannuleerd.</p><div class="dialog-actions">'+btn('Annuleren','close','subtle')+btn('Verwijderen','rm216-confirm-delete','danger','data-ids="'+esc(JSON.stringify(ids))+'"')+'</div>')}
function rm216PrefsPage(t){const p=rm216Prefs();return rfHeader('Interesses & zoekbronnen','Deze instellingen gelden voor alle reizen.',btn('Beheer','manage','rf-link'))+'<section class="rm216-search"><h2>Interesseprofiel</h2><p>Hoog, normaal en uit beïnvloeden de rangschikking; de actieve zoekselectie bepaalt welke groepen je ziet.</p><form id="rm216-prefs-form">'+RM220_INTERESTS.map(k=>[k,RM216_GROUPS[k]]).map(([k,g])=>'<label class="rm216-pref"><span>'+esc(g[0])+'</span><select name="'+k+'">'+[['high','Hoog'],['normal','Normaal'],['off','Uit']].map(([v,l])=>'<option value="'+v+'" '+(p.interests[k]===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label>').join('')+'<label>Lidmaatschappen / kaarten<input name="cards" value="'+esc(p.cards)+'" maxlength="200"></label><label class="rm217-check"><input type="checkbox" name="photos" '+(p.photos?'checked':'')+'> Foto’s standaard laden van externe fotobronnen</label><h2>Geoapify</h2><p class="small">Maak bij MyProjects een project en browser-API-sleutel aan. Beperk de sleutel bij Geoapify tot het domein van je Reismanager. Plak de sleutel hier, bewaar en test. Alleen bij een bewuste zoekactie of laden van de kaartachtergrond wordt Geoapify benaderd. Een browserkey is zichtbaar in netwerkverkeer; geen geheime serversleutel invoeren.</p><label>Sleutel '+(rm216KeyValue()?'(ingesteld)':'(niet ingesteld)')+'<input name="geoKey" type="password" autocomplete="off" maxlength="250" placeholder="Nieuwe sleutel"></label><label class="rm216-searchline"><input type="checkbox" name="persist" '+(p.geoKey?'checked':'')+'> Bewaar sleutel in versleutelde reiskluis (alle apparaten)</label><div class="rm216-searchline">'+btn('Sleutel wissen','rm216-key-clear','rf-link','type="button"')+btn('Test bewaarde sleutel','rm217-key-test','rf-link','type="button"')+'<button class="button" type="submit">Bewaren</button></div></form><details><summary>Hoe wordt kwaliteit beoordeeld?</summary><p>Interesse 25%, bijzonderheid 25%, betrouwbaarheid 20%, bezoekdatum 15%, afstand 10%, prijs/kaartvoordeel 5%. Ontbrekende onderbouwing krijgt geen bewijs-punten. Alleen handmatig bevestigde broncontrole met passende, openbare toegang en bij gekozen datum bevestigd open kan onderbouwd heten. Maximaal 20 resultaten, maximaal 10 ongecontroleerde kaartkandidaten van Geoapify.</p></details><p>'+rm215External('https://myprojects.geoapify.com/','Geoapify-sleutel aanvragen','link')+' '+rm215External('https://www.historichouses.org/','Historic Houses','link')+'</p></section>'}
function rm216Action(a,b,t){const v=rm216View(t),id=b.dataset.id,x=v.results.find(x=>x.id===id),act=t.activities.find(x=>x.id===id);switch(a){
case 'rm216-search':rm216Search(t);break;
case 'rm216-center':{const c=v.choices[Number(b.dataset.index)];if(c){v.center=c;v.choices=[];rm216Search(t,true)}break}
case 'rm216-gps':{rm216Read(t);if(v.selected.size&&typeof window.confirm==='function'&&!window.confirm('Niet opgeslagen zoekselectie wissen en vanaf huidige locatie zoeken?'))break;if(!navigator.geolocation){toast('Locatie niet beschikbaar. Vul een plaats in.');break}const request=++rm216Request;navigator.geolocation.getCurrentPosition(p=>{if(!ready||trip()!==t||request!==rm216Request)return;rm217ClearSearch(v);v.center={lat:p.coords.latitude,lon:p.coords.longitude,label:'Huidige locatie'};v.place='Huidige locatie';v.country='';v.choices=[];v.status='Locatie bepaald. Kies een zoekmethode.';render()},()=>toast('Locatie niet beschikbaar. Vul een plaats in.'),{timeout:12000});break}
case 'rm216-research':rm216ImportModal(t);break;
case 'rm216-copy':{const e=$('#rm216-prompt'),select=()=>{const d=e.closest?.('details');if(d)d.open=true;e.focus?.();e.select();toast('Selecteer en kopieer de tekst.')};if(navigator.clipboard?.writeText)navigator.clipboard.writeText(e.value).then(()=>toast('Zoekopdracht gekopieerd'),select);else select();break}
case 'rm216-detail':if(x)rm216Detail(t,x);break;
case 'rm216-verify':if(x&&x.origin==='import'&&rm216Authoritative(x)){x.checked=!x.checked;closeModal();render();rm216Detail(t,x)}break;
case 'rm216-view':rm216Read(t);v.view=b.dataset.value==='map'?'map':'list';render();break;
case 'rm216-map-online':v.mapOnline=true;render();break;
case 'rm216-select':if(x){rm216Read(t);if(!rm216Rank(v.results,v).some(z=>z.id===id))break;v.selected.has(id)?v.selected.delete(id):v.selected.add(id);render()}break;
case 'rm216-clear':v.selected.clear();render();break;
case 'rm217-clear-date':rm216Read(t);v.date='';v.openOnly=false;render();break;
case 'rm217-category':{rm216Read(t);const k=b.dataset.value;v.categories=k==='all'?[]:v.categories.includes(k)?v.categories.filter(z=>z!==k):[...v.categories,k];v.category='all';v.selected=new Set([...v.selected].filter(id=>rm216Rank(v.results,v).some(r=>r.id===id)));render();break}
case 'rm217-photos':v.photos=!v.photos;render();break;
case 'rm217-photos-detail':if(x){v.photos=true;rm216Detail(t,x)}break;
case 'rm217-photo-edit':if(x)rm217PhotoModal(t,x,null);break;
case 'rm217-photo-clear':if(act){if(act.discovery)act.discovery.photo=null;else delete act.discoveryPhoto;change();rm215EventDetail(t,'activity:'+act.id)}else if(x){x.photo=null;rm216Detail(t,x)}break;
case 'rm217-saved-photos':if(act){v.photos=true;rm215EventDetail(t,'activity:'+act.id)}break;
case 'rm217-saved-photo':if(act)rm217PhotoModal(t,act.discovery||{name:act.title,photo:act.discoveryPhoto},act);break;
case 'rm217-hide':if(x){t.discoveryDismissed=[...new Set([...(t.discoveryDismissed||[]),rm217Identity(x)])].slice(-1000);v.hidden=new Set(t.discoveryDismissed);v.selected.delete(id);change();closeModal();render();toast('Verborgen voor deze reis')}break;
case 'rm217-unhide':t.discoveryDismissed=[];v.hidden=new Set();change();render();break;
case 'rm217-maybe':if(x){const n=rm216Add(t,[x],'maybe');if(n){change();closeModal();render();toast('Bewaard als alternatief')}}break;
case 'rm217-queue-all':{const visible=t.activities.filter(a=>!a.date&&(v.queueFilter==='all'||(a.discoveryPreference==='maybe'?'maybe':'yes')===v.queueFilter));const all=visible.every(a=>v.queue.has(a.id));for(const a of visible)if(all)v.queue.delete(a.id);else v.queue.add(a.id);render();break}
case 'rm217-queue-review':if(act&&!act.date){act.discoveryPreference=act.discoveryPreference==='maybe'?'yes':'maybe';change();render()}break;
case 'rm217-queue-view':v.queueView=b.dataset.value;render();break;
case 'rm217-queue-sort':v.queueSort=b.dataset.value;render();break;
case 'rm217-queue-filter':v.queueFilter=b.dataset.value;render();break;
case 'rm217-activity-map':if(act)rm215EventDetail(t,'activity:'+act.id);break;
case 'rm217-day-map':rm217DayMap(t,b.dataset.date);break;
case 'rm217-day-map-online':if(navigator.onLine!==false){v.mapOnline=true;rm217DayMap(t,b.dataset.date)}break;
case 'rm217-link':rm217Link(t);break;
case 'rm217-new-search':openModal('Nieuwe zoeklijst?', '<p>Niet opgeslagen zoekresultaten en selectie worden gewist. Je Inplanlijst blijft behouden.</p><div class="dialog-actions">'+btn('Annuleren','close','subtle')+btn('Nieuwe lijst','rm217-confirm-clear','button')+'</div>');break;
case 'rm217-confirm-clear':rm217ClearSearch(v);closeModal();render();break;
case 'rm217-geo-settings':showPage('discoverprefs');break;
case 'rm217-key-test':{if(!rm216KeyValue()){toast('Bewaar eerst de sleutel.');break}const thisTrip=t;rm216Api('/v1/geocode/search',{text:'London, United Kingdom',format:'json',limit:1}).then(g=>{if(ready&&trip()===thisTrip)toast(g.results?.length?'Geoapify-verbinding gelukt':'Geoapify antwoordde zonder locatie')},e=>{if(ready&&trip()===thisTrip)toast(e.message||'Verbinding niet gelukt')});break}
case 'rm216-add':case 'rm216-add-one':{rm216Read(t);const rows=rm216Rank(v.results,v).filter(x=>a==='rm216-add-one'?x.id===id:v.selected.has(x.id));const n=rm216Add(t,rows);v.selected.clear();if(n){change();closeModal();render();toast(n+' naar Inplanlijst')}else toast('Geen nieuwe locaties geselecteerd.');break}
case 'rm216-queue-pick':if(act&&!act.date){v.queue.has(id)?v.queue.delete(id):v.queue.add(id);render()}break;
case 'rm216-queue-all':{const rows=t.activities.filter(x=>!x.date);v.queue=v.queue.size===rows.length?new Set():new Set(rows.map(x=>x.id));render();break}
case 'rm216-plan':rm216PlanModal(t,[...v.queue]);break;
case 'rm216-plan-one':if(act&&!act.date)rm216PlanModal(t,[id]);break;
case 'rm216-unplan':if(act?.date)openModal('Terug naar Inplanlijst?','<p>Datum en tijd worden vrijgegeven; eerdere datum, boeking, bijlagen en notities blijven bewaard. Controleer eventuele reservering.</p><div class="dialog-actions">'+btn('Annuleren','close','subtle')+btn('Terugzetten','rm216-confirm-unplan','button','data-id="'+esc(id)+'"')+'</div>');break;
case 'rm216-confirm-unplan':if(rm216Unplan(t,act)){change();closeModal();render();toast('Terug in Inplanlijst')}break;
case 'rm216-delete-batch':rm216ConfirmRemove(t,[...v.queue]);break;
case 'rm216-delete-one':if(act)rm216ConfirmRemove(t,[id]);break;
case 'rm216-confirm-delete':{let ids;try{ids=JSON.parse(b.dataset.ids)}catch{return true}if(Array.isArray(ids)){rm216Remove(t,ids);change();closeModal();render()}break}
case 'rm216-key-clear':{rm216Key='';const p=state.central.find(x=>x.id===RM216_PREF_ID);if(p)p.data.geoKey='';for(const k of rm216Views.values())k.mapOnline=false;change();render();break}
default:return false}return true}
document.addEventListener('submit',e=>{if(!ready||gateBusy||cloudBusy||e.target.id!=='rm216-prefs-form')return;e.preventDefault();const fd=new FormData(e.target),p=rm216Prefs();for(const k of Object.keys(RM216_GROUPS))if(['high','normal','off'].includes(fd.get(k)))p.interests[k]=fd.get(k);p.cards=rm216Text(fd.get('cards'),200);p.photos=fd.has('photos');for(const view of rm216Views.values())view.photos=p.photos;const key=rm216Text(fd.get('geoKey'),250)||rm216KeyValue();rm216Key=key;p.geoKey=fd.has('persist')?key:'';const old=state.central.find(x=>x.id===RM216_PREF_ID);if(old){old.data=p;old.version=(old.version||1)+1}else state.central.push({id:RM216_PREF_ID,type:'discover-settings',data:p,version:1});change();render();toast('Interesses bewaard')});

document.addEventListener('change',e=>{if(!ready||gateBusy||cloudBusy||page!=='discover'||!['rm216-place','rm216-country','rm216-radius','rm216-date','rm216-category','rm216-dog','rm217-time','rm217-setting','rm217-open','rm217-benefit','rm216-offleash'].includes(e.target.id))return;const v=rm216Read(trip());v.selected=new Set([...v.selected].filter(id=>rm216Rank(v.results,v).some(x=>x.id===id)));if(v.results.length)v.status='Filters toegepast op bestaande resultaten. Zoek opnieuw voor nieuwe kandidaten.';render()});



// User-reviewed search and source processing. No automatic external verification.
function rm217Repair(raw){
 let out='',quote='';
 for(let i=0;i<raw.length;i++){
   const c=raw[i];
   if(quote){
     if(c==='\\'&&i+1<raw.length){out+=c+raw[++i];continue}
     if(quote==='"'&&c==='"'||quote==='“'&&c==='”'){out+='"';quote='';continue}
     // Literal straight quotes within smart-delimited values are ambiguous: leave parser to reject.
     out+=c;continue
   }
   if(c==='"'||c==='“'){quote=c;out+='"';continue}
   if(c==='\\'&&['[',']'].includes(raw[i+1])){out+=raw[++i];continue}
   out+=c
 }
 return out
}
function rm217Photo(p){
 if(!p||typeof p!=='object')return null;
 const url=rm216Url(p.url),source=rm216Url(p.source),credit=rm216Text(p.credit,200),license=rm216Text(p.license,80),checkedOn=rm216Date(p.checkedOn);
 if(!url.startsWith('https://')||!source||!credit||!checkedOn||!/^(?:CC0(?: 1\.0)?|Public Domain(?: Mark 1\.0)?|CC BY(?:-SA)?(?: [1-4]\.0)?|Toestemming(?: bevestigd)?)$/i.test(license))return null;
 return {url,source,credit,license,checkedOn,...(p.kind==='location'||p.kind==='event'?{kind:p.kind}:{})}
}
function rm217Category(v,k){return v.categories?.length?v.categories.includes(k)||(k==='walk'&&v.categories.includes('walking')&&v.categories.includes('cycling')):v.category==='all'||v.category===k}
function rm217Identity(x){return rmNorm(x.name).slice(0,140)+':'+x.lat.toFixed(4)+':'+x.lon.toFixed(4)+(['walking','cycling'].includes(x.category)?':'+x.category:'')+(x.category==='event'&&x.eventFrom?':'+x.eventFrom:'')}
function rm217IsHidden(v,x){return !!v.hidden?.has(rm217Identity(x))}
function rm217ExtraFilter(v,x){
 if(v.offLeashOnly&&(!['yes','partial'].includes(rm220OffLeash(x))||x.dog==='no'&&rm216Evidence(x,x.dogSource)))return false;
 if(v.timeLimit&&x.durationMinutes&&x.durationMinutes>Number(v.timeLimit))return false;
 if(v.setting&&x.setting&&x.setting!=='unknown'&&x.setting!=='mixed'&&x.setting!==v.setting)return false;
 if(v.openOnly&&(!v.date||x.opening.date!==v.date||x.opening.status!=='open'||!rm216Evidence(x,x.opening.source)))return false;
 if(v.benefitOnly&&(x.membership.status!=='yes'||!rm216Evidence(x,x.membership.source)))return false;
 return true
}
function rm217ClearSearch(v){rm216Request++;v.verifiedCenter=false;v.ringMin=0;v.searchedMax=0;v.cursor=0;v.center=null;v.choices=[];v.results=[];v.selected.clear();v.status='';v.source='';v.rejected=0;v.mergeOmitted=0;v.pending=false;v.mapOnline=false}
function rm217Merge(v,rows,origin){
 for(const x of rows){
   const i=v.results.findIndex(y=>rm216Same(x,y));
   if(i<0){if(v.results.length>=100)throw Error('Maximaal 100 locaties per zoekopdracht.');v.results.push(x);continue}
   const prior=v.results[i];
   // New imported evidence updates only the temporary candidate, never a saved activity.
   if(prior.origin===x.origin&&x.origin==='geoapify')continue;
   const preferred=x.origin==='import'?x:prior,other=preferred===prior?x:prior;
   const sources=[...preferred.sources];for(const src of other.sources)if(!sources.some(y=>y.url===src.url)){if(sources.length<24)sources.push(src);else v.mergeOmitted=(v.mergeOmitted||0)+1;}
   const merged={...preferred,photo:preferred.photo||other.photo||null,sources,providerIds:[...new Set([...(preferred.providerIds||[]),...(other.providerIds||[])])].slice(0,12)};
   if(v.selected.delete(prior.id))v.selected.add(merged.id);
   v.results[i]=merged
 }
 v.source=[...new Set([...(v.source?v.source.split(' + '):[]),origin])].join(' + ');
}
function rm217Image(x,v){
 const photo=rm217Photo(x.photo),label=photo?photo.credit+' · '+photo.license+' (volgens bron)':'';
 if(!photo)return '<div class="rm217-photo-placeholder"><span class="rm216-icon '+x.category+'">'+icon(RM216_GROUPS[x.category]?.[1]||'pin')+'</span><span>Geen foto beschikbaar</span>'+(x.website?rm215External(x.website,'Bekijk website','link'):'')+'</div>';
 if(!v.photos)return '<div class="rm217-photo-placeholder"><span>Foto beschikbaar</span>'+rm215External(photo.source,'Fotobron','link')+'</div>';
 return '<figure class="rm217-photo"><img src="'+esc(photo.url)+'" alt="'+esc('Foto: '+x.name)+'" referrerpolicy="no-referrer" loading="lazy" decoding="async"><figcaption>'+esc(label)+' · '+rm215External(photo.source,'Bron','link')+'</figcaption></figure>'
}
function rm217FactSummary(x,date){
 const opening=x.opening||{},member=x.membership||{},duration=x.duration||'',dateMatch=date&&opening.date===date;
 const status=dateMatch&&opening.status==='open'&&rm216Evidence(x,opening.source)?'Open volgens bron':dateMatch&&opening.status==='closed'&&rm216Evidence(x,opening.source)?'Gesloten volgens bron':opening.text?'Opening: controleer bezoekdatum':'Opening onbekend';
 return '<div class="rm217-facts"><span>'+esc(status)+(opening.date?' · '+esc(opening.date):'')+'</span><span>'+esc(x.price||'Prijs niet vastgesteld')+'</span><span>'+esc((member.card||'Kaartvoordeel')+': '+(member.status==='yes'?'voordeel gemeld':member.status==='no'?'geen voordeel gemeld':'onbekend'))+'</span>'+'<span>'+esc(duration||'Duur niet vastgesteld')+'</span><span>'+esc(x.dog==='yes'?'Honden toegestaan gemeld':x.dog==='no'?'Honden niet toegestaan gemeld':'Hondenbeleid onbekend')+'</span>'+(x.booking&&x.booking!=='unknown'?'<span>Tickets: '+esc({available:'beschikbaar gemeld',unavailable:'niet beschikbaar gemeld',required:'reserveren'}[x.booking])+'</span>':'')+'</div>'
}
function rm217PlanIssues(a,date){
 const d=a.discovery,issues=[];
 if(!d)return ['Opening en bezoekduur niet automatisch vastgesteld'];
 if(d.eventFrom&&date<d.eventFrom||d.eventTo&&date>d.eventTo)issues.push('Datum buiten evenementperiode');
 if(d.opening.date!==date||d.opening.status!=='open'||!rm216Evidence(d,d.opening.source))issues.push(d.opening.date===date&&d.opening.status==='closed'?'Gesloten op deze dag volgens aangeleverde bron':'Opening op deze dag niet vastgesteld');
 if(d.booking==='unavailable')issues.push('Tickets niet beschikbaar gemeld');
 else if(d.booking==='required')issues.push('Reserveren nodig');
 if(a.previousPlan?.time||a.ref)issues.push('Controleer eerdere reservering of tijd');
 return issues
}
function rm217Link(t){
 openModal('Locatie of link toevoegen',modalForm(modalField('name','Naam','','text','required maxlength="140"')+modalField('url','Website of Maps-link','','url','maxlength="2000"')+modalField('address','Plaats / adres','','text','maxlength="500"')+'<p class="small full-row">Direct in de Inplanlijst. Geen automatische adres- of fotocontrole.</p>','Toevoegen'),fd=>{
   const title=rm216Text(fd.get('name'),140),raw=rm216Text(fd.get('url'),2000),url=rm216Url(raw),address=rm216Text(fd.get('address'),500);
   if(!title||raw&&!url){toast('Vul een naam en eventueel een geldige web-URL in.');return}
   if(t.activities.some(a=>rmNorm(a.title)===rmNorm(title)&&((url&&(a.website===url||a.mapsLink===url))||address&&a.address===address))){toast('Deze locatie lijkt al in de reis te staan.');return}
   const maps=url&&rm215MapsUrl(url);t.activities.push({id:uid(),title,type:'Bezienswaardigheid',date:'',time:'',endTime:'',timeMode:'flex',status:'Voorlopig',address,website:maps?'':url,mapsLink:maps||'',info:'',discoveryPreference:'yes'});change();closeModal();render();toast('Naar Inplanlijst')
 })
}

function rm217PhotoModal(t,x,act){
 const old=x.photo||{},title=act?.title||x.name;
 const licenses=['Kies licentie','CC0','CC0 1.0','Public Domain','CC BY 4.0','CC BY-SA 4.0','CC BY 3.0','CC BY-SA 3.0','Toestemming bevestigd'];
 openModal('Foto bij '+title,modalForm(modalField('url','HTTPS-afbeeldingslink',old.url||'','url','required maxlength="2000"')+modalField('source','Fotobronpagina',old.source||'','url','required maxlength="2000"')+modalField('credit','Maker / credit',old.credit||'','text','required maxlength="200"')+modalSelect('license','Licentie',licenses,old.license||'Kies licentie')+modalField('checked','Gecontroleerd op',old.checkedOn||new Date().toLocaleDateString('sv-SE'),'date','required')+'<label class="rm217-check full-row"><input name="confirm" type="checkbox" required> Dit is de juiste foto en hergebruik is toegestaan.</label>'+(old.url?btn('Foto verwijderen','rm217-photo-clear','rf-link','type="button" data-id="'+esc(act?.id||x.id)+'"'):'') ,'Foto bewaren'),fd=>{
   const photo=rm217Photo({url:fd.get('url'),source:fd.get('source'),credit:fd.get('credit'),license:fd.get('license'),checkedOn:fd.get('checked')});
   if(!photo||!fd.get('confirm')){toast('Controleer fotolink, bron, credit, licentie en datum.');return}
   if(act){if(act.discovery)act.discovery.photo=photo;else act.discoveryPhoto=photo;change();rm215EventDetail(t,'activity:'+act.id)}
   else{x.photo=photo;rm222Persist(t,rm221State(t));rm216Detail(t,x)}
 })
}

function rm217DayMap(t,date){
 const v=rm216View(t),ordered=rm215DayRows(t,date).filter(r=>r.e?.kind==='activity').map(r=>t.activities.find(a=>a.id===r.e.id)).filter(Boolean),rows=ordered.filter(a=>a.discovery).map(a=>({...a.discovery,id:a.id,name:a.title}));
 openModal('Kaart · '+formatDate(date),(rows.length?rm216Map(rows,{...v,selected:new Set()},'rm217-activity-map',false):'<p>Geen bekende coördinaten voor geplande uitstapjes.</p>')+(rows.length&&!v.mapOnline&&navigator.onLine!==false?btn('Laad kaartachtergrond','rm217-day-map-online','rf-link','data-date="'+esc(date)+'"'):'')+'<p>Dagvolgorde: '+esc(ordered.map(a=>a.title).join(' → ')||'Geen activiteiten')+'</p><p>'+ (ordered.length-rows.length)+' activiteit(en) zonder kaartcoördinaten. Geen route of reistijd berekend.</p><div class="dialog-actions">'+btn('Gereed','close','subtle')+'</div>')
}
document.addEventListener('error',e=>{
 const img=e.target;
 if(img?.tagName==='IMG'&&img.closest?.('.rm217-photo')){
   const figure=img.closest('.rm217-photo');img.hidden=true;const note=document.createElement('p');note.textContent='Foto niet beschikbaar bij bron.';figure.prepend(note)
 }
},true);
// v0.2.19: separate search verification, compact review and reversible planning.
const rm219OriginalRank=rm216Rank, rm219OriginalNormalize=rm216Normalize,rm219OriginalAdd=rm216Add,rm219OriginalRead=rm216Read,rm219OriginalSearch=rm216Search,rm219OriginalImport=rm216Import,rm219OriginalPlanIssues=rm217PlanIssues,rm219OriginalAction=rm216Action,rm219OriginalEventDetail=rm215EventDetail,rm219OriginalPhoto=rm217Photo;
const RM219_TONES={walking:'#09616a',cycling:'#38499a',heritage:'#234d92',culture:'#63389c',nature:'#176646',garden:'#356311',scenery:'#075985',activity:'#90410a',event:'#911d56',food:'#9a3412',walk:'#09616a',town:'#424c76',shop:'#8a4115'};
const rm219QueueRows=t=>t.activities.filter(a=>!a.date&&!a.discoveryStage);
const rm219Group=a=>a.discovery?.category||a.discoveryGroup||'activity';
const rm219Category=k=>RM216_GROUPS[k]||RM216_GROUPS.activity;
function rm219Init(v){if(v.ringMin===undefined){v.ringMin=0;v.view='list';v.queueSort='name';v.cursor=0;v.undo=[];v.photoStates=new Map();v.photoCandidates=new Map();v.verifiedCenter=false;v.searchedMax=0}return v}
function rm219Ring(v,x){const d=rm216Dist(v.center,x);return d!==null&&(v.ringMin?d>v.ringMin:d>=0)&&d<=v.radius}
function rm219Candidates(t){const v=rm219Init(rm216View(t));for(const a of t.activities.filter(a=>a.discoveryStage==='discover'&&a.discovery))if(!v.results.some(x=>rm216Same(x,a.discovery)))v.results.push(a.discovery);
 const unsaved=v.results.filter(x=>!t.activities.some(a=>a.discovery&&a.discoveryStage!=='discover'&&rm216Same(a.discovery,x)));
 // Returned ideas are available even if they belong to an earlier search.
 const returned=unsaved.filter(x=>t.activities.some(a=>a.discoveryStage==='discover'&&a.discovery&&rm216Same(a.discovery,x)));
 const rows=rm219OriginalRank(unsaved.filter(x=>rm219Ring(v,x)),v);for(const x of returned)if(!rows.some(r=>rm216Same(r,x))&&!rm217IsHidden(v,x))rows.push({...x,km:rm216Dist(v.center,x),verified:false});return rows
}
function rm219Status(value,label){const state=value==='yes'?'yes':value==='no'?'no':'unknown';return '<span class="rm219-status"><b class="rm219-status-icon '+state+'" aria-label="'+({yes:'Ja',no:'Nee',unknown:'Niet vastgesteld'}[state])+'">'+({yes:'✓',no:'×',unknown:'?' }[state])+'</b><span>'+esc(label)+'</span></span>'}
function rm219GroupLabel(k){return '<span class="rm219-group-label"><span class="rm219-group-icon" style="--rm219-tone:'+RM219_TONES[k]+'">'+icon(rm219Category(k)[1])+'</span><span>'+esc(rm219Category(k)[0])+'</span></span>'}
function rm219Open(x,date){return date&&x.opening?.date===date&&rm216Evidence(x,x.opening.source)?({open:'yes',closed:'no',unknown:'unknown'}[x.opening.status]||'unknown'):'unknown'}
function rm219Price(x){if(x.priceShort)return x.priceShort;const p=x.price||'';const m=p.match(/(?:£|€|\$)\s?\d+(?:[.,]\d{1,2})?/);return m?m[0]+' · zie details':/^gratis\b/i.test(p)?'Gratis':p&&p.length<=22?p:'Kosten zie details'}
function rm219StatusRow(x,date){return '<div class="rm219-statusrow">'+rm219Status(rm219Open(x,date),'Open')+rm219Status(x.dogSource&&rm216Evidence(x,x.dogSource)?x.dog:'unknown','Honden')+rm219Status(x.membership?.source&&rm216Evidence(x,x.membership.source)?x.membership.status:'unknown','Historic Houses')+(rm220ShowDogRoute(x)?rm219Status(rm220OffLeash(x)==='partial'?'unknown':rm220OffLeash(x),rm220OffLeash(x)==='partial'?'Deels los':'Loslopen'):'')+'</div>'}
function rm219PhotoSrc(p){return p.url}
function rm219PhotoHtml(x,v,act,detail=false){const p=rm217Photo(x.photo),id=esc(act?.id||x.id),key=act?' data-activity="yes"':'',st=v.photoStates?.get(x.id);if(p&&v.photos&&st!=='error')return '<figure class="rm219-photo"><button type="button" class="rm219-photo-view" data-action="rm219-photo-view" data-id="'+id+'"'+key+(detail?' data-detail="yes"':'')+' data-rm219-swipe-start aria-label="Vergroot foto van '+esc(x.name)+'"><img src="'+esc(rm219PhotoSrc(p))+'" alt="'+esc((p.kind==='location'?'Locatiefoto: ':'Foto: ')+x.name)+'" referrerpolicy="no-referrer" decoding="async" draggable="false" data-rm219-photo="'+id+'"'+key+'><span class="rm219-photo-zoom" aria-hidden="true">'+icon('image')+' Vergroot</span></button><figcaption>'+esc((p.kind==='location'?'Locatiefoto · ':'')+p.credit+' · '+p.license)+'</figcaption></figure>';
 return '<span class="rm219-photo-note">'+esc(!v.photos?'Foto’s uit':st==='loading'?'Foto zoeken…':st==='error'?'Foto laden mislukt':st==='none'?'Geen passende foto':st==='candidates'?'Fotokandidaten beschikbaar':'Geen foto beschikbaar')+'</span>'
}
function rm219PhotoPreview(t,x,act,detail){const p=rm217Photo(x.photo);if(!p)return;const id=esc(act?.id||x.id),flag=act?' data-activity="yes"':'';
 openModal(x.name,'<div class="rm219-photo-preview"><img src="'+esc(rm219PhotoSrc(p))+'" alt="'+esc((p.kind==='location'?'Locatiefoto: ':'Foto: ')+x.name)+'" referrerpolicy="no-referrer" data-rm219-preview-image><p>'+esc((p.kind==='location'?'Locatiefoto · ':'')+p.credit+' · '+p.license)+'</p><div class="rm219-quicklinks">'+rm215External(p.url,'Open afbeelding','image')+' '+rm215External(p.source,'Fotobron','link')+(p.license.startsWith('CC BY')?' <a href="https://creativecommons.org/licenses/'+(p.license.includes('-SA')?'by-sa':'by')+'/'+(p.license.match(/[1-4]\.0/)?.[0]||'4.0')+'/" target="_blank" rel="noopener noreferrer">Licentie</a>':'')+'</div></div><div class="dialog-actions">'+(detail?btn('Terug naar uitje','rm219-photo-back','button','data-id="'+id+'"'+flag):btn('Sluiten','close','button'))+'</div>')
}
function rm219SwipeShell(x,content,review=false){return '<div class="rm219-swipe-shell'+(review?' rm219-swipe-detail':'')+'"><div class="rm219-swipe-back" aria-hidden="true"><span class="rm219-swipe-keep">✓<br>Bewaren</span><span class="rm219-swipe-skip">×<br>Verwijderen</span></div><'+(review?'div':'article')+' class="'+(review?'rm219-detail':'rm219-card')+'" data-rm219-swipe="'+esc(x.id)+'"'+(review?' data-rm219-review="yes"':'')+' style="--rm219-tone:'+RM219_TONES[x.category]+'">'+content+'</'+(review?'div':'article')+'></div>'}
function rm219ReviewMenu(x,act,review){return '<button class="rm219-action-menu rm219-review-options" data-action="rm219-review-options" data-id="'+esc(x.id)+'"'+(review?' data-review="yes"':'')+' aria-label="Meer acties voor '+esc(x.name)+'">•••</button>'}
function rm219ReviewOptions(t,x,review){const id=esc(x.id),act=t.activities.find(a=>a.discoveryStage==='discover'&&a.discovery&&rm216Same(a.discovery,x)),aid=esc(act?.id||x.id),af=act?' data-activity="yes"':'',flags=review?' data-review="yes"':'';
 openModal('Uitje · opties','<div class="rm219-menu-list">'+btn('Bewaren','rm219-save','rm219-menu-keep','data-id="'+id+'"'+flags)+btn('Misschien','rm219-maybe','rf-link','data-id="'+id+'"'+flags)+btn('Overslaan','rm219-skip','rm219-menu-skip','data-id="'+id+'"'+flags)+btn('Zoek foto','rm219-photo-search','rf-link','data-id="'+aid+'"'+af)+btn(x.photo?'Foto wijzigen':'Foto toevoegen','rm219-photo-edit','rf-link','data-id="'+aid+'"'+af)+(review?btn('Terug naar uitje','rm219-detail','rf-link','data-id="'+id+'"'):'')+'</div>')
}
function rm219FactDetails(x,date){const o=x.opening||{},m=x.membership||{};const row=(label,summary,detail,url)=>'<details class="rm219-fact"><summary><strong>'+esc(label)+'</strong><span>'+summary+'</span></summary><div>'+esc(detail||'Niet vastgesteld')+(url?'<p>'+rm215External(url,'Bron','link')+'</p>':'')+'</div></details>';
 return '<div class="rm219-detailfacts">'+row('Opening',rm219Status(rm219Open(x,date),date?formatDate(date):'Datum onbekend'),[o.text,o.date?'Bron geldt voor '+o.date:'',...(o.windows||[]).map(w=>w.start+'–'+w.end+(w.lastAdmission?' · laatste toegang '+w.lastAdmission:''))].filter(Boolean).join(' · '),o.source)+row('Kosten',esc(rm219Price(x)),x.price,x.priceSource)+row(m.card||'Historic Houses',rm219Status(m.source&&rm216Evidence(x,m.source)?m.status:'unknown',m.source&&rm216Evidence(x,m.source)&&m.status==='yes'?'Voordeel':m.source&&rm216Evidence(x,m.source)&&m.status==='no'?'Geen voordeel':'Onbekend'),m.text,m.source)+row('Honden',rm219Status(x.dogSource&&rm216Evidence(x,x.dogSource)?x.dog:'unknown',x.dogSource&&rm216Evidence(x,x.dogSource)&&x.dog==='yes'?'Toegestaan':x.dogSource&&rm216Evidence(x,x.dogSource)&&x.dog==='no'?'Niet toegestaan':'Onbekend'),x.dogText||({yes:'Toegestaan gemeld',no:'Niet toegestaan gemeld',unknown:'Niet vastgesteld'}[x.dog]),x.dogSource)+(rm220ShowDogRoute(x)?row('Loslopen',rm219Status(rm220OffLeash(x)==='partial'?'unknown':rm220OffLeash(x),({yes:'Volgens bron toegestaan',partial:'Deels / voorwaarden',no:'Niet toegestaan',unknown:'Niet vastgesteld'})[rm220OffLeash(x)]),x.dogOffLeashText,x.dogOffLeashSource):'')+(x.routeKm||x.routeUrl?row('Route',esc(x.routeKm?String(x.routeKm).replace('.',',')+' km':'Routekaart'),x.routeKm?'Lengte route, niet afstand vanaf zoekplaats.':'Routeafstand onbekend',x.routeUrl):'')+(x.duration?row('Bezoekduur',esc(x.durationMinutes?x.durationMinutes+' min':'Zie details'),x.duration,''):'')+(x.booking&&x.booking!=='unknown'?row('Reservering',esc({required:'Nodig',available:'Beschikbaar gemeld',unavailable:'Niet beschikbaar gemeld'}[x.booking]),'Controleer actuele beschikbaarheid.',x.website):'')+(x.parking?row('Parkeren','',x.parking,x.parkingSource):'')+(x.accessibility?row('Toegankelijkheid','',x.accessibility,x.accessibilitySource):'')+(x.phone?'<p>'+rm215External('tel:'+x.phone,'Bellen','phone')+' '+esc(x.phone)+'</p>':'')+'</div>'
}
function rm219Detail(t,x,act){const v=rm219Init(rm216View(t)),id=esc(act?.id||x.id),flag=act?' data-activity="yes"':'',date=act?.date||(page==='inplan'?v.planDate:'')||v.date,saved=!!act,review=!saved||act.discoveryStage==='discover';
 const paragraphs=[x.description,x.why&&x.why!==x.description?x.why:''].filter(Boolean);
 const photo=rm219PhotoHtml(x,v,act,true),hasPhoto=photo.startsWith('<figure');
 const notes='<details class="rm219-fact rm219-morefacts"><summary><strong>Adres &amp; overige informatie</strong></summary><div>'+(x.address?'<p>'+esc(x.address)+'</p>':'')+(hasPhoto?'':'<p>'+photo+'</p>')+btn('Groep wijzigen','rm219-category-edit','rf-link','data-id="'+id+'"'+flag)+(!review?btn(x.photo?'Foto wijzigen':'Foto toevoegen','rm219-photo-edit','rf-link','data-id="'+id+'"'+flag):'')+(saved?btn('Reisdetails, bijlagen & notities','rm219-original-detail','rf-link','data-id="'+id+'"'):'')+'</div></details>';
 const sources='<details class="rm219-fact rm219-morefacts"><summary><strong>Bronnen ('+x.sources.length+')</strong></summary><div>'+rm216SourceLines(x)+(x.origin==='import'&&rm216Authoritative(x)&&!saved?btn(x.checked?'Broncontrole intrekken':'Bronnen zelf gecontroleerd','rm216-verify','rf-link','data-id="'+id+'"'):'')+'</div></details>';
 const text=rm222Description(x);
 const content='<div class="rm219-detail-category">'+rm219GroupLabel(x.category)+(review?rm219ReviewMenu(x,act,true):'')+'</div>'+(hasPhoto?photo:'')+text+rm219FactDetails(x,date)+'<div class="rm219-links rm219-quicklinks">'+(x.website?rm215External(x.website,'Website','link'):'')+rm215External('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(x.lat+','+x.lon),'Maps','pin')+'</div>'+notes+sources;
 const pref=saved&&!act.date&&!review?'<div class="rm219d-detailpref">'+rm222PrefButton(act)+'</div>':'';
 const actions=review?(v.undo.length?'<div class="rm219-detail-undo">'+btn('Ongedaan maken','rm219-undo','rf-link','data-review="yes"')+'</div>':''):'<div class="dialog-actions rm219-detail-actions"><div class="rm219-detail-buttons">'+(act.date?btn('Verplaatsen','rm219-move-detail','button','data-id="'+id+'"')+btn('Uitplannen','rm216-unplan','subtle','data-id="'+id+'"'):btn('Inplannen'+(page==='inplan'&&v.planDate?' · '+formatDate(v.planDate):''),'rm219-plan-detail','button','data-id="'+id+'"'))+btn('Naar Ontdek','rm219-return','rf-link','data-id="'+id+'"')+'</div>'+pref+'</div>';
 openModal(act?.title||x.name,(review?rm219SwipeShell(x,content,true):'<div class="rm219-detail" style="--rm219-tone:'+RM219_TONES[x.category]+'">'+content+'</div>')+actions)
}
// 0.2.20 — compact search, non-destructive multiselect, smart JSON and separate routes.
function rm220ParseCenter(raw){
 const clean=String(raw??'').trim().replace(/^\uFEFF/,'').replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,'');
 if(clean.length>10000)throw Error('Controle-JSON te groot.');
 let c;try{c=JSON.parse(clean)}catch{try{c=JSON.parse(rm217Repair(clean))}catch{throw Error('Ongeldige controle-JSON. Plak het volledige object met plaats, land, coördinaten en bron.')}} 
 if(!c||typeof c!=='object'||Array.isArray(c))throw Error('Verwacht één JSON-object voor de plaatscontrole.');
 return c;
}
function rm220PromptControls(prompt){return '<div class="rm220-prompt-actions">'+btn('Kopieer opdracht','rm216-copy','button','type="button"')+rm215External('https://chatgpt.com/','Open ChatGPT','link')+'</div><details class="rm220-prompt"><summary>Bekijk opdracht</summary><textarea id="rm216-prompt" readonly rows="3" spellcheck="false">'+esc(prompt)+'</textarea></details>'}
function rm220OffLeash(x){return x?.dogOffLeashSource&&rm216Evidence(x,x.dogOffLeashSource)&&['yes','partial','no'].includes(x.dogOffLeash)&&(x.dogOffLeash==='no'||x.dogOffLeashText)&&!(x.dog==='no'&&rm216Evidence(x,x.dogSource)&&x.dogOffLeash!=='no')?x.dogOffLeash:'unknown'}
function rm220ShowDogRoute(x){return ['walking','cycling','walk'].includes(x.category)||rm220OffLeash(x)!=='unknown'||!!x.dogOffLeashText}
function rm220SearchForm(t,v){
 const active=v.categories.filter(k=>RM220_INTERESTS.includes(k)),label=active.length===1?RM220_LABELS[active[0]]:active.length?active.length+' gekozen':'Alle',n=Number(!!v.timeLimit)+Number(!!v.setting)+Number(!!v.openOnly)+Number(!!v.benefitOnly);
 return '<details class="rm219-search" '+mobileFoldAttrs(t,'rm219:search',false)+'><summary><span>'+esc(v.verifiedCenter&&v.center?v.center.label:[v.place,v.country].filter(Boolean).join(', ')||'Zoekplaats instellen')+'</span><span class="rm219-radius">'+v.ringMin+'–'+v.radius+' km</span><b class="'+(v.verifiedCenter?'rm220-verified':'rm220-unverified')+'" aria-label="'+(v.verifiedCenter?'Plaats bevestigd':'Nog niet bevestigd')+'">'+(v.verifiedCenter?'✓':'?')+'</b></summary><div class="rm219-searchbody rm220-searchbody"><div class="rm220-location"><label>Plaats<input id="rm216-place" value="'+esc(v.place)+'" autocomplete="off"></label><label>Land<input id="rm216-country" value="'+esc(v.country)+'" autocomplete="off"></label></div><div class="rm220-distance-date"><label>Km<input id="rm216-radius" type="number" inputmode="numeric" min="1" max="200" step="1" value="'+v.radius+'"></label><label>Datum<input id="rm216-date" type="date" value="'+esc(v.date)+'"></label>'+btn('×','rm217-clear-date','rm220-clear-date','aria-label="Wis datum"')+'</div><div class="rm220-filter-actions">'+btn('Interesses · '+label+' ›','rm220-interests','subtle')+btn('Filters'+(n?' · '+n:'')+' ›','rm220-prefs','subtle')+'</div><div class="rm220-dog">'+ '<label class="rm217-check"><input id="rm216-dog" type="checkbox" '+(v.dog?'checked':'')+'> Honden mee</label>'+(v.dog?'<label class="rm217-check"><input id="rm216-offleash" type="checkbox" aria-label="Loslopen geheel of deels volgens bron" title="Ook deels toegestaan; voorwaarden bij uitje" '+(v.offLeashOnly?'checked':'')+'> Loslopen</label>':'')+'</div>'+btn(v.pending?'Zoeken…':'Zoek uitjes','rm219-research','button rm220-search-submit',v.pending?'disabled':'')+(v.choices.length?'<div><strong>Kies juiste plaats</strong>'+v.choices.map((c,i)=>btn(c.label,'rm219-geo-center','rf-link','data-index="'+i+'"')).join('')+'</div>':'')+'</div></details>';
}
function rm220Interests(t){
 const v=rm216Read(t);mobileFolds.set(JSON.stringify([t.id,'discover','rm219:search']),true);
 const body='<div class="full-row rm220-interest-form"><div class="rm220-interest-top"><span>Kies meerdere · geen selectie = alle</span>'+btn('Alle','rm220-interests-all','rf-link','type="button"')+'</div><div class="rm220-interest-grid">'+RM220_INTERESTS.map(k=>'<label class="rm220-interest"><input type="checkbox" name="category" value="'+k+'" '+(v.categories.includes(k)?'checked':'')+'><span class="rm220-interest-icon" style="background:'+RM219_TONES[k]+'">'+icon(RM216_GROUPS[k][1])+'</span><span>'+esc(RM220_LABELS[k])+'</span></label>').join('')+'</div></div>';
 openModal('Interesses',modalForm(body,'Gereed'),fd=>{const chosen=fd.getAll('category');v.categories=RM220_INTERESTS.filter(k=>chosen.includes(k));v.category='all';v.cursor=0;v.selected=new Set([...v.selected].filter(id=>rm216Rank(v.results,v).some(r=>r.id===id)));closeModal();render()});
}
function rm220Preferences(t){
 mobileFolds.set(JSON.stringify([t.id,'discover','rm219:search']),true);const v=rm216Read(t),select=(name,label,opts,val)=>'<label>'+label+'<select name="'+name+'">'+opts.map(([k,l])=>'<option value="'+k+'" '+(val===k?'selected':'')+'>'+l+'</option>').join('')+'</select></label>';
 openModal('Zoekfilters',modalForm('<div class="full-row rm220-pref-form">'+select('time','Bezoekduur',[['','Onbeperkt'],['120','Max. 2 uur'],['240','Max. 4 uur'],['480','Max. 8 uur']],v.timeLimit)+select('setting','Binnen / buiten',[['','Alle'],['indoor','Binnen'],['outdoor','Buiten']],v.setting)+'<label class="rm217-check"><input name="open" type="checkbox" '+(v.openOnly?'checked':'')+(v.date?'':' disabled')+'> Open op datum'+(!v.date?' (kies eerst datum)':'')+'</label><label class="rm217-check"><input name="benefit" type="checkbox" '+(v.benefitOnly?'checked':'')+'> Kaartvoordeel</label></div>','Gereed'),fd=>{v.timeLimit=['120','240','480'].includes(fd.get('time'))?fd.get('time'):'';v.setting=['indoor','outdoor'].includes(fd.get('setting'))?fd.get('setting'):'';v.openOnly=!!v.date&&!!fd.get('open');v.benefitOnly=!!fd.get('benefit');v.cursor=0;closeModal();render()});
}
function rm219VerifyModal(t,next){const v=rm219Init(rm216Read(t));if(!v.place.trim()||!v.country.trim()){toast('Vul eerst plaats én land in.');return}
 if(rm216KeyValue()){v.nextSearch=next;v.verifiedCenter=false;v.center=null;mobileFolds.set(JSON.stringify([t.id,'discover','rm219:search']),true);rm219OriginalSearch(t);return}
 const prompt='Verifieer alleen de plaats '+JSON.stringify(v.place)+' en het opgegeven land '+JSON.stringify(v.country)+'. Zoek nog GEEN uitstapjes. Geef bij ambiguïteit de mogelijke plaatsen ter bevestiging; anders geef één geldig JSON-codeblok met rechte dubbele aanhalingstekens (ASCII), één JSON-object met volledige label (plaats, regio, land), country (exact opgegeven land als correct), lat, lon en source (betrouwbare HTTPS-bron). Bij verkeerde landcombinatie geen coördinaten; vraag om correctie.';
 openModal('Controleer plaats & land',modalForm('<div class="full-row rm220-json-form"><p>'+esc(v.place+', '+v.country)+'</p>'+rm220PromptControls(prompt)+'<label>Plak controle-JSON<textarea name="center" rows="3" required autocorrect="off" autocapitalize="off" spellcheck="false" autocomplete="off"></textarea></label></div>','Controleer centrum'),fd=>{try{const c=rm220ParseCenter(fd.get('center'));if(!rm216Coord(c.lat,c.lon)||!rm216Url(c.source).startsWith('https://')||!rm216Text(c.label,250)||!rm216Text(c.country,100)||rmNorm(c.country)!==rmNorm(v.country))throw Error('Plaats, exact land, coördinaten en betrouwbare bron vereist.');openModal('Bevestig zoekcentrum','<p><strong>'+esc(c.label)+'</strong></p><p>'+c.lat.toFixed(5)+', '+c.lon.toFixed(5)+'</p>'+rm215External(c.source,'Controleer bron','link')+'<div class="dialog-actions">'+btn('Annuleren','close','subtle')+btn('Dit is de juiste plaats','rm219-center-confirm','button')+'</div>');v.confirmCenter={label:rm216Text(c.label,250),country:rm216Text(c.country,100),lat:c.lat,lon:c.lon,source:rm216Url(c.source)};v.nextSearch=next}catch(e){toast(e.message)}})
}
function rm219Prompt(v,p){if(!v.verifiedCenter||!v.center)throw Error('Bevestig eerst plaats en land.');const groups=v.categories.length?v.categories:RM220_INTERESTS;
 return 'Onderzoek max. 20 werkelijk bezoekwaardige uitstapjes (liever minder) rond het reeds bevestigde centrum '+JSON.stringify(v.center)+'; uitsluitend hemelsbreed '+(v.ringMin?'meer dan '+v.ringMin+' tot ':'0–')+v.radius+' km. '+(v.date?'Datum '+v.date+'. ':'Datum niet gekozen. ')+'Interesses: '+groups.map(k=>k+' ('+(RM216_GROUPS[k]?.[0]||k)+')').join(', ')+'. Kaart: '+p.cards+'. '+(v.dog?'Honden mee. Controleer hondenbeleid en loslopen per locatie/route; vermeld aanlijnplicht, zones, seizoenen en beperkingen met officiële bron. ':'')+(v.offLeashOnly?'Alleen locaties waar loslopen volgens een gedateerde bron geheel of gedeeltelijk is toegestaan; beschrijf de precieze beperkingen. ':'')+(v.openOnly?'Alleen bevestigd open. ':'')+(v.benefitOnly?'Alleen bevestigd kaartvoordeel. ':'')+(v.timeLimit?'Max. '+v.timeLimit+' min. ':'')+(v.setting?'Voorkeur '+v.setting+'. ':'')+'Sluit eerdere kandidaten uit: '+JSON.stringify(v.results.filter(x=>!rm219Ring(v,x)).map(x=>x.name).slice(0,100))+'. Gebruik primaire bezoekersbronnen; geen verzinsels. Voor walking: concrete wandelroute of pad, voor cycling: concrete fietsroute; geen generieke POI als route. Coördinaten van het toegankelijke vertrekpunt, routeafstand in km (niet hemelsbrede afstand uit centrum), routebron/kaartlink en bekende bezoekduur. Honden los: yes alleen voor gehele aangeduide locatie/route, partial voor aangegeven delen of tijdvakken, no indien aanlijnplicht/verboden, anders unknown. Geen losloopclaim zonder bron en voorwaarden.  Zoek geen foto’s (app doet dit apart). Kerntekst kort, bron per claim, onbekend blijft onbekend. Geef alleen een downloadbaar UTF-8 JSON-bestand of geldig JSON-codeblok met center exact gelijk aan bevestigd centrum en places-array. Elk object: name, category (één van '+RM220_INTERESTS.join('|')+'), lat, lon, address, description, why, website, access (public/private/unknown), opening:{text,status:open/closed/unknown,date,source,windows:[{start:HH:MM,end:HH:MM,lastAdmission:HH:MM of leeg}]}, price, priceShort, priceSource, membership:{card,status:yes/no/unknown,text,source,checkedOn}, dog:yes/no/unknown,dogText,dogSource,dogOffLeash:yes/no/partial/unknown,dogOffLeashText,dogOffLeashSource,routeKm (getal of null),routeUrl,duration,durationMinutes,booking (available/unavailable/required/unknown),eventFrom,eventTo,sources:[{kind:official/heritage/tourism/editorial/other,label,url,checkedOn}]. Datums YYYY-MM-DD. Vensters alleen indien voor de opgegeven datum en bron vastgesteld. Onbekende velden leeg; sources altijd array. Geen extra tekst.';
}
function rm219Research(t){const v=rm219Init(rm216Read(t));if(!Number.isFinite(v.radius)||v.radius<1||v.radius>200||v.ringMin>=v.radius){toast('Kies een geldige afstand van 1–200 km.');return}if(!v.verifiedCenter)return rm219VerifyModal(t,'research');const captured={center:v.center,request:rm216Request,min:v.ringMin,max:v.radius,queryId:v.queryId};openModal(v.mode==='fast'?'Snel vinden · onderzoek':'Uitgebreid ontdekken',modalForm('<div class="full-row rm220-json-form"><p><strong>'+esc(v.center.label)+'</strong> · '+v.ringMin+'–'+v.radius+' km</p>'+rm220PromptControls(rm219Prompt(v,rm216Prefs()))+'<label>Plak JSON<textarea name="json" rows="3" autocorrect="off" autocapitalize="off" spellcheck="false" autocomplete="off"></textarea></label><details><summary>Of kies JSON-bestand</summary><label>JSON-bestand<input name="file" type="file" accept=".json,.txt,application/json,text/plain"></label></details></div>','Controleer import'),async fd=>{try{const f=fd.get('file'),raw=String(fd.get('json')||'');if(f?.size&&raw.trim())throw Error('Kies bestand of tekst.');if(f?.size>250000)throw Error('Maximaal 250 kB.');const p=rm216Import(f?.size?await f.text():raw);if(!ready||trip()!==t||captured.request!==rm216Request||v.center!==captured.center||v.ringMin!==captured.min||v.radius!==captured.max)return;if(p.queryId&&captured.queryId&&p.queryId!==captured.queryId)throw Error('Dit resultaat hoort bij een andere zoekopdracht.');if(captured.queryId&&!p.queryId)p.warnings.push('Zoek-ID ontbreekt. Controleer of het resultaat bij deze zoekvraag hoort.');if(!p.center||!p.center.country||rmNorm(p.center.country)!==rmNorm(v.center.country)||rm216Dist(p.center,v.center)>.1)throw Error('Import geweigerd: centrum of land wijkt af. Gebruik de bevestigde plaats.');const rows=p.rows.filter(x=>rm219Ring(v,x));openModal('Import controleren',modalForm('<div class="full-row"><p>'+rows.length+' binnen '+v.ringMin+'–'+v.radius+' km · '+(p.rows.length-rows.length)+' buiten ring · '+p.rejected+' geweigerd.</p>'+(p.warnings.length?'<details><summary>'+p.warnings.length+' opmerkingen</summary>'+p.warnings.map(w=>'<p>'+esc(w)+'</p>').join('')+'</details>':'')+'<label class="rm217-check"><input name="photos" type="checkbox" '+(v.photos?'checked':'')+'> Foto’s onafhankelijk opzoeken bij Wikimedia Commons</label><p>Bronnen zijn aangeleverd, niet live bevestigd.</p></div>','Resultaten toevoegen'),confirm=>{if(captured.request!==rm216Request||v.center!==captured.center)return;v.photos=!!confirm.get('photos');rm217Merge(v,rows,'import');v.searchedMax=Math.max(v.searchedMax,v.radius);v.cursor=0;v.status=rows.length+' kandidaten toegevoegd.';mobileFolds.set(JSON.stringify([t.id,'discover','rm219:search']),false);closeModal();render();rm219AutoPhotos(t)})}catch(e){toast(e.message)}})}
function rm219CompactCard(t,x,v,index,total){const description=x.why||x.description||'Kaartkandidaat · nog controleren',act=t.activities.find(a=>a.discoveryStage==='discover'&&a.discovery&&rm216Same(a.discovery,x));
 const content='<div class="rm219-card-top">'+rm219GroupLabel(x.category)+'<span class="rm219-card-count">'+(x.km!==null?x.km.toFixed(1).replace('.',',')+' km':'')+'</span>'+rm219ReviewMenu(x,act,false)+'</div>'+rm219PhotoHtml(x,v,act)+'<button class="rm219-card-title rm219-card-text" data-action="rm219-detail" data-id="'+esc(x.id)+'" data-rm219-swipe-start><strong>'+esc(x.name)+'</strong><span class="rm219-short">'+esc(description)+'</span><span class="rm219-read-link">Lees meer</span></button>'+rm219StatusRow(x,v.date)+'<div class="rm219-micro"><span>'+esc(rm219Price(x))+'</span><span>'+esc(x.durationMinutes?x.durationMinutes+' min':x.duration&&x.duration.length<25?x.duration:'Duur onbekend')+'</span></div>';
 return rm219SwipeShell(x,content)
}
function rm219Discover(t){const v=rm219Init(rm216View(t));v.hidden=new Set(t.discoveryDismissed||[]);const rows=rm219Candidates(t);v.cursor=Math.max(0,Math.min(v.cursor,rows.length-1));const x=rows[v.cursor];
 return (navigator.onLine===false?'<p class="rm219-message">Offline · bewaarde uitjes beschikbaar, zoeken vereist internet.</p>':'')+rm216Nav(t,'discover')+rm220SearchForm(t,v)+
 (v.status&&!['Bevestig de nieuwe plaats en zoek opnieuw.','Plaats en land bevestigd.'].includes(v.status)?'<p class="rm219-message" role="status">'+esc(v.status)+'</p>':'')+'<div class="rm219-resultsbar rm219-reviewbar"><strong>'+rows.length+' uitjes</strong><div class="rm219-segments">'+[['list','Lijst'],['cards','Uitje'],['map','Kaart']].map(([k,l])=>btn(l,'rm219-view','rm219-tab '+(v.view===k?'active':''),'data-value="'+k+'" aria-pressed="'+(v.view===k)+'"')).join('')+'</div>'+btn('⋯','rm219-discover-options','rm219-morebutton','aria-label="Zoek- en weergaveopties"')+'</div>'+
 (v.undo.length?'<div class="rm219-undo-strip">'+btn('Ongedaan maken','rm219-undo','rf-link')+'</div>':'')+
 (v.view==='cards'&&x?rm219eCardNav(rows,v)+rm219CompactCard(t,x,v,v.cursor+1,rows.length):v.view==='map'&&rows.length?rm216Map(rows,v,'rm219-detail'):v.view==='list'&&rows.length?'<div class="rm219d-list">'+rows.map(x=>rm219dRow(t,x,'discover')).join('')+'</div>':'<p class="rm219-empty">Geen uitjes in deze zoekring. Open de zoekinstellingen of zoek verder.</p>')+
 (v.verifiedCenter?'<div class="rm219-ring">'+btn('Zoek '+v.radius+'–'+Math.min(200,v.radius+10)+' km','rm219-next-ring','subtle',v.radius>=200?'disabled':'')+(v.ringMin?btn('Terug vorige ring','rm219-prev-ring','rf-link'):'')+'</div>':'')+
 (t.activities.some(a=>a.discoveryStage==='discover'&&!a.discovery)?'<details class="rm219-group"><summary>Teruggezette eigen ideeën</summary>'+t.activities.filter(a=>a.discoveryStage==='discover'&&!a.discovery).map(a=>'<div class="rm219-listrow"><strong>'+esc(a.title)+'</strong>'+btn('Bewaren','rm219-return-save','rf-link','data-id="'+esc(a.id)+'"')+'</div>').join('')+'</details>':'')
}
function rm219Groups(t,rows,key,renderRow,groupKey){const groups=new Map();for(const a of rows){const k=groupKey(a);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(a)}return [...groups].map(([k,items])=>'<details class="rm219-group" '+mobileFoldAttrs(t,'rm219:'+key+':'+k,false)+'><summary>'+rm219GroupLabel(k)+'<b>'+items.length+'</b><span>⌄</span></summary>'+items.map(renderRow).join('')+'</details>').join('')}
function rm219Queue(t){const v=rm219Init(rm216View(t)),all=rm219QueueRows(t),rows=all.filter(a=>v.queueFilter==='all'||(a.discoveryPreference==='maybe'?'maybe':'yes')===v.queueFilter).sort((a,b)=>v.queueSort==='duration'?(a.discovery?.durationMinutes??Infinity)-(b.discovery?.durationMinutes??Infinity)||a.title.localeCompare(b.title):v.queueSort==='distance'?(rm216Dist(v.center,a.discovery)??Infinity)-(rm216Dist(v.center,b.discovery)??Infinity)||a.title.localeCompare(b.title):a.title.localeCompare(b.title,'nl'));for(const id of v.queue)if(!all.some(a=>a.id===id))v.queue.delete(id);
 const row=a=>'<div class="rm219-listrow"><button class="rm219-selectmark '+(v.queue.has(a.id)?'selected':'')+'" data-action="rm216-queue-pick" data-id="'+esc(a.id)+'" aria-label="Selecteer '+esc(a.title+(unknown?' · nog te controleren':''))+'" aria-pressed="'+v.queue.has(a.id)+'">'+(v.queue.has(a.id)?'✓':'')+'</button><button class="rm219-row-main" data-action="rm219-saved-detail" data-id="'+esc(a.id)+'">'+(v.queueSort!=='category'?rm219GroupLabel(rm219Group(a)):'')+'<strong>'+esc(a.title)+'</strong><small>'+esc([rm216Dist(v.center,a.discovery)!==null?rm216Dist(v.center,a.discovery).toFixed(1)+' km':'',a.previousPlan?.date?'Eerder '+formatDate(a.previousPlan.date):''].filter(Boolean).join(' · '))+'</small></button>'+btn(a.discoveryPreference==='maybe'?'Misschien':'Wil bezoeken','rm217-queue-review','rm219-preference','data-id="'+esc(a.id)+'"')+'</div>';
 const select=(label,id,options,value)=>'<label class="rm219-filterfield"><span>'+label+'</span><select id="'+id+'" aria-label="'+label+'">'+options.map(([k,l])=>'<option value="'+k+'" '+(value===k?'selected':'')+'>'+l+'</option>').join('')+'</select></label>';
 return rm216Nav(t,'inplan')+'<div class="rm219-resultsbar rm219-reviewbar"><strong>'+rows.length+(rows.length!==all.length?' / '+all.length:'')+' ideeën</strong><div class="rm219-segments">'+btn('Lijst','rm217-queue-view','rm219-tab '+(v.queueView==='list'?'active':''),'data-value="list" aria-pressed="'+(v.queueView==='list')+'"')+btn('Kaart','rm217-queue-view','rm219-tab '+(v.queueView==='map'?'active':''),'data-value="map" aria-pressed="'+(v.queueView==='map')+'"')+'</div>'+btn('⋯','rm219-queue-options','rm219-morebutton','aria-label="Inplanlijst opties"')+'</div><div class="rm219-filterbar">'+select('Filter','rm219-queue-filter',[['all','Alle'],['yes','Wil bezoeken'],['maybe','Misschien']],v.queueFilter)+select('Sorteer','rm219-queue-sort',[['category','Groep'],['name','Naam'],['duration','Duur'],['distance','Afstand']],v.queueSort)+'</div>'+
 (v.queueView==='map'?rm216Map(rows.filter(a=>a.discovery).map(a=>({...a.discovery,id:a.id,name:a.title})),{...v,selected:v.queue},'rm219-saved-detail'):v.queueSort==='category'?rm219Groups(t,rows,'queue',row,rm219Group):'<div class="rm219-group">'+rows.map(row).join('')+'</div>')+(!rows.length?'<p>Nog geen ideeën.</p>':'')+(v.queue.size?'<div class="rm219-selection">'+btn('Inplannen · '+v.queue.size,'rm216-plan','button')+btn('Wis selectie','rm219-queue-clear','subtle')+'</div>':'')
}
function rm219Windows(x){const w=x?.opening?.windows;if(!Array.isArray(w))return [];return w.filter(a=>a&&clockMinutes(a.start)!==null&&clockMinutes(a.end)!==null&&a.start<a.end&&(!a.lastAdmission||clockMinutes(a.lastAdmission)!==null&&a.lastAdmission>=a.start&&a.lastAdmission<=a.end)).slice(0,12).map(a=>({start:a.start,end:a.end,lastAdmission:a.lastAdmission||''}))}
rm216Normalize=function(x,origin){const row=rm219OriginalNormalize(x,origin);if(!row)return row;row.opening.windows=rm219Windows(x);row.priceShort=rm216Text(x.priceShort,60);row.dogText=rm216Text(x.dogText,1500);row.dogOffLeash=['yes','no','partial','unknown'].includes(x.dogOffLeash)?x.dogOffLeash:'unknown';row.dogOffLeashText=rm216Text(x.dogOffLeashText,1500);row.dogOffLeashSource=rm216Url(x.dogOffLeashSource);row.routeKm=typeof x.routeKm==='number'&&Number.isFinite(x.routeKm)&&x.routeKm>0&&x.routeKm<=10000?x.routeKm:null;row.routeUrl=rm216Url(x.routeUrl);if(row.photo&&x.photo?.kind==='location')row.photo.kind='location';return row};
rm217Photo=function(p){const x=rm219OriginalPhoto(p);return x&&p.kind==='location'?{...x,kind:'location'}:x};
rm216Read=function(t){const v=rm219Init(rm216View(t)),before=v.place+'\n'+v.country,rad=v.radius;rm219OriginalRead(t);if(before!==v.place+'\n'+v.country){v.verifiedCenter=false;v.ringMin=0;v.searchedMax=0;v.cursor=0}if(rad!==v.radius){v.ringMin=0;v.cursor=0}return v};
rm216Add=function(t,rows,preference='yes'){let n=0;for(const x of rows){const act=t.activities.find(a=>a.discovery&&rm216Same(a.discovery,x));if(act?.discoveryStage==='discover'){delete act.discoveryStage;act.discoveryPreference=preference;n++}else if(!act)n+=rm219OriginalAdd(t,[x],preference)}return n};
function rm219ShowReview(t){const v=rm219Init(rm216View(t)),rows=rm219Candidates(t);if(!rows.length)return false;v.cursor=Math.max(0,Math.min(v.cursor,rows.length-1));const x=rows[v.cursor];rm219Detail(t,x,t.activities.find(a=>a.discoveryStage==='discover'&&a.discovery&&rm216Same(a.discovery,x)));return true}
function rm219Decision(t,id,decision,review=false){const v=rm219Init(rm216View(t)),x=v.results.find(x=>x.id===id);if(!x)return false;const before=t.activities.find(a=>a.discovery&&rm216Same(a.discovery,x));if(before&&before.discoveryStage!=='discover')return false;const idx=rm219Candidates(t).findIndex(r=>r.id===id);if(idx<0)return false;v.cursor=idx;const hidden=rm217Identity(x);if(decision==='skip'){t.discoveryDismissed=[...new Set([...(t.discoveryDismissed||[]),hidden])].slice(-1000);v.undo.push({kind:'skip',hidden,id});}else{if(!rm216Add(t,[x],decision==='maybe'?'maybe':'yes'))return false;const act=t.activities.find(a=>a.discovery&&rm216Same(a.discovery,x));v.undo.push({kind:'save',actId:act.id,id})}v.undo=v.undo.slice(-20);v.hidden=new Set(t.discoveryDismissed||[]);change();closeModal();render();if(review)rm219ShowReview(t);rm219AutoPhotos(t);return true}
function rm219Undo(t,review=false){const v=rm219Init(rm216View(t)),u=v.undo.pop();if(!u)return false;if(u.kind==='skip')t.discoveryDismissed=(t.discoveryDismissed||[]).filter(k=>k!==u.hidden);else{const a=t.activities.find(a=>a.id===u.actId);if(!a||a.date){toast('Dit uitje is inmiddels ingepland. Gebruik uitplannen.');return false}a.discoveryStage='discover';v.queue.delete(a.id)}v.hidden=new Set(t.discoveryDismissed||[]);const rows=rm219Candidates(t);v.cursor=Math.max(0,rows.findIndex(x=>x.id===u.id));change();if(review)closeModal();render();if(review)rm219ShowReview(t);return true}
function rm219Return(t,a){if(a.date)rm216Unplan(t,a);a.discoveryStage='discover';const v=rm219Init(rm216View(t));v.queue.delete(a.id);if(a.discovery){t.discoveryDismissed=(t.discoveryDismissed||[]).filter(k=>k!==rm217Identity(a.discovery));if(!v.results.some(x=>rm216Same(x,a.discovery)))v.results.push(a.discovery);else v.results=v.results.map(x=>rm216Same(x,a.discovery)?a.discovery:x)}change();closeModal();render();toast('Terug in Ontdek; reisdetails behouden')}
function rm219PlanChecks(a,date,time,t){const issues=rm219OriginalPlanIssues(a,date),d=rm223AtDate(a.discovery,date);if(!time)return issues;if(!d||rm219Open(d,date)!=='yes'||!d.opening.windows?.length){issues.push('Opening op dit tijdstip niet vastgesteld');return issues}const min=clockMinutes(time),dur=d.durationMinutes,windows=d.opening.windows.map(w=>({start:clockMinutes(w.start),end:clockMinutes(w.end),last:clockMinutes(w.lastAdmission)}));if(!windows.some(w=>min>=w.start&&min<w.end&&(w.last===null||min<=w.last)))issues.push('Tijd buiten opening of na laatste toegang volgens bron');else if(dur&&!windows.some(w=>min>=w.start&&min+dur<=w.end&&(w.last===null||min<=w.last)))issues.push('Bekende bezoekduur past niet binnen opening');else if(!dur)issues.push('Bezoekduur onbekend; controleer sluitingstijd');if(t?.activities.some(z=>z.id!==a.id&&z.date===date&&z.time&&clockMinutes(z.time)!==null&&((dur&&clockMinutes(z.time)>=min&&clockMinutes(z.time)<min+dur)||(z.discovery?.durationMinutes&&min>=clockMinutes(z.time)&&min<clockMinutes(z.time)+z.discovery.durationMinutes)||z.time===time)))issues.push('Mogelijke overlap met bestaande activiteit');return issues}
rm216PlanModal=function(t,ids){const acts=rm219QueueRows(t).filter(a=>ids.includes(a.id)||a.discoveryStage==='discover'&&ids.includes(a.id));if(!acts.length)return;const single=acts.length===1;const finish=(date,time)=>{for(const a of acts)delete a.discoveryStage;const n=rm216Plan(t,acts.map(a=>a.id),date);if(n&&single&&time){acts[0].time=time;acts[0].timeMode='fixed';const d=acts[0].discovery?.durationMinutes;acts[0].endTime=d?minuteClock(clockMinutes(time)+d):''}rm216View(t).queue.clear();change();closeModal();render();toast(n+' ingepland')};openModal('Inplannen · '+acts.length,modalForm(modalField('date','Reisdag',selectedDay(t)||t.start||'','date','required '+(t.start?'min="'+esc(t.start)+'" ':'')+(t.end?'max="'+esc(t.end)+'"':''))+(single?modalField('time','Tijd (optioneel)','','time'):'<p class="full-row">Meerdere uitjes flexibel op de gekozen dag.</p>'),'Controleer'),fd=>{const date=String(fd.get('date')||''),time=String(fd.get('time')||'');if(!rm216Date(date)||t.start&&date<t.start||t.end&&date>t.end||time&&clockMinutes(time)===null){toast('Kies een geldige reisdag en tijd.');return}const checks=acts.map(a=>({a,issues:rm219PlanChecks(a,date,time,t)}));openModal('Bezoekcontrole',modalForm('<div class="full-row"><p>'+esc(formatDate(date)+(time?' · '+time:''))+'</p>'+checks.map(({a,issues})=>'<div class="rm219-plancheck"><strong>'+esc(a.title)+'</strong><p>'+esc(issues.length?issues.join(' · '):'Past volgens aangeleverde bron (geen live controle)')+'</p>'+(issues.length&&a.website?rm215External(a.website,'Controleer website','link'):'')+'</div>').join('')+(checks.some(x=>x.issues.length)?'<label class="rm217-check"><input type="checkbox" name="confirm" required> Ik plan bewust voorlopig in.</label>':'')+'</div>','Inplannen'),cf=>{if(checks.some(x=>x.issues.length)&&!cf.get('confirm'))return;finish(date,time)})})};
async function rm219LookupPhoto(t,x,act,auto=false){const v=rm219Init(rm216View(t));if(v.photoStates.get(x.id)==='loading')return;v.photos=true;v.photoStates.set(x.id,'loading');if(page==='discover'&&$('#overlay').hidden)render();try{const title=x.name.replace(/[^\p{L}\p{N} -]/gu,' ').trim();if(!title)throw Error('Geen naam');const u=new URL('https://commons.wikimedia.org/w/api.php');for(const [k,value] of Object.entries({action:'query',format:'json',origin:'*',generator:'search',gsrsearch:title,gsrnamespace:'6',gsrlimit:'8',prop:'imageinfo|coordinates',iiprop:'url|extmetadata',iiurlwidth:'640'}))u.searchParams.set(k,value);const res=await fetch(u,{credentials:'omit',referrerPolicy:'no-referrer'});if(!res.ok)throw Error('HTTP '+res.status);const data=await res.json();if(!ready||trip()!==t)return;const options=Object.values(data.query?.pages||{}).map(p=>{const i=p.imageinfo?.[0];if(!i)return null;const txt=s=>String(s||'').replace(/<[^>]*>/g,'').trim();const photo=rm217Photo({url:i.thumburl||i.url,source:i.descriptionurl,credit:txt(i.extmetadata?.Artist?.value).slice(0,200),license:txt(i.extmetadata?.LicenseShortName?.value),checkedOn:new Date().toLocaleDateString('sv-SE'),kind:x.category==='event'?'location':undefined});if(!photo)return null;const c=p.coordinates?.[0],distance=c?rm216Dist(x,c):null;const exact=rmNorm(p.title).includes(rmNorm(x.name))&&distance!==null&&distance<.3&&x.category!=='event';return {photo,label:p.title.replace(/^File:/,''),exact}}).filter(Boolean);v.photoCandidates.set(x.id,options);const best=options.filter(p=>p.exact);if(best.length===1){x.photo=best[0].photo;if(act){act.discovery.photo=x.photo;change()}v.photoStates.set(x.id,'found')}else v.photoStates.set(x.id,options.length?'candidates':'none');if(!auto&&options.length!==0&&best.length!==1)rm219PhotoChooser(t,x,act);else if(!auto&&act)rm219Detail(t,x,act);else if(!auto&&!$('#overlay').hidden)rm219Detail(t,x);else if(page==='discover')render()}catch(e){v.photoStates.set(x.id,'error');if(!auto)toast('Fotozoekactie mislukt; probeer opnieuw of voeg zelf een foto toe.');if(page==='discover'&&$('#overlay').hidden)render()}}
function rm219PhotoChooser(t,x,act){const v=rm219View(t),id=esc(act?.id||x.id),flag=act?' data-activity="yes"':'';openModal('Kies passende foto','<p>Controleer of dit werkelijk de locatie of het evenement toont. Een locatiefoto is geen evenementfoto.</p>'+ (v.photoCandidates.get(x.id)||[]).map((p,i)=>'<div class="rm219-photo-option"><img src="'+esc(p.photo.url)+'" referrerpolicy="no-referrer" alt="'+esc(p.label)+'"><p>'+esc(p.label)+' · '+esc(p.photo.credit)+' · '+esc(p.photo.license)+'</p>'+rm215External(p.photo.source,'Bron','link')+btn('Gebruik foto','rm219-photo-pick','button','data-id="'+id+'" data-index="'+i+'"'+flag)+'</div>').join('')+'<div class="dialog-actions">'+btn('Sluiten','close','subtle')+'</div>')}
async function rm219AutoPhotos(t){const v=rm219Init(rm216View(t));if(!v.photos||v.autoBusy||navigator.onLine===false)return;v.autoBusy=true;try{const rows=rm219Candidates(t).filter(x=>!x.photo&&!v.photoStates.has(x.id)).slice(0,20);for(let i=0;i<rows.length&&ready&&trip()===t&&v.photos;i+=2)await Promise.all(rows.slice(i,i+2).map(x=>rm219LookupPhoto(t,x,null,true)))}finally{v.autoBusy=false}}
function rm219Action(a,b,t){const v=rm219Init(rm216View(t)),id=b.dataset.id,act=t.activities.find(a=>a.id===id),x=b.dataset.activity==='yes'?act?.discovery:v.results.find(x=>x.id===id);switch(a){
 case 'rm220-interests':rm220Interests(t);break;
 case 'rm220-interests-all':for(const e of document.querySelectorAll?.('#modal-form input[name=category]')||[])e.checked=false;break;
 case 'rm220-prefs':rm220Preferences(t);break;
 case 'rm219-verify':if(!$('#overlay').hidden)closeModal();rm219VerifyModal(t,'');break;
 case 'rm219-research':rm219Research(t);break;
 case 'rm219-geo':if(!$('#overlay').hidden)closeModal();rm216Read(t);if(!rm216KeyValue()){toast('Stel eerst een Geoapify-sleutel in.');break}if(!v.verifiedCenter)rm219VerifyModal(t,'geo');else rm219OriginalSearch(t,true);break;
 case 'rm219-geo-center':{const c=v.choices[Number(b.dataset.index)];if(c){v.confirmCenter=c;openModal('Bevestig zoekcentrum','<p><strong>'+esc(c.label)+'</strong></p><p>Ingevoerd land: '+esc(v.country)+'</p><div class="dialog-actions">'+btn('Annuleren','close','subtle')+btn('Dit is de juiste plaats','rm219-center-confirm','button')+'</div>')}}break;
 case 'rm219-center-confirm':if(v.confirmCenter){v.center=v.confirmCenter;v.country=v.center.country;v.confirmCenter=null;v.verifiedCenter=true;v.choices=[];v.status='Plaats en land bevestigd.';closeModal();render();if(v.nextSearch==='research')rm219Research(t);else if(v.nextSearch==='geo')rm219OriginalSearch(t,true)}break;
 case 'rm219-review-options':if(x)rm219ReviewOptions(t,x,b.dataset.review==='yes');break;
 case 'rm219-photo-view':if(x)rm219PhotoPreview(t,x,b.dataset.activity==='yes'?act:null,b.dataset.detail==='yes');break;
 case 'rm219-photo-back':if(x)rm219Detail(t,x,b.dataset.activity==='yes'?act:null);break;
 case 'rm219-discover-options':openModal('Ontdekken · opties','<div class="rm219-menu-list">'+btn('Interesses & bronnen','discoverprefs','rf-link')+btn('Controleer plaats','rm219-verify','rf-link')+btn('Kaartzoeken'+(!rm216KeyValue()?' (sleutel nodig)':''),'rm219-geo','rf-link')+btn(v.photos?'Foto’s uit':'Foto’s aan','rm219-menu-photos','rf-link')+(v.hidden.size?btn('Herstel overslagen','rm219-menu-unhide','rf-link'):'')+'<p class="rm219d-hint">Veeg naar rechts om te bewaren, naar links om over te slaan. Gebruik het uitjesmenu als je niet kunt swipen.</p></div>');break;
 case 'rm219-menu-step':closeModal();v.cursor+=Number(b.dataset.delta);render();break;
 case 'rm219-menu-photos':closeModal();rm219Action('rm219-photos',b,t);break;
 case 'rm219-menu-unhide':closeModal();rm219OriginalAction('rm217-unhide',b,t);break;
 case 'rm219-queue-options':{const rows=rm219QueueRows(t).filter(z=>v.queueFilter==='all'||(z.discoveryPreference==='maybe'?'maybe':'yes')===v.queueFilter);openModal('Inplanlijst · opties','<div class="rm219-menu-list">'+btn('+ Idee','add-activity','rf-link')+btn('+ Link','rm217-link','rf-link')+btn(rows.length&&rows.every(z=>v.queue.has(z.id))?'Deselecteer getoonde':'Selecteer getoonde','rm219-queue-select-all','rf-link')+'</div>');break}
 case 'rm219-queue-select-all':closeModal();rm216Action('rm217-queue-all',b,t);break;
 case 'rm219-view':if(b.dataset.value==='cards'&&v.view!=='cards')v.cursor=0;v.view=b.dataset.value;render();break;
 case 'rm219-step':v.cursor+=Number(b.dataset.delta);render();break;
 case 'rm219-save':case 'rm219-maybe':case 'rm219-skip':rm219Decision(t,id,a.split('-').pop(),b.dataset.review==='yes');break;
 case 'rm219-undo':rm219Undo(t,b.dataset.review==='yes');break;
 case 'rm219-detail':if(x)rm219Detail(t,x,t.activities.find(a=>a.discoveryStage==='discover'&&a.discovery&&rm216Same(a.discovery,x)));break;
 case 'rm219-saved-detail':if(act?.discovery)rm219Detail(t,act.discovery,act);else if(act)rm219OriginalEventDetail(t,'activity:'+id);break;
 case 'rm219-original-detail':if(act)rm219OriginalEventDetail(t,'activity:'+id);break;
 case 'rm219-return':if(act)openModal('Terug naar Ontdek?','<p>Dit uitje staat weer bij Ontdek. Datum en tijd vervallen; eerdere planning, foto’s, bronnen, bijlagen en notities blijven behouden. Reserveringen worden niet geannuleerd.</p><div class="dialog-actions">'+btn('Annuleren','close','subtle')+btn('Terugzetten','rm219-confirm-return','button','data-id="'+esc(id)+'"')+'</div>');break;
 case 'rm219-confirm-return':if(act)rm219Return(t,act);break;
 case 'rm219-return-save':if(act){delete act.discoveryStage;change();closeModal();render();toast('Terug in Inplanlijst')}break;
 case 'rm219-category-edit':if(x){openModal('Groep wijzigen',modalForm(modalSelect('category','Groep',Object.keys(RM216_GROUPS).map(k=>RM216_GROUPS[k][0]),RM216_GROUPS[x.category][0])),fd=>{const k=Object.keys(RM216_GROUPS).find(k=>RM216_GROUPS[k][0]===fd.get('category'));if(k){x.category=k;if(act)change();else rm222Persist(t,v);rm219Detail(t,x,act&&b.dataset.activity==='yes'?act:null)}})}break;
 case 'rm219-queue-clear':v.queue.clear();render();break;
 case 'rm219-next-ring':case 'rm219-prev-ring':{if(a==='rm219-next-ring'){if(v.radius>=200)break;v.ringMin=v.radius;v.radius=Math.min(200,v.radius+10)}else{v.radius=v.ringMin;v.ringMin=Math.max(0,v.ringMin-10)}v.cursor=0;v.status='Zoekring '+v.ringMin+'–'+v.radius+' km. Eerdere resultaten behouden.';mobileFolds.set(JSON.stringify([t.id,'discover','rm219:search']),true);render();break}
 case 'rm219-photos':v.photos=!v.photos;render();if(v.photos)rm219AutoPhotos(t);break;
 case 'rm219-photo-search':if(x){if(v.photoCandidates.get(x.id)?.length)rm219PhotoChooser(t,x,b.dataset.activity==='yes'?act:null);else rm219LookupPhoto(t,x,b.dataset.activity==='yes'?act:null)}break;
 case 'rm219-photo-pick':if(x){const p=v.photoCandidates.get(x.id)?.[Number(b.dataset.index)]?.photo;if(p){x.photo=p;v.photoStates.set(x.id,'found');if(b.dataset.activity==='yes')change();else rm222Persist(t,v);rm219Detail(t,x,b.dataset.activity==='yes'?act:null)}}break;
 case 'rm219-photo-edit':if(x)rm217PhotoModal(t,x,b.dataset.activity==='yes'?act:null);break;
 default:return false}return true}
rm216Action=function(a,b,t){if(a.startsWith('rm219-')||a.startsWith('rm220-'))return rm219Action(a,b,t);if(a==='rm216-detail')return rm219Action('rm219-detail',b,t);if(a==='rm216-research')return rm219Action('rm219-research',b,t);if(a==='rm217-queue-all'){const v=rm219Init(rm216View(t)),rows=rm219QueueRows(t).filter(z=>v.queueFilter==='all'||(z.discoveryPreference==='maybe'?'maybe':'yes')===v.queueFilter),all=rows.every(z=>v.queue.has(z.id));for(const z of rows)all?v.queue.delete(z.id):v.queue.add(z.id);render();return true}return rm219OriginalAction(a,b,t)};
rm216Discover=rm219Discover;rm216Queue=rm219Queue;rm216Detail=rm219Detail;rm216Prompt=rm219Prompt;
rm215EventDetail=function(t,key,eid){const a=key?.startsWith('activity:')?t.activities.find(a=>'activity:'+a.id===key):null;if(a?.discovery)rm219Detail(t,a.discovery,a);else rm219OriginalEventDetail(t,key,eid)};
// A familiar swipe reveals the action below the foreground, rather than moving a label.
let rm219Gesture=null,rm219SuppressClickUntil=0,rm219Commit=null;
function rm219SwipeDirection(dx,dy,width=320){const threshold=Math.max(65,width*.35);return Math.abs(dx)>=threshold&&Math.abs(dx)>Math.abs(dy)*1.35?(dx>0?'save':'skip'):null}
function rm219ClearGesture(animate=false){const g=rm219Gesture;rm219Gesture=null;if(g){g.card.classList.remove('rm219-dragging');if(animate)g.card.classList.add('rm219-snapback');else g.card.classList.remove('rm219-drag-save','rm219-drag-skip');g.card.style?.removeProperty('--rm219-drag');try{if(g.card.hasPointerCapture?.(g.pointer))g.card.releasePointerCapture(g.pointer)}catch{};if(animate)setTimeout(()=>{if(!g.card.classList.contains('rm219-dragging')&&!g.card.classList.contains('rm219-committing'))g.card.classList.remove('rm219-snapback','rm219-drag-save','rm219-drag-skip')},170)}}
document.addEventListener('pointerdown',e=>{if(!ready||!['discover','inplan'].includes(page)||rm219Commit||e.isPrimary===false||e.button!==0)return;const card=e.target.closest?.('[data-rm219-swipe]');if(!card||e.target.closest?.('.rm219-action-menu,a,input,select,textarea,button:not([data-rm219-swipe-start])'))return;rm219ClearGesture();const width=card.clientWidth||320;rm219Gesture={id:card.dataset.rm219Swipe,review:card.dataset.rm219Review==='yes',mode:card.dataset.rm219Mode||'discover',page,pointer:e.pointerId,x:e.clientX,y:e.clientY,card,width,axis:null,trip:trip()}},{passive:true});
document.addEventListener('pointermove',e=>{const g=rm219Gesture;if(!g||g.pointer!==e.pointerId)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.axis&&Math.max(Math.abs(dx),Math.abs(dy))>=12){g.axis=Math.abs(dx)>Math.abs(dy)*1.25?'x':'y';if(g.axis==='x'){g.card.classList.add('rm219-dragging');try{g.card.setPointerCapture?.(e.pointerId)}catch{}}}if(g.axis!=='x')return;g.card.classList.toggle('rm219-drag-save',dx>12);g.card.classList.toggle('rm219-drag-skip',dx< -12);g.card.style?.setProperty('--rm219-drag',Math.min(g.width,Math.max(-g.width,dx))+'px');if(e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('pointerup',e=>{const g=rm219Gesture;if(!g||g.pointer!==e.pointerId)return;const dx=e.clientX-g.x,dy=e.clientY-g.y,dir=g.axis!=='y'&&rm219SwipeDirection(dx,dy,g.width);if(g.axis==='x'||dir){rm219SuppressClickUntil=Date.now()+400;if(e.cancelable)e.preventDefault()}if(!dir){rm219ClearGesture(true);return}rm219Gesture=null;rm219Commit=g;g.card.classList.remove('rm219-dragging','rm219-snapback','rm219-drag-save','rm219-drag-skip');g.card.classList.add('rm219-committing',dir==='save'?'rm219-drag-save':'rm219-drag-skip');g.card.style?.setProperty('--rm219-drag',(dir==='save'?g.width:-g.width)+'px');try{if(g.card.hasPointerCapture?.(g.pointer))g.card.releasePointerCapture(g.pointer)}catch{};setTimeout(()=>{if(rm219Commit!==g)return;rm219Commit=null;if(ready&&page===g.page&&trip()===g.trip){if(g.mode==='queue')rm222QueueSwipe(g.trip,g.id,dir);else rm219Decision(g.trip,g.id,dir,g.review)}},150)});
document.addEventListener('pointercancel',e=>{if(rm219Gesture?.pointer===e.pointerId)rm219ClearGesture(true)},{passive:true});
document.addEventListener('click',e=>{if(Date.now()<rm219SuppressClickUntil&&e.detail!==0){rm219SuppressClickUntil=0;e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('change',e=>{if(!ready||page!=='inplan')return;const v=rm219Init(rm216View(trip()));if(e.target.id==='rm219-queue-filter'&&['all','yes','maybe'].includes(e.target.value)){v.queueFilter=e.target.value;render()}if(e.target.id==='rm219-queue-sort'&&['category','name','duration','distance'].includes(e.target.value)){v.queueSort=e.target.value;render()}});
document.addEventListener('error',e=>{const img=e.target;if(img?.dataset?.rm219PreviewImage!==undefined){img.hidden=true;const message=document.createElement('p');message.textContent='Foto kon niet worden geladen. Gebruik de fotobron hieronder.';img.parentNode?.insertBefore(message,img.nextSibling);return}if(img?.dataset?.rm219Photo&&ready){const v=rm216View(trip()),a=trip().activities.find(a=>a.id===img.dataset.rm219Photo);v.photoStates.set(a?.discovery?.id||img.dataset.rm219Photo,'error');img.hidden=true;const figure=img.closest('figure');if(figure){const target=img.closest('.rm219-photo-view');if(target)target.hidden=true;const b=document.createElement('button');b.className='rf-link';b.dataset.action='rm219-photo-search';b.dataset.id=img.dataset.rm219Photo;if(a)b.dataset.activity='yes';b.textContent='Foto laden mislukt · zoek opnieuw';figure.appendChild(b)}}},true);


// 0.2.19 test d: overview-first, planning date-first. No external live opening or travel-time promise.
function rm219dState(t){const v=rm219Init(rm216View(t));if(v.planDate===undefined){v.planDate='';v.planAll=false;v.slotFrom='';v.slotTo='';v.planGroup='all';v.planMax='';v.expanded='';v.preferenceUndo=null}return v}
function rm219dValidDate(t,date){return !!rm216Date(date)&&(!t.start||date>=t.start)&&(!t.end||date<=t.end)}
function rm219dDayLabel(date){return new Intl.DateTimeFormat('nl-NL',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'))}
function rm219dDuration(a){const n=a?.discoveryOwnDuration??a?.discovery?.durationMinutes??planDuration(a?.durationMinutes);return Number.isInteger(n)&&n>0?n:null}
function rm219dSlot(v){const start=clockMinutes(v.slotFrom),end=clockMinutes(v.slotTo);if(!v.slotFrom&&!v.slotTo)return {start:null,end:null,valid:true};return {start,end,valid:start!==null&&end!==null&&start<end}}
function rm219dBusy(t,date,except){const busy=[],uncertain=[];for(const a of t.activities.filter(a=>a.id!==except&&a.date===date&&a.visitStatus!=='Overgeslagen')){const start=clockMinutes(a.time),explicitEnd=clockMinutes(a.endTime),duration=rm219dDuration(a),end=explicitEnd!==null?explicitEnd:start!==null&&duration?start+duration:null;const fixed=!!a.time&&(a.timeMode!=='flex'||a.status==='Bevestigd');if(fixed&&start!==null&&end!==null&&end>start&&end<=1440)busy.push([start,end]);else uncertain.push(a.title)}
 for(const l of t.legs){if(l.start===date&&l.end===date&&clockMinutes(l.time)!==null&&clockMinutes(l.arrival)!==null&&clockMinutes(l.arrival)>clockMinutes(l.time))busy.push([clockMinutes(l.time),clockMinutes(l.arrival)]);else if(l.start===date||l.end===date)uncertain.push(l.name||l.type)}
 for(const s of t.stays)if(s.start===date||s.end===date)uncertain.push(s.name||s.type);
 for(const r of t.routeSegments.filter(r=>r.date===date))uncertain.push(r.from+' – '+r.to);
 return {busy:busy.sort((a,b)=>a[0]-b[0]),uncertain}}
function rm219dFit(t,a,date,slot={start:null,end:null,valid:true}){
 const d=a.discovery,duration=rm219dDuration(a),result=(kind,reason,at=null)=>({kind,reason,at,duration});
 if(!rm219dValidDate(t,date)||!slot.valid)return result('unknown','Geen geldige dag of tijdsperiode');
 if(d?.eventFrom&&date<d.eventFrom||d?.eventTo&&date>d.eventTo)return result('no','Buiten evenementperiode');
 if(d?.booking==='unavailable')return result('no','Tickets niet beschikbaar gemeld');
 const opening=d?rm219Open(d,date):'unknown';if(opening==='no')return result('no','Gesloten volgens bron');
 if(opening!=='yes')return result('unknown','Opening op deze dag niet vastgesteld');
 const windows=rm219Windows(d),period=slot.start!==null;
 if(!period){if(duration&&windows.length&&!windows.some(w=>clockMinutes(w.end)-clockMinutes(w.start)>=duration))return result('no','Bekende bezoekduur past niet binnen opening');return result('fit',!duration?'Open volgens bron · duur onbekend':'Open volgens bron')}
 if(!duration||!windows.length)return result('unknown',!duration?'Bezoekduur onbekend':'Openingstijden onbekend');
 if(duration>slot.end-slot.start)return result('no','Bezoekduur te lang voor tijdslot');
 const {busy,uncertain}=rm219dBusy(t,date,a.id);
 for(const w of windows){let at=Math.max(slot.start,clockMinutes(w.start)),end=Math.min(slot.end,clockMinutes(w.end)),last=clockMinutes(w.lastAdmission);if(last===null)last=end;
  for(const [s,e] of busy){if(e<=at)continue;if(s>=at+duration)break;at=Math.max(at,e)}
  if(at+duration<=end&&at<=last&&at+duration<1440)return result('fit',uncertain.length?'Past qua opening en duur · planning nog controleren':'Past qua opening en duur',at);
 }
 return result('no','Geen passend tijdslot binnen opening en bekende vaste afspraken')
}
function rm219dTone(k){return RM219_TONES[k]||'#40536b'}
function rm219dIcon(k){return '<span class="rm219-group-icon rm219d-typeicon" style="--rm219-tone:'+rm219dTone(k)+'" aria-label="'+esc(rm219Category(k)[0])+'">'+icon(rm219Category(k)[1])+'</span>'}
function rm219dPref(a){return a.discoveryPreference==='maybe'?'maybe':'yes'}
function rm219dPrefBadge(a){return '<span class="rm219d-pref '+rm219dPref(a)+'" title="'+(rm219dPref(a)==='maybe'?'Misschien':'Wil bezoeken')+'" aria-label="'+(rm219dPref(a)==='maybe'?'Misschien':'Wil bezoeken')+'">'+(rm219dPref(a)==='maybe'?'?':'✓')+'<span class="rm219d-pref-text">'+(rm219dPref(a)==='maybe'?' Misschien':' Zeker')+'</span></span>'}
function rm219dFeedback(v,mode){return mode==='discover'&&v.undo.length?'<div class="rm219d-undo">'+btn('Ongedaan maken','rm219-undo','rf-link')+'</div>':mode==='queue'&&v.preferenceUndo?'<div class="rm219d-undo">'+btn('Ongedaan maken','rm219-pref-undo','rf-link')+'</div>':''}
function rm219dRow(t,x,mode,fit=null){const v=rm219dState(t),saved=mode==='queue',a=saved?x:null,d=saved?a.discovery:x,id=x.id,k=saved?rm219Group(a):x.category,title=saved?a.title:x.name,key=mode+':'+id,expanded=v.expanded===key,dur=saved?rm219dDuration(a):d?.durationMinutes,km=saved?rm216Dist(v.center,d):x.km;
 const meta=[dur?dur+' min'+(a?.discoveryOwnDuration?' eigen':''):'',d?.routeKm?'Route '+String(d.routeKm).replace('.',',')+' km':'',Number.isFinite(km)?km.toFixed(1).replace('.',',')+' km hemelsbreed':'',fit?.at!==null&&fit?.at!==undefined?'vanaf '+minuteClock(fit.at):''].filter(Boolean).join(' · ');
 const foreground='<div class="rm219d-row" data-rm219-swipe="'+esc(id)+'" data-rm219-mode="'+mode+'"><button class="rm219d-rowhit" data-action="rm219-row-expand" data-id="'+esc(id)+'" data-mode="'+mode+'" data-rm219-swipe-start aria-expanded="'+expanded+'">'+rm219dIcon(k)+'<span class="rm219d-rowcopy"><strong>'+esc(title)+'</strong><small>'+esc(rm219Category(k)[0]+(meta?' · '+meta:''))+'</small></span>'+'<span class="rm219d-chevron" aria-hidden="true">'+(expanded?'⌃':'⌄')+'</span></button>'+(saved?rm222PrefButton(a):'')+(saved&&v.planDate?rm219ePickButton(t,a,fit):'')+'</div>';
 const back='<div class="rm219-swipe-back" aria-hidden="true"><span class="rm219-swipe-keep">✓ '+(saved?'Naar Ontdek':'Bewaren')+'</span><span class="rm219-swipe-skip '+''+'">'+'× Verwijderen'+'</span></div>';
 let quick='';if(expanded){const desc=d?.why||d?.description||a?.info||'';const date=saved?v.planDate:v.date;quick='<div class="rm219d-quick">'+(d&&d.photo&&v.photos?rm219PhotoHtml(d,v,a):'')+(desc?'<p>'+esc(desc.length>260?desc.slice(0,260).replace(/\s+\S*$/,'')+'…':desc)+'</p>':'')+(d?rm219StatusRow(d,date)+'<div class="rm219-micro"><span>'+esc(rm219Price(d))+'</span>'+'</div>':'')+(saved?btn('Eigen bezoekduur','rm222-duration','rf-link','data-id="'+esc(id)+'"'):'')+(fit?'<p class="rm219d-fitnote">'+esc(fit.reason)+'</p>':'')+btn('Details',saved?'rm219-saved-detail':'rm219-detail','button','data-id="'+esc(id)+'"')+(!saved?btn('Meer opties','rm219-review-options','rf-link','data-id="'+esc(id)+'"'):'')+'</div>'}
 return '<article class="rm219d-entry"><div class="rm219-swipe-shell rm219d-swipe">'+back+foreground+'</div>'+quick+'</article>'
}
function rm219dQueueFilter(v,all){return all.filter(a=>(v.queueFilter==='all'||rm219dPref(a)===v.queueFilter)&&(v.planGroup==='all'||rm219Group(a)===v.planGroup)&&(!v.planMax||rm219dDuration(a)===null||rm219dDuration(a)<=Number(v.planMax))).sort((a,b)=>v.queueSort==='duration'?(rm219dDuration(a)??Infinity)-(rm219dDuration(b)??Infinity)||a.title.localeCompare(b.title,'nl'):v.queueSort==='distance'?(rm216Dist(v.center,a.discovery)??Infinity)-(rm216Dist(v.center,b.discovery)??Infinity)||a.title.localeCompare(b.title,'nl'):v.queueSort==='category'?rm219Category(rm219Group(a))[0].localeCompare(rm219Category(rm219Group(b))[0],'nl')||a.title.localeCompare(b.title,'nl'):a.title.localeCompare(b.title,'nl'))}
function rm219dSelect(label,id,options,value){return '<label class="rm219d-filter"><span>'+esc(label)+'</span><select id="'+id+'" aria-label="'+esc(label)+'">'+options.map(([k,l])=>'<option value="'+esc(k)+'" '+(value===k?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>'}
function rm219dFilters(t,v,day){const groups=[...new Set(rm219QueueRows(t).map(rm219Group))].sort();return '<details class="rm219d-filters" '+mobileFoldAttrs(t,'rm219d:filters',false)+'><summary><strong>Filters'+(v.queueFilter!=='all'||v.planGroup!=='all'||v.planMax||v.slotFrom||v.slotTo?' · actief':'')+'</strong><span>⌄</span></summary><div class="rm219d-filtergrid">'+rm219dSelect('Voorkeur','rm219-queue-filter',[['all','Alle'],['yes','Wil bezoeken'],['maybe','Misschien']],v.queueFilter)+rm219dSelect('Groep','rm219d-group',[['all','Alle'],...groups.map(k=>[k,rm219Category(k)[0]])],v.planGroup)+rm219dSelect('Max. duur','rm219d-max',[['','Alle'],['30','30 min'],['60','1 uur'],['90','1,5 uur'],['120','2 uur'],['240','4 uur']],v.planMax)+rm219dSelect('Sorteer','rm219-queue-sort',[['name','Naam'],['category','Groep'],['duration','Duur'],['distance','Afstand']],v.queueSort)+'</div>'+(day?'<div class="rm219d-slots"><label>Van<input type="time" id="rm219d-from" value="'+esc(v.slotFrom)+'"></label><label>Tot<input type="time" id="rm219d-to" value="'+esc(v.slotTo)+'"></label></div><p class="rm219d-hint">Tijdslot optioneel · beide tijden invullen. Reistijd niet inbegrepen.</p>':'')+btn('Wis filters','rm219-filter-reset','rf-link')+'</details>'}
function rm219dAgenda(t,v){const events=itineraryEvents(t),{dates,truncated}=itineraryDates(t,events);return '<div class="rm219d-heading"><h2>Kies een reisdag</h2>'+btn('⋯','rm219-queue-options','rm219-morebutton','aria-label="Inplanlijst opties"')+'</div><div class="rm219d-agenda">'+dates.map(date=>{const es=events.filter(e=>e.date===date),n=rm219QueueRows(t).filter(a=>rm219dFit(t,a,date).kind==='fit').length,u=rm219QueueRows(t).filter(a=>rm219dFit(t,a,date).kind==='unknown').length;return '<button class="rm219d-agenda-row" data-action="rm219-plan-day" data-date="'+date+'"><span><strong>'+esc(rm219dDayLabel(date))+'</strong><small>'+es.length+' gepland · '+n+' bevestigd · '+u+' te controleren</small></span><span aria-hidden="true">›</span></button>'}).join('')+'</div>'+(!dates.length?'<p>Vul eerst de reisperiode in bij Reisgegevens.</p>':'')+(truncated?'<p class="small">Maximaal 366 opeenvolgende reisdagen getoond.</p>':'')+btn('Alle bewaarde ideeën · '+rm219QueueRows(t).length,'rm219-all-ideas','subtle rm219d-all')}
function rm219dPlanned(t,date){const rows=rm215DayRows(t,date);return rows.length?'<details class="rm219d-planned" '+(rm215Ordering(t,date)?'open':mobileFoldAttrs(t,'rm219d:planned:'+date,false))+'><summary><strong>Gepland · '+rows.length+'</strong><span>⌄</span></summary>'+rows.map((row,i)=>row.r?rm215RouteLine(t,row,date,i,rows.length):rm215EventCard(t,row.e,row,date,i,rows.length)).join('')+btn(rm215Ordering(t,date)?'Gereed':'Volgorde wijzigen','rm215-order-toggle','rf-link','data-date="'+date+'"')+'</details>':'<div class="rm219d-plannedempty">Nog niets gepland</div>'}
function rm219dQueue(t){const v=rm219eState(t);if(v.planDate&&!rm219dValidDate(t,v.planDate))v.planDate='';const nav=rm216Nav(t,'inplan'),all=rm219QueueRows(t);if(!v.planDate&&!v.planAll)return nav+rm219dAgenda(t,v);
 const rows=rm219dQueueFilter(v,all),day=v.planDate,slot=rm219dSlot(v),checks=day?rows.map(a=>{const fit=rm219dFit(t,a,day,slot);return {a,fit:v.planMax&&fit.kind==='fit'&&rm219dDuration(a)===null?{...fit,kind:'unknown',reason:'Bezoekduur onbekend voor gekozen maximum'}:fit}}):[],fit=day?checks.filter(x=>x.fit.kind==='fit'):rows.map(a=>({a,fit:null})),unknown=day?checks.filter(x=>x.fit.kind==='unknown'):[],no=day?checks.filter(x=>x.fit.kind==='no'):[];
 const view='<div class="rm219d-heading"><h2>'+esc(day?rm219dDayLabel(day):'Bewaarde ideeën')+'</h2>'+btn('⋯','rm219-queue-options','rm219-morebutton','aria-label="Inplanlijst opties"')+'</div><div class="rm219d-dayactions">'+btn('Andere dag','rm219-plan-agenda','subtle')+(day?btn('Programma','rm219-order-day','rf-link','data-date="'+day+'" data-view-only="yes"'):'')+'</div>';
 const list=fit.map(({a,fit})=>rm219dRow(t,a,'queue',fit)).join('');const map=fit.filter(x=>x.a.discovery).map(({a})=>({...a.discovery,id:a.id,name:a.title}));
 return nav+view+(day?rm219dPlanned(t,day):'')+rm219dFilters(t,v,!!day)+rm219dFeedback(v,'queue')+rm219eBar(t)+'<div class="rm219d-heading rm219d-listheading"><strong>'+fit.length+' '+(day?'bevestigd · '+unknown.length+' te controleren':'ideeën')+'</strong><div class="rm219-segments">'+btn('Lijst','rm217-queue-view','rm219-tab '+(v.queueView==='list'?'active':''),'data-value="list"')+btn('Kaart','rm217-queue-view','rm219-tab '+(v.queueView==='map'?'active':''),'data-value="map"')+'</div></div>'+(!slot.valid&&day?'<p class="rm219d-alert">Vul beide tijden in; eindtijd na begintijd.</p>':(v.queueView==='map'&&day&&(fit.length||unknown.length)?(unknown.length?btn('Controleer openingstijden','rm221b-batch','subtle'):'')+rm219eMap(t,[...fit,...unknown]):v.queueView==='map'&&map.length?rm216Map(map,{...v,selected:new Set()},'rm219-saved-detail'):'<div class="rm219d-list">'+(list||'<p>Geen passende uitjes.</p>')+'</div>')+(day&&unknown.length&&v.queueView!=='map'?'<details class="rm219d-unknown" '+mobileFoldAttrs(t,'rm219d:unknown:'+day,false)+'><summary><strong>Nog te controleren · '+unknown.length+'</strong><span>⌄</span></summary><p class="rm219d-hint">Niet bevestigd voor deze dag of tijd. Controleer vóór inplannen.</p>'+btn('Controleer openingstijden','rm221b-batch','subtle')+unknown.map(({a,fit})=>rm219dRow(t,a,'queue',fit)).join('')+'</details>':'')+(no.length?'<p class="rm219d-hint">'+no.length+' niet passend (gesloten, buiten periode of te weinig tijd).</p>':''))+rm219eTray(t)+'<p class="rm219d-hint">'+(day?'Tik + om toe te voegen in volgorde. ':'')+'Veeg rechts: terug naar Ontdek. Links: verwijderen.</p>'}
function rm219dPreference(t,id,value){const a=rm219QueueRows(t).find(a=>a.id===id),v=rm219dState(t);if(!a||!['yes','maybe'].includes(value))return false;const previous=rm219dPref(a);if(previous===value){toast(value==='yes'?'Al gemarkeerd als wil bezoeken':'Al gemarkeerd als misschien');closeModal();render();return true}v.preferenceUndo={id,previous};a.discoveryPreference=value;change();closeModal();render();toast(value==='yes'?'Wil bezoeken':'Misschien');return true}
function rm219dOpenPlan(t,a,move=false){if(!a||move!==!!a.date)return;const v=rm219dState(t),preferred=move?a.date:v.planDate||selectedDay(t)||t.start||'',slot=!move&&v.planDate===preferred?rm219dSlot(v):{start:null,end:null,valid:true};const fit=rm219dFit(t,a,preferred,slot),suggested=move?a.time||'':fit.at===null?'':minuteClock(fit.at);
 openModal(move?'Verplaatsen':'Inplannen',modalForm('<div class="full-row"><strong>'+esc(a.title)+'</strong></div>'+modalField('date','Reisdag',preferred,'date','required '+(t.start?'min="'+esc(t.start)+'" ':'')+(t.end?'max="'+esc(t.end)+'"':''))+modalField('time','Begintijd (optioneel)',suggested,'time')+'<p class="full-row rm219d-hint">'+(move?'Controleer reservering en route. Externe boekingen veranderen niet.':'Zonder tijd blijft het uitje flexibel; geef een tijd op om een tijdslot vast te leggen.')+'</p>','Controleer'),fd=>{
 const date=String(fd.get('date')||''),time=normalizeClock(String(fd.get('time')||''));if(!rm219dValidDate(t,date)||time===null){toast('Kies een geldige dag en tijd.');return}
 if(move&&date===a.date&&time===(a.time||'')){closeModal();return}
 const duration=rm219dDuration(a),explicitStart=clockMinutes(time),oldDate=a.date,oldTime=a.time,oldEnd=a.endTime;
 const originalSpan=clockMinutes(oldTime)!==null&&clockMinutes(oldEnd)!==null&&clockMinutes(oldEnd)>clockMinutes(oldTime)?clockMinutes(oldEnd)-clockMinutes(oldTime):null,span=move?(originalSpan??duration):duration;
 const chosenSlot=!move&&date===v.planDate?rm219dSlot(v):{start:null,end:null,valid:true};
 if(!chosenSlot.valid){toast('Tijdslot niet geldig.');return}
 if(explicitStart!==null&&span&&explicitStart+span>=1440){toast('Bezoek eindigt buiten deze dag.');return}
 if(chosenSlot.start!==null&&(!time||explicitStart<chosenSlot.start||explicitStart>=chosenSlot.end||span&&explicitStart+span>chosenSlot.end)){toast('Kies een begintijd die binnen het gekozen tijdslot past.');return}
 const check=rm219dFit(t,a,date,chosenSlot);if(check.kind==='no'){toast(check.reason);return}
 if(explicitStart!==null&&a.discovery&&rm219Open(a.discovery,date)==='yes'&&rm219Windows(a.discovery).length&&!rm219Windows(a.discovery).some(w=>explicitStart>=clockMinutes(w.start)&&explicitStart<clockMinutes(w.end)&&(clockMinutes(w.lastAdmission)===null||explicitStart<=clockMinutes(w.lastAdmission)))){toast('Begintijd buiten bekende opening of na laatste toegang.');return}
 const exact=explicitStart!==null&&span?rm219dFit(t,{...a,discovery:a.discovery?{...a.discovery,durationMinutes:span}:a.discovery},date,{start:explicitStart,end:explicitStart+span,valid:true}):null;
 if(exact?.kind==='no'){toast(exact.reason);return}
 const busy=rm219dBusy(t,date,a.id);if(explicitStart!==null&&busy.busy.some(([s,e])=>explicitStart<e&&(span?explicitStart+span>s:explicitStart>=s))){toast('Overlap met bestaande vaste afspraak.');return}
 const issues=[...new Set([...rm219PlanChecks(a,date,time,t),...(check.kind==='unknown'?[check.reason]:[]),...(exact?.kind==='unknown'?[exact.reason]:[]),...(busy.uncertain.length?['Bestaande flexibele of onvolledig getimede onderdelen en reistijd niet volledig verrekend.']:[]),...(move&&a.ref?['Externe reservering zelf controleren.']:[])])];
 openModal(move?'Controle verplaatsing':'Controle inplanning',modalForm('<div class="full-row"><strong>'+esc(rm219dDayLabel(date)+(time?' · '+time:''))+'</strong><p>'+esc(a.title)+'</p><p>'+esc(issues.length?issues.join(' · '):'Past volgens aangeleverde bron; geen live controle. Reistijd niet inbegrepen.')+'</p>'+(issues.length?'<label class="rm217-check"><input type="checkbox" name="confirm" required> Ik heb de onzekerheden gecontroleerd en wil doorgaan.</label>':'')+'</div>',move?'Verplaatsen':'Inplannen'),cf=>{
 if(issues.length&&!cf.get('confirm'))return;if(!ready||trip()!==t||!t.activities.includes(a)||a.date!==oldDate||a.time!==oldTime||a.endTime!==oldEnd){toast('Planning gewijzigd; open opnieuw.');return}
 if(rm219dFit(t,a,date,chosenSlot).kind==='no'||explicitStart!==null&&rm219dBusy(t,date,a.id).busy.some(([s,e])=>explicitStart<e&&(span?explicitStart+span>s:explicitStart>=s))){toast('Planning gewijzigd; controleer opnieuw.');closeModal();return}
 rm215InvalidateChanged(t,'activity',a,{...a,date});if(move)a.previousPlan={date:oldDate,time:oldTime||'',endTime:oldEnd||'',timeMode:a.timeMode||''};a.date=date;a.time=time;a.endTime=time&&span?minuteClock(explicitStart+span):'';a.timeMode=time?'fixed':'flex';if(!move&&duration)a.durationMinutes=duration;delete a.discoveryStage;
 for(const d of new Set([oldDate,date].filter(Boolean))){if(t.dayPlans?.[d]){t.dayPlans[d].order=dayPlanItems(t,d,t.dayPlans[d]).map(x=>x.id);rm215MarkRouteOrder(t,d,t.dayPlans[d])}}
 v.queue.delete(a.id);v.expanded='';change();closeModal();render();toast(move?'Verplaatst · '+formatDate(date):'Ingepland · '+formatDate(date))
 })})
}
function rm219dProgramEvent(t,e,row=null,d='',idx=-1,total=0){const a=e.kind==='activity'?t.activities.find(x=>x.id===e.id):null;if(!a?.discovery)return rm219dOriginalEventCard(t,e,row,d,idx,total);
 const date=d||e.date,eid=eventIdentity(e),ordering=rm215Ordering(t,date),time=row?.flex?(row.begin!==null?'Geschat '+minuteClock(row.begin):'Flexibel'):(e.time||'Tijd onbekend'),meta=[time,e.endTime&&!row?.flex?'– '+e.endTime:'',rm219Category(a.discovery.category)[0],a.status==='Bevestigd'?'Bevestigd':''].filter(Boolean).join(' · ');
 const controls=ordering?(row?.flex?'<div class="rm215-order-actions"><button class="rm215-grip" data-rm215-grip="'+esc(eid)+'" data-date="'+esc(date)+'" aria-label="Sleep uitje">☰</button>'+btn('↑','rm215-order-move','rf-link','data-id="'+esc(eid)+'" data-date="'+esc(date)+'" data-delta="-1" '+(idx===0?'disabled':''))+btn('↓','rm215-order-move','rf-link','data-id="'+esc(eid)+'" data-date="'+esc(date)+'" data-delta="1" '+(idx===total-1?'disabled':''))+'</div>':'<small>Vast</small>'):'<span aria-hidden="true">›</span>';
 return '<article class="rm219d-program-event" data-rm215-row="'+esc(eid)+'" data-date="'+esc(date)+'"><button class="rm219d-rowhit" data-action="rm215-event-detail" data-link="'+esc(e.key)+'" data-value="'+esc(eid)+'">'+rm219dIcon(a.discovery.category)+'<span class="rm219d-rowcopy"><strong>'+esc(e.title)+'</strong><small>'+esc(meta)+'</small></span></button>'+(page==='today'&&!ordering?rm215External(rm215MapsUrl(a.mapsLink)||rm215Navigate(eventLocation(e)),'Maps','pin'):'')+controls+'</article>'
}
const rm219dOriginalEventCard=rm215EventCard,rm219dOriginalDossier=dossier,rm219dOriginalAction=rm219Action,rm219dOriginalPlanModal=rm216PlanModal,rm219dOriginalMoveDate=rm215MoveDate;
rm216PlanModal=function(t,ids){if(ids.length===1){const a=rm219QueueRows(t).find(x=>x.id===ids[0]);if(a)return rm219dOpenPlan(t,a)}return rm219dOriginalPlanModal(t,ids)};
rm215MoveDate=function(t,a){if(a?.date&&!a.discovery)return rm219dOriginalMoveDate(t,a);if(a?.date)return rm219dOpenPlan(t,a,true);if(a)return rm219dOpenPlan(t,a)};
rm215EventCard=rm219dProgramEvent;rm216Queue=rm219Queue=rm219dQueue;
dossier=function(t){if(infoView!=='timeline')return rm219dOriginalDossier(t);const events=itineraryEvents(t),{dates,truncated}=itineraryDates(t,events),undated=events.filter(e=>!e.date&&e.kind!=='activity');return rm216Nav(t,'dossier')+'<div class="rm219d-heading"><h2>Reisprogramma</h2>'+btn('⋯','rm219-program-options','rm219-morebutton','aria-label="Programma opties"')+'</div><div class="day-list rm219d-program-days">'+dates.map(d=>dayCard(t,d,events)).join('')+'</div>'+(truncated?'<p class="small">Maximaal 366 opeenvolgende reisdagen getoond.</p>':'')+(!dates.length?'<p>Nog geen reisdag.</p>':'')+(undated.length?'<details class="rm219d-unknown"><summary>Nog te plannen vervoer/verblijf · '+undated.length+'</summary>'+undated.map(e=>eventCard(t,e)).join('')+'</details>':'')+'<details class="rm219d-unknown"><summary>Algemene reisinformatie</summary>'+linkedInfoInline(t,'trip')+'</details>'};
rm219Action=function(a,b,t){const v=rm219dState(t),id=b.dataset.id,act=t.activities.find(x=>x.id===id);switch(a){
 case 'rm219-row-expand':{const key=b.dataset.mode+':'+id;v.expanded=v.expanded===key?'':key;render();return true}
 case 'rm219-plan-day':if(rm219dValidDate(t,b.dataset.date)){v.planDate=b.dataset.date;v.planAll=false;v.expanded='';v.slotFrom='';v.slotTo='';render(true)}return true;
 case 'rm219-plan-agenda':v.planDate='';v.planAll=false;v.expanded='';v.slotFrom='';v.slotTo='';render(true);return true;
 case 'rm219-all-ideas':v.planAll=true;v.planDate='';v.slotFrom='';v.slotTo='';v.expanded='';render(true);return true;
 case 'rm219-filter-reset':v.queueFilter='all';v.queueSort='name';v.planGroup='all';v.planMax='';v.slotFrom='';v.slotTo='';render();return true;
 case 'rm219-pref':return rm219dPreference(t,id,b.dataset.value);
 case 'rm219-pref-undo':{const u=v.preferenceUndo,old=u&&rm219QueueRows(t).find(x=>x.id===u.id);if(old){old.discoveryPreference=u.previous;change()}v.preferenceUndo=null;render();return true}
 case 'rm219-plan-detail':rm219dOpenPlan(t,act);return true;
 case 'rm219-move-detail':rm219dOpenPlan(t,act,true);return true;
 case 'rm219-order-day':{const d=b.dataset.date;if(!rm219dValidDate(t,d))return true;infoView='timeline';showPage('dossier');mobileFolds.set(JSON.stringify([t.id,'dossier','day:'+d]),true);if(b.dataset.viewOnly!=='yes')rm215Reorder={trip:t.id,date:d};else rm215Reorder=null;render();return true}
 case 'rm219-queue-options':openModal('Inplanlijst · opties','<div class="rm219-menu-list">'+btn('+ Idee','add-activity','rf-link')+btn('+ Link','rm217-link','rf-link')+btn('Alle bewaarde ideeën','rm219-options-ideas','rf-link')+'</div>');return true;
 case 'rm219-options-ideas':closeModal();v.planAll=true;v.planDate='';v.slotFrom='';v.slotTo='';v.expanded='';render(true);return true;
 case 'rm219-program-options':openModal('Programma · opties','<div class="rm219-menu-list">'+btn('+ Activiteit','add-activity','rf-link')+btn('Afdrukweergave','info-compact','rf-link')+btn('PDF / print','print-itinerary','rf-link')+'<p class="rm219d-hint">Tijden lokaal. Reistijd niet automatisch verrekend.</p></div>');return true;
 default:return rm219dOriginalAction(a,b,t)
}}
document.addEventListener('change',e=>{if(!ready||page!=='inplan')return;const v=rm219dState(trip()),id=e.target.id;if(id==='rm219d-group'){v.planGroup=e.target.value;render()}else if(id==='rm219d-max'){v.planMax=e.target.value;render()}else if(id==='rm219d-from'||id==='rm219d-to'){v[id==='rm219d-from'?'slotFrom':'slotTo']=e.target.value;render()}});

// 0.2.19 test E – shared draft for fast day planning; no cloud or data-schema changes.

function rm219eState(t){
 const v=rm219dState(t);
 if(v.pickDate!==v.planDate){v.pickDate=v.planDate;v.planPick=[];v.pickRoute=null;v.pickRouteError='';v.pickRoutePending=false;v.pickRequest=(v.pickRequest||0)+1}
 if(!v.planPick)v.planPick=[];
 const available=new Set(rm219QueueRows(t).map(a=>a.id));
 v.planPick=v.planPick.filter(id=>available.has(id));
 if(v.pickRoute?.signature!==rm219eSignature(t,v))v.pickRoute=null;
 return v
}
function rm219eSignature(t,v){return JSON.stringify([v.planDate,...(v.planPick||[]).map(id=>{const a=t.activities.find(x=>x.id===id);return [id,a?.discovery?.lat,a?.discovery?.lon,a?.address]})])}
function rm219eCardNav(rows,v){return '<div class="rm219e-cardnav">'+btn('‹','rm219-step','subtle','aria-label="Vorig uitje" data-delta="-1" '+(v.cursor===0?'disabled':''))+'<strong>Uitje '+(v.cursor+1)+' van '+rows.length+'</strong>'+btn('›','rm219-step','subtle','aria-label="Volgend uitje" data-delta="1" '+(v.cursor>=rows.length-1?'disabled':''))+'</div>'}
function rm219ePickButton(t,a,fit){const v=rm219eState(t),i=v.planPick.indexOf(a.id);return '<button class="rm219e-pick '+(i>=0?'picked':'')+'" data-action="rm219-e-pick" data-id="'+esc(a.id)+'" aria-pressed="'+(i>=0)+'" aria-label="'+esc((i>=0?'Verwijder uit dagselectie: ':'Voeg toe aan dagselectie: ')+a.title)+'" '+(fit?.kind==='no'&&i<0?'disabled':'')+'>'+(i>=0?i+1:'+')+'</button>'}
function rm219eToggle(t,id){const v=rm219eState(t),i=v.planPick.indexOf(id),a=rm219QueueRows(t).find(x=>x.id===id);if(!v.planDate||!a)return false;
 if(i>=0)v.planPick.splice(i,1);else if(rm219dFit(t,a,v.planDate,rm219dSlot(v)).kind!=='no')v.planPick.push(id);else{return false}
 v.pickRoute=null;v.pickRouteError='';v.pickRoutePending=false;v.pickRequest=(v.pickRequest||0)+1;return true
}
function rm219eReorder(t,id,delta){const v=rm219eState(t),i=v.planPick.indexOf(id),j=i+delta;if(i<0||j<0||j>=v.planPick.length)return false;[v.planPick[i],v.planPick[j]]=[v.planPick[j],v.planPick[i]];v.pickRoute=null;v.pickRouteError='';v.pickRoutePending=false;v.pickRequest=(v.pickRequest||0)+1;return true}
function rm219eCheck(t,v){
 const date=v.planDate,slot=rm219dSlot(v),rows=v.planPick.map(id=>rm219QueueRows(t).find(a=>a.id===id)),warnings=[],times=[],route=v.pickRoute?.signature===rm219eSignature(t,v)?v.pickRoute:null;
 const result=(ok,reason='')=>({ok,reason,warnings:[...new Set(warnings)],times,rows,route,duration:rows.reduce((n,a)=>n+(rm219dDuration(a)||0),0),unknownDuration:rows.some(a=>!rm219dDuration(a))});
 if(!rm219dValidDate(t,date)||!slot.valid||!rows.length||rows.some(a=>!a))return result(false,'Selecteer uitjes en een geldige reisdag en periode.');
 const knownBusy=rm219dBusy(t,date,null);
 if(knownBusy.uncertain.length)warnings.push('Bestaande flexibele afspraken of routes niet volledig verrekend.');
 if(rows.length>1&&!route&&!(v.routeAllowance?.signature===rm219eSignature(t,v)&&v.routeAllowance.legs.length===rows.length-1&&v.routeAllowance.legs.every(n=>n!==null)))warnings.push('Rijtijd tussen stops deels of geheel onbekend.');
 if(route)warnings.push(route.test?'Fictieve testwaarden; geen werkelijke wegroute.':'Rijtijden zijn schattingen, geen actueel verkeer; heen- en terugreis alleen indien ingevuld.');
 const allowance=v.routeAllowance?.signature===rm219eSignature(t,v)?v.routeAllowance:null,first=allowance?.first??0,last=allowance?.last??0,buffer=allowance?.buffer??0;
 if(allowance){warnings.push('Eigen reistijd/buffer: schatting, geen actuele verkeersinformatie.');if(allowance.first===null||allowance.last===null||allowance.buffer===null)warnings.push('Niet alle reis- of buffertijden zijn ingevuld.');}
 else if(slot.start!==null)warnings.push('Heenreis, terugreis en extra buffer niet ingevuld.');
 if(slot.start!==null&&first+last>=slot.end-slot.start)return result(false,'Heen- en terugreis vullen het tijdslot.');
 if(slot.start!==null&&first&&knownBusy.busy.some(([s,e])=>slot.start<e&&slot.start+first>s))return result(false,'Heenreis overlapt een vaste afspraak.');
 let cursor=(slot.start??0)+first;
 for(let i=0;i<rows.length;i++){
  const a=rows[i],duration=rm219dDuration(a),simple=rm219dFit(t,a,date,slot);
  if(simple.kind==='no')return result(false,a.title+': '+simple.reason);
  if(a.discovery?.booking==='required')warnings.push(a.title+': reservering vereist; niet bevestigd.');
  if(a.previousPlan?.time||a.ref)warnings.push(a.title+': controleer eerdere reservering of tijd.');
  if(simple.kind==='unknown'||!duration||!rm219Windows(rm223AtDate(a.discovery,date)).length){
   warnings.push(a.title+': '+(simple.kind==='unknown'?simple.reason:!duration?'Bezoekduur onbekend':'Openingstijden onbekend'));
   if(slot.start!==null)return result(false,'Voor een tijdslot zijn bevestigde openingstijden en bezoekduur nodig. Wis het tijdslot of controleer eerst de ontbrekende informatie.');
   times.push(null);continue;
  }
  const drive=i?(route?Math.ceil(route.legs[i-1].time/60):(allowance?.legs[i-1]??0))+buffer:0;
  let earliest=cursor+drive,end=(slot.end??1439)-last-buffer,fit;
  for(let attempt=0;attempt<=knownBusy.busy.length;attempt++){
   if(earliest>=end)return result(false,'De geselecteerde volgorde past niet binnen de beschikbare tijd.');
   fit=rm219dFit(t,a,date,{start:earliest,end,valid:true});
   if(fit.kind!=='fit')return result(false,a.title+': '+fit.reason);
   const conflict=drive&&knownBusy.busy.find(([s,e])=>fit.at-drive<e&&fit.at>s);
   if(!conflict)break;earliest=conflict[1]+drive;fit=null;
  }
  if(!fit||fit.at===null)return result(false,'Geen ruimte tussen de bestaande afspraken voor de route.');
  cursor=fit.at+duration;times.push(slot.start!==null?{start:minuteClock(fit.at),end:minuteClock(cursor)}:null);
 }
 if(slot.start!==null&&cursor+buffer+last>slot.end)return result(false,'Bezoek, buffer en terugreis passen niet in tijdslot.');
 if(slot.start!==null&&buffer+last&&knownBusy.busy.some(([s,e])=>cursor<e&&cursor+buffer+last>s))return result(false,'Terugreis of buffer overlapt een vaste afspraak.');
 if(slot.start===null&&rows.some(a=>!rm219dDuration(a)))warnings.push('Volledige bezoekduur niet bekend.');
 return result(true)
}
function rm219eRouteParse(data,count){
 const f=data?.features?.[0],p=f?.properties,legs=p?.legs;
 if(!Array.isArray(legs)||legs.length!==count-1||legs.some(l=>typeof l.time!=='number'||!Number.isFinite(l.time)||l.time<0||typeof l.distance!=='number'||!Number.isFinite(l.distance)||l.distance<0))throw Error('Geen volledige route ontvangen.');
 const g=f.geometry,lines=g?.type==='LineString'?[g.coordinates]:g?.type==='MultiLineString'?g.coordinates:[];
 if(!Array.isArray(lines)||!lines.length||lines.some(l=>!Array.isArray(l)||l.length<2||l.some(c=>!Array.isArray(c)||!rm216Coord(c[1],c[0]))))throw Error('Geen geldige routegeometrie ontvangen.');
 return {legs:legs.map(l=>({time:l.time,distance:l.distance})),lines}
}
async function rm219eCalculate(t){
 const v=rm219eState(t),rows=v.planPick.map(id=>t.activities.find(x=>x.id===id));if(v.pickRoutePending||rows.length<2||!rows.every(a=>rm216Coord(a?.discovery?.lat,a?.discovery?.lon)))return;
 if(rows.length>20){toast('Maximaal 20 stops per routeberekening.');return}
 const signature=rm219eSignature(t,v),request=(v.pickRequest||0)+1;v.pickRequest=request;v.pickRoutePending=true;v.pickRouteError='';render();
 try{
  const parsed=rm219eRouteParse(await rm216Api('/v1/routing',{waypoints:rows.map(a=>a.discovery.lat+','+a.discovery.lon).join('|'),mode:'drive',units:'metric',format:'geojson'}),rows.length);
  if(v.pickRequest===request&&rm219eSignature(t,v)===signature)v.pickRoute={...parsed,signature};
 }catch(e){if(v.pickRequest===request)v.pickRouteError=String(e?.message||'Route niet beschikbaar').slice(0,240)}
 finally{if(v.pickRequest===request){v.pickRoutePending=false;if(ready&&trip()===t&&page==='inplan')render()}}
}
function rm219eGoogle(rows){if(rows.length<2||rows.length>5||!rows.every(a=>rm216Coord(a?.discovery?.lat,a?.discovery?.lon)))return '';const pts=rows.map(a=>a.discovery.lat+','+a.discovery.lon),u=new URL('https://www.google.com/maps/dir/');u.searchParams.set('api','1');u.searchParams.set('origin',pts.shift());u.searchParams.set('destination',pts.pop());if(pts.length)u.searchParams.set('waypoints',pts.join('|'));u.searchParams.set('travelmode','driving');return '<a class="rf-link rm219e-mapslink" target="_blank" rel="noopener noreferrer" href="'+esc(u.href)+'">Route in Google Maps</a>'}
function rm219eTray(t){
 const v=rm219eState(t);if(!v.planDate||!v.planPick.length)return '';
 const c=rm219eCheck(t,v),r=c.route,rows=c.rows,canRoute=rows.length>=2&&rows.every(a=>rm216Coord(a?.discovery?.lat,a?.discovery?.lon)),mins=r?r.legs.reduce((n,l)=>n+Math.ceil(l.time/60),0):0;
 return '<section class="rm219e-tray" aria-label="Geselecteerde dagroute"><div class="rm219e-trayhead"><strong>'+'Volgorde · '+c.duration+' min'+(c.unknownDuration?' + onbekend':'')+'</strong>'+btn('Wis','rm219-e-clear','rf-link')+'</div><ol class="rm219e-order">'+rows.map((a,i)=>'<li><b>'+(i+1)+'</b><span>'+esc(a.title)+(c.times[i]?'<small>'+c.times[i].start+'–'+c.times[i].end+'</small>':'')+(r&&i?'<small>'+Math.ceil(r.legs[i-1].time/60)+' min rijden · '+(r.legs[i-1].distance/1000).toFixed(1).replace('.',',')+' km</small>':'')+'</span>'+btn('↑','rm219-e-reorder','subtle','aria-label="Eerder" data-id="'+esc(a.id)+'" data-delta="-1" '+(!i?'disabled':''))+btn('↓','rm219-e-reorder','subtle','aria-label="Later" data-id="'+esc(a.id)+'" data-delta="1" '+(i===rows.length-1?'disabled':''))+btn('×','rm219-e-pick','subtle','aria-label="Verwijder" data-id="'+esc(a.id)+'"')+'</li>').join('')+'</ol>'+
 (canRoute?'<div class="rm219e-routeactions">'+(rm216KeyValue()&&!r?btn(v.pickRoutePending?'Berekenen…':'Bereken rijtijd auto','rm219-e-route','subtle',v.pickRoutePending?'disabled':''):'')+rm219eGoogle(rows)+'</div>':'')+
 (canRoute&&!rm216KeyValue()?'<p>Automatische rijtijd: Geoapify-sleutel nodig. Google Maps kan zonder sleutel worden geopend (max. 5 stops).</p>':'')+
 (r?'<p><strong>'+mins+' min rijden · '+(r.legs.reduce((n,l)=>n+l.distance,0)/1000).toFixed(1).replace('.',',')+' km'+'</strong> · bezoek + rijden '+(c.duration+mins)+' min'+(c.unknownDuration?' + onbekend':'')+'</p>':'')+
 (v.pickRouteError?'<p class="rm219d-alert">'+esc(v.pickRouteError)+'</p>':'')+(!c.ok?'<p class="rm219d-alert">'+esc(c.reason)+'</p>':'')+
 (c.warnings.length?'<details class="rm219e-warnings"><summary>⚠ '+c.warnings.length+' aandachtspunt'+(c.warnings.length>1?'en':'')+'</summary><ul>'+c.warnings.map(w=>'<li>'+esc(w)+'</li>').join('')+'</ul></details>':'')+
 '</section>'
}
function rm219eCommit(t){
 const v=rm219eState(t),c=rm219eCheck(t,v);if(!c.ok){toast(c.reason);return false}
 const d=v.planDate,plan=t.dayPlans?.[d]||{start:'',sameZone:false,order:[]},old=dayPlanItems(t,d,plan).map(x=>x.id),order=[...old],ids=c.rows.map(a=>a.id);
 for(let i=0;i<c.rows.length;i++){const a=c.rows[i],time=c.times[i];rm215InvalidateChanged(t,'activity',a,{...a,date:d});a.date=d;a.time=time?.start||'';a.endTime=time?.end||'';a.timeMode=time?'fixed':'flex';if(rm219dDuration(a))a.durationMinutes=rm219dDuration(a);delete a.discoveryStage;v.queue.delete(a.id)}
 const es=itineraryEvents(t);
 for(let i=0;i<ids.length;i++){
  const to='activity:'+ids[i]+':activity';
  if(i&&(c.route||v.routeAllowance?.signature===rm219eSignature(t,v)&&v.routeAllowance.legs[i-1]!==null&&v.routeAllowance.legs[i-1]!==undefined)){const from='activity:'+ids[i-1]+':activity',a=es.find(e=>eventIdentity(e)===from),b=es.find(e=>eventIdentity(e)===to),l=c.route?.legs[i-1],allow=v.routeAllowance?.signature===rm219eSignature(t,v)?v.routeAllowance:null;if(a&&b){const r={id:uid(),date:d,fromEvent:from,toEvent:to,from:eventLocation(a),to:eventLocation(b),mode:'Auto',minutes:l?Math.ceil(l.time/60):allow.legs[i-1],km:l?Math.round(l.distance/100)/10:'',source:l?'Geoapify (schatting)':'Eigen schatting',measured:new Date().toISOString().slice(0,10),buffer:allow?.buffer||0,sameZone:false,needsReview:!l,note:'Geschatte rijtijd; geen actueel verkeer. Alleen tussen gekozen stops.'};t.routeSegments.push(r);order.push('route:'+r.id)}}
  order.push(to)
 }
 t.dayPlans=t.dayPlans||{};t.dayPlans[d]={...plan,order};rm215MarkRouteOrder(t,d,t.dayPlans[d]);
 v.planPick=[];v.pickRoute=null;v.pickRouteError='';v.pickRoutePending=false;v.pickRequest=(v.pickRequest||0)+1;v.expanded='';change();render();toast(ids.length+' uitjes ingepland · '+formatDate(d));return true
}
function rm219eMap(t,fit){
 const v=rm219eState(t),selected=v.planPick,all=[...new Map([...fit.map(x=>x.a),...selected.map(id=>rm219QueueRows(t).find(a=>a.id===id)).filter(Boolean)].map(a=>[a.id,a])).values()],coords=all.filter(a=>rm216Coord(a.discovery?.lat,a.discovery?.lon));
 if(!coords.length)return '<p>Geen coördinaten voor de kaart.</p>'+all.map(a=>rm219dRow(t,a,'queue')).join('');
 const route=v.pickRoute,base=coords[0].discovery.lon,unwrap=lon=>base+((lon-base+540)%360)-180,proj=(lat,lon)=>[(unwrap(lon)+180)/360,(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2];
 const points=coords.map(a=>({a,p:proj(a.discovery.lat,a.discovery.lon)})),extra=(route?.lines||[]).flat().map(c=>proj(c[1],c[0])),ps=[...points.map(p=>p.p),...extra],xs=ps.map(p=>p[0]),ys=ps.map(p=>p[1]),ratio=1.55,cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2,span=Math.max(Math.max(...xs)-Math.min(...xs),(Math.max(...ys)-Math.min(...ys))*ratio,.0001),z=Math.max(0,Math.min(16,Math.floor(Math.log2(1.4/span))+(v.pickZoom||0))),n=2**z,left=cx*n-1,top=cy*n-1/ratio,H=2/ratio,xy=p=>[(p[0]*n-left)*50,(p[1]*n-top)*100/H],tiles=[],key=rm216KeyValue(),provider=v.pickMapProvider;
 if(provider==='osm'||provider==='geo'&&key)for(let yy=Math.floor(top);yy<Math.ceil(top+H);yy++)for(let xx=Math.floor(left);xx<Math.ceil(left+2);xx++){if(yy<0||yy>=n)continue;const x=(xx%n+n)%n,u=provider==='osm'?'https://tile.openstreetmap.org/'+z+'/'+x+'/'+yy+'.png':'https://maps.geoapify.com/v1/tile/osm-bright/'+z+'/'+x+'/'+yy+'.png?apiKey='+encodeURIComponent(key);tiles.push('<img class="rm219e-tile" alt="" referrerpolicy="strict-origin-when-cross-origin" src="'+esc(u)+'" style="left:'+((xx-left)*50)+'%;top:'+((yy-top)*100/H)+'%">')}
 const chosen=selected.map(id=>points.find(p=>p.a.id===id)).filter(Boolean),lines=route?.lines?.length?route.lines.map(l=>l.map(c=>proj(c[1],c[0]))):chosen.length>1?[chosen.map(p=>p.p)]:[];
 const clusters=[];for(const point of points){const pos=xy(point.p);if(pos.some(n=>n<0||n>100))continue;const cluster=clusters.find(c=>Math.hypot(c.pos[0]-pos[0],(c.pos[1]-pos[1])/ratio)<11);if(cluster)cluster.points.push(point);else clusters.push({pos,points:[point]})}
 const path=lines.length?'<svg class="rm219e-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+lines.map(l=>'<polyline points="'+l.map(p=>xy(p).join(',')).join(' ')+'" fill="none" stroke="#075ba7" stroke-width="3" vector-effect="non-scaling-stroke" '+(route?.lines?.length?'':'stroke-dasharray="6 4"')+'/>').join('')+'</svg>':'';
 return '<div class="rm219r-maplayout"><div><div class="rm219e-map" aria-label="Selecteer locaties op de kaart">'+tiles.join('')+path+clusters.map(c=>{const {a,p}=c.points[0],pos=c.pos;if(c.points.length>1)return '<button class="rm219e-pin rm222-cluster" style="--pin:#34465a;left:'+pos[0]+'%;top:'+pos[1]+'%" data-action="rm222-map-cluster" data-ids="'+esc(c.points.map(p=>p.a.id).join(','))+'" aria-label="'+c.points.length+' nabijgelegen locaties">'+c.points.length+'</button>';const index=selected.indexOf(a.id),unknown=fit.find(z=>z.a.id===a.id)?.fit?.kind==='unknown';return '<button class="rm219e-pin '+(index>=0?'picked ':'')+(unknown?'rm222-unknown':'')+'" style="--pin:'+rm219dTone(rm219Group(a))+';left:'+pos[0]+'%;top:'+pos[1]+'%" data-action="rm219-e-pick" data-id="'+esc(a.id)+'" aria-label="'+esc(a.title+(unknown?' · nog te controleren':''))+'" aria-pressed="'+(index>=0)+'">'+(index>=0?index+1:unknown?'?':icon(rm219Category(rm219Group(a))[1]))+'</button>'}).join('')+'<div class="rm219e-zoom">'+btn('+','rm219-e-zoom','subtle','aria-label="Inzoomen" data-delta="1"')+btn('−','rm219-e-zoom','subtle','aria-label="Uitzoomen" data-delta="-1"')+'</div></div>'+
 '<div class="rm219e-maptools">'+(!provider?btn('Laad kaart','rm219-e-map-online','subtle','aria-label="Laad kaart van '+(key?'Geoapify':'OpenStreetMap')+'" data-provider="'+(key?'geo':'osm')+'"'):'')+(provider?'<small>© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap-bijdragers</a>'+(provider==='geo'?' · Geoapify / OpenMapTiles':'')+'</small>':'<small>Schematische posities; laad kaart voor wegen.</small>')+'</div>'+
 (chosen.length>1?'<p class="rm219d-hint">'+(route?.lines?.length?'Berekende wegroute':'Stippellijn = gekozen volgorde, geen wegroute')+'</p>':'')+
 '</div><details class="rm219e-maplegend"><summary>Locaties · '+all.length+'</summary><div>'+all.map(a=>'<div>'+rm219dIcon(rm219Group(a))+'<button class="rm219e-mapname" data-action="rm219-saved-detail" data-id="'+esc(a.id)+'">'+esc(a.title)+(fit.find(z=>z.a.id===a.id)?.fit?.kind==='unknown'?'<small> · Te controleren</small>':'')+'</button>'+rm219ePickButton(t,a)+'</div>').join('')+'</div></details></div>'
}
const rm219ePriorAction=rm219Action;
rm219Action=function(a,b,t){const v=rm219eState(t),id=b.dataset.id;switch(a){
 case 'rm219-pack-empty':{const k=t.id+':'+group;if(rm219ShowEmptyPack.has(k))rm219ShowEmptyPack.delete(k);else rm219ShowEmptyPack.add(k);render();return true}
 case 'rm219-e-pick':if(rm219eToggle(t,id))render();return true;
 case 'rm219-e-reorder':if(rm219eReorder(t,id,Number(b.dataset.delta)))render();return true;
 case 'rm219-e-clear':v.planPick=[];v.pickRoute=null;v.pickRoutePending=false;v.pickRouteError='';v.pickRequest=(v.pickRequest||0)+1;render();return true;
 case 'rm219-e-route':rm219eCalculate(t);return true;
 case 'rm219-e-commit':rm219eCommit(t);return true;
 case 'rm219-e-show-order':document.querySelector('.rm219e-tray')?.scrollIntoView?.({block:'start'});return true;
 case 'rm219-e-map-online':v.pickMapProvider=b.dataset.provider==='geo'?'geo':'osm';render();return true;
 case 'rm219-e-zoom':v.pickZoom=Math.max(-2,Math.min(2,(v.pickZoom||0)+Number(b.dataset.delta)));render();return true;
 default:return rm219ePriorAction(a,b,t)
}};
function rm219eBar(t){const v=rm219eState(t);if(!v.planDate||!v.planPick.length)return '';const c=rm219eCheck(t,v);return '<div class="rm219e-commitbar"><div class="rm219e-barbuttons">'+btn((c.warnings.length?'Voorlopig plannen':'Plan')+' · '+v.planPick.length,'rm219-e-commit','button',!c.ok?'disabled':'')+btn('Volgorde','rm219-e-show-order','subtle')+'</div>'+(!c.ok?'<p role="status">'+esc(c.reason)+'</p>':c.warnings.length?'<p role="status">'+esc(c.warnings.find(w=>w.startsWith('Rijtijd'))||'⚠ '+c.warnings.length+' aandachtspunt(en); zie Volgorde.')+'</p>':'')+'</div>'}
document.addEventListener('error',e=>{if(e.target?.classList?.contains('rm219e-tile')||e.target?.classList?.contains('rm216-tile')){e.target.hidden=true;const map=e.target.closest('.rm219e-map,.rm216-map');if(map)map.classList.add('rm219e-tiles-missing')}},true);

// 0.2.21 — discovery catalogue, focused queries, optional sources and operational bookings.
const RM221_CATALOG={
 heritage:['Erfgoed & architectuur','globe','Kastelen|Landhuizen|Ruïnes|Kerken|Abdijen|Forten|Industrieel erfgoed','tourism.sights'],
 garden:['Tuinen & landgoederen','globe','Historische tuinen|Botanische tuinen|Arboreta|Landschapsparken','leisure.park.garden'],
 nature:['Natuur & landschap','walk','Bossen|Natuurreservaten|Stranden|Kust|Geologie|Uitzichtpunten|Vogels','leisure.park.nature_reserve'],
 walking:['Wandelen','walk','Rondwandelingen|Wandelpaden|Langeafstandsroutes|Stadswandelingen',''],
 cycling:['Fietsen','bike','Recreatief fietsen|Wielrennen|Mountainbiken',''],
 town:['Steden & dorpen','pin','Historische centra|Havens|Bijzondere wijken|Pittoreske dorpen',''],
 culture:['Musea & kunst','ticket','Musea|Galerieën|Beeldentuinen|Permanente tentoonstellingen','entertainment.museum'],
 entertainment:['Theater, film & muziek','ticket','Theater|Bioscoop|Opera|Musicals|Concerten|Cabaret','entertainment.culture.theatre,entertainment.cinema'],
 sport:['Sport & recreatie','bike','Golf|Bowling|Minigolf|Tennis|Zwemmen|Watersport|Klimmen','sport.golf_course,entertainment.bowling_alley,entertainment.miniature_golf'],
 attractions:['Dierenparken & attracties','globe','Dierentuinen|Aquaria|Dierenparken|Pretparken|Avonturenparken','entertainment.zoo,entertainment.aquarium,entertainment.theme_park'],
 event:['Evenementen & markten','calendar','Festivals|Jaarmarkten|Tijdelijke exposities|Bijzondere openstellingen',''],
 food:['Eten & drinken','shopping','Pubs|Restaurants|Koffiehuizen|Tearooms|Bakkerijen|Brouwerijen|Wijnhuizen','catering.pub,catering.restaurant,catering.cafe,commercial.food_and_drink.bakery'],
 shop:['Winkelen & ambachten','shopping','Antiek|Streekproducten|Speciaalzaken|Ateliers|Ambachtelijke werkplaatsen',''],
 tours:['Tochten & belevenissen','route','Historische treinen|Boottochten|Autoroutes|Excursies|Rondleidingen|Workshops',''],
 provision:['Voorzieningen','shopping','Supermarkt|Parkeren|Tanken|Laden|Openbaar vervoer|Delicatessen|Drogisterij|Apotheek|Huisarts|Ziekenhuis|Hondenuitlaatplaats|Dierenwinkel|Dierenarts|Toilet|Wasserette|Geldautomaat','commercial.supermarket,parking,service.vehicle.fuel,service.vehicle.charging_station,healthcare.pharmacy,pet.dog_park']
};
const RM221_GOALS=['Koffie','Ontbijt','Lunch','Diner','Borrel'],RM221_CHARACTER=['Historisch','Authentiek','Ambachtelijk','Lokaal','Bijzonder interieur','Mooi uitzicht'];
const RM221_GEO_TYPES={
 food:{Pubs:'catering.pub',Restaurants:'catering.restaurant',Koffiehuizen:'catering.cafe',Tearooms:'catering.cafe',Bakkerijen:'commercial.food_and_drink.bakery'},
 entertainment:{Theater:'entertainment.culture.theatre',Bioscoop:'entertainment.cinema'},
 sport:{Golf:'sport.golf_course',Bowling:'entertainment.bowling_alley',Minigolf:'entertainment.miniature_golf'},
 attractions:{Dierentuinen:'entertainment.zoo',Aquaria:'entertainment.aquarium',Pretparken:'entertainment.theme_park'},
 provision:{Supermarkt:'commercial.supermarket',Parkeren:'parking',Tanken:'service.vehicle.fuel',Laden:'service.vehicle.charging_station',Apotheek:'healthcare.pharmacy',Hondenuitlaatplaats:'pet.dog_park'}
};
for(const [k,[label,ico,types,geo]] of Object.entries(RM221_CATALOG))RM216_GROUPS[k]=[label,ico,geo];
Object.assign(RM219_TONES,{entertainment:'#71305f',sport:'#8a410c',attractions:'#126255',tours:'#304984',provision:'#46515f'});
const rm221PriorInit=rm219Init,rm221PriorNormalize=rm216Normalize,rm221PriorAction=rm219Action,rm221PriorDispatch=rm216Action;
const rm221PriorOpen=rm219Open,rm221PriorFacts=rm219FactDetails,rm221PriorDetail=rm219Detail,rm221PriorRow=rm219dRow,rm221PriorPhoto=rm219LookupPhoto;
const rm221PriorPrefs=rm216PrefsPage,rm221PriorBooking=rm215EventDetail,rm221PriorNav=navMarkup,rm221PriorToday=today;
const rm221List=(x,values,lim=20)=>Array.isArray(x)?[...new Set(x.filter(y=>typeof y==='string'&&values.includes(y)))].slice(0,lim):[];
function rm221Types(k){return (RM221_CATALOG[k]?.[2]||'').split('|').filter(Boolean)}
function rm221State(t){return rm219Init(rm216View(t))}
rm219Init=function(v){rm221PriorInit(v);if(!v.mode){v.mode='special';v.subtypes={};v.goals=[];v.character=[];v.wish='';v.visitTime='';v.photos=true;v.mapPick='';v.mapZoom=0;v.mapConsent=false;v.queryId='';v.possibleOpen=false}return v}
function rm221Groups(v){return Object.keys(RM221_CATALOG).filter(k=>(k!=='provision'||v.mode==='fast')&&v.categories.includes(k))}
function rm221Checks(name,values,chosen){return values.map(l=>'<label class="rm221-check"><input type="checkbox" name="'+name+'" value="'+esc(l)+'" '+(chosen.includes(l)?'checked':'')+'><span>'+esc(l)+'</span></label>').join('')}
rm220Interests=function(t){const v=rm221State(t);rm216Read(t);mobileFolds.set(JSON.stringify([t.id,'discover','rm219:search']),true);
 const keys=Object.keys(RM221_CATALOG).filter(k=>k!=='provision'||v.mode==='fast');
 openModal('Interesses',modalForm('<div class="full-row rm221-interest-list">'+btn('Wis selectie','rm221-clear-interests','rf-link','type="button"')+keys.map(k=>'<details class="rm221-group"><summary>'+rm219GroupLabel(k)+'<span class="rm221-count">'+(v.categories.includes(k)?(v.subtypes[k]?.length||'Alle'):'')+'</span></summary><div>'+rm221Checks('category',[k],v.categories).replace('>'+k+'</span>','>Hele groep</span>')+rm221Checks('sub:'+k,rm221Types(k),v.subtypes[k]||[])+'</div></details>').join('')+'</div>','Toepassen'),fd=>{v.subtypes={};const whole=fd.getAll('category');v.categories=[];for(const k of keys){const sub=rm221List(fd.getAll('sub:'+k),rm221Types(k));if(whole.includes(k)||sub.length){v.categories.push(k);if(!whole.includes(k)&&sub.length)v.subtypes[k]=sub}}if(!v.categories.includes('food')){v.goals=[];v.character=[]}v.category='all';v.cursor=0;closeModal();render()});
}
rm220Preferences=function(t){const v=rm221State(t);rm216Read(t);const select=(n,l,vals,val)=>'<label>'+l+'<select name="'+n+'">'+vals.map(([k,s])=>'<option value="'+k+'" '+(k===val?'selected':'')+'>'+s+'</option>').join('')+'</select></label>',food=v.categories.includes('food');
 openModal('Zoekfilters',modalForm('<div class="full-row rm221-filter-form">'+select('time','Bezoekduur (max.)',[['','Onbeperkt'],['30','30 min'],['60','1 uur'],['120','2 uur'],['240','4 uur'],['480','8 uur']],v.timeLimit)+select('setting','Omgeving',[['','Alle'],['indoor','Binnen'],['outdoor','Buiten']],v.setting)+'<label>Tijd (optioneel)<input name="visitTime" type="time" value="'+esc(v.visitTime)+'"></label>'+rm221Checks('toggles',[...(v.date?['Open op datum']:[]),'Honden mee',...(v.categories.some(k=>['walking','nature','garden','provision'].includes(k))?['Loslopen']:[]),...(v.categories.some(k=>['heritage','garden'].includes(k))?['Kaartvoordeel']:[])],[...(v.openOnly?['Open op datum']:[]),...(v.dog?['Honden mee']:[]),...(v.offLeashOnly?['Loslopen']:[]),...(v.benefitOnly?['Kaartvoordeel']:[])])+(food?'<details class="rm221-group"><summary>Bezoekdoel (alle gekozen doelen)</summary>'+rm221Checks('goal',RM221_GOALS,v.goals)+'</details>':'')+'<details class="rm221-group"><summary>Karakter</summary>'+rm221Checks('character',RM221_CHARACTER,v.character)+'</details><label>Specifieke wens<input name="wish" maxlength="220" value="'+esc(v.wish)+'" placeholder="Bijv. open haard"></label></div>','Toepassen'),fd=>{const a=fd.getAll('toggles');v.timeLimit=['30','60','120','240','480'].includes(fd.get('time'))?fd.get('time'):'';v.setting=['indoor','outdoor'].includes(fd.get('setting'))?fd.get('setting'):'';v.visitTime=clockMinutes(fd.get('visitTime'))===null?'':fd.get('visitTime');v.openOnly=!!v.date&&a.includes('Open op datum');v.dog=a.includes('Honden mee')||a.includes('Loslopen');v.offLeashOnly=a.includes('Loslopen');v.benefitOnly=a.includes('Kaartvoordeel');v.goals=food?rm221List(fd.getAll('goal'),RM221_GOALS):[];v.character=rm221List(fd.getAll('character'),RM221_CHARACTER);v.wish=rm216Text(fd.get('wish'),220);v.cursor=0;closeModal();render()});
}
rm220SearchForm=function(t,v){const n=rm221Groups(v).length,filters=Number(!!v.timeLimit)+Number(!!v.setting)+Number(v.dog)+Number(v.offLeashOnly)+Number(v.openOnly)+Number(v.benefitOnly)+v.goals.length+v.character.length+Number(!!v.wish)+Number(!!v.visitTime);
 return '<div class="rm221-modes" aria-label="Zoekwijze">'+[['special','Bijzonder ontdekken'],['fast','Snel vinden']].map(([k,l])=>btn(l,'rm221-mode','rm221-mode '+(v.mode===k?'active':''),'data-value="'+k+'" aria-pressed="'+(v.mode===k)+'"')).join('')+'</div><details class="rm219-search" '+mobileFoldAttrs(t,'rm219:search',false)+'><summary><span>'+esc(v.verifiedCenter&&v.center?v.center.label:[v.place,v.country].filter(Boolean).join(', ')||'Zoekplaats instellen')+'</span><span class="rm219-radius">'+v.ringMin+'–'+v.radius+' km</span><b class="'+(v.verifiedCenter?'rm220-verified':'rm220-unverified')+'">'+(v.verifiedCenter?'✓':'?')+'</b></summary><div class="rm219-searchbody rm220-searchbody"><div class="rm220-location"><label>Plaats<input id="rm216-place" value="'+esc(v.place)+'"></label><label>Land<input id="rm216-country" value="'+esc(v.country)+'"></label>'+btn('×','rm222-clear-place','rm220-clear-date','aria-label="Wis plaats en land"')+'</div><div class="rm220-distance-date"><label>Km<input id="rm216-radius" type="number" min="1" max="200" value="'+v.radius+'"></label><label>Datum<input id="rm216-date" type="date" value="'+esc(v.date)+'"></label>'+btn('×','rm217-clear-date','rm220-clear-date','aria-label="Wis datum"')+'</div><div class="rm220-filter-actions">'+btn('Interesses · '+n,'rm220-interests','subtle')+btn('Filters · '+filters,'rm220-prefs','subtle')+'</div><div hidden><input type="checkbox" id="rm216-dog" '+(v.dog?'checked':'')+'><input type="checkbox" id="rm216-offleash" '+(v.offLeashOnly?'checked':'')+'></div>'+(v.mode==='fast'?'<div class="rm221-quick">'+['Koffie','Lunch','Diner','Borrel','Wandelen','Fietsen','Voorzieningen'].map(l=>btn(l,'rm221-quick','subtle','data-value="'+l+'"')).join('')+'</div>':'')+btn(v.pending?'Zoeken…':'Zoeken','rm221-search','button rm220-search-submit',v.pending?'disabled':'')+(v.choices.length?'<div><strong>Kies juiste plaats</strong>'+v.choices.map((c,i)=>btn(c.label,'rm219-geo-center','rf-link','data-index="'+i+'"')).join('')+'</div>':'')+'</div></details>'
};
function rm221Query(v){return {id:v.queryId,mode:v.mode,center:v.center,min:v.ringMin,max:v.radius,categories:rm221Groups(v).map(k=>({category:k,subtypes:v.subtypes[k]||[]})),date:v.date,time:v.visitTime,goals:v.goals,character:v.character,wish:v.wish,dog:v.dog,offLeash:v.offLeashOnly,openOnly:v.openOnly,benefitOnly:v.benefitOnly,duration:v.timeLimit,setting:v.setting}}
rm219Prompt=function(v,p){if(!v.verifiedCenter||!v.center)throw Error('Bevestig eerst plaats en land.');const q=rm221Query(v);return 'Onderzoek '+(v.mode==='fast'?'maximaal 8 praktische passende locaties':'maximaal 20 onderscheidende bezoekwaardige uitjes')+('; afstand '+(v.ringMin?'meer dan '+v.ringMin+' tot '+v.radius:'0–'+v.radius)+' km')+'; minder is beter dan opvullen. Alleen deze zoekvraag (afstand hemelsbreed), geen andere interesses: '+JSON.stringify(q)+'. Controleer de bevestigde locatie niet opnieuw; gebruik officiële bezoekersbronnen; geen giswerk. Typealternatieven OF, doelen en kenmerken EN. Signaleer tegenstrijdige criteria. Geen bekende tegenspraak. Onbekend afzonderlijk per criterium. Opening ALTIJD reguliere uren met bron of officiële openingstijdenlink, datum/tijd en keukenuren apart indien gevraagd. Voor inspiratie circa 25–40 woorden kern, 100–150 woorden detail indien relevant, horeca korter, voorzieningen alleen praktische kern. Concrete hoogtepunten. Wandelen/fietsen concrete route, routeKm/routeUrl, losloopzones en voorwaarden alleen met bron. Historic Houses alleen indien relevant. Zoek foto uitsluitend als direct geschikte, gelicentieerde foto met bron/credit beschikbaar; anders app zoekt apart. Geef UTF-8 JSON-bestand of één geldig JSON-codeblok: {queryId: exact id van zoekvraag,center: exact bevestigd centrum, places:[{name,category,subtype (exact gekozen label),tags:[categoriekeys],lat,lon,address,why,description,detail,highlights:[tekst],website,access:public/private/unknown,opening:{text,regular,status:open/closed/unknown,date,source,windows:[{start,end,lastAdmission}]},price,priceShort,priceSource,membership:{card,status,text,source,checkedOn},dog,dogText,dogSource,dogOffLeash,dogOffLeashText,dogOffLeashSource,routeKm,routeUrl,duration,durationMinutes,setting,booking,eventFrom,eventTo,phone,criteria:[{label (exact gevraagd doel/kenmerk/vrije wens),status:yes/no/unknown,source,text}],photo:{url,source,credit,license,checkedOn,kind:event/location},sources:[{kind:official/heritage/tourism/editorial/other,label,url,checkedOn}]}]}. JSON keys en strings met rechte dubbele aanhalingstekens; onbekend leeg of unknown; sources altijd array; geen extra tekst. Vensters alleen voor opgegeven datum. Geen reisgegevens behalve zoekvraag.'
};
rm216Normalize=function(x,origin){const r=rm221PriorNormalize(x,origin);if(!r)return r;r.subtype=rm216Text(x.subtype,100);r.tags=rm221List(x.tags,Object.keys(RM221_CATALOG));r.detail=rm216Text(x.detail,1800);r.highlights=Array.isArray(x.highlights)?x.highlights.filter(z=>typeof z==='string').slice(0,4).map(z=>rm216Text(z,220)):[];r.opening.regular=rm216Text(x.opening?.regular,1200);r.criteria=Array.isArray(x.criteria)?x.criteria.filter(z=>z&&typeof z.label==='string').slice(0,20).map(z=>({label:rm216Text(z.label,220),status:['yes','no','unknown'].includes(z.status)?z.status:'unknown',source:rm216Url(z.source),text:rm216Text(z.text,500)})):[];r.wikidata=/^Q[1-9][0-9]{0,11}$/.test(x.wikidata||'')?x.wikidata:'';return r};
function rm221Match(v,x){const missing=[],no=[],check=(label,status)=>{if(status==='no')no.push(label);else if(status!=='yes')missing.push(label)},e=(status,url)=>rm216Evidence(x,url)?status:'unknown';
 if(x.access==='private')no.push('Publieke toegang');else if(x.access!=='public')missing.push('Publieke toegang');
 const groups=rm221Groups(v),types=groups.filter(k=>k===x.category||x.tags?.includes(k));if(groups.length&&!types.length)no.push('Interesse');else if(types.length&&!types.some(k=>!v.subtypes[k]?.length||v.subtypes[k].includes(x.subtype)))check('Subtype',x.subtype?'no':'unknown');
 if(v.dog)check('Honden',e(x.dog,x.dogSource));if(v.offLeashOnly)check('Loslopen',rm220OffLeash(x)==='partial'?'yes':rm220OffLeash(x));
 if(v.benefitOnly)check('Kaartvoordeel',e(x.membership?.status,x.membership?.source));if(v.timeLimit)check('Duur',x.durationMinutes?(x.durationMinutes<=Number(v.timeLimit)?'yes':'no'):'unknown');
 if(v.setting)check('Omgeving',x.setting==='mixed'||x.setting===v.setting?'yes':x.setting==='unknown'||!x.setting?'unknown':'no');
 if(v.date){const o=rm219Open(x,v.date);check('Opening '+ formatDate(v.date),o);if(x.eventFrom&&v.date<x.eventFrom||x.eventTo&&v.date>x.eventTo)no.push('Evenementperiode');if(v.visitTime&&o==='yes'){const windows=rm219Windows(x),m=clockMinutes(v.visitTime);check('Bezoektijd',windows.length?(windows.some(w=>m>=clockMinutes(w.start)&&m<clockMinutes(w.end)&&(!w.lastAdmission||m<=clockMinutes(w.lastAdmission))&&(!x.durationMinutes||m+x.durationMinutes<=clockMinutes(w.end)))?'yes':'no'):'unknown')}}
 if(x.booking==='unavailable')no.push('Beschikbaarheid');
 for(const label of [...v.goals,...v.character,...(v.wish?[v.wish]:[])]){const c=x.criteria?.find(z=>rmNorm(z.label)===rmNorm(label));check(label,c?e(c.status,c.source):'unknown')}
 if(!rm216Authoritative(x))missing.push('Betrouwbare bezoekersbron');if(v.mode==='special'&&!x.why)missing.push('Waarom bijzonder');
 return {missing:[...new Set(missing)],no:[...new Set(no)]}
}
rm219Candidates=function(t){const v=rm221State(t);v.hidden=new Set(t.discoveryDismissed||[]);for(const a of t.activities.filter(a=>a.discoveryStage==='discover'&&a.discovery))if(!v.results.some(x=>rm216Same(x,a.discovery)))v.results.push(a.discovery);
 const rows=[];for(const x of v.results){const returned=t.activities.some(a=>a.discoveryStage==='discover'&&a.discovery&&rm216Same(a.discovery,x));if(rm217IsHidden(v,x)||t.activities.some(a=>a.discovery&&a.discoveryStage!=='discover'&&rm216Same(a.discovery,x))||!returned&&!rm219Ring(v,x))continue;const m=rm221Match(v,x);if(m.no.length&&!returned)continue;const km=rm216Dist(v.center,x);rows.push({...x,km,verified:!m.missing.length&&!m.no.length,missing:[...m.missing,...m.no],score:v.mode==='fast'?-(km??999):(rm216Authoritative(x)?20:0)+(x.why?10:0)-(km??99)/200})}
 rows.sort((a,b)=>Number(b.verified)-Number(a.verified)||b.score-a.score||a.name.localeCompare(b.name,'nl'));return rows.filter((x,i)=>!rows.slice(0,i).some(y=>rm216Same(x,y))).slice(0,v.mode==='fast'?8:20)
};
function rm221Thumb(x,v){const p=rm217Photo(x?.photo);return p&&v.photos&&v.photoStates.get(x.id)!=='error'?'<img class="rm221-thumb" loading="lazy" src="'+esc(rm219PhotoSrc(p))+'" alt="" referrerpolicy="no-referrer" data-rm219-photo="'+esc(x.id)+'">':''}
rm219dRow=function(t,x,mode,fit=null){let html=rm221PriorRow(t,x,mode,fit),d=mode==='queue'?x.discovery:x,v=rm221State(t);if(d){const thumb=rm221Thumb(d,v);if(thumb)html=html.replace(rm219dIcon(mode==='queue'?rm219Group(x):d.category),thumb);if(d.subtype)html=html.replace('<small>'+esc(rm219Category(d.category)[0]),'<small>'+esc(d.subtype));if(mode==='discover'&&x.missing?.length)html=html.replace('</small></span>','</small><small class="rm221-missing">? '+esc(x.missing.join(' · '))+'</small></span>')}return html};
rm219FactDetails=function(x,date){let html=rm221PriorFacts(x,date);if(!date)html=html.replace('Datum onbekend',x.opening?.regular&&x.opening.regular.length<=55?esc(x.opening.regular):'Reguliere uren');if(x.opening?.regular&&rmNorm(x.opening.regular)!==rmNorm(x.opening.text||''))html=html.replace(/(<details class="rm219-fact"><summary><strong>Opening<\/strong>[\s\S]*?<\/summary><div>)/,(_,prefix)=>prefix+esc(x.opening.regular)+'<br>');if(x.website&&!x.opening?.source)html=html.replace(/(<details class="rm219-fact"><summary><strong>Opening<\/strong>[\s\S]*?)(<\/div><\/details>)/,(_,a,b)=>a+'<p>'+rm215External(x.website,'Controleer openingstijden','link')+'</p>'+b);if(['provision','food'].includes(x.category)&&!x.membership?.source)html=html.replace(/<details class="rm219-fact"><summary><strong>Historic Houses<\/strong>[\s\S]*?<\/details>/,'');return html};
rm219Detail=function(t,x,act){rm221PriorDetail(t,x,act);const el=$('#modal-body'),id=esc(act?.id||x.id),flag=act?' data-activity="yes"':'',extra=rm222DetailExtra(x),options='<details class="rm219-fact"><summary><strong>Onderzoek &amp; beheer</strong></summary><div>'+btn('Aanvullend onderzoek','rm221-deepen','rf-link','data-id="'+id+'"'+flag)+(rm216KeyValue()?btn('Kaartgegevens aanvullen','rm221-enrich','rf-link','data-id="'+id+'"'+flag):'')+(act&&!act.date&&!act.discoveryStage?btn('Eigen bezoekduur','rm222-duration','rf-link','data-id="'+id+'"')+btn('Verwijderen','rm222-queue-delete','danger','data-id="'+id+'"'):'')+'</div></details>';el.innerHTML=el.innerHTML.replace('<div class="rm219-detailfacts">',extra+'<div class="rm219-detailfacts">').replace('<details class="rm219-fact rm219-morefacts">',options+'<details class="rm219-fact rm219-morefacts">')};
rm216Detail=rm219Detail;
function rm221Map(rows,v,action='rm219-detail'){if(!rows.length)return '';if(!v.mapConsent||navigator.onLine===false)return '<div class="rm221-map-fallback"><p>'+ (navigator.onLine===false?'Offline · kaart niet beschikbaar.':'Kaart laden via '+(rm216KeyValue()?'Geoapify':'OpenStreetMap')+'.')+'</p>'+ (navigator.onLine===false?'':btn('Laad kaart','rm221-map-consent','button'))+'<details><summary>Locaties · '+rows.length+'</summary>'+rows.map(x=>btn(x.name,action,'rf-link','data-id="'+esc(x.id)+'"')).join('')+'</details></div>';
 const coords=rows.filter(x=>rm216Coord(x.lat,x.lon));if(!coords.length)return '<p>Geen coördinaten.</p>';const base=coords[0].lon,proj=x=>[(base+((x.lon-base+540)%360)-180+180)/360,(1-Math.asinh(Math.tan(x.lat*Math.PI/180))/Math.PI)/2],pts=coords.map(x=>({x,p:proj(x)})),xs=pts.map(z=>z.p[0]),ys=pts.map(z=>z.p[1]),selected=pts.find(z=>z.x.id===v.mapPick),cx=selected&&v.mapZoom>0?selected.p[0]:(Math.min(...xs)+Math.max(...xs))/2,cy=selected&&v.mapZoom>0?selected.p[1]:(Math.min(...ys)+Math.max(...ys))/2,span=Math.max(Math.max(...xs)-Math.min(...xs),(Math.max(...ys)-Math.min(...ys))*1.5,.0001),z=Math.max(0,Math.min(18,Math.floor(Math.log2(1.4/span))+v.mapZoom)),n=2**z,L=cx*n-1,T=cy*n-2/3,xy=p=>[(p[0]*n-L)*50,(p[1]*n-T)*75],tiles=[],key=rm216KeyValue();
 for(let yy=Math.floor(T);yy<Math.ceil(T+4/3);yy++)for(let xx=Math.floor(L);xx<Math.ceil(L+2);xx++){if(yy<0||yy>=n)continue;const k=(xx%n+n)%n,url=key?'https://maps.geoapify.com/v1/tile/osm-bright/'+z+'/'+k+'/'+yy+'.png?apiKey='+encodeURIComponent(key):'https://tile.openstreetmap.org/'+z+'/'+k+'/'+yy+'.png';tiles.push('<img class="rm219e-tile" alt="" src="'+esc(url)+'" style="left:'+((xx-L)*50)+'%;top:'+((yy-T)*75)+'%" referrerpolicy="strict-origin-when-cross-origin">')}
 const clusters=[];for(const p of pts){const a=xy(p.p);if(a.some(k=>k<0||k>100))continue;const c=clusters.find(c=>Math.hypot(c.a[0]-a[0],(c.a[1]-a[1])*0.67)<10);if(c)c.pts.push(p);else clusters.push({a,pts:[p]})}
 return '<div class="rm221-mapwrap"><div class="rm219e-map rm221-map">'+tiles.join('')+clusters.map(c=>{const p=c.pts[0],multi=c.pts.length>1;return '<button class="rm219e-pin '+(c.pts.some(z=>z.x.id===v.mapPick)?'picked':'')+'" style="--pin:'+rm219dTone(p.x.category)+';left:'+c.a[0]+'%;top:'+c.a[1]+'%" data-action="'+(multi?'rm221-map-cluster':'rm221-map-select')+'" data-id="'+esc(p.x.id)+'" aria-label="'+esc(multi?c.pts.length+' locaties':p.x.name)+'">'+(multi?c.pts.length:icon(rm219Category(p.x.category)[1]))+'</button>'}).join('')+'<div class="rm219e-zoom">'+btn('+','rm221-map-zoom','subtle','data-delta="1" aria-label="Inzoomen"')+btn('−','rm221-map-zoom','subtle','data-delta="-1" aria-label="Uitzoomen"')+'</div></div><small>© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'+(key?' · Geoapify / OpenMapTiles':'')+'</small><p class="rm221-map-error">Kaart niet geladen. Gebruik de lijst of Maps.</p>'+(selected?'<div class="rm221-map-card">'+rm221Thumb(selected.x,v)+'<div><strong>'+esc(selected.x.name)+'</strong><small>'+esc(selected.x.subtype||rm219Category(selected.x.category)[0])+'</small></div>'+btn('Details',action,'button','data-id="'+esc(selected.x.id)+'"')+'</div>':'')+'<details class="rm221-map-list"><summary>Locaties · '+rows.length+'</summary>'+rows.map(x=>btn(x.name,'rm221-map-select','rf-link','data-id="'+esc(x.id)+'"')).join('')+'</details></div>'
}
rm216Map=function(rows,v,action){return rm221Map(rows,rm219Init(v),action)};
rm219Discover=function(t){const v=rm221State(t),rows=rm219Candidates(t),yes=rows.filter(x=>x.verified),maybe=rows.filter(x=>!x.verified),x=rows[Math.min(Math.max(v.cursor,0),Math.max(0,rows.length-1))];v.cursor=Math.min(Math.max(v.cursor,0),Math.max(0,rows.length-1));const list=a=>a.map(x=>rm219dRow(t,x,'discover')).join('');
 return (navigator.onLine===false?'<p class="rm219-message">Offline · bewaarde gegevens beschikbaar.</p>':'')+rm216Nav(t,'discover')+rm220SearchForm(t,v)+(v.status&&(v.pending||/mislukt|niet gelukt|niet bevestigd|kaartkandidaten/.test(v.status))?'<p role="status">'+esc(v.status)+'</p>':'')+'<div class="rm219-resultsbar"><strong>'+rows.length+' '+(v.mode==='fast'?'locaties':'uitjes')+'</strong><div class="rm219-segments">'+[['list','Lijst'],['cards','Uitje'],['map','Kaart']].map(([k,l])=>btn(l,'rm219-view','rm219-tab '+(v.view===k?'active':''),'data-value="'+k+'"')).join('')+'</div>'+btn('⋯','rm219-discover-options','rm219-morebutton','aria-label="Opties"')+'</div>'+(v.verifiedCenter?'<div class="rm219-ring">'+btn('Zoek '+v.radius+'–'+Math.min(200,v.radius+10)+' km','rm219-next-ring','subtle',v.radius>=200?'disabled':'')+(v.ringMin?btn('Vorige ring','rm219-prev-ring','rf-link'):'')+'</div>':'')+(v.undo.length?'<div class="rm219-undo-strip">'+btn('Ongedaan maken','rm219-undo','rf-link')+'</div>':'')+(v.view==='map'?rm221Map(rows,v):v.view==='cards'&&x?rm219eCardNav(rows,v)+(x.missing.length?'<p class="rm221-missing">? '+esc(x.missing.join(' · '))+'</p>':'')+rm219CompactCard(t,x,v,v.cursor+1,rows.length):yes.length||maybe.length?'<div class="rm219d-list">'+(yes.length?'<small>Passend volgens aangeleverde bronnen · '+yes.length+'</small>':'')+list(yes)+(maybe.length?'<details class="rm221-possible" '+mobileFoldAttrs(t,'rm221:possible',false)+'><summary>Mogelijk passend · '+maybe.length+'</summary>'+list(maybe)+'</details>':'')+'</div>':'<p>'+esc(v.status||'Stel een zoekplaats en interesses in.')+'</p>')+(t.activities.some(a=>a.discoveryStage==='discover'&&!a.discovery)?'<details><summary>Teruggezette eigen ideeën</summary>'+t.activities.filter(a=>a.discoveryStage==='discover'&&!a.discovery).map(a=>btn(a.title,'rm219-return-save','rf-link','data-id="'+esc(a.id)+'"')).join('')+'</details>':'')
};
rm216Discover=rm219Discover;
function rm221GeoCats(v){return [...new Set(rm221Groups(v).flatMap(k=>v.subtypes[k]?.length?v.subtypes[k].map(s=>RM221_GEO_TYPES[k]?.[s]).filter(Boolean):(RM221_CATALOG[k][3]||'').split(',').filter(Boolean)))].slice(0,24)}
function rm221FromGeo(f){const p=f?.properties||{},cats=p.categories||[],raw=p.datasource?.raw||{},has=k=>cats.some(c=>c===k||c.startsWith(k+'.'));if(!p.name||!p.place_id||['private','no'].includes(String(raw.access||'').toLowerCase()))return null;
 let match;for(const [k,types] of Object.entries(RM221_GEO_TYPES)){for(const [sub,cat] of Object.entries(types))if(has(cat)){match={k,sub};break}if(match)break}
 if(!match){const k=Object.keys(RM221_CATALOG).find(k=>RM221_CATALOG[k][3].split(',').filter(Boolean).some(has));if(!k)return null;match={k,sub:''}}
 return rm216Normalize({id:'geo:'+p.place_id,name:p.name,category:match.k,subtype:match.sub,lat:p.lat??f.geometry?.coordinates?.[1],lon:p.lon??f.geometry?.coordinates?.[0],address:p.formatted,website:p.website||raw.website,opening:{regular:p.opening_hours||raw.opening_hours},access:'unknown',wikidata:raw.wikidata,sources:[{kind:'geoapify',label:'Geoapify / OpenStreetMap',url:'https://www.openstreetmap.org/',checkedOn:''}]},'geoapify')
}
async function rm221Fast(t){const v=rm221State(t);if(!v.verifiedCenter)return rm219VerifyModal(t,'fast221');const cats=rm221GeoCats(v),unsupported=rm221Groups(v).some(k=>v.subtypes[k]?.length?v.subtypes[k].some(type=>!RM221_GEO_TYPES[k]?.[type]):!RM221_CATALOG[k][3]);if(!rm216KeyValue()||!cats.length||unsupported)return rm219Research(t);if(v.pending||!rm222Prepare(t,v))return;const request=++rm216Request,still=()=>ready&&trip()===t&&request===rm216Request;v.pending=true;v.status='Locaties zoeken…';render();try{
 const all=await Promise.allSettled(cats.map(categories=>rm216Api('/v2/places',{categories,filter:'circle:'+v.center.lon+','+v.center.lat+','+Math.round(v.radius*1000),bias:'proximity:'+v.center.lon+','+v.center.lat,limit:20})));if(!still())return;const ok=all.filter(x=>x.status==='fulfilled');if(!ok.length)throw Error('Kaartzoeken niet gelukt. Gebruik onderzoek zonder sleutel.');const incoming=ok.flatMap(x=>(x.value.features||[]).map(rm221FromGeo).filter(Boolean)).filter(x=>rm219Ring(v,x));if(!rm222Merge(t,v,incoming,'geoapify'))throw Error('Resultaten niet opgeslagen.');v.status=incoming.length+' kaartkandidaten; opening en voorwaarden niet automatisch bevestigd.';mobileFolds.set(JSON.stringify([t.id,'discover','rm219:search']),false);if(ok.length!==all.length)v.status+=' Een deel van de bronvragen is mislukt.';v.searchedMax=Math.max(v.searchedMax,v.radius);
 }catch(e){if(still())v.status=e.message}finally{if(still()){v.pending=false;render();rm219AutoPhotos(t)}}
}
function rm221Search(t){const v=rm216Read(t);if(!rm221Groups(v).length){toast('Kies ten minste één interesse of type.');return rm220Interests(t)}if(v.visitTime&&!v.date){toast('Kies eerst een datum bij een bezoektijd.');return}if(!Number.isFinite(v.radius)||v.radius<1||v.radius>200||v.ringMin>=v.radius){toast('Kies 1–200 km.');return}if(v.mode==='fast')return rm221Fast(t);return rm219Research(t)}
function rm221PromptForDetail(x){return 'Onderzoek alleen '+JSON.stringify({name:x.name,category:x.category,subtype:x.subtype,address:x.address,lat:x.lat,lon:x.lon,website:x.website})+'. Gebruik officiële bronnen. Vul specifieke bezoekinformatie, relevante recente openingstijden en eventuele hoogtepunten aan. JSON: {name,lat,lon,detail (max 1800 tekens),highlights:[max 4 teksten],opening:{text,regular,source,status,date,windows:[{start,end,lastAdmission}]},sources:[{kind:official/heritage/tourism,label,url,checkedOn}]}. Geen andere locaties, geen speculatie. Identiteit moet exact gelijk blijven.'}
function rm221Deepen(t,x,act){openModal('Aanvullend onderzoek',modalForm('<div class="full-row rm220-json-form"><strong>'+esc(x.name)+'</strong>'+rm220PromptControls(rm221PromptForDetail(x))+'<label>Plak JSON<textarea name="json" rows="4" autocorrect="off" autocapitalize="off" spellcheck="false"></textarea></label></div>','Controleren'),fd=>{try{const raw=rm220ParseCenter(fd.get('json'));if(rmNorm(raw.name)!==rmNorm(x.name)||rm216Dist(raw,x)===null||rm216Dist(raw,x)>.03)throw Error('Identiteit wijkt af.');const next=rm216Normalize({...x,detail:raw.detail,highlights:raw.highlights,opening:raw.opening||x.opening,sources:[...x.sources,...(Array.isArray(raw.sources)?raw.sources:[])].filter((s,i,a)=>a.findIndex(z=>z.url===s.url)===i).slice(0,24)},x.origin);if(!next||!rm216Authoritative(next)||!Array.isArray(raw.sources)||!raw.sources.some(z=>z&&rm216Evidence(next,rm216Url(z.url))))throw Error('Betrouwbare bron bij de aanvulling ontbreekt.');openModal('Aanvulling controleren',modalForm('<div class="full-row"><p>'+esc(next.detail||'Geen aanvullende beschrijving')+'</p><p>'+esc(next.opening.regular||next.opening.text)+'</p>'+rm216SourceLines(next)+'</div>','Toevoegen'),()=>{if(!ready||trip()!==t)return;const fields={detail:next.detail||x.detail,highlights:next.highlights.length?next.highlights:x.highlights,sources:next.sources};if(raw.opening&&rm216Evidence(next,next.opening.source))fields.opening=next.opening;Object.assign(x,fields);if(act)change();else rm222Persist(t,rm221State(t));rm219Detail(t,x,act)})}catch(e){toast(e.message)}})}
async function rm221Enrich(t,x,act){try{const provider=x.providerIds?.find(id=>id.startsWith('geo:')),params=provider?{id:provider.slice(4),features:'details,details.wiki_and_media'}:{lat:x.lat,lon:x.lon,features:'details,details.wiki_and_media'};const data=await rm216Api('/v2/place-details',params);if(!ready||trip()!==t)return;
 const candidates=(data.features||[]).map(f=>f.properties||{}).filter(p=>rmNorm(p.name||'')===rmNorm(x.name)&&rm216Dist(x,{lat:p.lat,lon:p.lon})!==null&&rm216Dist(x,{lat:p.lat,lon:p.lon})<.08);if(candidates.length!==1)throw Error('Geen eenduidige identiteitsmatch; niets gewijzigd.');const p=candidates[0],raw=p.datasource?.raw||{},add={address:!x.address?rm216Text(p.formatted,500):'',website:!x.website?rm216Url(p.website||raw.website):'',regular:!x.opening.regular?rm216Text(p.opening_hours||raw.opening_hours,1200):'',wikidata:!x.wikidata&&/^Q\d+$/.test(raw.wikidata||'')?raw.wikidata:''};openModal('Kaartgegevens controleren',modalForm('<div class="full-row">'+Object.entries(add).filter(([k,v])=>v).map(([k,v])=>'<p><strong>'+esc(k)+'</strong> '+esc(v)+'</p>').join('')+'<p>Geoapify-kaartgegevens; geen bevestiging van actuele toegang.</p></div>','Aanvullen'),()=>{if(!ready||trip()!==t)return;for(const k of ['address','website','wikidata'])if(add[k]&&!x[k])x[k]=add[k];if(add.regular&&!x.opening.regular)x.opening.regular=add.regular;if(p.place_id)x.providerIds=[...new Set([...x.providerIds,'geo:'+p.place_id])].slice(0,12);if(act)change();else rm222Persist(t,rm221State(t));rm219Detail(t,x,act)})}catch(e){toast(e.message)}}
async function rm221ApiWiki(host,params){const u=new URL(host);for(const [k,v] of Object.entries({...params,format:'json',origin:'*'}))u.searchParams.set(k,String(v));const r=await fetch(u,{credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error('Fotobron HTTP '+r.status);return r.json()}
rm219LookupPhoto=async function(t,x,act,auto=false){const v=rm221State(t);if(v.photoStates.get(x.id)==='loading')return;if(x.photo&&v.photoStates.get(x.id)!=='error')return;v.photoStates.set(x.id,'loading');try{
 // A P18 photograph may only be auto-selected after matching the named entity and coordinates.
 const ids=x.wikidata?[x.wikidata]:(await rm221ApiWiki('https://www.wikidata.org/w/api.php',{action:'wbsearchentities',search:x.name,language:'en',limit:5})).search?.map(r=>r.id)||[];
 let matched=[];if(ids.length){const e=await rm221ApiWiki('https://www.wikidata.org/w/api.php',{action:'wbgetentities',ids:ids.join('|'),props:'claims|labels|aliases',languages:'en|nl'});matched=Object.values(e.entities||{}).filter(q=>{const names=[...Object.values(q.labels||{}).map(l=>l.value),...Object.values(q.aliases||{}).flat().map(l=>l.value)],c=q.claims?.P625?.[0]?.mainsnak?.datavalue?.value,dist=c?rm216Dist(x,{lat:c.latitude,lon:c.longitude}):null;return names.some(n=>rmNorm(n)===rmNorm(x.name))&&dist!==null&&dist<.15&&q.claims?.P18?.[0]?.mainsnak?.datavalue?.value})}
 if(matched.length===1&&x.category!=='event'){const file=matched[0].claims.P18[0].mainsnak.datavalue.value,d=await rm221ApiWiki('https://commons.wikimedia.org/w/api.php',{action:'query',titles:'File:'+file,prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:640}),i=Object.values(d.query?.pages||{})[0]?.imageinfo?.[0],txt=s=>String(s||'').replace(/<[^>]*>/g,'').trim(),p=i&&rm217Photo({url:i.thumburl||i.url,source:i.descriptionurl,credit:txt(i.extmetadata?.Artist?.value),license:txt(i.extmetadata?.LicenseShortName?.value),checkedOn:new Date().toLocaleDateString('sv-SE'),kind:'location'});
 if(p&&ready&&trip()===t){x.photo=p;x.wikidata=matched[0].id;const original=v.results.find(y=>y.id===x.id);if(original)Object.assign(original,{photo:p,wikidata:x.wikidata});v.photoStates.set(x.id,'found');if(act)change();if(!auto)rm219Detail(t,x,act);else if(page==='discover'&&$('#overlay').hidden)render();return}}
 }catch{}finally{if(v.photoStates.get(x.id)==='loading')v.photoStates.delete(x.id)}
 // Commons fallback offers candidates for explicit confirmation; never uses unrelated stock imagery.
 if(ready&&trip()===t){const original=v.results.find(y=>y.id===x.id)||x;await rm221PriorPhoto(t,original,act,auto)}
};
rm219AutoPhotos=async function(t){const v=rm221State(t);if(!v.photos||v.autoBusy||navigator.onLine===false)return;v.autoBusy=true;try{const ids=rm219Candidates(t).map(x=>x.id);const rows=ids.map(id=>v.results.find(x=>x.id===id)).filter(x=>x&&!x.photo&&!v.photoStates.has(x.id));for(let i=0;i<rows.length&&ready&&trip()===t&&v.photos;i+=2)await Promise.all(rows.slice(i,i+2).map(x=>rm219LookupPhoto(t,x,null,true)))}finally{v.autoBusy=false}};
function rm221BookingDetail(t,key){const x=rm215Target(t,key);if(!x)return;const stay=key.startsWith('stay:'),r=(l,v)=>'<div class="rm221-book-field"><strong>'+esc(l)+'</strong><span>'+esc(v||'Niet ingevuld')+'</span></div>';openModal(x.name||x.type,'<div class="rm221-booking">'+(x.ref?'<div class="rm221-book-ref"><div><strong>Boekingsnummer</strong><p>'+esc(x.ref)+'</p></div>'+btn('Kopieer','rm221-copy-ref','subtle','data-key="'+esc(key)+'"')+'</div>':r('Boekingsnummer',''))+r('Boekingsstatus',x.status)+(stay?r('Kamer / accommodatie',x.roomType)+r('Inchecken',formatDate(x.start)+(x.checkinFrom?' · vanaf '+x.checkinFrom:'')+(x.checkin?' · gepland '+x.checkin:''))+r('Uitchecken',formatDate(x.end)+(x.checkoutBy?' · uiterlijk '+x.checkoutBy:'')+(x.checkout?' · gepland '+x.checkout:'')):r('Vertrek',formatDate(x.start)+' '+(x.time||'')+' · '+(x.fromAddress||x.from||''))+r('Aankomst',formatDate(x.end)+' '+(x.arrival||'')+' · '+(x.toAddress||x.to||''))+r('Vervoerder',x.carrier))+(x.bookedVia?r('Geboekt via',x.bookedVia):'')+(x.address?r('Adres',x.address):'')+rm215Actions(t,key,x.address||x.place||x.toAddress||x.to,x.directPhone||x.bookingPhone)+(x.info?'<details><summary>Boekingsinformatie</summary><p>'+rm215Linkify(x.info)+'</p></details>':'')+'<div class="dialog-actions">'+btn('Bijlagen & links','rm215-information','subtle','data-link="'+esc(key)+'"')+btn('Bewerk',stay?'edit-stay':'edit-leg','button','data-id="'+esc(x.id)+'"')+'</div></div>')}
function rm221Bookings(t){const now=new Date().toLocaleDateString('sv-SE'),panel=(rows,kind,label)=>{const sorted=[...rows].sort((a,b)=>(a.start||'9999').localeCompare(b.start||'9999')),current=sorted.find(x=>x.start<=now&&x.end>=now)||sorted.find(x=>x.start>=now),next=sorted.find(x=>x!==current&&x.start>=now),direct=[...new Set([current,next].filter(Boolean))],rest=sorted.filter(x=>!direct.includes(x)),row=x=>'<button class="rm221-book-row" data-action="rm221-book-detail" data-key="'+kind+':'+esc(x.id)+'">'+iconTile(typeIcon(x.type,kind))+'<span><strong>'+esc(x.name||x.type)+'</strong>'+(x===current&&x.start<=now&&x.end>=now?'<small>Lopend</small>':x===next||x===current&&x.start>=now?'<small>Volgende</small>':'')+'<small>'+esc(formatDate(x.start)+' – '+formatDate(x.end))+'</small>'+(kind==='stay'?'<small>'+esc([x.roomType,x.checkinFrom?'In vanaf '+x.checkinFrom:x.checkin?'In '+x.checkin:'',x.checkoutBy?'Uit uiterlijk '+x.checkoutBy:x.checkout?'Uit '+x.checkout:''].filter(Boolean).join(' · '))+'</small>':'<small>'+esc([x.from,x.to,x.time?'Vertrek '+x.time:'',x.arrival?'Aankomst '+x.arrival:''].filter(Boolean).join(' · '))+'</small>')+(x.ref?'<small>Boeking '+esc(x.ref)+'</small>':'')+'</span><span>›</span></button>';return '<section class="rm221-book-panel"><h2>'+label+'</h2>'+direct.map(row).join('')+(rest.length<=2?rest.map(row).join(''):'<details><summary>Eerdere / overige · '+rest.length+'</summary>'+rest.map(row).join('')+'</details>')+(!sorted.length?'<p>Nog niets toegevoegd.</p>':'')+'</section>'};return '<h1>Vervoer &amp; verblijf</h1>'+panel(t.legs,'leg','Vervoer')+panel(t.stays,'stay','Accommodaties')};
pages.push(['bookings','◷','Vervoer & verblijf']);pageNames.bookings='Vervoer & verblijf';PAGE_ICONS.bookings='route';
navMarkup=function(){return rm221PriorNav().replace(/(<button class="nav-button[^>]*data-nav="overview"[^>]*>[\s\S]*?<\/button>)/,'$1<button class="nav-button '+(page==='bookings'?'active':'')+'" data-nav="bookings">'+iconTile('route')+'<span>Vervoer &amp; verblijf</span></button>')};
rm215EventDetail=function(t,key,eid){if(key?.startsWith('stay:')||key?.startsWith('leg:'))return rm221BookingDetail(t,key);return rm221PriorBooking(t,key,eid)};
today=function(t){return rm221PriorToday(t)+'<div class="rm221-today-actions">'+btn('Wat kunnen we vandaag doen?','rm221-today-plan','subtle')+btn('Zoek reisinformatie','rm221-links','rf-link')+'</div>'};
function rm221Links(t){const rows=[...t.legs.map(x=>({...x,k:'leg'})),...t.stays.map(x=>({...x,k:'stay'})),...t.activities.map(x=>({...x,k:'activity'})),...t.notes.filter(x=>x.webKind).map(x=>({...x,k:'note'})),...t.docs.map(x=>({...x,k:'doc'}))];openModal('Zoek reisinformatie',modalForm('<label class="full-row">Naam, adres of onderwerp<input name="q" required></label>','Zoeken'),fd=>{const q=rmNorm(fd.get('q')),found=rows.filter(x=>rmNorm([x.name,x.title,x.address,x.place,x.from,x.to,x.body,x.info].filter(Boolean).join(' ')).includes(q)).slice(0,40);openModal('Gevonden · '+found.length,found.map(x=>'<div class="rm221-link-row"><strong>'+esc(x.name||x.title||x.type)+'</strong>'+ (x.k==='note'?rm215External(x.body,'Open link','link'):x.k==='doc'?btn('Open bijlage','view-doc','rf-link','data-id="'+esc(x.id)+'"'):btn('Open gegevens',x.k==='activity'?'rm215-event-detail':'rm221-book-detail','rf-link','data-link="'+x.k+':'+esc(x.id)+'" data-key="'+x.k+':'+esc(x.id)+'"'))+'</div>').join('')+btn('Opnieuw zoeken','rm221-links','button'))})}
rm216PrefsPage=function(t){return '<h1>Zoekbronnen</h1><p>Interesses en filters kies je per zoekopdracht. Geoapify is optioneel.</p>'+btn('Geoapify-sleutel instellen','rm217-geo-settings','button')+'<p>Ook zonder sleutel kun je ChatGPT-onderzoek gebruiken en een kaart laden.</p>'+btn('Terug naar Ontdek','discover','subtle')};
rm216Action=function(a,b,t){if(!a.startsWith('rm221-'))return rm221PriorDispatch(a,b,t);const v=rm221State(t),id=b.dataset.id,act=b.dataset.activity==='yes'?t.activities.find(a=>a.id===id):null,x=act?.discovery||v.results.find(r=>r.id===id);
 switch(a){
 case 'rm221-search':rm221Search(t);break;
 case 'rm221-mode':{rm216Read(t);if(v.mode===b.dataset.value)break;const keys=['results','queryId','categories','subtypes','goals','character','wish','cursor','view','date','visitTime','dog','offLeashOnly','openOnly','benefitOnly','timeLimit','setting','status','ringMin','radius','searchedMax'];v.modeDrafts??={};v.modeDrafts[v.mode]=Object.fromEntries(keys.map(k=>[k,v[k]]));rm216Request++;v.pending=false;v.mode=b.dataset.value==='fast'?'fast':'special';Object.assign(v,v.modeDrafts[v.mode]||{results:[],queryId:'',categories:[],subtypes:{},goals:[],character:[],wish:'',cursor:0,view:'list',date:'',visitTime:'',dog:false,offLeashOnly:false,openOnly:false,benefitOnly:false,timeLimit:'',setting:'',status:'',ringMin:0,radius:10,searchedMax:0});mobileFolds.set(JSON.stringify([t.id,'discover','rm219:search']),true);render();break;}
 case 'rm221-quick':{rm216Read(t);const l=b.dataset.value;v.categories=RM221_GOALS.includes(l)?['food']:l==='Wandelen'?['walking']:l==='Fietsen'?['cycling']:['provision'];v.subtypes={};v.goals=RM221_GOALS.includes(l)?[l]:[];v.character=[];v.wish='';rm220Interests(t);break}
 case 'rm221-clear-interests':for(const e of document.querySelectorAll('#modal-form input[type=checkbox]'))e.checked=false;break;
 case 'rm221-map-consent':v.mapConsent=true;if(b.dataset.date)rm217DayMap(t,b.dataset.date);else render();break;
 case 'rm221-map-select':v.mapPick=id;if(b.dataset.date)rm217DayMap(t,b.dataset.date);else render();break;
 case 'rm221-map-cluster':v.mapPick=id;v.mapZoom=Math.min(6,v.mapZoom+2);if(b.dataset.date)rm217DayMap(t,b.dataset.date);else render();break;
 case 'rm221-map-zoom':v.mapZoom=Math.max(-2,Math.min(6,v.mapZoom+Number(b.dataset.delta)));if(b.dataset.date)rm217DayMap(t,b.dataset.date);else render();break;
 case 'rm221-deepen':if(x)rm221Deepen(t,x,act);break;
 case 'rm221-enrich':if(x)rm221Enrich(t,x,act);break;
 case 'rm221-book-detail':rm221BookingDetail(t,b.dataset.key);break;
 case 'rm221-copy-ref':{const ref=rm215Target(t,b.dataset.key)?.ref;if(ref&&navigator.clipboard?.writeText)navigator.clipboard.writeText(ref).then(()=>toast('Boekingsnummer gekopieerd'),()=>toast('Selecteer het boekingsnummer om te kopiëren.'));break}
 case 'rm221-today-plan':showPage('inplan');v.planDate=selectedDay(t)||new Date().toLocaleDateString('sv-SE');v.planAll=false;render();break;
 case 'rm221-links':rm221Links(t);break;
 default:return false}return true};
rm219Action=function(a,b,t){const v=rm221State(t);if(a==='rm219-center-confirm'&&v.nextSearch==='fast221'){v.nextSearch='';const result=rm221PriorAction(a,b,t);if(v.verifiedCenter)rm221Fast(t);return result}if(a==='rm219-research'&&v.mode==='fast')return (rm221Search(t),true);return rm221PriorAction(a,b,t)};
// Preserve search work only on an explicit save, inside the existing encrypted trip.
function rm221SaveSearch(t){const v=rm221State(t);if(!v.verifiedCenter){toast('Bevestig eerst de zoekplaats.');return}const s=rm221Query(v);t.discoverySearch={...s,place:rm216Text(v.place,250),country:rm216Text(v.country,100),results:v.results.slice(0,100).map(x=>rm216Normalize(x,x.origin)).filter(Boolean)};change();closeModal();render();toast('Zoekopdracht opgeslagen in deze reis')}
function rm221RestoreSearch(t){const s=t.discoverySearch;if(!s)return;const v=rm221State(t);rm216Request++;Object.assign(v,{place:s.place,country:s.country,center:s.center,verifiedCenter:true,mode:s.mode,ringMin:s.min,radius:s.max,categories:s.categories.map(c=>c.category),subtypes:Object.fromEntries(s.categories.map(c=>[c.category,c.subtypes])),date:s.date,visitTime:s.time,goals:s.goals,character:s.character,wish:s.wish,dog:s.dog,offLeashOnly:s.offLeash,openOnly:s.openOnly,benefitOnly:s.benefitOnly,timeLimit:s.duration,setting:s.setting,results:s.results.map(x=>rm216Normalize(x,x.origin)).filter(Boolean),cursor:0,view:'list',queryId:s.id,pending:false});closeModal();render()}
const rm221Dispatch2=rm216Action,rm221Action2=rm219Action;
rm216Action=function(a,b,t){if(a==='rm221-save-search'){rm221SaveSearch(t);return true}if(a==='rm221-restore-search'){rm221RestoreSearch(t);return true}if(a==='rm221-clear-search'){const v=rm221State(t);rm216Request++;v.categories=[];v.subtypes={};v.goals=[];v.character=[];v.wish='';v.date='';v.visitTime='';v.dog=false;v.offLeashOnly=false;v.benefitOnly=false;v.openOnly=false;v.timeLimit='';v.setting='';v.results=[];v.queryId='';v.radius=10;v.ringMin=0;v.pending=false;v.cursor=0;mobileFolds.set(JSON.stringify([t.id,'discover','rm219:search']),true);closeModal();render();return true}if(a==='rm221-delete-search'){delete t.discoverySearch;change();closeModal();render();return true}return rm221Dispatch2(a,b,t)};
rm219Action=function(a,b,t){if(a==='rm219-discover-options'){const v=rm221State(t);openModal('Ontdek · opties','<div class="rm219-menu-list">'+btn('Nieuwe zoekopdracht','rm221-clear-search','rf-link')+(v.verifiedCenter?btn('Zoekopdracht bewaren','rm221-save-search','rf-link'):'')+(t.discoverySearch?btn('Bewaarde zoekopdracht hervatten','rm221-restore-search','rf-link')+btn('Bewaarde zoekopdracht wissen','rm221-delete-search','rf-link'):'')+btn('Zoekbronnen','discoverprefs','rf-link')+btn(v.photos?'Foto’s uit':'Foto’s aan','rm219-menu-photos','rf-link')+(v.hidden.size?btn('Herstel overslagen','rm219-menu-unhide','rf-link'):'')+'</div>');return true}return rm221Action2(a,b,t)};

// For a day selection do not show a bare coordinate grid as a road map.
const rm221RouteMap=rm219eMap;
rm219eMap=function(t,fit){const v=rm219eState(t);if(!v.pickMapProvider||navigator.onLine===false)return '<div class="rm221-map-fallback"><p>'+ (navigator.onLine===false?'Offline · selecteer uitjes in de lijst.':'Laad de wegenkaart of selecteer uitjes hieronder.')+'</p>'+(navigator.onLine===false?'':btn('Laad kaart','rm219-e-map-online','button','data-provider="'+(rm216KeyValue()?'geo':'osm')+'"'))+'<details open><summary>Locaties · '+fit.length+'</summary>'+fit.map(({a,fit})=>rm219dRow(t,a,'queue',fit)).join('')+'</details></div>';return rm221RouteMap(t,fit)};
// Geo fallback result labels are never treated as confirmed opening facts.

// Day map: make zoom, selection and consent update the open dialog rather than the page behind it.
rm217DayMap=function(t,date){const ordered=rm215DayRows(t,date).filter(r=>r.e?.kind==='activity').map(r=>t.activities.find(a=>a.id===r.e.id)).filter(Boolean),rows=ordered.filter(a=>a.discovery).map(a=>({...a.discovery,id:a.id,name:a.title})),v=rm221State(t);const map=rm221Map(rows,v,'rm217-activity-map').replace(/data-action="(rm221-map-[a-z-]+)"/g,(_,a)=>'data-action="'+a+'" data-date="'+esc(date)+'"');openModal('Kaart · '+formatDate(date),(map||'<p>Geen bekende coördinaten.</p>')+'<details><summary>Dagvolgorde</summary><p>'+esc(ordered.map(a=>a.title).join(' → ')||'Geen activiteiten')+'</p><p>'+(ordered.length-rows.length)+' zonder kaartcoördinaten. Geen wegroute of reistijd berekend.</p></details><div class="dialog-actions">'+btn('Gereed','close','subtle')+'</div>')};

// v0.2.21b — explicit encrypted history, scoped day research and planning refinements.
const rm221bHistoryLimit=8;
function rm221bHistory(t){return [t.discoverySearch,...(t.discoverySearchHistory||[])].filter(Boolean)}
function rm221bKey(s){return s.id||'legacy'}
rm221SaveSearch=function(t){
 const v=rm221State(t);if(!v.verifiedCenter||!v.center){toast('Bevestig eerst de zoekplaats.');return false}
 if(v.results.length>100){toast('Maximaal 100 locaties per bewaarde opdracht.');return false}
 if(!v.queryId)v.queryId=uid();
 const old=rm221bHistory(t),id=v.queryId;
 if(!old.some(s=>rm221bKey(s)===id)&&old.length>=rm221bHistoryLimit){toast('Maximaal 8 zoekopdrachten. Verwijder eerst een oude opdracht.');return false}
 const s=structuredClone({...rm221Query(v),place:rm216Text(v.place,250),country:rm216Text(v.country,100),results:v.results,cursor:v.cursor||0,searchedMax:Math.max(v.radius,v.searchedMax||0),savedOn:new Date().toISOString()});
 // Validate first, including old results and the complete workspace.
 const history=old.filter(r=>rm221bKey(r)!==id);
 try{ReisStorage.verifyShape({...state,trips:state.trips.map(x=>x===t?{...x,discoverySearch:s,discoverySearchHistory:history}:x)})}catch(e){toast(e.message);return false}
 t.discoverySearch=s;t.discoverySearchHistory=history;change();closeModal();render();toast('Zoekopdracht bewaard');return true
};
rm221RestoreSearch=function(t,id){const s=id===undefined?t.discoverySearch:rm221bHistory(t).find(q=>rm221bKey(q)===id);if(!s)return false;
 const v=rm221State(t),q=structuredClone(s);rm216Request++;Object.assign(v,{place:q.place,country:q.country,center:q.center,verifiedCenter:true,mode:q.mode,ringMin:q.min,radius:q.max,categories:q.categories.map(c=>c.category),subtypes:Object.fromEntries(q.categories.map(c=>[c.category,c.subtypes])),date:q.date,visitTime:q.time,goals:q.goals,character:q.character,wish:q.wish,dog:q.dog,offLeashOnly:q.offLeash,openOnly:q.openOnly,benefitOnly:q.benefitOnly,timeLimit:q.duration,setting:q.setting,results:q.results,cursor:q.cursor||0,searchedMax:q.searchedMax||q.max,view:'list',queryId:q.id||uid(),pending:false,status:'',expanded:'',mapPick:'',undo:[]});mobileFolds.set(JSON.stringify([t.id,'discover','rm219:search']),false);closeModal();render();return true};
function rm221bHistoryModal(t){const rows=rm221bHistory(t);openModal('Zoekgeschiedenis',rows.length?rows.map(s=>'<div class="rm221b-history-row"><div><strong>'+esc(s.center.label)+'</strong><small>'+esc(s.mode==='fast'?'Snel vinden':'Bijzonder ontdekken')+' · '+s.min+'–'+s.max+' km · '+s.results.length+' locaties</small><small>'+esc([s.date?formatDate(s.date):'',(s.categories.length ? s.categories.length+' groepen' : 'Alle interesses')].filter(Boolean).join(' · '))+'</small></div><div>'+btn('Hervat','rm221b-history-restore','button','data-id="'+esc(rm221bKey(s))+'"')+btn('Wis','rm221b-history-delete','rf-link','data-id="'+esc(rm221bKey(s))+'"')+'</div></div>').join(''):'<p>Nog geen opgeslagen zoekopdrachten.</p>')}
function rm221bDeleteSearch(t,id){const s=rm221bHistory(t).find(x=>rm221bKey(x)===id);if(!s)return;openModal('Zoekopdracht wissen?',modalForm('<p class="full-row">'+esc(s.center.label)+' · '+s.min+'–'+s.max+' km. Bewaarde of geplande uitjes blijven behouden.</p>','Wis zoekopdracht'),()=>{const rest=rm221bHistory(t).filter(q=>rm221bKey(q)!==id);if(rest.length){t.discoverySearch=rest[0];t.discoverySearchHistory=rest.slice(1)}else{delete t.discoverySearch;delete t.discoverySearchHistory}change();rm221bHistoryModal(t)})}
// Day batch: exact identity, exact visit date, no new locations and no guessed opening.
function rm221bBatchValidate(raw,day,targets){
 const p=rm220ParseCenter(raw);if(p.date!==day||!Array.isArray(p.places)||p.places.length>targets.length)throw Error('Dag of locatielijst wijkt af.');
 const ids=new Set(),updates=[];
 for(const row of p.places){const a=targets.find(z=>z.id===row?.id),d=a?.discovery,o=row?.opening;
  if(!d||ids.has(row.id)||rmNorm(row.name)!==rmNorm(d.name)||rm216Dist(row,d)===null||rm216Dist(row,d)>.03||!o||o.date!==day||!['open','closed','unknown'].includes(o.status))throw Error('Locatie of bezoekdatum wijkt af.');
  ids.add(row.id);if(o.status==='unknown')continue;
  const src=rm216Url(o.source),ss=Array.isArray(row.sources)?row.sources:[],source=ss.find(s=>s&&rm216Url(s.url)===src&&['official','heritage','tourism'].includes(s.kind)&&rm216Date(s.checkedOn));
  if(!source||!src||!rm216Text(o.text,3000)||o.windows!==undefined&&(!Array.isArray(o.windows)||rm219Windows({opening:o}).length!==o.windows.length))throw Error('Ongeldige of ontbrekende openingstijdenbron.');
  const sources=[source,...d.sources.filter(s=>s.url!==src)];if(sources.length>24)throw Error('Bronlimiet bereikt; controleer deze locatie afzonderlijk.');
  const n=rm216Normalize({...d,opening:{...o,regular:o.regular||d.opening.regular||''},sources},'import');
  if(!n||!rm216Evidence(n,n.opening.source)||rm219Open(n,day)==='unknown')throw Error('Opening niet bruikbaar.');
  updates.push({id:a.id,before:JSON.stringify(d),opening:n.opening,sources:n.sources,openingHistory:rm223Openings({...d,openingHistory:[...rm223Openings(d),...rm223Openings(n)]}),name:d.name})
 }
 return updates
}
function rm221bBatch(t){const v=rm219eState(t),day=v.planDate;if(!day)return;const targets=rm223BatchTargets(t,v);
 if(!targets.length){toast('Geen te controleren locaties in deze selectie.');return}
 const rows=targets.map(a=>({id:a.id,name:a.discovery.name,lat:a.discovery.lat,lon:a.discovery.lon,website:a.discovery.website,opening:a.discovery.opening,sources:a.discovery.sources}));
 const prompt='Hergebruik de bekende officiële openingstijdenbron; zoek geen andere feiten of locaties. Controleer uitsluitend openingstijden van de volgende locaties op '+day+' (lokale tijd). Gebruik officiële bezoekersbronnen. Geen nieuwe locaties. Onbekend = unknown, geen gok. Retourneer één geldig JSON-object: {date:"'+day+'",places:[{id,name,lat,lon,opening:{date,status,regular,text,source,windows:[{start,end,lastAdmission}]},sources:[{kind,label,url,checkedOn}]}]}. Behoud exacte ID, naam en coördinaten: '+JSON.stringify(rows);
 openModal('Opening controleren · '+formatDate(day),modalForm('<div class="full-row rm220-json-form"><p>'+targets.length+' locaties · officiële openingstijden</p>'+rm220PromptControls(prompt)+'<label>Plak controle-JSON<textarea name="json" rows="4" autocorrect="off" autocapitalize="off" spellcheck="false" autocomplete="off"></textarea></label></div>','Controleer import'),fd=>{try{const updates=rm221bBatchValidate(fd.get('json'),day,targets);if(!updates.length){toast('Geen bevestigde openingstijden gevonden.');return}openModal('Opening bijwerken?',modalForm('<div class="full-row">'+updates.map(u=>'<div class="rm221b-history-row"><div><strong>'+esc(u.name)+'</strong><p>'+esc(u.opening.text)+'</p>'+rm215External(u.opening.source,'Bron','link')+'</div>'+rm219Status(u.opening.status==='open'?'yes':'no','')+'</div>').join('')+'</div>','Werk '+updates.length+' locaties bij'),()=>{if(!ready||trip()!==t)return;const current=updates.map(u=>rm219QueueRows(t).find(a=>a.id===u.id));if(current.some((a,i)=>!a||JSON.stringify(a.discovery)!==updates[i].before)){toast('Gegevens zijn ondertussen gewijzigd. Controleer opnieuw.');return}current.forEach((a,i)=>Object.assign(a.discovery,{opening:updates[i].opening,sources:updates[i].sources,openingHistory:updates[i].openingHistory}));change();closeModal();render();toast('Openingstijden bijgewerkt')})}catch(e){toast(e.message)}})
}
function rm221bCompare(t){const v=rm219eState(t),rows=v.planPick.map(id=>rm219QueueRows(t).find(a=>a.id===id)).filter(Boolean);if(rows.length<2||rows.length>3){toast('Kies 2 of 3 uitjes om te vergelijken.');return}
 openModal('Vergelijk uitjes',rows.map(a=>{const d=a.discovery,f=rm219dFit(t,a,v.planDate,rm219dSlot(v));return '<div class="rm221b-compare">'+rm221Thumb(d,v)+'<div><strong>'+esc(a.title)+'</strong><small>'+esc(d.subtype||rm219Category(d.category)[0])+'</small><p>'+esc(d.why||d.description||'')+'</p><p>'+esc([rm219dDuration(a)?rm219dDuration(a)+' min':'Duur ?',d.priceShort||'Prijs ?',f.reason].join(' · '))+'</p>'+rm219Status(rm216Evidence(d,d.dogSource)?d.dog:'unknown','Honden')+' '+rm219Status(rm216Evidence(d,d.membership?.source)?d.membership.status:'unknown','Historic Houses')+'</div></div>'}).join('')+'<div class="dialog-actions">'+btn('Gereed','close','button')+'</div>')
}
// Optional explicit travel allowance. No default travel speed or estimated distance.
function rm221bRouteInput(t){const v=rm219eState(t),sig=rm219eSignature(t,v),old=v.routeAllowance?.signature===sig?v.routeAllowance:null;
 const input=(n,l,val)=>'<label>'+esc(l)+'<input type="number" name="'+n+'" min="0" max="720" step="1" value="'+esc(val??'')+'" placeholder="Onbekend"></label>';
 openModal('Reistijd & buffer',modalForm('<div class="full-row"><p>Eigen minuten; laat leeg als onbekend. Alleen de gekozen volgorde. Bij een berekende autoroute worden de berekende tussentijden gebruikt.</p>'+input('first','Naar eerste uitje',old?.first)+input('last','Vanaf laatste uitje',old?.last)+input('buffer','Extra minuten per stop',old?.buffer)+v.planPick.slice(1).map((id,i)=>input('leg'+i,'Naar '+(t.activities.find(a=>a.id===id)?.title||'volgende locatie'),old?.legs?.[i])).join('')+'</div>','Toepassen'),fd=>{if(sig!==rm219eSignature(t,v)){toast('Volgorde is gewijzigd.');return}const get=n=>{const raw=fd.get(n);return raw===''||raw===null?null:Number(raw)},r={signature:sig,first:get('first'),last:get('last'),buffer:get('buffer'),legs:v.planPick.slice(1).map((_,i)=>get('leg'+i))};if([r.first,r.last,r.buffer,...r.legs].some(n=>n!==null&&(!Number.isInteger(n)||n<0||n>720))){toast('Gebruik hele minuten tussen 0 en 720.');return}v.routeAllowance=r;closeModal();render()})
}
const rm221bOldTray=rm219eTray;
rm219eTray=function(t){const html=rm221bOldTray(t);if(!html)return html;const v=rm219eState(t);return html.replace('</section>','<div class="rm221b-tools">'+btn('Reistijd & buffer','rm221b-route-input','subtle')+(v.planPick.length>=2&&v.planPick.length<=3?btn('Vergelijk','rm221b-compare','subtle'):'')+'</div></section>')};
// Travel information: search notes and task checklists alongside existing assets.
rm221Links=function(t){const rows=[...t.legs.map(x=>({...x,k:'leg'})),...t.stays.map(x=>({...x,k:'stay'})),...t.activities.map(x=>({...x,k:'activity'})),...t.notes.map(x=>({...x,k:'note'})),...t.docs.map(x=>({...x,k:'doc'})),...t.records.filter(x=>x.kind==='task'&&!x.retired).map(x=>({...x,k:'task'}))];
 openModal('Zoek reisinformatie',modalForm('<label class="full-row">Naam, adres of onderwerp<input name="q" required></label>','Zoeken'),fd=>{const q=rmNorm(fd.get('q'));if(!q)return;const found=rows.filter(x=>rmNorm([x.name,x.title,x.label,x.address,x.place,x.from,x.to,x.body,x.info,x.note,x.text,...(x.checklist||[]).map(c=>c.label||c.text||'')].filter(Boolean).join(' ')).includes(q)).slice(0,40);openModal('Gevonden · '+found.length,found.map(x=>'<div class="rm221-link-row"><strong>'+esc(x.name||x.title||x.label||x.type||'Notitie')+'</strong>'+(x.k==='note'?(x.webKind?rm215External(x.body,'Open link','link'):'<p>'+esc(String(x.body||x.text||'').slice(0,220))+'</p>'):x.k==='doc'?btn('Open bijlage','view-doc','rf-link','data-id="'+esc(x.id)+'"'):x.k==='task'?btn('Open taak','edit-record','rf-link','data-id="'+esc(x.id)+'"'):btn('Open gegevens',x.k==='activity'?'rm215-event-detail':'rm221-book-detail','rf-link','data-link="'+x.k+':'+esc(x.id)+'" data-key="'+x.k+':'+esc(x.id)+'"'))+'</div>').join('')+btn('Opnieuw zoeken','rm221-links','button'))})};
const rm221bPriorDispatch=rm216Action,rm221bPriorAction=rm219Action;
rm216Action=function(a,b,t){switch(a){case 'rm221b-history':rm221bHistoryModal(t);return true;case 'rm221b-history-restore':return rm221RestoreSearch(t,b.dataset.id);case 'rm221b-history-delete':rm221bDeleteSearch(t,b.dataset.id);return true;case 'rm221-delete-search':if(t.discoverySearch)rm221bDeleteSearch(t,rm221bKey(t.discoverySearch));return true;case 'rm221b-batch':rm221bBatch(t);return true;case 'rm221b-route-input':rm221bRouteInput(t);return true;case 'rm221b-compare':rm221bCompare(t);return true;default:return rm221bPriorDispatch(a,b,t)}};
rm219Action=function(a,b,t){if(a==='rm219-discover-options'){const v=rm221State(t);openModal('Ontdek · opties','<div class="rm219-menu-list">'+btn('Nieuwe zoekopdracht','rm221-clear-search','rf-link')+(v.verifiedCenter?btn('Zoekopdracht bewaren','rm221-save-search','rf-link'):'')+btn('Zoekgeschiedenis · '+rm221bHistory(t).length,'rm221b-history','rf-link')+btn('Zoekbronnen','discoverprefs','rf-link')+btn(v.photos?'Foto’s uit':'Foto’s aan','rm219-menu-photos','rf-link')+(v.hidden.size?btn('Herstel overslagen','rm219-menu-unhide','rf-link'):'')+'</div>');return true}return rm221bPriorAction(a,b,t)};

// 0.2.23: durable search lifecycle, compact acceptance refinements.
const rm222Clone=x=>structuredClone(x),rm222SaveJobs=new WeakMap();
function rm222Key(q){const {id,center,categories,goals,character,...rest}=q;return JSON.stringify({mode:rest.mode,center:center&&[center.lat,center.lon,center.label,center.country],min:rest.min,max:rest.max,categories:categories.map(c=>[c.category,[...c.subtypes].sort()]).sort((a,b)=>a[0].localeCompare(b[0])),date:rest.date,time:rest.time,goals:[...goals].sort(),character:[...character].sort(),wish:rest.wish,dog:!!rest.dog,offLeash:!!rest.offLeash,openOnly:!!rest.openOnly,benefitOnly:!!rest.benefitOnly,duration:rest.duration,setting:rest.setting})}
function rm222Apply(v,s){const q=rm222Clone(s);if(v.queryId!==q.id)v.bulkUndo=null;Object.assign(v,{place:q.place,country:q.country,center:q.center,verifiedCenter:true,mode:q.mode,ringMin:q.min,radius:q.max,categories:q.categories.map(c=>c.category),subtypes:Object.fromEntries(q.categories.map(c=>[c.category,c.subtypes])),date:q.date,visitTime:q.time,goals:q.goals,character:q.character,wish:q.wish,dog:q.dog,offLeashOnly:q.offLeash,openOnly:q.openOnly,benefitOnly:q.benefitOnly,timeLimit:q.duration,setting:q.setting,results:q.results,cursor:0,searchedMax:q.searchedMax||q.max,view:'list',queryId:q.id||'',pending:false,status:'',expanded:'',mapPick:'',undo:[]})}
const rm222BaseView=rm216View;
rm216View=function(t){const v=rm222BaseView(t);if(v.rm222Owner!==t){v.rm222Owner=t;const active=t.discoveryActive===undefined?t.discoverySearch:rm221bHistory(t).find(q=>rm221bKey(q)===t.discoveryActive);if(active){rm219Init(v);rm222Apply(v,active)}else{const p=t.discoveryLastPlace;if(p?.center)rm219Init(v);Object.assign(v,{place:p?.place||'',country:p?.country||'',center:p?.center?rm222Clone(p.center):null,verifiedCenter:!!p?.center,results:[],queryId:'',pending:false,cursor:0,view:'list'});if(p&&p.center===null)v.verifiedCenter=false}}return v};
function rm222Place(t,v){return {place:rm216Text(v.place,250),country:rm216Text(v.country,100),center:v.verifiedCenter&&v.center?rm222Clone(v.center):null}}
function rm222Write(t,patch){const updated={...t,...patch};try{ReisStorage.verifyShape({...state,trips:state.trips.map(x=>x===t?updated:x)})}catch(e){toast(e.message);return false}Object.assign(t,patch);rm222SaveJobs.set(t,change());return true}
function rm222Store(t,v,completed,results=v.results){if(!v.queryId||!v.center||!v.verifiedCenter)return false;const old=rm221bHistory(t),id=v.queryId,prior=old.find(q=>q.id===id),history=old.filter(q=>q.id!==id);
 if(!prior&&old.length>=rm221bHistoryLimit){toast('Zoekgeschiedenis vol (8). Wis eerst bewust een oudere opdracht.');return false}
 const clean=results.filter(x=>rm219Ring(v,x)||prior?.results.some(y=>rm216Same(x,y)));if(clean.length>100){toast('Maximaal 100 locaties per zoekopdracht. Eerdere resultaten blijven behouden.');return false}
 const snapshot=rm222Clone({...rm221Query(v),...rm222Place(t,v),results:clean,cursor:0,searchedMax:Math.max(v.radius,v.searchedMax||0),completed:!!completed,savedOn:prior?.savedOn||new Date().toISOString()});
 if(prior&&JSON.stringify(prior)===JSON.stringify(snapshot)&&t.discoveryActive===id)return true;
 return rm222Write(t,{discoverySearch:snapshot,discoverySearchHistory:history,discoveryActive:id,discoveryLastPlace:rm222Place(t,v)})
}
function rm222Prepare(t,v){if(!v.verifiedCenter||!v.center)return false;const old=rm221bHistory(t),key=rm222Key(rm221Query(v)),match=old.find(q=>q.id&&rm222Key(q)===key);
 const previous={id:v.queryId,results:v.results,cursor:v.cursor};v.queryId=match?.id||uid();v.results=match?rm222Clone(match.results):[];v.cursor=0;
 if(!rm222Store(t,v,match?.completed!==false&&!!match)){Object.assign(v,{queryId:previous.id,results:previous.results,cursor:previous.cursor});return false}return true}
function rm222Merge(t,v,rows,origin){const before=v.results,selected=v.selected;v.results=rm222Clone(before);v.selected=new Set(selected);try{rm217Merge(v,rows,origin);if(rm222Store(t,v,true))return true}catch(e){toast(e.message)}v.results=before;v.selected=selected;return false}
function rm222Persist(t,v){const q=rm221bHistory(t).find(s=>s.id===v.queryId);if(q&&rm222Key(q)===rm222Key(rm221Query(v)))return rm222Store(t,v,q.completed!==false);return true}
rm221SaveSearch=function(t){const v=rm221State(t);if(!v.verifiedCenter||!v.center)return false;if(!v.queryId)v.queryId=uid();const ok=rm222Store(t,v,true);if(ok){closeModal();render()}return ok};
rm221RestoreSearch=function(t,id){const s=id===undefined?t.discoverySearch:rm221bHistory(t).find(q=>rm221bKey(q)===id);if(!s)return false;const v=rm221State(t);rm216Request++;if(!rm222Write(t,{discoveryActive:rm221bKey(s),discoveryLastPlace:{place:s.place,country:s.country,center:s.center}}))return false;rm222Apply(v,s);mobileFolds.set(JSON.stringify([t.id,'discover','rm219:search']),false);closeModal();render();return true};
rm221bHistoryModal=function(t){const rows=rm221bHistory(t);openModal('Zoekgeschiedenis',rows.length?rows.map(s=>'<div class="rm221b-history-row"><div><strong>'+esc(s.center.label)+'</strong><small>'+esc(s.mode==='fast'?'Snel vinden':'Bijzonder ontdekken')+' · '+s.min+'–'+s.max+' km · '+(s.completed===false?'Lopend':s.results.length+' locaties')+'</small><small>'+esc(s.categories.flatMap(c=>c.subtypes.length?c.subtypes:[rm219Category(c.category)[0]]).join(' · '))+'</small></div><div>'+btn('Hervat','rm221b-history-restore','button','data-id="'+esc(rm221bKey(s))+'"')+btn('Wis','rm221b-history-delete','rf-link','data-id="'+esc(rm221bKey(s))+'"')+'</div></div>').join(''):'<p>Nog geen zoekopdrachten.</p>')};
rm221bDeleteSearch=function(t,id){const s=rm221bHistory(t).find(q=>rm221bKey(q)===id);if(!s)return;openModal('Zoekopdracht wissen?',modalForm('<p class="full-row">'+esc(s.center.label)+' · '+s.min+'–'+s.max+' km. Bewaarde en geplande uitjes blijven behouden.</p>','Wis zoekopdracht'),()=>{const rows=rm221bHistory(t).filter(q=>rm221bKey(q)!==id),active=t.discoveryActive===id||t.discoveryActive===undefined&&t.discoverySearch===s;const v=rm221State(t);if(active){rm216Request++;v.results=[];v.queryId='';v.pending=false;v.cursor=0;t.discoveryActive=''}if(rows.length){t.discoverySearch=rows[0];t.discoverySearchHistory=rows.slice(1)}else{delete t.discoverySearch;delete t.discoverySearchHistory}change();rm221bHistoryModal(t)})};
const rm222OldPrompt=rm219Prompt;
rm219Prompt=function(v,p){return rm222OldPrompt(v,p).replace('100–150 woorden detail indien relevant','detail alleen als direct beschikbare, aanvullende achtergrond (optioneel, maximaal 80 woorden)').replace('Concrete hoogtepunten.','Maximaal 3 concrete unieke hoogtepunten; geen herhaling van de kern. Bezoekduur alleen als direct vermeld in gebruikte bron, tenzij als filter gevraagd. Geen afzonderlijk onderzoek naar duur, foto of extra bronverzameling; laat onbekend leeg. Hergebruik bronlinks voor meerdere feiten.').replace('Zoek foto uitsluitend als direct geschikte, gelicentieerde foto met bron/credit beschikbaar; anders app zoekt apart.','Geen aparte fotozoekactie; app zoekt foto’s apart.').replace('Geef UTF-8 JSON-bestand of één geldig JSON-codeblok:','Maak bij een groot resultaat bij voorkeur één gevalideerd UTF-8 JSON-bestand; bij kort resultaat één kopieerbaar JSON-codeblok. Laat optionele lege velden weg. Gebruik exact dit schema:').replace('geen extra tekst.','geen extra tekst. Controleer geldige JSON en dezelfde zoek-ID vóór oplevering. Bij verzoek om opnieuw te leveren: hergebruik het resultaat, zoek niet opnieuw.')};
rm219Research=function(t){const v=rm221State(t);rm216Read(t);if(!v.verifiedCenter)return rm219VerifyModal(t,'research');if(!rm222Prepare(t,v))return;
 const captured={request:rm216Request,id:v.queryId,key:rm222Key(rm221Query(v))},still=()=>ready&&trip()===t&&captured.request===rm216Request&&v.queryId===captured.id&&rm222Key(rm221Query(v))===captured.key;
 const show=()=>openModal(v.mode==='fast'?'Snel vinden · onderzoek':'Uitgebreid ontdekken',modalForm('<div class="full-row rm220-json-form"><p><strong>'+esc(v.center.label)+'</strong> · '+v.ringMin+'–'+v.radius+' km</p>'+rm220PromptControls(rm219Prompt(v,rm216Prefs()))+'<label>Plak JSON<textarea name="json" rows="3" autocorrect="off" autocapitalize="off" spellcheck="false" autocomplete="off"></textarea></label><details><summary>Of kies JSON-bestand</summary><label>JSON-bestand<input name="file" type="file" accept=".json,.txt,application/json,text/plain"></label></details></div>','Controleer import'),async fd=>{try{const f=fd.get('file'),raw=String(fd.get('json')||'');if(f?.size&&raw.trim())throw Error('Kies bestand of tekst.');if(f?.size>250000)throw Error('Maximaal 250 kB.');const p=rm216Import(f?.size?await f.text():raw);if(!still())return;if(p.queryId!==captured.id)throw Error('Zoek-ID wijkt af of ontbreekt. Hervat de oorspronkelijke opdracht via Zoekgeschiedenis; onderzoek niet opnieuw.');if(!p.center||p.center.lat!==v.center.lat||p.center.lon!==v.center.lon||rmNorm(p.center.country)!==rmNorm(v.center.country)||rmNorm(p.center.label)!==rmNorm(v.center.label))throw Error('Centrum of land wijkt af. Gebruik de oorspronkelijke zoekopdracht.');const rows=p.rows.filter(x=>rm219Ring(v,x));openModal('Import controleren',modalForm('<div class="full-row"><p>'+rows.length+' binnen zoekring · '+(p.rows.length-rows.length)+' buiten ring · '+p.rejected+' geweigerd.</p>'+(p.warnings.length?'<details><summary>'+p.warnings.length+' opmerkingen</summary>'+p.warnings.map(w=>'<p>'+esc(w)+'</p>').join('')+'</details>':'')+'<label class="rm217-check"><input name="photos" type="checkbox" '+(v.photos?'checked':'')+'> Foto’s apart zoeken</label><p>Bronnen aangeleverd, niet live bevestigd.</p></div>','Resultaten bewaren'),cf=>{if(!still()||!rm222Merge(t,v,rows,'import'))return;v.photos=!!cf.get('photos');v.cursor=0;v.status=rows.length+' kandidaten geïmporteerd.';mobileFolds.set(JSON.stringify([t.id,'discover','rm219:search']),false);closeModal();render();rm219AutoPhotos(t)})}catch(e){toast(e.message)}});
 const saved=rm222SaveJobs.get(t);if(db&&saved){saved.then(ok=>{if(!still())return;if(ok)show();else toast('Zoekopdracht niet lokaal bewaard. Los de opslagfout op vóór export.')}).catch(()=>toast('Zoekopdracht niet lokaal bewaard.'))}else show();
};
const rm222OldLookup=rm219LookupPhoto;rm219LookupPhoto=async function(t,x,act,auto){const v=rm221State(t),id=v.queryId;await rm222OldLookup(t,x,act,auto);if(ready&&trip()===t&&id===v.queryId&&!act)rm222Persist(t,v)};
const rm222OldPhotos=rm219AutoPhotos;rm219AutoPhotos=async function(t){const v=rm221State(t),id=v.queryId;await rm222OldPhotos(t);if(ready&&trip()===t&&v.queryId===id)rm222Persist(t,v)};
function rm222Bulk(t){const v=rm221State(t),rows=rm219Candidates(t);if(!rows.length){toast('Geen resultaten om te wissen.');return}
 openModal('Resultaten selecteren',modalForm('<div class="full-row">'+btn('Alles selecteren / deselecteren','rm222-all','subtle')+rows.map(x=>'<label class="rm222-check"><input name="result" type="checkbox" value="'+esc(x.id)+'"><span>'+esc(x.name)+'</span></label>').join('')+'<p>Alleen deze Ontdek-lijst; Inplanlijst en Programma blijven behouden.</p></div>','Wis selectie'),fd=>{const ids=new Set(fd.getAll('result')),chosen=rows.filter(x=>ids.has(x.id));if(!chosen.length)return;const prev=v.results,hidden=t.discoveryDismissed||[],extra=chosen.filter(x=>t.activities.some(a=>a.discoveryStage==='discover'&&a.discovery&&rm216Same(a.discovery,x))).map(rm217Identity);v.results=v.results.filter(x=>!chosen.some(y=>rm216Same(x,y)));const dismiss=[...new Set([...hidden,...extra])];if(dismiss.length>1000){v.results=prev;toast('Limiet overslagen bereikt.');return}t.discoveryDismissed=dismiss;if(!rm222Persist(t,v)){v.results=prev;t.discoveryDismissed=hidden;return}change();v.bulkUndo={id:v.queryId,rows:prev.filter(x=>chosen.some(y=>rm216Same(x,y))),hidden:extra.filter(x=>!hidden.includes(x))};v.cursor=0;closeModal();render();toast(chosen.length+' resultaten gewist')})
}
function rm222PrefButton(a){const pref=rm219dPref(a);return btn(pref==='yes'?'✓':'?','rm222-pref','rm219d-pref rm222-pref '+pref,'data-id="'+esc(a.id)+'" aria-label="'+(pref==='yes'?'Wil bezoeken; tik voor misschien':'Misschien; tik voor wil bezoeken')+'"')}
function rm222QueueSwipe(t,id,dir){const a=rm219QueueRows(t).find(a=>a.id===id),v=rm219eState(t);if(!a)return false;v.preferenceUndo=null;v.queueUndo={id,previous:a.discoveryStage};if(v.planPick.includes(id))rm219eToggle(t,id);v.queue.delete(id);
 if(dir==='save'){rm219Return(t,a);rm222Persist(t,v)}else{a.discoveryStage='discarded';change();closeModal();render();toast('Verwijderd uit Inplanlijst · herstel mogelijk')}return true}
function rm222QueueUndo(t){const v=rm219eState(t),a=t.activities.find(a=>a.id===v.queueUndo?.id&&!a.date);if(!a)return false;delete a.discoveryStage;v.queueUndo=null;change();render();return true}
function rm222Unique(x){const seen=new Set(),all=[];for(const [field,txt] of [['summary',x.description||x.why],['background',x.why],['background',x.detail]]){const parts=String(txt||'').trim().split(/(?<=[.!?])\s+/u);for(const part of parts){const clean=part.trim(),k=rmNorm(clean).replace(/[^\p{L}\p{N}]+/gu,' ').trim();if(!k||seen.has(k))continue;seen.add(k);all.push({field,clean,k})}}const summary=all.filter(z=>z.field==='summary').map(z=>z.clean).join(' '),background=all.filter(z=>z.field==='background').map(z=>z.clean).join(' ');const highlights=(x.highlights||[]).filter((z,i,a)=>{const k=rmNorm(z).trim();return k&&!rmNorm(summary+' '+background).includes(k)&&a.indexOf(z)===i});return {summary,background,highlights}}
function rm222Description(x){const {summary}=rm222Unique(x);return summary?'<div class="rm219-about"><p>'+esc(summary)+'</p></div>':''}
function rm222DetailExtra(x){const {background,highlights}=rm222Unique(x);return (x.subtype?'<strong class="rm221-subtype">'+esc(x.subtype)+'</strong>':'')+(highlights.length?'<details class="rm219-fact"><summary><strong>Wat zie of doe je?</strong></summary><ul>'+highlights.map(z=>'<li>'+esc(z)+'</li>').join('')+'</ul></details>':'')+(background?'<details class="rm219-fact"><summary><strong>Achtergrond</strong></summary><div><p>'+esc(background)+'</p></div></details>':'')+(x.criteria?.length?'<details class="rm219-fact"><summary><strong>Zoekcriteria</strong></summary>'+x.criteria.map(c=>'<p>'+rm219Status(rm216Evidence(x,c.source)?c.status:'unknown',c.label)+' '+esc(c.text)+(c.source?rm215External(c.source,'Bron','link'):'')+'</p>').join('')+'</details>':'')}
const rm222Feedback=rm219dFeedback;rm219dFeedback=function(v,mode){return mode==='queue'&&v.queueUndo?'<div class="rm219d-undo">'+btn('Ongedaan maken','rm222-queue-undo','rf-link')+'</div>':rm222Feedback(v,mode)};
const rm222Discover=rm219Discover;rm219Discover=function(t){const v=rm221State(t);return rm222Discover(t)+(v.bulkUndo?.id===v.queryId?'<div class="rm219d-undo">'+btn('Wissen ongedaan maken','rm222-bulk-undo','rf-link')+'</div>':'')};rm216Discover=rm219Discover;
const rm222Action=rm219Action,rm222Dispatch=rm216Action;
rm219Action=function(a,b,t){const v=rm221State(t);if(a==='rm219-discover-options'){openModal('Ontdek · opties','<div class="rm219-menu-list">'+btn('Nieuwe zoekopdracht','rm221-clear-search','rf-link')+btn('Zoekgeschiedenis · '+rm221bHistory(t).filter(q=>q.completed!==false).length,'rm221b-history','rf-link')+btn('Resultaten selecteren / wissen','rm222-bulk','rf-link')+btn('Zoekbronnen','discoverprefs','rf-link')+btn(v.photos?'Foto’s uit':'Foto’s aan','rm219-menu-photos','rf-link')+(v.hidden.size?btn('Herstel overslagen','rm219-menu-unhide','rf-link'):'')+'</div>');return true}
 if(a==='rm219-queue-options'){openModal('Inplanlijst · opties','<div class="rm219-menu-list">'+btn('+ Idee','add-activity','rf-link')+btn('+ Link','rm217-link','rf-link')+btn('Verwijderde ideeën herstellen','rm222-restore-queue','rf-link')+'</div>');return true}
 const result=rm222Action(a,b,t);if(a==='rm219-center-confirm'&&v.verifiedCenter){const p=rm222Place(t,v);if(JSON.stringify(t.discoveryLastPlace)!==JSON.stringify(p))rm222Write(t,{discoveryLastPlace:p,discoveryActive:''})}
 if(a==='rm219-next-ring'||a==='rm219-prev-ring'){const match=rm221bHistory(t).find(q=>q.id&&rm222Key(q)===rm222Key(rm221Query(v)));if(match){rm222Apply(v,match);rm222Write(t,{discoveryActive:match.id});render()}else{v.queryId='';v.results=[];rm222Write(t,{discoveryActive:''});render()}}
 return result};
rm216Action=function(a,b,t){const v=rm221State(t),id=b.dataset.id;switch(a){
 case 'rm222-clear-place':rm217ClearSearch(v);Object.assign(v,{place:'',country:'',queryId:'',bulkUndo:null});rm222Write(t,{discoveryActive:'',discoveryLastPlace:rm222Place(t,v)});render();return true;
 case 'rm221-clear-search':{const result=rm222Dispatch(a,b,t);rm222Write(t,{discoveryActive:'',discoveryLastPlace:rm222Place(t,v)});return result}
 case 'rm221-mode':{if(v.mode===b.dataset.value)return true;const result=rm222Dispatch(a,b,t);const match=rm221bHistory(t).find(q=>q.id&&q.mode===v.mode&&v.center&&q.center.lat===v.center.lat&&q.center.lon===v.center.lon&&rm222Key(q)===rm222Key(rm221Query(v)));if(match){rm222Apply(v,match);rm222Write(t,{discoveryActive:match.id})}else{v.queryId='';v.results=[];rm222Write(t,{discoveryActive:'',discoveryLastPlace:rm222Place(t,v)})}render();return result}
 case 'rm222-map-cluster':{const p=rm219eState(t),ids=String(b.dataset.ids||'').split(',');openModal('Locaties op deze plek',rm219QueueRows(t).filter(a=>ids.includes(a.id)).map(a=>'<div class="rm221b-history-row"><div><strong>'+esc(a.title)+'</strong><small>'+esc(rm219dFit(t,a,p.planDate,rm219dSlot(p)).reason)+'</small></div>'+btn(p.planPick.includes(a.id)?'−':'＋','rm222-cluster-pick','button','data-id="'+esc(a.id)+'"')+'</div>').join(''));return true}
 case 'rm222-cluster-pick':if(rm219eToggle(t,id)){closeModal();render()}return true;
 case 'rm222-bulk':rm222Bulk(t);return true;
 case 'rm222-all':{const boxes=[...document.querySelectorAll('#modal-form input[name=result]')],all=boxes.every(e=>e.checked);boxes.forEach(e=>e.checked=!all);return true}
 case 'rm222-bulk-undo':{const u=v.bulkUndo;if(u&&u.id===v.queryId){const old=v.results,hidden=t.discoveryDismissed;v.results=[...v.results,...u.rows.filter(x=>!v.results.some(y=>rm216Same(x,y)))];t.discoveryDismissed=(hidden||[]).filter(x=>!u.hidden.includes(x));if(rm222Persist(t,v)){v.bulkUndo=null;change();render()}else{v.results=old;t.discoveryDismissed=hidden}}return true}
 case 'rm222-pref':{const x=rm219QueueRows(t).find(x=>x.id===id);if(x){v.queueUndo=null;rm219dPreference(t,id,rm219dPref(x)==='yes'?'maybe':'yes')}return true}
 case 'rm222-queue-delete':return rm222QueueSwipe(t,id,'skip');
 case 'rm222-queue-undo':return rm222QueueUndo(t);
 case 'rm222-restore-queue':openModal('Verwijderde ideeën',t.activities.filter(a=>a.discoveryStage==='discarded').map(a=>'<div class="rm221b-history-row"><strong>'+esc(a.title)+'</strong>'+btn('Herstel','rm222-restore-one','button','data-id="'+esc(a.id)+'"')+'</div>').join('')||'<p>Geen verwijderde ideeën.</p>');return true;
 case 'rm222-restore-one':{const x=t.activities.find(a=>a.id===id&&a.discoveryStage==='discarded'&&!a.date);if(x){delete x.discoveryStage;change();closeModal();render()}return true}
 case 'rm222-duration':{const x=rm219QueueRows(t).find(a=>a.id===id);if(x)openModal('Eigen bezoekduur',modalForm('<p class="full-row">Bronduur: '+esc(x.discovery?.durationMinutes?x.discovery.durationMinutes+' min':'onbekend')+'</p><label class="full-row">Eigen minuten (leeg = bronduur)<input type="number" name="minutes" min="1" max="1440" step="1" value="'+esc(x.discoveryOwnDuration??'')+'"></label>','Bewaar'),fd=>{const raw=fd.get('minutes'),n=Number(raw);if(raw!==''&&(!Number.isInteger(n)||n<1||n>1440)){toast('Gebruik 1–1440 minuten.');return}if(raw==='')delete x.discoveryOwnDuration;else x.discoveryOwnDuration=n;change();closeModal();render()});return true}
 case 'rm219-e-commit':{const p=rm219eState(t),c=rm219eCheck(t,p);if(c.ok&&c.warnings.length){const sig=rm219eSignature(t,p);openModal('Voorlopig inplannen?',modalForm('<div class="full-row">'+c.warnings.map(w=>'<p>'+esc(w)+'</p>').join('')+'<label><input type="checkbox" name="confirm" required> Ik plan bewust voorlopig.</label></div>','Plan voorlopig'),fd=>{if(fd.get('confirm')&&sig===rm219eSignature(t,p)){closeModal();rm219eCommit(t)}});return true}return rm222Dispatch(a,b,t)}
 default:return rm222Dispatch(a,b,t)}};

// 0.2.23 — source-first discovery, field-level reuse and one ordered selection.
const rm223KnownValue=x=>x!==undefined&&x!==null&&x!==''&&x!=='unknown'&&(!Array.isArray(x)||x.length>0);
const rm223StrictDate=v=>!!(v.date&&(v.openOnly||v.visitTime));
function rm223Source(x,url){return (x?.sources||[]).find(s=>s.url===url&&['official','heritage','tourism'].includes(s.kind)&&rm216Date(s.checkedOn))}
function rm223OpeningEntry(x,o=x?.opening){const src=rm223Source(x,o?.source);if(!src||!rm216Date(o?.date)||!['open','closed'].includes(o.status))return null;return {...o,windows:rm219Windows({opening:o}),checkedOn:src.checkedOn,kind:src.kind,label:src.label}}
function rm223Openings(x){const byDate=new Map();for(const o of [...(Array.isArray(x?.openingHistory)?x.openingHistory:[]),rm223OpeningEntry(x)].filter(Boolean)){if(!rm216Date(o.date)||!rm216Date(o.checkedOn)||!rm216Url(o.source)||!['official','heritage','tourism'].includes(o.kind)||!['open','closed'].includes(o.status))continue;const old=byDate.get(o.date);if(!old||o.checkedOn>=old.checkedOn)byDate.set(o.date,o)}return [...byDate.values()].sort((a,b)=>a.date.localeCompare(b.date))}
function rm223OpeningFor(x,date){if(!x)return null;if(x.opening?.date===date&&rm223OpeningEntry(x))return x.opening;return rm223Openings(x).find(o=>o.date===date)||x.opening}
const rm223PriorOpen=rm219Open;rm219Open=function(x,date){const o=rm223OpeningFor(x,date);if(o?.date===date&&o.checkedOn&&rm216Date(o.checkedOn)&&['official','heritage','tourism'].includes(o.kind)&&rm216Url(o.source))return o.status==='open'?'yes':o.status==='closed'?'no':'unknown';return rm223PriorOpen({...x,opening:o},date)};
function rm223AtDate(x,date){if(!x)return x;const o=rm223OpeningFor(x,date);if(!o||o===x.opening)return x;const entry=o.checkedOn?{kind:o.kind,label:o.label||'Openingstijden',url:o.source,checkedOn:o.checkedOn}:null;return {...x,opening:o,sources:entry?[entry,...x.sources.filter(s=>s.url!==entry.url)].slice(0,24):x.sources}}
const rm223PriorNormalize=rm216Normalize;rm216Normalize=function(x,origin){const r=rm223PriorNormalize(x,origin);if(!r)return r;if(Array.isArray(x.openingHistory)){if(x.openingHistory.length>366)throw Error('Openingshistorie te groot.');r.openingHistory=rm223Openings({...r,openingHistory:x.openingHistory})}return r};
// Import preserves field presence, allowing enrichment records without erasing old values.
const rm223Presence=new WeakMap(),rm223PriorImport=rm216Import;
rm216Import=function(raw){const p=rm223PriorImport(raw);let o;try{const clean=raw.trim().replace(/^\uFEFF/,'').replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,'');try{o=JSON.parse(clean)}catch{o=JSON.parse(rm217Repair(clean))}}catch{}if(o?.places)for(const r of p.rows){const x=o.places.find(a=>a&&a.category===r.category&&rmNorm(a.name)===rmNorm(r.name)&&a.lat===r.lat&&a.lon===r.lon);if(x)rm223Presence.set(r,x)}return p};
function rm223Same(a,b){if(!a||!b||!rm216Same(a,b))return false;if(a.category!==b.category&&(['event','walking','cycling'].includes(a.category)||['event','walking','cycling'].includes(b.category)))return false;return (rmNorm(a.name)===rmNorm(b.name)&&a.lat===b.lat&&a.lon===b.lon)||(rmNorm(a.name)===rmNorm(b.name)&&!!a.address&&rmNorm(a.address)===rmNorm(b.address)&&rm216Dist(a,b)!==null&&rm216Dist(a,b)<=.03)||!!a.providerIds?.some(id=>b.providerIds?.includes(id))}
function rm223MergeRecord(prior,next){
 if(!prior)return next;const present=rm223Presence.get(next),n={...prior};
 for(const [k,v] of Object.entries(next)){if(['id','sources','photo','opening','membership','criteria','openingHistory','tags','providerIds','checked','origin'].includes(k))continue;if(present&&!(k in present))continue;if(rm223KnownValue(v))n[k]=v}
 // Preserve the established identity. A materially different coordinate is a different result.
 for(const k of ['id','lat','lon','name','category'])n[k]=prior[k];if(prior.category!==next.category)n.subtype=prior.subtype;n.origin=prior.origin==='import'||next.origin==='import'?'import':prior.origin;n.checked=prior.checked||next.checked;
 const sources=[...(prior.sources||[])];for(const s of next.sources||[]){const i=sources.findIndex(y=>y.url===s.url);if(i<0){if(sources.length>=24)throw Error('Bronlimiet bereikt; bestaande gegevens behouden.');sources.push(s)}else if(s.checkedOn&&(!sources[i].checkedOn||s.checkedOn>=sources[i].checkedOn)&&(['official','heritage','tourism'].includes(s.kind)||!['official','heritage','tourism'].includes(sources[i].kind)))sources[i]=s}n.sources=sources;
 n.tags=[...new Set([...(prior.tags||[]),...(next.tags||[]),...(prior.category!==next.category?[next.category]:[])])].slice(0,20);n.providerIds=[...new Set([...(prior.providerIds||[]),...(next.providerIds||[])])].slice(0,12);n.photo=prior.photo||next.photo||null;
 const map=new Map((prior.criteria||[]).map(c=>[rmNorm(c.label),c]));for(const c of next.criteria||[]){if(c.status!=='unknown'&&rm223Source(next,c.source)||!map.has(rmNorm(c.label)))map.set(rmNorm(c.label),c)}n.criteria=[...map.values()].slice(0,20);
 n.membership={...prior.membership};if(next.membership&&(next.membership.status!=='unknown'&&rm223Source(next,next.membership.source)||!rm223KnownValue(prior.membership?.text)))for(const [k,v] of Object.entries(next.membership))if(rm223KnownValue(v))n.membership[k]=v;
 const history=rm223Openings({...n,openingHistory:[...rm223Openings(prior),...rm223Openings(next)]});if(history.length>366)throw Error('Openingshistorie vol; bewaar bestaande brongegevens.');if(history.length)n.openingHistory=history;
 n.opening={...prior.opening};if(next.opening){const source=rm223Source(next,next.opening.source);if(source){if(next.opening.regular)n.opening.regular=next.opening.regular;if(next.opening.status!=='unknown'&&next.opening.date&&rm223OpeningEntry(next)){n.opening={...next.opening,regular:next.opening.regular||n.opening.regular||''}}else if(!n.opening.date||n.opening.status==='unknown'){n.opening={...n.opening,...Object.fromEntries(Object.entries(next.opening).filter(([k,v])=>rm223KnownValue(v)))};if(next.opening.status==='unknown'){n.opening.status='unknown';n.opening.date='';n.opening.windows=[]}}}else if(!n.opening.source&&next.opening.source)n.opening={...n.opening,...next.opening}}
 // Keep provenance attached to its own fact; a sparse patch must not relabel old data.
 for(const [value,src,extra] of [['dog','dogSource','dogText'],['dogOffLeash','dogOffLeashSource','dogOffLeashText'],['price','priceSource','priceShort']]){if(!rm223KnownValue(next[value])||!rm223Source(next,next[src])){n[value]=prior[value];n[src]=prior[src];n[extra]=prior[extra]}}
 return n;
}
const rm223PriorMerge=rm217Merge;rm217Merge=function(v,rows,origin){for(const x of rows){const i=v.results.findIndex(y=>rm223Same(x,y));if(i<0){if(v.results.length>=100)throw Error('Maximaal 100 locaties per zoekopdracht.');v.results.push(x);continue}if(x.origin==='geoapify')continue;v.results[i]=rm223MergeRecord(v.results[i],x)}v.source=[...new Set([...(v.source?v.source.split(' + '):[]),origin])].join(' + ')};
function rm223Known(t,v){const rows=[];for(const x of [...rm221bHistory(t).flatMap(q=>q.results||[]),...t.activities.map(a=>a.discovery).filter(Boolean)]){if(rm217IsHidden({hidden:new Set(t.discoveryDismissed||[])},x)||!rm219Ring(v,x)||x.access==='private'||!rm216Authoritative(x)||!rm221Groups(v).some(k=>(k===x.category||x.tags?.includes(k))&&(!v.subtypes[k]?.length||v.subtypes[k].includes(x.subtype))))continue;const i=rows.findIndex(y=>rm223Same(x,y));if(i<0)rows.push(structuredClone(x));else try{rows[i]=rm223MergeRecord(rows[i],x)}catch{ /* no destructive merge of overflowing source histories */ }}return rows.slice(0,100)}
const rm223PriorPrepare=rm222Prepare;rm222Prepare=function(t,v){const previous=rm221bHistory(t).find(q=>q.id&&rm222Key(q)===rm222Key(rm221Query(v)));if(!rm223PriorPrepare(t,v))return false;if(previous)return true;const known=rm223Known(t,v);if(!known.length)return true;const before=v.results;v.results=known;if(!rm222Store(t,v,false)){v.results=before;return false}return true};
// A date in inspiration is not a strict opening filter; explicit time/open-only is.
const rm223PriorMatch=rm221Match;rm221Match=function(v,x){if(rm223StrictDate(v))return rm223PriorMatch(v,rm223AtDate(x,v.date));const m=rm223PriorMatch({...v,date:'',visitTime:''},x);if(v.date&&(x.eventFrom&&v.date<x.eventFrom||x.eventTo&&v.date>x.eventTo))m.no.push('Evenementperiode');return m};
function rm223PromptKnown(v,t){const prune=x=>Object.fromEntries(Object.entries(x).filter(([k,y])=>rm223KnownValue(y)));return (t?rm223Known(t,v):v.results||[]).slice(0,v.mode==='fast'?8:20).map(x=>{const y=rm223AtDate(x,v.date),labels=[...v.goals,...v.character,...(v.wish?[v.wish]:[])].map(rmNorm);return prune({name:x.name,category:x.category,subtype:x.subtype,tags:x.tags,lat:x.lat,lon:x.lon,address:x.address,website:x.website,description:x.description,why:x.why,access:x.access,opening:prune({regular:x.opening.regular||x.opening.text,source:x.opening.source,...(rm223StrictDate(v)&&y.opening?.date===v.date?{date:y.opening.date,status:y.opening.status,windows:y.opening.windows}:{})}),...(v.benefitOnly?{membership:x.membership}:{}),...(v.dog||v.offLeashOnly?{dog:x.dog,dogSource:x.dogSource,dogOffLeash:x.dogOffLeash,dogOffLeashSource:x.dogOffLeashSource}:{}),routeKm:x.routeKm,routeUrl:x.routeUrl,...(v.timeLimit?{durationMinutes:x.durationMinutes}:{}),...(v.setting?{setting:x.setting}:{}),criteria:x.criteria?.filter(c=>labels.includes(rmNorm(c.label))),eventFrom:x.eventFrom,eventTo:x.eventTo,sources:x.sources.map(s=>prune({url:s.url,kind:s.kind,checkedOn:s.checkedOn}))})})}
rm219Prompt=function(v,p){if(!v.verifiedCenter||!v.center)throw Error('Bevestig eerst plaats en land.');const q=rm221Query(v),known=rm223PromptKnown(v,typeof trip==='function'?trip():null),strict=rm223StrictDate(v),fast=v.mode==='fast',limit=fast?8:20;
 return 'Zoek maximaal '+limit+' '+(fast?'praktische passende locaties':'onderscheidende bezoekwaardige uitjes')+' binnen '+(q.min?'meer dan '+q.min+' tot '+q.max+' km':'0–'+q.max+' km')+' hemelsbreed. Minder is beter dan opvullen. Zoekvraag: '+JSON.stringify(q)+'. Bevestigd centrum niet opnieuw opzoeken. Zoek per unieke locatie, niet per interesse, vraag of JSON-veld. Open eerst de meest relevante officiële bezoekerspagina en verzamel in één leesgang alle aanwezige relevante feiten. Hergebruik elke bron en elk reeds vastgesteld feit voor alle velden/criteria. Alleen aanvullend onderzoek naar ontbrekende, noodzakelijke criteria; geen herhaalde losse bronzoekacties, geen eindeloos zoeken in onduidelijke kalenders. Typealternatieven OF, doelen en kenmerken EN. Bij onduidelijkheid unknown; aantoonbare tegenspraak uitsluiten. Bereken niet apart de afstand voor elk veld: de app controleert de ring uit de geverifieerde coördinaten. Altijd reguliere uren vermelden indien beschikbaar, anders officiële openingstijdenlink. '+(strict?'Controleer uitsluitend de expliciet gekozen datum/tijd, waar mogelijk via dezelfde bron; onbekend afzonderlijk en met link, niet gokken.':'Geen afzonderlijke datumkalendercheck voor inspiratie; datumstatus onbekend tenzij direct aangetroffen. Evenementperiode verifiëren indien relevant.')+' Kern 25–40 woorden (horeca korter, voorzieningen praktisch). why één onderscheidend feit, geen herhaling van kern; detail slechts direct beschikbare nieuwe informatie (max 80 woorden), highlights maximaal 3 zonder herhaling. Geen apart bezoekduur-, prijs-, kaartvoordeel- of foto-onderzoek tenzij noodzakelijk voor een gekozen criterium; app zoekt foto apart. Concrete wandel-/fietsroute, geverifieerd startpunt, routeKm/routeUrl; losloopzones/voorwaarden alleen met bron. Keukenuren alleen bij gevraagde maaltijd/tijd. Gebruik rechte JSON-aanhalingstekens. Eén geldig UTF-8 JSON-bestand of kort kopieerbaar codeblok: {queryId,center,places:[{name,category,subtype,lat,lon,address,description,why,website,access,opening:{regular,source,text,status,date,windows:[{start,end,lastAdmission}]},sources:[{kind,label,url,checkedOn}]}]}. Verplicht queryId exact '+q.id+', center exact zoals in zoekvraag, name/category/lat/lon als identiteit. category/subtype exact gekozen labels/keys; access public/private/unknown; bronnen official/heritage/tourism/editorial/other. Aanvullende velden alleen indien toepasselijk en bekend of vereist: tags,detail,highlights,price,priceShort,priceSource,membership:{card,status,text,source,checkedOn},dog,dogText,dogSource,dogOffLeash,dogOffLeashText,dogOffLeashSource,routeKm,routeUrl,duration,durationMinutes,setting (indoor/outdoor/mixed/unknown),booking,eventFrom,eventTo,phone,criteria:[{label,status,source,text}]. Status yes/no/unknown (loslopen ook partial); actieve criteria afzonderlijk, ook unknown. Vensters alleen indien voor gevraagd datum bevestigd. Optionele lege velden weglaten; sources array, hergebruik URL voor veldverwijzingen. '+(known.length?'Eerder gevonden openbare locatiegegevens binnen deze ring (geen privénotities): '+JSON.stringify(known)+'. Deze records zijn al in de app: zoek dezelfde locatie en vaste feiten NIET opnieuw. Retourneer alleen nieuwe locaties en gerichte aanvullingen op bestaande locaties met exact dezelfde naam, category, lat, lon, veranderde velden en bijbehorende bronnen. Houd het totaal inclusief bekende passende locaties op maximaal '+limit+'. Lees veranderlijke gegevens alleen opnieuw als nodig voor de huidige eis; bewaarde brondata is geen garantie van actuele opening. Als alles bekend: places:[] toegestaan. ':'')+' Bij opnieuw leveren hetzelfde resultaat hergebruiken, niet opnieuw zoeken. Geen andere reisgegevens of extra tekst.'
};
rm221PromptForDetail=function(x){return 'Vul uitsluitend ontbrekende aanvullende bezoekinformatie aan voor '+JSON.stringify({name:x.name,category:x.category,subtype:x.subtype,address:x.address,lat:x.lat,lon:x.lon,website:x.website,description:x.description,why:x.why,detail:x.detail,highlights:x.highlights,opening:x.opening,sources:x.sources})+'. Hergebruik bekende feiten en bronnen; zoek niet opnieuw naar de kern, coördinaten, normale openingstijden of andere reeds vastgestelde gegevens. Eén officiële pagina per locatie indien voldoende; aanvullende unieke achtergrond en hoogtepunten, alleen ontbrekende uren indien direct aanwezig. JSON {name,lat,lon,detail,highlights,opening (alleen als nieuwe broninformatie),sources:[{kind,label,url,checkedOn}]}. Geen extra tekst of speculatie.'};
// Date and field-specific planning checks use the recorded daily evidence.
const rm223PriorFit=rm219dFit;rm219dFit=function(t,a,date,slot={start:null,end:null,valid:true}){return rm223PriorFit(t,{...a,discovery:rm223AtDate(a.discovery,date)},date,slot)};
function rm223BatchTargets(t,v){return rm219QueueRows(t).filter(a=>a.discovery&&(!v.planPick.length||v.planPick.includes(a.id))&&(rm219Open(a.discovery,v.planDate)==='unknown'||(rm219dSlot(v).start!==null&&rm219Open(a.discovery,v.planDate)==='yes'&&!rm219Windows(rm223AtDate(a.discovery,v.planDate)).length))).slice(0,8)}
// A single ordered selection per view; a discovery selection is scoped to its exact query.
function rm223Selection(t,mode){const v=rm219eState(t);if(mode==='queue')return v.planPick;const key=rm222Key(rm221Query(v));if(v.rm223Key!==key){v.rm223Key=key;v.rm223Pick=[];v.rm223Selecting=false;v.rm223Only=false;v.rm223Route=null;v.rm223Focus='';v.rm223Zoom=0;v.rm223Request=(v.rm223Request||0)+1}const ids=new Set(rm219Candidates(t).map(x=>x.id));v.rm223Pick=(v.rm223Pick||[]).filter(id=>ids.has(id));if(v.rm223Route?.signature!==rm223RouteSignature(t,mode))v.rm223Route=null;return v.rm223Pick}
function rm223Ordered(t,mode){const v=rm221State(t);const ids=mode==='queue'?v.planPick||[]:v.rm223Pick||[],rows=mode==='queue'?rm219QueueRows(t):rm219Candidates(t).map(x=>({id:x.id,title:x.name,discovery:x}));return ids.map(id=>rows.find(a=>a.id===id)).filter(Boolean)}
function rm223RouteSignature(t,mode){return JSON.stringify(rm223Ordered(t,mode).map(a=>[a.id,a.discovery?.lat,a.discovery?.lon]))}
function rm223Invalidate(v,mode){if(mode==='queue'){v.pickRoute=null;v.pickRouteError='';v.pickRoutePending=false;v.pickRequest=(v.pickRequest||0)+1;v.routeAllowance=null}else{v.rm223Route=null;v.rm223RouteError='';v.rm223RoutePending=false;v.rm223Request=(v.rm223Request||0)+1}}
// Existing plus buttons now also work before choosing a day.
rm219eToggle=function(t,id){const v=rm219eState(t),a=rm219QueueRows(t).find(x=>x.id===id),i=v.planPick.indexOf(id);if(!a)return false;if(i>=0){v.planPick.splice(i,1);if(v.rm223QueueFocus===id)v.rm223QueueFocus=''}else{if(v.planDate&&rm219dFit(t,a,v.planDate,rm219dSlot(v)).kind==='no')return false;v.planPick.push(id)}rm223Invalidate(v,'queue');return true};
function rm223Toggle(t,mode,id){const v=rm219eState(t);if(mode==='queue')return rm219eToggle(t,id);const ids=rm223Selection(t,mode),i=ids.indexOf(id);if(i>=0){ids.splice(i,1);if(v.rm223Focus===id)v.rm223Focus=''}else if(rm219Candidates(t).some(x=>x.id===id))ids.push(id);else return false;rm223Invalidate(v,mode);return true}
function rm223Move(t,mode,id,delta){const ids=rm223Selection(t,mode),i=ids.indexOf(id),j=i+delta;if(i<0||j<0||j>=ids.length)return false;[ids[i],ids[j]]=[ids[j],ids[i]];rm223Invalidate(rm219eState(t),mode);return true}
function rm223PBtn(t,mode,id,name,disabled=false){const ids=rm223Selection(t,mode),i=ids.indexOf(id);return btn(i>=0?String(i+1):'+','rm223-toggle','rm219e-pick '+(i>=0?'picked':''),'data-mode="'+mode+'" data-id="'+esc(id)+'" aria-label="'+esc((i>=0?'Verwijder uit selectie: ':'Selecteer: ')+name)+'" aria-pressed="'+(i>=0)+'" '+(disabled&&i<0?'disabled':''))}
const rm223PriorRow=rm219dRow;rm219dRow=function(t,x,mode,fit){const saved=mode==='queue',d=saved?x.discovery:x,name=saved?x.title:x.name;let h=rm223PriorRow(t,x,mode,fit);const direct=d&&rm216Coord(d.lat,d.lon)?'<button class="rm223-pinbutton subtle" data-action="rm223-focus" data-mode="'+mode+'" data-id="'+esc(x.id)+'" title="Op kaart" aria-label="'+esc('Op kaart: '+name)+'">'+icon('pin')+'</button>':'';
 const pos=h.indexOf('</button>',h.indexOf('class="rm219d-rowhit"'));if(pos<0)return h;
 if(!saved||!rm219eState(t).planDate)h=h.slice(0,pos+9)+direct+rm223PBtn(t,mode,x.id,name,fit?.kind==='no')+h.slice(pos+9);else h=h.slice(0,pos+9)+direct+h.slice(pos+9);
 return h};
const rm223PriorDetail=rm219Detail;rm219Detail=function(t,x,act){rm223PriorDetail(t,rm223AtDate(x,act?.date||(page==='inplan'?rm219eState(t).planDate:rm221State(t).date)),act);if(!rm216Coord(x.lat,x.lon)||act?.date)return;const mode=act&&!act.discoveryStage?'queue':'discover',id=mode==='queue'?act.id:x.id;const action=btn('Op kaart','rm223-focus','rf-link','data-mode="'+mode+'" data-id="'+esc(id)+'"');const el=$('#modal-body');el.innerHTML=el.innerHTML.replace('<div class="rm219-links rm219-quicklinks">','<div class="rm219-links rm219-quicklinks">'+action)};
function rm224ActivityPosition(a){const d=a.discovery;if(d&&rm216Coord(d.lat,d.lon))return {lat:d.lat,lon:d.lon};const raw=String(a.address||'').trim(),m=raw.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);if(m&&rm216Coord(Number(m[1]),Number(m[2])))return {lat:Number(m[1]),lon:Number(m[2])};return {}}
function rm224MapScope(v){return ['all','planned','queue','picked'].includes(v.rm224Scope)&&(v.rm224Scope!=='picked'||v.planPick.length)?v.rm224Scope:'all'}
function rm223MapRows(t,mode,checks=null){if(mode==='discover')return rm219Candidates(t).map(x=>({...x,uncertain:!x.verified}));const v=rm219eState(t),scope=rm224MapScope(v),day=v.rm224MapDay&&v.planDate?v.planDate:'',planned=t.activities.filter(a=>a.date&&!a.discoveryStage&&(!day||a.date===day)).map(a=>({...a.discovery,...rm224ActivityPosition(a),id:a.id,name:a.title,category:rm219Group(a),planned:true,planDate:a.date})),queue=rm219QueueRows(t).map(a=>{const fit=v.planDate?rm219dFit(t,a,v.planDate,rm219dSlot(v)):null;return {...a.discovery,...rm224ActivityPosition(a),id:a.id,name:a.title,category:rm219Group(a),uncertain:fit?.kind==='unknown',fit}});return scope==='planned'?planned:scope==='queue'?queue:scope==='picked'?queue.filter(x=>v.planPick.includes(x.id)):[...planned,...queue]}
function rm224ScopeControls(t,v){const scope=rm224MapScope(v),choices=[['all','Alles'],['planned','Gepland'],['queue','Inplanlijst'],...(v.planPick.length?[['picked','Selectie']]:[])];return '<div class="rm224-map-scope"><div class="rm224-scopes" role="group" aria-label="Kaartweergave">'+choices.map(([k,l])=>btn(l,'rm223-scope','rm219-tab '+(scope===k?'active':''),'data-value="'+k+'" aria-pressed="'+(scope===k)+'"')).join('')+'</div>'+(v.planDate&&scope!=='queue'&&scope!=='picked'?btn(v.rm224MapDay?'Deze dag':'Alle dagen','rm223-map-day','subtle','aria-label="Geplande uitjes beperken tot de gekozen dag of alle dagen" aria-pressed="'+!!v.rm224MapDay+'"'):'')+'</div>'}
function rm224MapMeta(x){return [x.subtype||rm219Category(x.category)[0],x.planned?'Gepland · '+rm219dDayLabel(x.planDate):x.fit?.kind==='no'?'Niet passend op gekozen dag':x.uncertain?'Onzeker':'',!rm216Coord(x.lat,x.lon)?'Geen kaartpositie':''].filter(Boolean).join(' · ')}
function rm224MapPick(t,mode,x){return x.planned?'<span class="rm224-calendar" aria-label="Gepland">'+icon('calendar')+'</span>':rm223PBtn(t,mode,x.id,x.name,x.fit?.kind==='no')}
function rm223Map(t,mode,rows){const v=rm219eState(t),ids=rm223Selection(t,mode),isQ=mode==='queue',fkey=isQ?'rm223QueueFocus':'rm223Focus',zkey=isQ?'rm223QueueZoom':'rm223Zoom',onlykey=isQ?'rm223QueueOnly':'rm223Only';if(v[onlykey]===undefined)v[onlykey]=false;
 const active=!isQ&&ids.length&&v[onlykey],shown=active?rows.filter(x=>ids.includes(x.id)):rows,focus=shown.find(x=>x.id===v[fkey]),coords=shown.filter(x=>rm216Coord(x.lat,x.lon)),provider=isQ?v.pickMapProvider:(v.mapConsent?(rm216KeyValue()?'geo':'osm'):''),key=rm216KeyValue(),attr='data-mode="'+mode+'"',route=isQ?(rm224MapScope(v)==='planned'?null:v.pickRoute):v.rm223Route;
 const missing=shown.length-coords.length,selectionControl=(isQ?rm224ScopeControls(t,v):ids.length?'<div class="rm223-maptools">'+btn(active?'Alle tonen':'Alleen selectie','rm223-only','subtle',attr)+'</div>':'')+'<div class="rm224-map-count">'+shown.length+' '+(shown.length===1?'locatie':'locaties')+(missing?' · '+missing+' zonder kaartpositie':'')+'</div>';
 const nameRow=x=>'<div class="rm223-mapname-row"><button type="button" class="rm223-name '+(x.id===v[fkey]?'current':'')+'" data-action="'+(rm216Coord(x.lat,x.lon)?'rm223-focus':isQ?'rm219-saved-detail':'rm219-detail')+'" '+attr+' data-id="'+esc(x.id)+'"><strong>'+esc(x.name)+'</strong><small>'+esc(rm224MapMeta(x))+'</small></button>'+rm224MapPick(t,mode,x)+'</div>';
 const legend='<details class="rm219e-maplegend rm223-legend" '+mobileFoldAttrs(t,'rm223:legend:'+mode,!provider||!coords.length)+'><summary>Locaties</summary><div>'+shown.map(nameRow).join('')+'</div></details>';
 if(!coords.length||!provider||navigator.onLine===false)return selectionControl+'<div class="rm221-map-fallback"><p>'+(!coords.length?'Geen kaartposities in deze selectie.':navigator.onLine===false?'Offline · namenlijst beschikbaar.':'Laad de wegenkaart om locaties te bekijken.')+'</p>'+(coords.length&&navigator.onLine!==false?btn('Laad kaart','rm223-map-consent','button',attr):'')+'</div>'+legend;
 const base=coords[0].lon,project=(lat,lon)=>[(base+((lon-base+540)%360)-180+180)/360,(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2],points=coords.map(x=>({x,p:project(x.lat,x.lon)})),extras=(route?.lines||[]).flat().map(c=>project(c[1],c[0])),allp=[...points.map(o=>o.p),...extras],xs=allp.map(p=>p[0]),ys=allp.map(p=>p[1]),ratio=1.5,fp=points.find(p=>p.x.id===v[fkey]),centered=!!fp&&!!v[isQ?'rm223QueueCenter':'rm223Center'],cx=centered?fp.p[0]:(Math.min(...xs)+Math.max(...xs))/2,cy=centered?fp.p[1]:(Math.min(...ys)+Math.max(...ys))/2,span=Math.max(Math.max(...xs)-Math.min(...xs),(Math.max(...ys)-Math.min(...ys))*ratio,.00008),z=Math.max(0,Math.min(18,Math.floor(Math.log2(1.3/span))+(v[zkey]||0))),n=2**z,L=cx*n-1,T=cy*n-1/ratio,H=2/ratio,xy=p=>[(p[0]*n-L)*50,(p[1]*n-T)*100/H],tiles=[];
 for(let yy=Math.floor(T);yy<Math.ceil(T+H);yy++)for(let xx=Math.floor(L);xx<Math.ceil(L+2);xx++){if(yy<0||yy>=n)continue;const k=(xx%n+n)%n,url=provider==='geo'&&key?'https://maps.geoapify.com/v1/tile/osm-bright/'+z+'/'+k+'/'+yy+'.png?apiKey='+encodeURIComponent(key):'https://tile.openstreetmap.org/'+z+'/'+k+'/'+yy+'.png';tiles.push('<img class="rm219e-tile" alt="" src="'+esc(url)+'" style="left:'+((xx-L)*50)+'%;top:'+((yy-T)*100/H)+'%" referrerpolicy="strict-origin-when-cross-origin">')}
 const clusters=[];for(const p of points){const pos=xy(p.p);if(pos.some(k=>k<0||k>100))continue;const c=clusters.find(c=>Math.hypot(c.pos[0]-pos[0],(c.pos[1]-pos[1])/ratio)<12);if(c)c.pts.push(p);else clusters.push({pos,pts:[p]})}
 const path=route?.lines?.length?'<svg class="rm219e-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+route.lines.map(l=>'<polyline points="'+l.map(c=>xy(project(c[1],c[0])).join(',')).join(' ')+'" fill="none" stroke="#075ba7" stroke-width="3" vector-effect="non-scaling-stroke"/>').join('')+'</svg>':'';
 const pins=clusters.map(c=>{const x=c.pts[0].x,i=ids.indexOf(x.id),pos=c.pos,loc='style="--pin:'+rm219dTone(x.category)+';left:'+pos[0]+'%;top:'+pos[1]+'%"';if(c.pts.length>1)return '<button class="rm219e-pin rm223-cluster" '+loc+' data-action="rm223-cluster" '+attr+' data-ids="'+esc(c.pts.map(p=>p.x.id).join('|'))+'" aria-label="'+c.pts.length+' locaties op deze plek">'+c.pts.length+' loc.</button>';const selected=i>=0,focused=x.id===v[fkey];return '<button class="rm219e-pin rm223-marker '+(selected?'picked ':'')+(focused?'rm223-focused ':'')+(x.planned?'rm224-planned ':x.fit?.kind==='no'?'rm224-no ':x.uncertain?'rm223-uncertain ':'')+'" '+loc+' data-action="rm223-marker" '+attr+' data-id="'+esc(x.id)+'" aria-label="'+esc(x.name+' · '+rm224MapMeta(x)+(selected?' · stop '+(i+1):''))+'" aria-pressed="'+selected+'">'+(selected?i+1:x.planned?icon('calendar'):icon(rm219Category(x.category)[1]))+(x.fit?.kind==='no'?'<span class="rm223-pinstatus" aria-hidden="true">×</span>':x.uncertain?'<span class="rm223-pinstatus" aria-hidden="true">?</span>':'')+'</button>'}).join('');
 const info=focus?'<div class="rm221-map-card rm223-map-info">'+rm221Thumb(focus,v)+'<div><strong>'+esc(focus.name)+'</strong><small>'+esc(rm224MapMeta(focus))+'</small></div>'+btn('Details',isQ?'rm219-saved-detail':'rm219-detail','button','data-id="'+esc(focus.id)+'"')+rm224MapPick(t,mode,focus)+'</div>':'';
 return selectionControl+'<div class="rm221-mapwrap"><div class="rm219e-map rm221-map rm223-map">'+tiles.join('')+path+pins+'<div class="rm219e-zoom">'+btn('+','rm223-zoom','subtle',attr+' data-delta="1" aria-label="Inzoomen"')+btn('−','rm223-zoom','subtle',attr+' data-delta="-1" aria-label="Uitzoomen"')+btn('In beeld','rm223-fit','subtle',attr+' aria-label="Alle locaties in beeld"')+'</div></div><small>© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>'+(provider==='geo'?' · Geoapify / OpenMapTiles':'')+'</small><p class="rm221-map-error">Kaart niet geladen. Kies een naam in Locaties.</p>'+info+legend+'</div>';
}
function rm223Order(t,mode){const v=rm219eState(t),rows=rm223Ordered(t,mode),ids=rm223Selection(t,mode);if(!rows.length)return '';const attr='data-mode="'+mode+'"',isQ=mode==='queue',route=isQ?v.pickRoute:v.rm223Route,pending=isQ?v.pickRoutePending:v.rm223RoutePending,error=isQ?v.pickRouteError:v.rm223RouteError,drive=route?.legs||[],dur=rows.reduce((n,a)=>n+(rm219dDuration(a)||0),0),unknown=rows.some(a=>!rm219dDuration(a)),canRoute=rows.length>1&&rows.every(a=>rm216Coord(a.discovery?.lat,a.discovery?.lon));
 return '<section class="rm219e-tray rm223-order" aria-label="Bezoekvolgorde"><div class="rm219e-trayhead"><strong>Volgorde · '+rows.length+'</strong>'+btn('Wis','rm223-clear','rf-link',attr)+'</div><ol class="rm219e-order">'+rows.map((a,i)=>'<li><b>'+(i+1)+'</b><span>'+esc(a.title)+(i&&drive.length?'<small>'+Math.ceil(drive[i-1].time/60)+' min rijden · '+(drive[i-1].distance/1000).toFixed(1).replace('.',',')+' km</small>':'')+'</span><div class="rm223-sortbuttons">'+btn('↑','rm223-move','subtle',attr+' data-id="'+esc(a.id)+'" data-delta="-1" aria-label="Eerder" '+(!i?'disabled':''))+btn('↓','rm223-move','subtle',attr+' data-id="'+esc(a.id)+'" data-delta="1" aria-label="Later" '+(i===rows.length-1?'disabled':''))+btn('×','rm223-toggle','subtle',attr+' data-id="'+esc(a.id)+'" aria-label="Uit selectie"')+'</div></li>').join('')+'</ol><small>Bezoek '+(dur?dur+' min':'')+(unknown?(dur?' + ':'')+'onbekend':'')+(route?' · Rijden '+drive.reduce((n,l)=>n+Math.ceil(l.time/60),0)+' min (schatting)':'')+'</small>'+(canRoute?'<div class="rm219e-routeactions">'+(rm216KeyValue()&&!route?btn(pending?'Berekenen…':'Rijtijd','rm223-route','subtle',attr+(pending?' disabled':'')):'')+rm219eGoogle(rows)+'</div>':'')+(canRoute&&!route?'<small>Rijtijd niet berekend'+(!rm216KeyValue()?' · route openen in Maps':'')+'.</small>':'')+(error?'<p role="status">'+esc(error)+'</p>':'')+(isQ&&v.planDate?'<div class="rm219e-routeactions">'+btn('Check tijden','rm221b-batch','subtle',rm223BatchTargets(t,v).length?'':'disabled')+btn('Reistijd','rm221b-route-input','subtle')+(rows.length>=2&&rows.length<=3?btn('Vergelijk','rm221b-compare','subtle'):'')+'</div>':'')+'</section>';
}
function rm223Bar(t,mode){const ids=rm223Selection(t,mode),attr='data-mode="'+mode+'"';return ids.length?'<div class="rm224-planbar">'+btn('Volgorde','rm223-order-show','subtle',attr)+btn('Plan dag ('+ids.length+')','rm223-plan','button',attr)+'</div>':''}
const rm223OldDiscover=rm219Discover;rm219Discover=function(t){const v=rm221State(t),rows=rm219Candidates(t);rm223Selection(t,'discover');let h=rm223OldDiscover(t);const at=h.indexOf('class="rm219-resultsbar"');if(at>=0){const start=h.lastIndexOf('<div',at);h=h.slice(0,start)+rm223Bar(t,'discover')+h.slice(start)}if(v.view==='map'){const old=rm221Map(rows,v);if(old)h=h.replace(old,rm223Map(t,'discover',rm223MapRows(t,'discover')))}if(v.view==='cards'&&rows.length){const x=rows[v.cursor],ctrl='<div class="rm224-card-actions">'+rm223PBtn(t,'discover',x.id,x.name)+(rm216Coord(x.lat,x.lon)?btn('Op kaart','rm223-focus','subtle','data-mode="discover" data-id="'+esc(x.id)+'"'):'')+'</div>';const pos=h.indexOf('<div class="rm219e-cardnav">');if(pos>=0)h=h.slice(0,pos)+ctrl+h.slice(pos);else h+=ctrl}return h.replace(/<strong>1 uitjes<\/strong>/,'<strong>1 uitje</strong>').replace(/<strong>1 locaties<\/strong>/,'<strong>1 locatie</strong>')+rm223Order(t,'discover')};rm216Discover=rm219Discover;
// Inplanlijst: list and map remain available with no day; one clear status per group.
rm219dQueue=function(t){const v=rm219eState(t);if(v.planDate&&!rm219dValidDate(t,v.planDate))v.planDate='';const nav=rm216Nav(t,'inplan'),all=rm219QueueRows(t);if(!v.planDate&&!v.planAll)return nav+'<div class="rm224-agenda-map">'+btn('Kaart','rm223-open-overview','button','aria-label="Kaart alle uitjes"')+'</div>'+rm219dAgenda(t,v).replace(/(<div class="rm219d-agenda">)/,btn('Kies uitjes','rm219-all-ideas','button')+'$1').replace(/<button[^>]+data-action="rm219-all-ideas"[^>]*>Alle bewaarde ideeën[^<]*<\/button>/,'');
 const rows=rm219dQueueFilter(v,all),day=v.planDate,slot=rm219dSlot(v),checks=day?rows.map(a=>{const fit=rm219dFit(t,a,day,slot);return {a,fit:v.planMax&&fit.kind==='fit'&&rm219dDuration(a)===null?{...fit,kind:'unknown',reason:'Bezoekduur onbekend voor gekozen maximum'}:fit}}):rows.map(a=>({a,fit:null})),yes=checks.filter(o=>!o.fit||o.fit.kind==='fit'),unknown=checks.filter(o=>o.fit?.kind==='unknown'),no=checks.filter(o=>o.fit?.kind==='no'),list=o=>o.map(({a,fit})=>rm219dRow(t,a,'queue',fit)).join('');
 const view='<div class="rm219d-heading"><button class="rm223-date" data-action="rm219-plan-agenda" aria-label="Kies een andere dag">'+esc(day?rm219dDayLabel(day):'Bewaarde ideeën')+' ▾</button>'+btn('⋯','rm219-queue-options','rm219-morebutton','aria-label="Inplanlijst opties"')+'</div>',head='<div class="rm223-resulthead">'+(v.queueView==='map'?'':'<strong>'+(day?yes.length+' bevestigd':yes.length+(yes.length===1?' idee':' ideeën'))+'</strong>')+'<div class="rm219-segments">'+['list','map'].map(k=>btn(k==='list'?'Lijst':'Kaart','rm217-queue-view','rm219-tab '+(v.queueView===k?'active':''),'data-value="'+k+'"')).join('')+'</div></div>';
 const unknownSection=unknown.length?'<details class="rm219d-unknown" '+mobileFoldAttrs(t,'rm219d:unknown:'+day,!yes.length)+'><summary><strong>Onzeker · '+unknown.length+'</strong><span>⌄</span></summary>'+(!v.planPick.length&&rm223BatchTargets(t,v).length?btn('Check tijden','rm221b-batch','subtle'):'')+list(unknown)+'</details>':'';
 return nav+view+head+rm223Bar(t,'queue')+(v.queueView==='map'?rm223Map(t,'queue',rm223MapRows(t,'queue')):(day?rm219dPlanned(t,day):'')+rm219dFilters(t,v,!!day)+rm219dFeedback(v,'queue')+(!slot.valid&&day?'<p class="rm219d-alert">Vul beide tijden in; eindtijd na begintijd.</p>':'<div class="rm219d-list">'+(list(yes)||(!unknown.length?'<p>Geen passende uitjes.</p>':''))+'</div>'+unknownSection)+(no.length?'<p class="rm219d-hint">'+no.length+' niet passend voor deze dag.</p>':''))+rm223Order(t,'queue');
};
async function rm223Calculate(t,mode){if(mode==='queue')return rm219eCalculate(t);const v=rm219eState(t),rows=rm223Ordered(t,mode);if(!rm216KeyValue()||v.rm223RoutePending||rows.length<2||rows.length>20||!rows.every(a=>rm216Coord(a.discovery?.lat,a.discovery?.lon)))return;const sig=rm223RouteSignature(t,mode),request=(v.rm223Request||0)+1;v.rm223Request=request;v.rm223RoutePending=true;v.rm223RouteError='';render();try{const data=await rm216Api('/v1/routing',{waypoints:rows.map(a=>a.discovery.lat+','+a.discovery.lon).join('|'),mode:'drive',units:'metric',format:'geojson'});if(v.rm223Request===request&&rm223RouteSignature(t,mode)===sig)v.rm223Route={...rm219eRouteParse(data,rows.length),signature:sig}}catch(e){if(v.rm223Request===request)v.rm223RouteError=String(e.message||'Route niet beschikbaar').slice(0,240)}finally{if(v.rm223Request===request){v.rm223RoutePending=false;if(ready&&trip()===t)render()}}}
function rm223Draft(t,mode,date,ids){if(!rm219dValidDate(t,date)||!ids.length||new Set(ids).size!==ids.length)throw Error('Kies een geldige reisdag en uitjes.');const v=rm219eState(t),draft=structuredClone(t),picked=[];if(mode==='discover'){const rows=rm219Candidates(t);for(const id of ids){const x=rows.find(y=>y.id===id);if(!x)throw Error('Selectie gewijzigd.');const prior=draft.activities.find(a=>a.discovery&&rm216Same(a.discovery,x));if(prior&&prior.discoveryStage!=='discover')throw Error('Uitje is al bewaard of gepland: '+x.name);if(!rm216Add(draft,[x],prior?.discoveryPreference||'yes'))throw Error('Uitje kan niet worden toegevoegd: '+x.name);const a=draft.activities.find(a=>a.discovery&&rm216Same(a.discovery,x));if(!a||a.date||a.discoveryStage)throw Error('Selectie gewijzigd.');picked.push(a.id)}}else{for(const id of ids){if(!rm219QueueRows(draft).some(a=>a.id===id))throw Error('Selectie gewijzigd.');picked.push(id)}}
 const plan={...v,planDate:date,planPick:picked,slotFrom:mode==='queue'&&date===v.planDate?v.slotFrom:'',slotTo:mode==='queue'&&date===v.planDate?v.slotTo:'',pickRoute:null,routeAllowance:null};const route=mode==='queue'?v.pickRoute:v.rm223Route;if(route?.legs?.length===picked.length-1)plan.pickRoute={...route,signature:rm219eSignature(draft,plan)};if(mode==='queue'&&date===v.planDate&&v.routeAllowance?.signature===rm219eSignature(t,v))plan.routeAllowance={...v.routeAllowance,signature:rm219eSignature(draft,plan)};return {draft,plan,check:rm219eCheck(draft,plan)}
}
function rm223PlanOpening(t,mode,date,ids){const v=rm219eState(t),isQ=mode==='queue',all=isQ?rm219QueueRows(t):v.results.map(x=>({id:x.id,title:x.name,discovery:x})),targets=ids.map(id=>all.find(a=>a.id===id)).filter(a=>a?.discovery&&rm219Open(a.discovery,date)==='unknown').slice(0,8);if(!targets.length){toast('Geen onbekende opening in deze selectie.');return}const sig=rm223RouteSignature(t,mode),q=v.queryId,rows=targets.map(a=>({id:a.id,name:a.discovery.name,lat:a.discovery.lat,lon:a.discovery.lon,website:a.discovery.website,opening:a.discovery.opening,sources:a.discovery.sources}));const prompt='Controleer uitsluitend de opening op '+date+' voor deze gekozen locaties. Hergebruik bekende bronnen en vaste feiten; lees alleen ontbrekende datumstatus en uren. Geen nieuwe locaties. Bij twijfel unknown. Geef één geldig JSON-object {date:"'+date+'",places:[{id,name,lat,lon,opening:{date,status,text,regular,source,windows:[{start,end,lastAdmission}]},sources:[{kind,label,url,checkedOn}]}]}. Behoud ID, naam, coördinaten exact. '+JSON.stringify(rows);openModal('Check tijden · '+formatDate(date),modalForm('<div class="full-row rm220-json-form">'+rm220PromptControls(prompt)+'<label>Plak JSON<textarea name="json" rows="4" autocorrect="off" autocapitalize="off" spellcheck="false"></textarea></label></div>','Controleer'),fd=>{try{const updates=rm221bBatchValidate(fd.get('json'),date,targets);if(!updates.length){toast('Geen bevestigde tijden.');return}openModal('Bewaar openingstijden?',modalForm('<div class="full-row">'+updates.map(u=>'<p><strong>'+esc(u.name)+'</strong> · '+esc(u.opening.text)+'</p>').join('')+'</div>','Bewaar'),()=>{if(!ready||trip()!==t||sig!==rm223RouteSignature(t,mode)||!isQ&&v.queryId!==q){toast('Selectie gewijzigd.');return}const current=isQ?rm219QueueRows(t):v.results.map(x=>({id:x.id,discovery:x}));const hits=updates.map(u=>current.find(a=>a.id===u.id));if(hits.some((a,i)=>!a||JSON.stringify(a.discovery)!==updates[i].before)){toast('Gegevens gewijzigd.');return}const next=(x,u)=>({...x,opening:u.opening,sources:u.sources,openingHistory:u.openingHistory});if(isQ){for(let i=0;i<hits.length;i++)hits[i].discovery=next(hits[i].discovery,updates[i]);change()}else{const before=v.results;v.results=before.map(x=>{const u=updates.find(z=>z.id===x.id);return u?next(x,u):x});if(!rm222Persist(t,v)){v.results=before;return}}rm223ConfirmPlan(t,mode,date,ids)})}catch(e){toast(e.message)}})}
function rm223ConfirmPlan(t,mode,date,ids){let d;try{d=rm223Draft(t,mode,date,ids)}catch(e){toast(e.message);return}if(!d.check.ok){toast(d.check.reason);return}const warnings=d.check.warnings;rm219eState(t).rm223PendingPlan={mode,date,ids:[...ids]};const base=JSON.stringify([t.activities,t.dayPlans,t.routeSegments,t.legs,t.stays]),signature=rm223RouteSignature(t,mode);
 openModal('Plan · '+formatDate(date),modalForm('<div class="full-row"><ol>'+d.check.rows.map(a=>'<li>'+esc(a.title)+'</li>').join('')+'</ol>'+((mode==='queue'||rm219eState(t).queryId)&&d.check.rows.some(a=>a.discovery&&rm219Open(a.discovery,date)==='unknown')?btn('Check tijden','rm223-plan-opening','subtle','type="button"'):'')+(!warnings.length?'':warnings.map(w=>'<p>'+esc(w)+'</p>').join('')+'<label class="rm222-check"><input name="confirm" type="checkbox" required> Ik plan bewust voorlopig.</label>')+'</div>',warnings.length?'Plan voorlopig':'Voeg toe'),fd=>{if(warnings.length&&!fd.get('confirm'))return;if(!ready||trip()!==t||base!==JSON.stringify([t.activities,t.dayPlans,t.routeSegments,t.legs,t.stays])||signature!==rm223RouteSignature(t,mode)){toast('Gegevens gewijzigd. Controleer de selectie opnieuw.');return}const v=rm219eState(t),oldActs=t.activities,oldView={planDate:v.planDate,pickDate:v.pickDate,planPick:v.planPick,slotFrom:v.slotFrom,slotTo:v.slotTo,pickRoute:v.pickRoute,routeAllowance:v.routeAllowance};t.activities=d.draft.activities;Object.assign(v,{planDate:date,pickDate:date,planPick:d.plan.planPick,slotFrom:d.plan.slotFrom,slotTo:d.plan.slotTo,pickRoute:d.plan.pickRoute,routeAllowance:d.plan.routeAllowance});if(!rm219eCheck(t,v).ok){t.activities=oldActs;Object.assign(v,oldView);toast('Planning gewijzigd.');return}closeModal();if(rm219eCommit(t)){if(mode==='discover'){v.rm223Pick=[];v.rm223Selecting=false;rm223Invalidate(v,mode)}v.planAll=false;render()}else{t.activities=oldActs;Object.assign(v,oldView)}})
}
function rm223Plan(t,mode){const v=rm219eState(t),ids=[...rm223Selection(t,mode)];if(!ids.length)return;if(mode==='queue'&&v.planDate)return rm223ConfirmPlan(t,mode,v.planDate,ids);const suggested=rm219dValidDate(t,v.date)?v.date:t.start||'';openModal('Kies reisdag',modalForm('<div class="full-row"><strong>'+ids.length+' uitjes in gekozen volgorde</strong></div>'+modalField('date','Reisdag',suggested,'date','required '+(t.start?'min="'+esc(t.start)+'" ':'')+(t.end?'max="'+esc(t.end)+'"':'')),'Controleer'),fd=>{const date=String(fd.get('date')||'');if(!rm219dValidDate(t,date)){toast('Kies een dag binnen de reisperiode.');return}rm223ConfirmPlan(t,mode,date,ids)})}
function rm223MapFocus(t,mode,id,center=true){const v=rm219eState(t),rows=rm223MapRows(t,mode),x0=rows.find(z=>z.id===id);let x=x0;if(!x&&mode==='queue'){v.rm224Scope='all';v.rm224MapDay=false;x=rm223MapRows(t,mode).find(z=>z.id===id)}if(!x){toast('Locatie niet meer in deze selectie.');return false}if(!rm216Coord(x.lat,x.lon)){return false}if(mode==='queue'){if(!v.planDate)v.planAll=true;v.queueView='map';v.rm223QueueFocus=id;v.rm223QueueCenter=center;if(center)v.rm223QueueZoom=Math.max(v.rm223QueueZoom||0,1)}else{if(v.rm223Only&&!v.rm223Pick.includes(id))v.rm223Only=false;v.view='map';v.rm223Focus=id;v.rm223Center=center;if(center)v.rm223Zoom=Math.max(v.rm223Zoom||0,1)}return true}
function rm223Cluster(t,mode,ids){const v=rm219eState(t);v.rm223Cluster={mode,ids};const rows=rm223MapRows(t,mode).filter(x=>ids.includes(x.id));openModal('Locaties op deze plek',rows.map(x=>'<div class="rm223-mapname-row">'+btn(x.name+(x.planned?' · '+rm219dDayLabel(x.planDate):x.uncertain?' · onzeker':''),'rm223-focus','rf-link','data-mode="'+mode+'" data-id="'+esc(x.id)+'"')+rm224MapPick(t,mode,x)+'</div>').join('')+btn('Sluiten','close','subtle'))}
const rm223Dispatch=rm216Action;rm216Action=function(a,b,t){const v=rm219eState(t),mode=b.dataset.mode==='queue'?'queue':'discover',id=b.dataset.id,isQ=mode==='queue';switch(a){
 case 'rm223-selection':return true; // obsolete legacy action, no visible control
 case 'rm223-open-overview':v.planAll=true;v.queueView='map';v.rm224Scope='all';v.rm224MapDay=false;v.rm223QueueCenter=false;v.rm223QueueZoom=0;render(true);return true;
 case 'rm223-scope':v.rm224Scope=b.dataset.value;v.rm223QueueFocus='';v.rm223QueueCenter=false;v.rm223QueueZoom=0;render();return true;
 case 'rm223-map-day':v.rm224MapDay=!v.rm224MapDay;v.rm223QueueFocus='';v.rm223QueueCenter=false;v.rm223QueueZoom=0;render();return true;
 case 'rm219-view':if(b.dataset.value==='map'&&v.view!=='map'){v.rm223Only=false;v.rm223Center=false;v.rm223Zoom=0}return rm223Dispatch(a,b,t);
 case 'rm217-queue-view':if(b.dataset.value==='map'&&v.queueView!=='map'){v.rm224Scope='all';v.rm224MapDay=false;v.rm223QueueCenter=false;v.rm223QueueZoom=0}return rm223Dispatch(a,b,t);
 case 'rm223-toggle':rm223Toggle(t,mode,id);if(!$('#overlay').hidden){if(v.rm223Cluster?.mode===mode){render();rm223Cluster(t,mode,v.rm223Cluster.ids);return true}closeModal()}render();return true;
 case 'rm223-focus':v.rm223Cluster=null;if(rm223MapFocus(t,mode,id)){if(!$('#overlay').hidden)closeModal();if(page!==(isQ?'inplan':'discover'))showPage(isQ?'inplan':'discover');else render();document.querySelector('.rm223-map')?.scrollIntoView?.({block:'nearest'})}return true;
 case 'rm223-marker':{const x=rm223MapRows(t,mode).find(z=>z.id===id);if(x&&rm223MapFocus(t,mode,id,false)){if(!x.planned&&x.fit?.kind!=='no'){rm223Toggle(t,mode,id);v[isQ?'rm223QueueFocus':'rm223Focus']=id}render()}return true}
 case 'rm223-cluster':rm223Cluster(t,mode,String(b.dataset.ids||'').split('|'));return true;
 case 'rm223-map-consent':if(isQ)v.pickMapProvider=rm216KeyValue()?'geo':'osm';else v.mapConsent=true;render();return true;
 case 'rm223-zoom':{const k=isQ?'rm223QueueZoom':'rm223Zoom';v[k]=Math.max(-3,Math.min(5,(v[k]||0)+Number(b.dataset.delta)));render();return true}
 case 'rm223-fit':v[isQ?'rm223QueueZoom':'rm223Zoom']=0;v[isQ?'rm223QueueCenter':'rm223Center']=false;render();return true;
 case 'rm223-only':{const k=isQ?'rm223QueueOnly':'rm223Only';v[k]=!(v[k]??true);render();return true}
 case 'rm223-move':rm223Move(t,mode,id,Number(b.dataset.delta));render();return true;
 case 'rm223-clear':rm223Selection(t,mode).splice(0);rm223Invalidate(v,mode);render();return true;
 case 'rm223-order-show':document.querySelector('.rm223-order')?.scrollIntoView?.({block:'start'});return true;
 case 'rm223-route':rm223Calculate(t,mode);return true;
 case 'rm223-plan':rm223Plan(t,mode);return true;
 case 'rm223-plan-opening':{const p=v.rm223PendingPlan;if(p)rm223PlanOpening(t,p.mode,p.date,p.ids);return true}
 default:{const res=rm223Dispatch(a,b,t);return res}
}};
rm216Queue=rm219Queue=rm219dQueue;

boot();
if(typeof ResizeObserver==='function'){const ro=new ResizeObserver(rm219rViewport);for(const el of [document.querySelector('.topbar'),document.querySelector('#mobile-nav')])if(el)ro.observe(el)}
window.addEventListener('resize',rm219rViewport);

window.addEventListener('online',()=>{if(!ready)return;state.offline=false;cloudVerified=false;updateStatus()});window.addEventListener('offline',()=>{if(!ready)return;state.offline=true;cloudVerified=false;updateStatus()});
document.addEventListener('visibilitychange',()=>{if(ready&&document.visibilityState==='visible'&&!cloudBusy){cloudVerified=false;updateStatus()}});
window.addEventListener('focus',()=>{if(ready&&!cloudBusy)updateStatus()});
// Refresh only the display (session expiry / reminder age), never Google.
if(typeof window.setInterval==='function'){window.setInterval(()=>{if(ready&&!cloudBusy)updateStatus()},60000);window.setInterval(rmCheckIdle,15000)}
for(const type of ['pointerdown','keydown','input'])document.addEventListener(type,rmActivity,{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')rmCheckIdle()});
window.addEventListener('beforeunload',e=>{if(pendingWrites||localError||cloudBusy){e.preventDefault();e.returnValue=''}});

if(typeof window.matchMedia==='function'){const mobileQuery=window.matchMedia('(max-width: 780px)');mobileQuery.addEventListener?.('change',()=>{if(ready){if(menuOpen&&!isCompactMobile())setMenu(false,false);if($('#overlay').hidden)render();else responsivePending=true}})}

window.addEventListener('pagehide',e=>{
 if(e.persisted&&ready){ready=false;rm216Reset();document.querySelector('.shell').hidden=true;$('#mobile-nav').hidden=true;$('#overlay').hidden=true;clearItineraryPrint();ReisSecure.lock()}
});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
