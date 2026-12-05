// CG-UX-00F: public snapshot adapters. Never consume raw Notion records.
import {canonicalizePlaces,placePurpose} from './catalog.mjs';
import {adaptAlameinPlaces} from './alamein-search.mjs';
import {canonicalAlameinId} from './identity-crosswalk.mjs';
import {curatedBuildings} from './building-relations.mjs';
import {releasedInstitutionalServices} from './service-pathways.mjs';
import {registeredPath} from './publication-boundary.mjs';
import {safeExternalUrl,safeEntityPath} from './ui-components.mjs';
const types={Company:'corporate','Business Centre':'corporate',Government:'government',Authority:'government',Bank:'finance',Building:'building',District:'district',Service:'service'};
const known=new Set(['Research','Source Confirmed','Contact Verified','Published']);
const hold=new Set(['Not Public - Internal','Hold - Scope']);
const cities={'new-capital':'العاصمة الإدارية الجديدة','new-alamein':'العلمين الجديدة'};
const str=x=>typeof x==='string'?x.trim():'';
const date=x=>/^\d{4}-\d{2}-\d{2}$/.test(x||'');
const path=p=>safeEntityPath(p.city==='new-alamein'?'/alamein/'+p.id+'.html':'/places/'+p.slug+'.html');
const status=(p,d,approved)=>({source:['Source Confirmed','Contact Verified','Published'].includes(p.verification)?'confirmed':'review',publication:approved?'confirmed':'review',operation:d.operational_status==='Operating'&&str(d.evidence_scope)?'review':'unknown',visitor:'unknown'});
// New experience excludes unmatched Alamein legacy rows and explicit internal/scope holds.
// Existing routes are not modified. No operation/visitor approval is granted here.
export function createExperienceModel({capital,published,alamein=[],details={},services=[],registry=null,mode='exploration'}){
 if(!['exploration','production'].includes(mode)||capital?.mode!=='exploration'||published?.mode!=='production'||!Array.isArray(capital.places)||!Array.isArray(published.places)||!Array.isArray(alamein)||!Array.isArray(services))throw Error('Invalid experience inputs');
 const approved=new Set(published.places.filter(p=>p.verification==='Published').map(p=>p.id));
 const raw=mode==='production'?published.places:canonicalizePlaces([...capital.places,...adaptAlameinPlaces(alamein)]);
 const records=[],byId=new Map(),seen=new Set();
 for(const p of raw){
  const city=p.city||'new-capital',id=city==='new-alamein'?canonicalAlameinId(p.id):p.id,d=details[id]||{};
  if(!id||seen.has(id)||!Object.hasOwn(types,p.kind)||!known.has(p.verification)||!Object.hasOwn(cities,city)||hold.has(d.visitor_release_gate)||!safeExternalUrl(p.source_url)||!date(p.last_checked)||!str(p.name_ar)||!path(p)||(registry&&registeredPath(registry,p.id,mode)!==path(p)))continue;
  if(mode==='production'&&(!approved.has(p.id)||p.verification!=='Published'))continue;
  const type=types[p.kind],isApproved=approved.has(p.id)&&p.verification==='Published';
  const facts={city:cities[city],address:str(p.address),buildingCode:str(p.building_code),locationRole:str(d.entity_subtype)||str(p.role),authorityType:str(p.kind),assetType:type==='building'?str(d.entity_subtype):'',channel:type==='service'?str(p.service_availability):''};
  const projection={public:true,id,type,name:p.name_ar,path:path(p),facts,status:status(p,d,isApproved),sections:{},evidence:[{public:true,url:p.source_url,checked:p.last_checked,scope:str(d.evidence_scope)||'المصدر مرتبط بهوية السجل؛ لا يثبت التشغيل أو الزيارة.'}]};
  // No contacts, free-form profiles or sectors are inferred from generic sources.
  records.push(projection);byId.set(p.id,projection);seen.add(id);
 }
 const relationships=[];
 for(const g of curatedBuildings(raw)){
  const building=byId.get(g.building.id);if(!building)continue;
  for(const p of g.linked){
   const child=byId.get(p.id);if(!child)continue;
   const item={public:true,label:child.name,path:child.path,scope:g.context};
   (building.sections.tenants??=[]).push(item);
   if(child.type==='corporate')(child.sections.offices??=[]).push({public:true,label:building.name,path:building.path,scope:g.context});
   relationships.push({public:true,id:building.id+'--'+child.id,type:'relationship',name:building.name+' — '+child.name,facts:{relationType:g.status,claimScope:g.context},status:{source:'review',publication:'review'},sections:{related:[{public:true,label:building.name,path:building.path,scope:g.context},item]},evidence:[]});
  }
 }
 const cityProfiles=(mode==='production'?[]:Object.entries(cities)).map(([key,name])=>({public:true,id:key,type:'city',name,facts:{coverageScope:'سجلات مؤهلة للعرض في النموذج الحالي؛ ليست تعدادًا شاملًا'},status:{source:'unknown',publication:'review'},sections:{districts:records.filter(p=>p.type==='district'&&p.facts.city===name).map(p=>({public:true,label:p.name,path:p.path,scope:'سجل منطقة في الدليل'}))},evidence:[]}));
 // No sector model until a reviewed sector projection exists. Services remain separate from place records.
 const released=releasedInstitutionalServices(services).filter(s=>safeExternalUrl(s.source_url));
 return {records,cityProfiles,relationships,sectorProfiles:[],releasedServiceIds:released.map(s=>s.id),coverage:{records:records.length,byType:Object.fromEntries(Object.keys(types).map(k=>types[k]).filter((k,i,a)=>a.indexOf(k)===i).map(k=>[k,records.filter(p=>p.type===k).length])),relationships:relationships.length,sectorProfiles:0,releasedServices:released.length}};
}

