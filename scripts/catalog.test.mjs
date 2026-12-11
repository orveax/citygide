import test from 'node:test';
import assert from 'node:assert/strict';
import { directoryReturnUrl, facetCounts, filterPlaces, normalize, paginatePlaces, placePurpose, relaxationSuggestions, safeDirectoryReturnUrl, searchSuggestions, sourceStatusLabel, visitStatusLabel } from './catalog.mjs';

const places = [
  { slug: 'a', name_ar: 'وزارة الاتصالات', name_en: 'Communications Ministry', address: 'الحي الحكومي', aliases: ['MCIT'], building_code: '10B', service_type: '', zone: 'Government District', kind: 'Government', last_checked: '2026-11-02' },
  { slug: 'b', name_ar: 'بنك القاهرة', name_en: 'Banque du Caire', address: 'حي المال والأعمال', aliases: [], building_code: '', service_type: 'مصرفية', zone: 'Financial District', kind: 'Bank', last_checked: '2026-11-06' }
];

test('Arabic normalization handles hamza, ta marbuta, and diacritics', () => {
  assert.equal(normalize('إدَارَة'), 'اداره');
});
test('Arabic and Latin aliases both find the same approved item', () => {
  assert.equal(filterPlaces(places, { q: 'وزاره الاتصالات' })[0].slug, 'a');
  assert.equal(filterPlaces(places, { q: 'MCIT' })[0].slug, 'a');
});
test('zone and kind compose without leaking unrelated cards', () => {
  assert.deepEqual(filterPlaces(places, { kind: 'Bank', zone: 'Government District' }), []);
  assert.equal(filterPlaces(places, { kind: 'Bank', zone: 'Financial District' })[0].slug, 'b');
});
test('facet counts ignore their own selection but respect query and other filters', () => {
  assert.deepEqual(facetCounts(places, { kind: 'Bank', zone: 'Government District' }, 'zone'), { '': 1, 'Financial District': 1 });
  assert.deepEqual(facetCounts(places, { kind: 'Bank', zone: 'Government District' }, 'kind'), { '': 1, Government: 1 });
  assert.deepEqual(facetCounts(places, { q: 'MCIT', kind: 'Bank' }, 'zone'), { '': 0 });
  assert.deepEqual(facetCounts(places, { q: 'MCIT', kind: 'Bank' }, 'kind'), { '': 1, Government: 1 });
  assert.deepEqual(places.map(p => p.slug), ['a', 'b'], 'faceting must not mutate the input catalogue');
  assert.throws(() => facetCounts(places, {}, 'verification'), /Unsupported directory facet/);
});
test('recent sorting uses checked date with stable Arabic fallback', () => {
  assert.deepEqual(filterPlaces(places, { sort: 'recent' }).map(p => p.slug), ['b', 'a']);
});
test('filtering does not change input order', () => {
  const original = places.map(p => p.slug);
  filterPlaces(places, { sort: 'recent' });
  assert.deepEqual(places.map(p => p.slug), original);
});

test('relevance puts exact names before weak address matches without claiming popularity', () => {
  const candidates = [
    { ...places[0], slug: 'address', name_ar: 'شركة الخدمات', address: 'بنك القاهرة حي المال والأعمال', verification: 'Published' },
    { ...places[1], slug: 'exact', verification: 'Research' }
  ];
  assert.deepEqual(filterPlaces(candidates, { q: 'بنك القاهرة', sort: 'relevance' }).map(p => p.slug), ['exact', 'address']);
});

test('relevance browsing prioritizes source maturity and government/banking categories', () => {
  const candidates = [
    { ...places[1], slug: 'research', verification: 'Research' },
    { ...places[0], slug: 'published', verification: 'Published' },
    { ...places[1], slug: 'sourced', verification: 'Source Confirmed' }
  ];
  assert.deepEqual(filterPlaces(candidates, { sort: 'relevance' }).map(p => p.slug), ['published', 'sourced', 'research']);
});

test('pagination clamps invalid pages and never loses or duplicates records', () => {
  const all = Array.from({ length: 25 }, (_, i) => ({ id: i + 1 }));
  assert.deepEqual(paginatePlaces(all, 1).items.map(p => p.id), Array.from({length: 12}, (_, i) => i + 1));
  assert.deepEqual(paginatePlaces(all, 2).items.map(p => p.id), Array.from({length: 12}, (_, i) => i + 13));
  assert.deepEqual(paginatePlaces(all, 99), { items: [{id: 25}], page: 3, pages: 3, total: 25, from: 25, to: 25 });
  assert.equal(paginatePlaces(all, 'invalid').page, 1);
  assert.deepEqual(paginatePlaces([]), { items: [], page: 1, pages: 1, total: 0, from: 0, to: 0 });
});

