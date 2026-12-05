// CG-UX-20: discovery associations, distinct from human-approved service procedures.
import {SERVICE_PATHWAYS,serviceEntries,releasedInstitutionalServices} from './service-pathways.mjs';
import {projectDirectoryPlace} from './experience-adapters.mjs';
import {safeExternalUrl} from './ui-components.mjs';
const cities=['new-capital','new-alamein'];
// Explicit source-record associations, not inferred availability or service approvals.
const almGroups=Object.freeze({notary:['ALM-362','ALM-363'],citizens:['ALM-001','ALM-394'],banking:['ALM-002','ALM-003','ALM-437','ALM-436','ALM-435','ALM-377','ALM-364','ALM-354']});
const almExtras=[{id:'tax',label:'الخدمات الضريبية',description:'مركز ضريبي مدرج في مصادر العلمين؛ راجع اختصاصه قبل التقديم.',placeIds:['ALM-357'],channel:'قناة التقديم والتشغيل غير مؤكدين'},{id:'innovation',label:'الابتكار وريادة الأعمال',description:'مراكز ومكاتب الابتكار المدرجة في مصادر العلمين؛ البرامج والأهلية تحتاج مراجعة.',placeIds:['ALM-392','ALM-393','ALM-458'],channel:'راجع الجهة لتحديد قناة التواصل والبرامج'}];
export function serviceDiscovery(places,registry,city=''){
 if(city&&!cities.includes(city))return [];
 const eligible=places.filter(p=>projectDirectoryPlace(p,registry)&&(!city||(p.city||'new-capital')===city));
 return [...SERVICE_PATHWAYS.map(g=>({...g,placeIds:[...g.placeIds,...(almGroups[g.id]||[])]})),...almExtras].map(g=>({...g,entries:serviceEntries(eligible,g).filter(p=>safeExternalUrl(p.source_url))})).filter(g=>g.entries.length);
}
export function channelContext(p){
 if(p.id==='ALM-001')return {digital:'المصدر يذكر خدمات إلكترونية إجمالًا؛ لا توجد قائمة إجراءات معتمدة هنا.',physical:'المركز مذكور بالمصدر؛ الاستقبال والمدخل غير مؤكدين.'};
 if(p.service_availability==='Other Location')return {digital:'القناة الرقمية غير مثبتة في هذا السجل.',physical:'الخدمة أو النشاط مرتبط بموقع آخر؛ لا تعتمد على هذا العنوان.'};
 return {digital:'القناة الرقمية غير مثبتة في هذا السجل.',physical:p.service_availability==='On-site Confirmed'?'موقع مرتبط بالخدمة في المصدر؛ التشغيل والدخول يحتاجان تأكيدًا.':'إتاحة تقديم الخدمة حضوريًا غير مثبتة.'};
}
// Future release fields are explicitly allowlisted; no research-only procedure exposure.
export function approvedServiceProfiles(records,registry,city=''){
 if(city&&!cities.includes(city))return [];
 return releasedInstitutionalServices(records).filter(s=>safeExternalUrl(s.source_url)&&(!city||s.city===city)).map(s=>({id:s.id,name:typeof s.name==='string'?s.name:s.id,source:safeExternalUrl(s.source_url),city:cities.includes(s.city)?s.city:'',eligibility:typeof s.eligibility==='string'?s.eligibility:'',requirements:typeof s.requirements==='string'?s.requirements:'',channel:typeof s.channel==='string'?s.channel:'',providers:(Array.isArray(s.provider_ids)?s.provider_ids:[]).flatMap(id=>{const r=registry.routes.find(r=>r.id===id);return r&&(!city||r.city===city)&&r.path? [{id,path:r.path}]:[];})}));
}