// CG-UX-16: registered public place projection for live directory cards.
// Legacy-only Alamein and education remain visible as places, not reconciled organizations.
export function projectDirectoryPlace(p,registry,mode='exploration'){
 if(!['exploration','production'].includes(mode)||!p||!known.has(p.verification)||!str(p.name_ar))return null;
 const route=registeredPath(registry,p.id,mode);
 if(!route||route!==path(p)||(mode==='production'&&p.verification!=='Published'))return null;
 const city=p.city||'new-capital';if(!Object.hasOwn(cities,city))return null;
 const type=Object.hasOwn(types,p.kind)?types[p.kind]:['School','University'].includes(p.kind)?'education':'other';
 return {public:true,id:p.id,type,name:p.name_ar,path:route,facts:{city:cities[city],buildingCode:str(p.building_code),locationRole:str(p.role),authorityType:str(p.kind)},status:status(p,{},p.verification==='Published'),legacyOnly:city==='new-alamein'&&!canonicalAlameinId(p.id)};
}

// CG-UX-17: source-bounded institutional place profile, not a merged organization.
export function projectInstitutionalProfile(p,registry,details={},mode='exploration'){
 const base=projectDirectoryPlace(p,registry,mode);
 if(!base||!['corporate','government','finance'].includes(base.type))return null;
 const d=mode==='exploration'?(details[p.id]||{}):{};
 if(hold.has(d.visitor_release_gate))return null;
 const roleLabels={'Administrative HQ':'مقر إداري','Public Service Point':'نقطة خدمة للجمهور',Facility:'مبنى أو منشأة',Unknown:'صفة الموقع غير مؤكدة'};
 const purpose=placePurpose(p);
 const role=({ 'bank-hq':'مقر إداري لبنك','bank-branch':'فرع مصرفي','bank-atm':'ماكينة ATM','public-counter':'نقطة خدمة حكومية'}[purpose])||roleLabels[p.role]||'صفة الموقع غير مؤكدة';
 const confirmed=['Source Confirmed','Contact Verified','Published'].includes(p.verification);
 const scope=str(p.service_type);
 const serviceNote=p.service_availability==='Other Location'?'النشاط أو الخدمة في موقع آخر؛ لا تستخدم هذا العنوان للحصول عليها.':p.service_availability==='On-site Confirmed'?'النشاط أو الخدمة مرتبط بهذا الموقع في المصدر؛ التشغيل والاستقبال يحتاجان تحققًا.':'نطاق النشاط أو الخدمة في السجل؛ تقديمه في هذا الموقع غير مثبت.';
 const sections=[];
 if(base.type==='corporate')sections.push({title:'النشاط والقدرات المسجلة',rows:scope&&confirmed?[['النشاط المذكور في السجل',scope],['حدود الإثبات',serviceNote]]:[],empty:'لا يوجد وصف مؤهل للقدرات التجارية التفصيلية في البيانات الحالية.'});
 if(base.type==='government')sections.push({title:'الاختصاص والخدمة المسجلة',rows:scope&&confirmed?[['نطاق الخدمة المذكور',scope],['حدود الإثبات',serviceNote]]:[],empty:'لا توجد اختصاصات أو إجراءات خدمة تفصيلية مؤهلة في هذا السجل.'});
 if(base.type==='finance')sections.push({title:'صفة الموقع والخدمات المالية',rows:[['صفة الموقع',role],...(scope&&confirmed?[['الخدمة المذكورة في السجل',scope],['حدود الإثبات',serviceNote]]:[])],empty:''});
 const office=[['المدينة',base.facts.city],['صفة الموقع',role],['العنوان المسجل',str(p.address)],['كود المبنى',str(p.building_code)],['الدور / المكتب',str(d.floor_suite)]].filter(([,v])=>v);
 const contacts=[];
 if(confirmed&&safeExternalUrl(p.website))contacts.push({label:'الموقع المدرج للجهة',href:safeExternalUrl(p.website)});
 if(confirmed&&/^[+]?\d{5,18}$/.test(str(p.phone).replace(/[ ()-]/g,'')))contacts.push({label:'الهاتف المدرج',href:'tel:'+str(p.phone).replace(/[ ()-]/g,'')});
 if(confirmed&&/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(str(p.email)))contacts.push({label:'البريد المدرج',href:'mailto:'+str(p.email)});
 return {...base,english:str(p.name_en),role,sections,office,contacts,contactScope:str(d.contact_attribution)||'بيانات على مستوى السجل؛ لا تثبت تخصيص القناة لهذا المكتب أو الفرع.',evidence:safeExternalUrl(p.source_url)&&date(p.last_checked)?[{public:true,url:p.source_url,checked:p.last_checked,scope:'مصدر السجل؛ لا يثبت وحده التشغيل أو استقبال الزوار.'}]:[]};
}