test('source approval and visitor admission are distinct labels', () => {
  const sourced = { verification: 'Source Confirmed', public_access: 'Unknown' };
  assert.equal(sourceStatusLabel(sourced), 'المصدر موثّق');
  assert.equal(visitStatusLabel(sourced), 'دخول الزوار غير مؤكد');
  assert.equal(sourceStatusLabel({ ...sourced, verification: 'Published' }), 'معتمد للنشر');
  assert.equal(visitStatusLabel({ ...sourced, public_access: 'By Appointment' }), 'الزيارة بموعد مسبق');
});

test('a directory detail link retains the exact safe search, filters, view and result page', () => {
  const back = directoryReturnUrl({
    target: 'directory.html',
    filters: { q: 'وزارة الاتصالات', zone: 'Government District', kind: 'Government', sort: 'recent', view: 'list' },
    page: 3
  });
  assert.equal(safeDirectoryReturnUrl(back, { exploration: true }), back);
  assert.match(back, /q=%D9%88%D8%B2%D8%A7%D8%B1%D8%A9/);
  assert.match(back, /zone=Government\+District/);
  assert.match(back, /kind=Government/);
  assert.match(back, /sort=recent/);
  assert.match(back, /view=list/);
  assert.match(back, /page=3#results$/);
  assert.equal(directoryReturnUrl({ target: 'index.html' }), 'index.html#places');
});

test('return links cannot redirect externally, inject arbitrary parameters or cross the editorial view', () => {
  const exploratoryFallback = 'directory.html#results';
  const approvedFallback = 'approved.html#results';
  for (const unsafe of ['https://evil.invalid/', '//evil.invalid/', '../directory.html', 'javascript:alert(1)', 'directory.html@evil.invalid/', 'directory.html?return=https://evil.invalid']) {
    const result = safeDirectoryReturnUrl(unsafe, { exploration: true });
    assert.equal(result, exploratoryFallback);
    assert.doesNotMatch(result, /evil|javascript|\.\./);
  }
  assert.equal(safeDirectoryReturnUrl('approved.html?q=test', { exploration: true }), exploratoryFallback);
  assert.equal(safeDirectoryReturnUrl('directory.html?q=test', { exploration: false }), approvedFallback);
  assert.equal(safeDirectoryReturnUrl('approved.html?kind=Bank&page=2', { exploration: false }), 'approved.html?kind=Bank&page=2#results');
  assert.equal(safeDirectoryReturnUrl('directory.html?kind=bogus&view=evil&page=-5&sort=invalid', { exploration: true }), exploratoryFallback);
});

test('zero-result recovery suggests relaxing only filters that produce genuine matches', () => {
  const filters = { kind: 'Bank', zone: 'Government District', q: '' };
  assert.deepEqual(relaxationSuggestions(places, filters), [
    { field: 'zone', label: 'المنطقة', count: 1 },
    { field: 'kind', label: 'نوع الجهة', count: 1 }
  ]);
  assert.deepEqual(relaxationSuggestions(places, { q: 'غير موجود', zone: 'Government District', kind: 'Bank' }), []);
  assert.deepEqual(relaxationSuggestions(places, {}), []);
});


test('CG-MUX-02 finds mixed punctuation and Arabic/Persian digits without changing source identifiers', () => {
  assert.equal(normalize('A3-٢٣ / برج، LC'), 'a3 23 برج lc');
  assert.equal(normalize('فرع ۱۲'), 'فرع 12');
  assert.equal(normalize('إدارة؛ المستثمرين'), 'اداره المستثمرين');
});
test('CG-MUX-02 offers only real entity names in the current scoped catalogue', () => {
  const found = searchSuggestions(places, { q: 'MCIT' });
  assert.deepEqual(found, ['وزارة الاتصالات']);
  assert.deepEqual(searchSuggestions(places, { q: 'مصرفية' }), ['بنك القاهرة']);
  assert.deepEqual(searchSuggestions(places, { q: 'ال', zone: 'Financial District' }), ['بنك القاهرة']);
  assert.deepEqual(searchSuggestions(places, { q: 'MCIT', kind: 'Bank' }), []);
  assert.deepEqual(searchSuggestions(places, { q: 'x' }), [], 'one character is not enough for suggestions');
});
test('CG-MUX-02 suggestions cannot fabricate places or infer visitor permission', () => {
  const proposed = searchSuggestions(places, { q: 'وزارة' });
  assert.ok(proposed.every(s => places.some(p => p.name_ar === s)));
  assert.ok(proposed.every(s => !s.includes('مفتوح') && !s.includes('مدخل')));
  assert.deepEqual(searchSuggestions([], { q: 'الوزارة' }), []);
});

test('CG-MUX-03 visitor intent never mislabels a bank HQ as a branch or mobile mixed unit as ATM', () => {
  const bank = { ...places[1], role:'Administrative HQ', name_ar:'البنك المركزي — فرع الحي', kind:'Bank' };
  const atm = { ...places[1], name_ar:'ماكينة ATM بنك مصر', role:'Public Service Point' };
  const branch = { ...places[1], name_ar:'بنك مصر — فرع العاصمة', role:'Public Service Point' };
  const mobile = { ...places[1], name_ar:'بنك ناصر — وحدة متنقلة أمام التضامن', role:'Public Service Point' };
  assert.equal(placePurpose(bank),'bank-hq');
  assert.equal(placePurpose(atm),'bank-atm');
  assert.equal(placePurpose(branch),'bank-branch');
  assert.equal(placePurpose(mobile),'');
  assert.deepEqual(filterPlaces([bank,atm,branch,mobile],{purpose:'bank-atm'}),[atm]);
});
test('CG-MUX-03 public-counter and building are scoped by explicit role', () => {
  const counter = { ...places[0],role:'Public Service Point',kind:'Authority' };
  const hq = { ...places[0],role:'Administrative HQ' };
  const building = { ...places[0],kind:'Building',role:'Facility' };
  assert.equal(placePurpose(counter),'public-counter');
  assert.equal(placePurpose(hq),'admin-hq');
  assert.equal(placePurpose(building),'facility');
  assert.deepEqual(facetCounts([counter,hq,building],{},'purpose'),{'':3,'public-counter':1,'admin-hq':1,facility:1});
});
test('CG-MUX-03 the safe search URL preserves visitor-intent filter', () => {
  const url=directoryReturnUrl({filters:{purpose:'bank-atm',zone:'Government District'}});
  assert.match(url, /purpose=bank-atm/);
  assert.equal(safeDirectoryReturnUrl(url,{exploration:true}),url);
  assert.equal(directoryReturnUrl({filters:{purpose:'unknown'}}),'directory.html#results');
});


test('CG-MUX-09 explicit city scope does not leak research-only New Alamein records', () => {
  assert.equal(filterPlaces(places,{city:'new-capital'}).length,2);
  assert.deepEqual(filterPlaces(places,{city:'new-alamein'}),[]);
  assert.deepEqual(filterPlaces(places,{city:'unknown-city'}),[]);
  assert.equal(filterPlaces(places,{city:'new-capital',zone:'Government District'}).length,1);
});
test('CG-MUX-09 safe deep links preserve city and district without unapproved city URLs',()=>{
  const url=directoryReturnUrl({filters:{city:'new-capital',zone:'Financial District',kind:'Bank',q:'القاهرة'},page:2});
  assert.match(url,/city=new-capital/);
  assert.match(url,/zone=Financial\+District/);
  assert.equal(safeDirectoryReturnUrl(url,{exploration:true}),url);
  assert.equal(directoryReturnUrl({filters:{city:'new-alamein'}}),'directory.html?city=new-alamein#results');
  assert.equal(safeDirectoryReturnUrl('directory.html?city=new-alamein&zone=Government+District',{exploration:true}),'directory.html?city=new-alamein&zone=Government+District#results');
});

test('multi-city scope isolates explicit city and defaults legacy capital rows',()=>{const alm={...places[0],id:'ALM-001',city:'new-alamein',zone:'ALM — Heritage City'};assert.deepEqual(filterPlaces([...places,alm],{city:'new-alamein'}),[alm]);assert.equal(filterPlaces([...places,alm],{city:'new-capital'}).length,places.length);assert.match(directoryReturnUrl({filters:{city:'new-alamein',zone:alm.zone}}),/city=new-alamein/);});

import {allFacetCounts as combinedFacetCounts,facetCounts as independentFacetCounts} from './catalog.mjs';
test('combined facets exactly match independent counts across query and filter combinations',()=>{
 const rows=[{id:'NC-1',name_ar:'شركة',name_en:'Alpha',kind:'Company',zone:'CBD',city:'new-capital',business_sector:'ict',role:'Administrative HQ'},{id:'NC-2',name_ar:'بنك',name_en:'Beta branch',kind:'Bank',zone:'CBD',city:'new-capital'},{id:'ALM-1',name_ar:'وزارة',name_en:'Alpha ministry',kind:'Government',zone:'Other',city:'new-alamein',role:'Public Service Point'}];
 for(const q of ['','Alpha','NC-1','شركة','not found'])for(const city of ['','new-capital','new-alamein','invalid'])for(const kind of ['','Bank','Company'])for(const zone of ['','CBD','Other'])for(const purpose of ['','admin-hq','bank-branch'])for(const sector of ['','ict']){
 const filters={q,city,kind,zone,purpose,sector};const actual=combinedFacetCounts(rows,filters);for(const field of ['zone','kind','purpose','sector'])assert.deepEqual(actual[field],independentFacetCounts(rows,filters,field));
 }
});
