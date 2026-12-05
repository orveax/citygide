import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ALAMEIN_LEGACY,ALAMEIN_DIRECT,ALAMEIN_LEGACY_ONLY,publicIdForCanonical,canonicalAlameinId} from './identity-crosswalk.mjs';
import {releasedInstitutionalServices} from './service-pathways.mjs';
const alm=['alamein-01.json','alamein-02.json'].flatMap(p=>JSON.parse(readFileSync(new URL('../data/'+p,import.meta.url),'utf8')));
test('crosswalk resolves 51 Alamein identities without collisions and preserves public routes',()=>{
 const ids=[...Object.keys(ALAMEIN_LEGACY),...ALAMEIN_DIRECT];
 assert.equal(ids.length,51);
 const mapped=ids.map(id=>publicIdForCanonical(id,'New Alamein'));
 assert.equal(new Set(mapped).size,51);
 for(const id of ids){const pub=publicIdForCanonical(id,'New Alamein');assert.ok(alm.some(p=>p.id===pub));assert.equal(canonicalAlameinId(pub),id);}
 assert.equal(publicIdForCanonical('NC-358','New Alamein'),'ALM-001');
 assert.equal(canonicalAlameinId('ALM-001'),'NC-358');
 assert.equal(publicIdForCanonical('NC-74','New Administrative Capital'),'NC-74');
 assert.equal(publicIdForCanonical('NC-74','Other'),null);
});
test('service release is fail closed',()=>{
 const source_url='https://example.org/service';
 const states=['Research only','Review for info only','Human approved','',undefined];
 assert.deepEqual(releasedInstitutionalServices(states.map((release_scope,i)=>({id:String(i),source_url,release_scope}))).map(r=>r.id),['2']);
 assert.equal(releasedInstitutionalServices([{id:'x',release_scope:'Human approved',source_url:'javascript:bad'}]).length,0);
});

test('all remaining legacy routes are classified, not falsely mapped',()=>{const remaining=alm.filter(p=>!canonicalAlameinId(p.id)).map(p=>p.id).sort();assert.deepEqual(remaining,Object.keys(ALAMEIN_LEGACY_ONLY).sort());assert.equal(remaining.length,14);});
