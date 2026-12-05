// CG-UX-15: search only the published-for-display catalogue and registered routes.
import {filterPlaces,directoryReturnUrl,normalize,sourceStatusLabel} from './catalog.mjs';
import {registeredPath} from './publication-boundary.mjs';
export const GROUPS=Object.freeze([['business','الشركات والأعمال',['Company','Business Centre']],['government','الجهات الحكومية',['Government','Authority']],['finance','القطاع المالي',['Bank']],['building','المباني',['Building']],['service','مواقع الخدمات',['Service']],['district','الأحياء',['District']],['education','التعليم والبحث',['School','University']]]);
export function groupResults(rows){const assigned=new Set(GROUPS.flatMap(g=>g[2]));return [...GROUPS.map(([id,label,kinds])=>({id,label,count:rows.filter(p=>kinds.includes(p.kind)).length})),{id:'other',label:'جهات أخرى',count:rows.filter(p=>!assigned.has(p.kind)).length}].filter(g=>g.count);}
export function suggestions(places,registry,{q='',city='',mode='exploration'}={}){
 if(!['exploration','production'].includes(mode)||normalize(q).length<2)return [];
 const scoped=places.filter(p=>registeredPath(registry,p.id,mode)&&(mode!=='production'||p.verification==='Published'));
 return filterPlaces(scoped,{q:String(q).slice(0,120),city,sort:'relevance'}).slice(0,8).map(p=>{
 const target=mode==='production'?'approved.html':'directory.html';
 const back=directoryReturnUrl({target,filters:{q,city}});
 // Approved details must use the approved legacy template, not exploratory static routes.
 const path=mode==='production'?'/place.html?slug='+encodeURIComponent(p.slug):registeredPath(registry,p.id,mode);
 return {id:p.id,name:p.name_ar,kind:p.kind,city:p.city||'new-capital',status:sourceStatusLabel(p),href:path+(path.includes('?')?'&':'?')+'return='+encodeURIComponent(back)};
 });
}
