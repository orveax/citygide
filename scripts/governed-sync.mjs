import {createHash} from 'node:crypto';
import {PUBLIC_KEYS,validateDataset} from './validate.mjs';
import {publicIdForCanonical,ALAMEIN_LEGACY_ONLY} from './identity-crosswalk.mjs';

const GATES=new Set(['Info Only - No Directions','Hold - Navigation','Hold - Operations','Hold - Scope','Not Public - Internal','Ready for Human Signoff','Human Approved']);
const CITY=new Set(['New Administrative Capital','New Alamein']);
const ALM_KEYS=new Set(['id','name','category','area','address','source_url','source_owner','checked','evidence','limitations','state','access']);
const pick=(row,keys)=>Object.fromEntries(Object.entries(row).filter(([k])=>keys.has(k)));
const stable=v=>Array.isArray(v)?v.map(stable):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])])):v;
export const fingerprint=v=>createHash('sha256').update(JSON.stringify(stable(v))).digest('hex');
const sorted=a=>[...a].sort((x,y)=>x.id.localeCompare(y.id,'en',{numeric:true}));
export function validateMaster(rows){
 if(!Array.isArray(rows)||!rows.length)throw Error('Empty or invalid master');
 const index=new Map(),publicIds=new Set();
 for(const r of rows){
  if(!/^NC-[1-9][0-9]*$/.test(r.id)||index.has(r.id))throw Error('Invalid or duplicate canonical ID');
  if(!CITY.has(r.city)||!GATES.has(r.gate)||!Array.isArray(r.parents))throw Error('Invalid master contract '+r.id);
  const id=publicIdForCanonical(r.id,r.city);
  if(!id||publicIds.has(id))throw Error('Unmapped or duplicate public identity '+r.id);
  index.set(r.id,r);publicIds.add(id);
 }
 for(const r of rows)for(const id of r.parents){
  const p=index.get(id);
  if(!p||p.city!==r.city||id===r.id)throw Error('Invalid parent relation '+r.id);
 }
 const visited=new Set(),active=new Set();
 function visit(id){if(active.has(id))throw Error('Relationship cycle '+id);if(visited.has(id))return;active.add(id);for(const p of index.get(id).parents)visit(p);active.delete(id);visited.add(id);}
 for(const id of index.keys())visit(id);
 return index;
}
export function changes(before,after){
 const map=items=>new Map(items.map(r=>[r.id,fingerprint(r)]));
 const a=map(before),b=map(after),order=x=>x.sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
 return {added:order([...b.keys()].filter(id=>!a.has(id))),removed:order([...a.keys()].filter(id=>!b.has(id))),updated:order([...b.keys()].filter(id=>a.has(id)&&a.get(id)!==b.get(id)))};
}
// Reconcile existing snapshots only: new master rows require reviewed public mapping.
// Never infer visitor access, service availability, contact information or approval.
export function planSynchronization({master,capital,alamein,approved}){
 const index=validateMaster(master);
 if(!Array.isArray(capital)||!Array.isArray(alamein)||!Array.isArray(approved))throw Error('Invalid snapshots');
 const byPublic=new Map([...index.values()].map(r=>[publicIdForCanonical(r.id,r.city),r]));
 const approvedIds=new Set(approved.map(r=>r.id));
 const withheld=[],unmapped=[],legacy=[],review=[],seen=new Set();
 function project(records,city,keys){
  const out=[];
  for(const p of records){
   if(typeof p.id!=='string'||seen.has(p.id))throw Error('Duplicate or invalid snapshot identity');
   seen.add(p.id);
   const r=byPublic.get(p.id);
   if(!r){
    if(city==='New Alamein'&&Object.hasOwn(ALAMEIN_LEGACY_ONLY,p.id))legacy.push(p.id);else unmapped.push(p.id);
    // Unknown identities are never silently promoted to a new public export.
    continue;
   }
   if(r.city!==city)throw Error('Snapshot city mismatch '+p.id);
   if(r.gate==='Not Public - Internal'||r.gate==='Hold - Scope'||r.audit==='Conflict hold'){
    if(approvedIds.has(p.id))throw Error('Approved record conflicts with current master gate '+p.id);
    withheld.push(p.id);continue;
   }
   const record=pick(p,keys);
   // Existing approved bytes are content-locked; preserve the separate approval contract.
   if(approvedIds.has(p.id)){
    const original=approved.find(a=>a.id===p.id);
    if(fingerprint(original)!==fingerprint(record))throw Error('Approved snapshot drift '+p.id);
   }else if(city==='New Administrative Capital'){
    Object.assign(record,{public_access:'Unknown',service_availability:'Unknown',visitor_hours:'',office_hours:'',phone:'',email:'',directions_url:'',verified_entrance:false});
    if(['Entrance Confirmed','Pin Verified'].includes(record.address_precision))record.address_precision='Building Confirmed';
    if(record.verification==='Published')throw Error('Unapproved Published record '+p.id);
   }else Object.assign(record,{access:'Unknown'});
   out.push(record);
  }
  return sorted(out);
 }
 const nextCapital=project(capital,'New Administrative Capital',PUBLIC_KEYS);
 const nextAlamein=project(alamein,'New Alamein',ALM_KEYS);
 const errors=validateDataset({schema_version:'0.1',places:nextCapital},'exploration');
 if(errors.length)throw Error(errors.join('\n'));
 for(const p of nextAlamein)if(!p.name||!/^https:\/\/[^\s]+$/.test(p.source_url||''))throw Error('Invalid Alamein record '+p.id);
 for(const r of master)if(!seen.has(publicIdForCanonical(r.id,r.city)))review.push(r.id);
 for(const p of approved)if(!nextCapital.some(r=>r.id===p.id))throw Error('Approved record missing '+p.id);
 const kept=new Set([...nextCapital,...nextAlamein].map(p=>p.id));
 const relations=[];
 for(const r of master){
  const child=publicIdForCanonical(r.id,r.city);
  if(!kept.has(child)||r.gate!=='Info Only - No Directions'||!r.relationEvidence)continue;
  for(const id of r.parents){const p=index.get(id),parent=publicIdForCanonical(id,p.city);
   if(p.kind==='Building'&&p.gate==='Info Only - No Directions'&&kept.has(parent)&&r.kind!=='Building'&&r.kind!=='District')relations.push({child,parent});
  }
 }
 relations.sort((a,b)=>(a.child+'|'+a.parent).localeCompare(b.child+'|'+b.parent));
 const candidate={capital:nextCapital,alamein:nextAlamein,relations};
 return {candidate,manifest:{schema_version:'1.0',mode:'dry-run',fingerprint:fingerprint(candidate),counts:{master:master.length,capital:nextCapital.length,alamein:nextAlamein.length,relations:relations.length},changes:{capital:changes(capital,nextCapital),alamein:changes(alamein,nextAlamein)},withheld:withheld.sort(),unmapped:unmapped.sort(),legacy:legacy.sort(),review:review.sort()}};
}
