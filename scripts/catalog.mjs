import { SEARCH_METADATA } from './search-metadata.mjs';
import { SERVICE_PATHWAYS } from './service-pathways.mjs';

// Exact phrase-to-pathway vocabulary, not a service availability assertion.
const INTENT_TERMS = {
 notary:['توثيق عقد','الشهر العقاري','notary','notarization'],
 attestation:['تصديقات الخارجية','تصديق مستندات','document attestation'],
 'e-signature':['التوقيع الإلكتروني','electronic signature','digital signature'],
 investors:['تأسيس شركة','خدمة المستثمرين','company formation','investor services'],
 citizens:['خدمة المواطنين','الشكاوى','citizen services'],
 banking:['الفروع المصرفية','bank branches']
};
function serviceIntentIds(query) {
 const ids=new Set();
 for(const group of SERVICE_PATHWAYS) if((INTENT_TERMS[group.id]||[]).some(t=>normalize(t)===query)) for(const id of group.placeIds) ids.add(id);
 return ids;
}
function searchAliases(place){return [...new Set([...(place.aliases||[]),...(SEARCH_METADATA[place.id]?.aliases||[])])];}
function exactIdentity(query,place){
 const canonical=CANONICAL_PLACE_IDS[query]||query;
 return place.id===canonical||place.canonical_id===canonical;
}
// Pure catalog logic. Does not know about the DOM, source credentials, or private records.
const ARABIC_MARKS = /[\u064B-\u065F\u0670\u0640]/g;

// D37: the source registry keeps both historic records for auditability, but
// they describe one fixed Nasser Social Bank mobile unit. Only the canonical
// place should be counted or displayed in the visitor catalogue.
export const CANONICAL_PLACE_IDS = Object.freeze({ 'NC-35': 'NC-202' });

// D28 follow-up: keep disputed records in the audit snapshot, not in the
// visitor directory until the actual in-scope district is independently fixed.
export const SCOPE_QUARANTINE_PLACE_IDS = Object.freeze(['NC-263']);

export function canonicalizePlaces(places) {
  const ids = new Set(places.map(place => place.id));
  const quarantined = new Set(SCOPE_QUARANTINE_PLACE_IDS);
  return places.filter(place => !ids.has(CANONICAL_PLACE_IDS[place.id]) && !quarantined.has(place.id));
}

export function resolveCanonicalPlace(places, slug) {
  const match = places.find(place => place.slug === slug);
  if (!match) return undefined;
  const canonicalId = CANONICAL_PLACE_IDS[match.id];
  return canonicalId ? places.find(place => place.id === canonicalId) || match : match;
}

