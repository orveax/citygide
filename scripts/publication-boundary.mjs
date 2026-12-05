// CG-UX-13.0.1 — build-time public boundary. Research snapshots remain unchanged.
import {canonicalizePlaces} from './catalog.mjs';
import {canonicalAlameinId} from './identity-crosswalk.mjs';
import {safeEntityPath} from './ui-components.mjs';
export const isRestricted=d=>['Not Public - Internal','Hold - Scope'].includes(d?.visitor_release_gate);
export function publicSnapshots(capital,details,published,alamein){
 const blocked=new Set(Object.entries(details.records).filter(([,d])=>isRestricted(d)).map(([id])=>id));
 const places=canonicalizePlaces(capital.places).filter(p=>!blocked.has(p.id));
 const ids=new Set(places.map(p=>p.id));
 if(published.places.some(p=>!ids.has(p.id)))throw Error('Approved record conflicts with public eligibility; review required');
 const publicDetails=Object.fromEntries(Object.entries(details.records).filter(([id])=>ids.has(id)));
 const alm=alamein.filter(p=>!blocked.has(canonicalAlameinId(p.id)));
 return {capital:{...capital,places},details:{...details,records:publicDetails},alamein:alm,blocked,excluded:capital.places.filter(p=>!ids.has(p.id))};
}
export function createRouteRegistry(capital,alamein,published){
 const rows=[],paths=new Set(),ids=new Set(),canonical=new Set(),approved=new Set(published.places.map(p=>p.id));
 const add=(id,canonicalId,path,city)=>{
  if(!safeEntityPath(path)||ids.has(id)||paths.has(path)||(canonicalId&&canonical.has(canonicalId)))throw Error('Invalid or duplicate public route identity '+id);
  ids.add(id);paths.add(path);if(canonicalId)canonical.add(canonicalId);
  rows.push({id,canonical_id:canonicalId,path,city,approved:city==='new-capital'&&approved.has(id)});
 };
 for(const p of capital.places){if(!/^NC-\d+$/.test(p.id))throw Error('Invalid Capital ID');add(p.id,p.id,'/places/'+p.slug+'.html','new-capital');}
 for(const p of alamein){if(!/^ALM-\d{3}$/.test(p.id))throw Error('Invalid Alamein ID');add(p.id,canonicalAlameinId(p.id),'/alamein/'+p.id+'.html','new-alamein');}
 return {schema_version:'1.0',routes:rows};
}
export function registeredPath(registry,id,mode='exploration'){
 if(!['exploration','production'].includes(mode))return '';
 const r=registry?.routes?.find(r=>r.id===id||r.canonical_id===id);
 return r&&(mode==='exploration'||r.approved)?safeEntityPath(r.path):'';
}
