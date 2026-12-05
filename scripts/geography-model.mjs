// CG-UX-19: geographic coverage is a count of registered place records, not a census.
import {projectDirectoryPlace} from './experience-adapters.mjs';
import {directoryReturnUrl} from './catalog.mjs';
export const CITIES=Object.freeze({'new-capital':'العاصمة الإدارية الجديدة','new-alamein':'العلمين الجديدة'});
export const ZONES=Object.freeze({'Government District':'الحي الحكومي','Financial District':'حي المال والأعمال',Other:'المنطقة قيد التحقق',CBD:'منطقة الأعمال المركزية',MU23:'MU23',Downtown:'الداون تاون','Knowledge City':'مدينة المعرفة','Diplomatic District':'الحي الدبلوماسي','Arts & Culture City':'مدينة الفنون والثقافة','Sports City':'المدينة الرياضية',...Object.fromEntries(Array.from({length:8},(_,i)=>['R'+(i+1),'الحي السكني R'+(i+1)]))});
export const zoneLabel=z=>z==='ALM — Other'?'المنطقة قيد التحقق':Object.hasOwn(ZONES,z)?ZONES[z]:z.replace(/^ALM — /,'');
export const geoHref=(city,zone='')=>'districts.html?'+new URLSearchParams({city,...(zone?{zone}:{})}).toString();
export function geographyModel(places,registry){
 const seen=new Set(),rows=[];
 for(const p of places){
  const projection=projectDirectoryPlace(p,registry);
  if(!projection||seen.has(p.id))continue;
  seen.add(p.id);rows.push({id:p.id,name:p.name_ar,city:p.city||'new-capital',zone:p.zone||'Other',kind:p.kind,type:projection.type,path:projection.path,verification:p.verification});
 }
 const summarize=items=>({total:items.length,buildings:items.filter(p=>p.type==='building').length,businesses:items.filter(p=>p.type==='corporate').length,government:items.filter(p=>p.type==='government').length,finance:items.filter(p=>p.type==='finance').length,services:items.filter(p=>p.type==='service').length,districts:items.filter(p=>p.type==='district').length,other:items.filter(p=>!['building','corporate','government','finance','service','district'].includes(p.type)).length});
 return Object.entries(CITIES).map(([id,name])=>{
  const items=rows.filter(p=>p.city===id);
  const zones=[...new Set(items.map(p=>p.zone))].map(zone=>{const entries=items.filter(p=>p.zone===zone);return {city:id,zone,name:zoneLabel(zone),metrics:summarize(entries),entries};}).sort((a,b)=>b.metrics.total-a.metrics.total||a.name.localeCompare(b.name,'ar'));
  return {id,name,metrics:summarize(items),zones,entries:items};
 });
}
export function geographySelection(model,city,zone){
 const selected=model.find(c=>c.id===city);
 return {city:selected||null,district:selected?.zones.find(z=>z.zone===zone)||null,invalid:Boolean((city&&!selected)||(zone&&!selected?.zones.some(z=>z.zone===zone)))};
}