export function normalize(value = '') {
  return String(value).toLocaleLowerCase('ar')
    .replace(ARABIC_MARKS, '')
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 0x06F0))
    .replace(/[\u200C-\u200F\u061C\u202A-\u202E]/g, '')
    .replace(/[،,؛;\u2013\u2014\u2010\u2011\-_\/\\]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const SOURCE_LABELS = {
  Published: 'معتمد للنشر',
  'Contact Verified': 'تم التحقق بالتواصل',
  'Source Confirmed': 'المصدر موثّق',
  Research: 'قيد البحث'
};

const VISIT_LABELS = {
  'Walk-in Confirmed': 'استقبال الجمهور موثّق',
  'By Appointment': 'الزيارة بموعد مسبق',
  Unknown: 'دخول الزوار غير مؤكد'
};

// Editorial status and visitor access are independent. Neither a primary
// source nor an approved profile proves that a visitor can enter a building.
export const sourceStatusLabel = place => SOURCE_LABELS[place?.verification] || 'حالة المصدر غير محددة';
export const visitStatusLabel = place => VISIT_LABELS[place?.public_access] || VISIT_LABELS.Unknown;

import {sectorLabel} from './sector-model.mjs';
const DIRECTORY_CITIES = new Set(['new-capital','new-alamein']);
const DIRECTORY_ZONES = new Set(['Government District','Financial District','Other','CBD','MU23','Downtown','Knowledge City','Diplomatic District','Arts & Culture City','Sports City','Green River / Central Parks','Academic City X01','Planned X Sectors','Planned P Sectors',...Array.from({length:8},(_,i)=>'R'+(i+1))]);
const validZone = v => DIRECTORY_ZONES.has(v) || /^ALM — [\p{L}\p{M}\p{N} /&().,\-]{1,100}$/u.test(v);
const DIRECTORY_KINDS = new Set(['Government', 'Authority', 'Bank', 'Company', 'Building', 'District','Service','Business Centre','School','University']);
const DIRECTORY_PURPOSES = new Set(['bank-branch','bank-atm','bank-hq','public-counter','admin-hq','facility']);
const DIRECTORY_SORTS = new Set(['relevance', 'name', 'recent']);
const DIRECTORY_VIEWS = new Set(['grid', 'list']);

// Restore a user's discovery context without accepting arbitrary redirect URLs.
// Query values are always serialized, never interpolated into HTML.
export function directoryReturnUrl({ target = 'directory.html', filters = {}, page = 1 } = {}) {
  const safeTarget = ['directory.html', 'approved.html', 'index.html'].includes(target) ? target : 'directory.html';
  const params = new URLSearchParams();
  const query = String(filters.q || '').trim().slice(0, 120);
  if (query) params.set('q', query);
  if (DIRECTORY_CITIES.has(filters.city)) params.set('city', filters.city);
  if (validZone(filters.zone)) params.set('zone', filters.zone);
  if (safeTarget!=='approved.html'&&sectorLabel(filters.sector)) params.set('sector',filters.sector);
  if (DIRECTORY_KINDS.has(filters.kind)) params.set('kind', filters.kind);
  if (DIRECTORY_PURPOSES.has(filters.purpose)) params.set('purpose', filters.purpose);
  if (DIRECTORY_SORTS.has(filters.sort) && filters.sort !== 'relevance') params.set('sort', filters.sort);
  if (DIRECTORY_VIEWS.has(filters.view) && filters.view !== 'grid') params.set('view', filters.view);
  if (safeTarget !== 'index.html' && Number.isSafeInteger(page) && page > 1 && page <= 10000) params.set('page', String(page));
  return safeTarget + (params.size ? '?' + params.toString() : '') + (safeTarget === 'index.html' ? '#places' : '#results');
}

export function safeDirectoryReturnUrl(raw, { exploration = false } = {}) {
  const fallback = exploration ? 'directory.html' : 'approved.html';
  if (typeof raw !== 'string' || raw.length > 500) return directoryReturnUrl({ target: fallback });
  const match = /^(directory\.html|approved\.html|index\.html)(?=[?#]|$)/.exec(raw);
  if (!match || (exploration ? match[1] === 'approved.html' : match[1] !== 'approved.html')) {
    return directoryReturnUrl({ target: fallback });
  }
  const params = new URL(raw, 'https://cityguide.invalid/').searchParams;
  const page = Number(params.get('page'));
  return directoryReturnUrl({
    target: match[1],
    filters: Object.fromEntries(['q', 'city', 'zone', 'kind', 'purpose', 'sort', 'view','sector'].map(field => [field, params.get(field) || ''])),
    page
  });
}

export function relaxationSuggestions(places, filters = {}) {
  const descriptions = { q: 'كلمة البحث', city: 'المدينة', zone: 'المنطقة', kind: 'نوع الجهة', purpose: 'صفة المكان', sector:'القطاع' };
  return Object.entries(descriptions)
    .filter(([field]) => String(filters[field] || '').trim())
    .map(([field, label]) => ({ field, label, count: filterPlaces(places, { ...filters, [field]: '' }).length }))
    .filter(suggestion => suggestion.count > 0)
    .sort((a, b) => a.count - b.count);
}

const sourceWeight = { Published: 4, 'Contact Verified': 3, 'Source Confirmed': 2, Research: 0 };
const kindWeight = { Government: 5, Bank: 4, Authority: 3, Company: 2, Building: 1, District: 0 };

function relevanceScore(place, query) {
  const source = (sourceWeight[place.verification] || 0) * 30;
  const category = (kindWeight[place.kind] || 0) * 3;
  const access = place.public_access === 'Walk-in Confirmed' ? 3 : place.public_access === 'By Appointment' ? 1 : 0;
  if (!query) return source + category + access;

  const nameAr = normalize(place.name_ar);
  const nameEn = normalize(place.name_en);
  const aliases = searchAliases(place).map(normalize);
  let match = 0;
  if ([nameAr, nameEn, ...aliases].includes(query)) match = 1000;
  else if ([nameAr, nameEn, ...aliases].some(value => value.startsWith(query))) match = 750;
  else if ([nameAr, nameEn, ...aliases].some(value => value.includes(query))) match = 500;
  else if (normalize(place.building_code) === query) match = 650;
  else if (normalize(place.building_code).includes(query)) match = 350;
  else if (normalize(place.service_type).includes(query)||normalize(place.sector_search).includes(query)) match = 200;
  else if (normalize(place.address).includes(query)) match = 100;
  // A strong name match outranks a weak address match even when the latter
  // happens to have a more mature source. These are relevance rules, not ratings.
  return match + source + category + access;
}

// Filter by conservative place identity only; unknown roles remain unclassified.
export function placePurpose(place) {
  const name = normalize([place.name_ar, place.name_en].join(' '));
  if (place.kind === 'Bank') {
    if (place.role === 'Administrative HQ') return 'bank-hq';
    if (/(^| )(atm|ماكينه|صراف الي|صراف)( |$)/.test(name)) return 'bank-atm';
    if (/(^| )(فرع|branch)( |$)/.test(name)) return 'bank-branch';
    return '';
  }
  if (place.role === 'Administrative HQ') return 'admin-hq';
  if (place.role === 'Public Service Point' && ['Authority','Government'].includes(place.kind)) return 'public-counter';
  if (place.role === 'Facility' || place.kind === 'Building') return 'facility';
  return '';
}

export function paginatePlaces(places, requestedPage = 1, pageSize = 12) {
  const size = Number.isSafeInteger(pageSize) && pageSize > 0 ? pageSize : 12;
  const pages = Math.max(1, Math.ceil(places.length / size));
  const requested = Number(requestedPage);
  const page = Number.isSafeInteger(requested) && requested > 0 ? Math.min(requested, pages) : 1;
  const start = (page - 1) * size;
  return {
    items: places.slice(start, start + size),
    page, pages, total: places.length,
    from: places.length ? start + 1 : 0,
    to: Math.min(start + size, places.length)
  };
}

const arabicCollator = new Intl.Collator('ar');

function queryMatcher(filters) {
  const query = normalize(filters.q || '');
  const tokens = query.split(' ').filter(Boolean);
  const identity = /^(nc|alm)\s+(\d+)$/.exec(query);
  const identityId = identity ? identity[1].toUpperCase()+'-'+identity[2] : '';
  const intentIds = serviceIntentIds(query);
  return place => {
    if (identityId) return exactIdentity(identityId,place);
    if (intentIds.has(place.id)) return true;
    if (!tokens.length) return true;
    const searchText = normalize([
      place.name_ar, place.name_en, place.address, place.building_code, place.zone, place.id, place.canonical_id,
      place.service_type, place.sector_search, ...searchAliases(place)
    ].join(' '));
    return tokens.every(token => searchText.includes(token));
  };
}
function matchingPlaces(places, filters = {}) {
  if (filters.city && !DIRECTORY_CITIES.has(filters.city)) return [];
  const matchesQuery=queryMatcher(filters);
  return places.filter(place => {
    if (filters.city && (place.city || 'new-capital') !== filters.city) return false;
    if (filters.zone && place.zone !== filters.zone) return false;
    if (filters.kind && place.kind !== filters.kind) return false;
    if (filters.sector && place.business_sector !== filters.sector) return false;
    if (filters.purpose && placePurpose(place) !== filters.purpose) return false;
    return matchesQuery(place);
  });
}

// Count all alternative facets in one pass, ignoring only the target facet.
export function allFacetCounts(places, filters = {}) {
  const fields=['zone','kind','purpose','sector'];
  const counts=Object.fromEntries(fields.map(field=>[field,{'':0}]));
  if(filters.city && !DIRECTORY_CITIES.has(filters.city))return counts;
  const matchesQuery=queryMatcher(filters);
  for(const place of places){
    if(filters.city && (place.city||'new-capital')!==filters.city)continue;
    const values={zone:place.zone,kind:place.kind,purpose:placePurpose(place),sector:place.business_sector};
    const mismatches=fields.filter(field=>filters[field] && values[field]!==filters[field]);
    if(mismatches.length>1||!matchesQuery(place))continue;
    for(const field of mismatches.length?mismatches:fields){
      const bucket=counts[field],key=values[field];
      bucket['']++;
      if(key)bucket[key]=(bucket[key]||0)+1;
    }
  }
  return counts;
}

export function filterPlaces(places, filters = {}) {
  const filtered = matchingPlaces(places, filters);
  const query = normalize(filters.q || '');
  // Compute each score once, not on every comparator invocation.
  const intentIds=serviceIntentIds(query);
  const scores = filters.sort === 'relevance' ? new Map(filtered.map(p => [p, relevanceScore(p, query)+(intentIds.has(p.id)?600:0)])) : null;
  if(filters.sort==='none')return filtered;
  return filtered.sort((a,b) => {
    if (scores) {
      const score = scores.get(b) - scores.get(a);
      if (score) return score;
    }
    if (filters.sort === 'recent') {
      const newest = String(b.last_checked||'').localeCompare(String(a.last_checked||''));
      if (newest) return newest;
    }
    return arabicCollator.compare(a.name_ar,b.name_ar);
  });
}

// Native autocomplete: source-derived names only, no invented listings or place routes.
// Applying the current zone/kind avoids proposing an item the selected filters hide.
export function searchSuggestions(places, filters = {}, limit = 8) {
  const query = normalize(filters.q || '');
  if (query.length < 2) return [];
  const scoped = matchingPlaces(places, { ...filters, q: '' });
  const matches = scoped.filter(place => {
    const name = normalize(place.name_ar);
    const english = normalize(place.name_en);
    const aliases = searchAliases(place).map(normalize);
    const service = normalize([place.service_type,place.sector_search].join(' '));
    return [name, english, service, ...aliases].some(text => text.includes(query));
  });
  const ranked = matches.map(place => {
    const names = [normalize(place.name_ar), normalize(place.name_en), ...searchAliases(place).map(normalize)];
    const score = names.some(text => text === query) ? 3
      : names.some(text => text.startsWith(query)) ? 2
      : names.some(text => text.includes(query)) ? 1 : 0;
    return { place, score };
  }).sort((a,b) => b.score - a.score || a.place.name_ar.localeCompare(b.place.name_ar,'ar'));
  const seen = new Set();
  const suggestions = [];
  for (const { place } of ranked) {
    const name = place.name_ar;
    if (!name || seen.has(normalize(name))) continue;
    seen.add(normalize(name));
    suggestions.push(name);
    if (suggestions.length >= Math.min(Math.max(1, limit), 12)) break;
  }
  return suggestions;
}

// Facets are calculated from the same catalogue as the results. The target
// field is intentionally ignored so users can see the available alternatives
// without losing their active query or other filters.
export function facetCounts(places, filters = {}, field) {
  if (!['zone', 'kind', 'purpose','sector'].includes(field)) throw new Error('Unsupported directory facet');
  const scoped = matchingPlaces(places, { ...filters, [field]: '' });
  const counts = { '': scoped.length };
  for (const place of scoped) {
    const key = field === 'purpose' ? placePurpose(place) : field==='sector'?place.business_sector:place[field];
    if (key) counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}