// CG-UX-18: contextual edges are not occupancy assertions.
export function projectBuildingContext(p,places,registry,details={},mode='exploration'){
 const current=projectDirectoryPlace(p,registry,mode);
 if(!current||hold.has(details[p.id]?.visitor_release_gate))return null;
 const groups=curatedBuildings(places).filter(g=>g.building.id===p.id||g.linked.some(x=>x.id===p.id));
 const eligible=x=>projectDirectoryPlace(x,registry,mode)&&!hold.has(details[x.id]?.visitor_release_gate);
 const endpoint=x=>({id:x.id,name:x.name_ar,path:registeredPath(registry,x.id,mode),source:safeExternalUrl(x.source_url),checked:date(x.last_checked)?x.last_checked:'',floor:mode==='exploration'?str(details[x.id]?.floor_suite):'',sourceStatus:x.verification,visitor:x.public_access});
 const edges=[];
 for(const g of groups){
  if(!eligible(g.building)||!g.linked.every(eligible))continue;
  for(const child of g.linked){
   if(p.kind!=='Building'&&child.id!==p.id)continue;
   edges.push({building:endpoint(g.building),organization:endpoint(child),status:g.status,scope:g.context});
  }
 }
 if(p.kind!=='Building'&&!edges.length)return null;
 return {public:true,type:p.kind==='Building'?'building':'relationship',name:p.name_ar,mode,asset:p.kind==='Building'?{city:current.facts.city,address:str(p.address),buildingCode:str(p.building_code),assetType:mode==='exploration'?str(details[p.id]?.entity_subtype):'',precision:str(p.address_precision)}:null,edges};
}
