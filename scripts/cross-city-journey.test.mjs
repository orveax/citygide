import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {adaptAlameinPlaces,ALAMEIN_SEARCH} from './alamein-search.mjs';
import {filterPlaces,canonicalizePlaces,directoryReturnUrl,safeDirectoryReturnUrl,placePurpose,searchSuggestions} from './catalog.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../data/'+p,import.meta.url),'utf8'));
const capital=read('exploration.json').places;
const alm=adaptAlameinPlaces([...read('alamein-01.json'),...read('alamein-02.json')]);
const all=canonicalizePlaces([...capital,...alm]);
test('all mapped Alamein identities have bilingual search metadata and no visitor promotion',()=>{
 assert.equal(Object.keys(ALAMEIN_SEARCH).length,51);
 assert.equal(alm.length,65);
 assert.equal(alm.filter(p=>p.canonical_id&&p.name_en).length,51);
 assert.ok(alm.every(p=>p.verification==='Research'&&p.public_access==='Unknown'&&!p.directions_url&&!p.verified_entrance));
});
test('cross city searches, classification and canonical ID resolve real rows',()=>{
 assert.ok(filterPlaces(all,{city:'new-alamein',q:'Alamein International University'}).some(p=>p.id==='ALM-005'));
 assert.ok(searchSuggestions(all,{city:'new-alamein',q:'NUCA'}).some(n=>n.includes('البوليفار')));
 assert.deepEqual(filterPlaces(all,{city:'new-alamein',q:'NC-358'}).map(p=>p.id),['ALM-001']);
 assert.equal(alm.find(p=>p.id==='ALM-014').kind,'District');
 assert.equal(alm.find(p=>p.id==='ALM-009').kind,'Bank');
 assert.equal(placePurpose(alm.find(p=>p.id==='ALM-009')),'bank-atm');
 assert.equal(alm.find(p=>p.id==='ALM-011').kind,'Authority');
 assert.equal(filterPlaces(all,{city:'new-alamein'}).length,65);
 assert.ok(filterPlaces(all,{city:'new-capital'}).every(p=>p.id.startsWith('NC-')));
});
test('every actual Alamein zone survives safe detail return links',()=>{
 for(const zone of new Set(alm.map(p=>p.zone))){
  const url=directoryReturnUrl({filters:{city:'new-alamein',zone},page:2});
  assert.equal(new URL(url,'https://citygide.invalid').searchParams.get('zone'),zone);
  assert.equal(safeDirectoryReturnUrl(url,{exploration:true}),url);
 }
});
