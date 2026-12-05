import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {filterPlaces,canonicalizePlaces,searchSuggestions} from './catalog.mjs';
import {adaptAlameinPlaces} from './alamein-search.mjs';
import {SERVICE_PATHWAYS} from './service-pathways.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../data/'+p,import.meta.url),'utf8'));
const all=canonicalizePlaces([...read('exploration.json').places,...adaptAlameinPlaces([...read('alamein-01.json'),...read('alamein-02.json')])]);
const ids=(q,city='')=>filterPlaces(all,{q,city,sort:'relevance'}).map(p=>p.id);
test('exact identity excludes longer IDs and honors canonical aliases and city scope',()=>{
 assert.deepEqual(ids('NC-100'),['NC-100']);
 assert.deepEqual(ids('NC-35'),['NC-202']);
 assert.deepEqual(ids('ALM-001'),['ALM-001']);
 assert.deepEqual(ids('NC-358','new-alamein'),['ALM-001']);
 assert.deepEqual(ids('ALM-001','new-capital'),[]);
 assert.deepEqual(ids('NC-263'),[]);
});
test('source-derived aliases are searchable in Arabic and English',()=>{
 assert.ok(ids('MPED','new-capital').includes('NC-2'));
 assert.ok(ids('إنزيو','new-capital').includes('NC-12'));
 assert.ok(ids('AIU','new-alamein').includes('ALM-005'));
 assert.ok(searchSuggestions(all,{q:'MPED',city:'new-capital'}).length);
});
test('curated service intent returns source-linked existing identities without mutating visitor permissions',()=>{
 const before=JSON.stringify(all);
 for(const [q,group] of [['تأسيس شركة','investors'],['توثيق عقد','notary'],['electronic signature','e-signature']]){
  const wanted=SERVICE_PATHWAYS.find(g=>g.id===group).placeIds;
  const hits=ids(q,'new-capital');
  assert.ok(wanted.filter(id=>all.some(p=>p.id===id)).every(id=>hits.includes(id)));
  assert.ok(wanted.includes(hits[0]));
  assert.ok(filterPlaces(all,{q,city:'new-alamein'}).every(p=>p.city==='new-alamein'));
 }
 assert.equal(JSON.stringify(all),before);
});
test('exact name outranks address-only match',()=>{
 const p=[{id:'NC-9990',name_ar:'جهة ألف',name_en:'Example Institution',kind:'Company',verification:'Research'},{id:'NC-9991',name_ar:'جهة باء',address:'Example Institution',kind:'Government',verification:'Published'}];
 assert.equal(filterPlaces(p,{q:'Example Institution',sort:'relevance'})[0].id,'NC-9990');
});
