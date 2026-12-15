import { readFileSync, mkdirSync, cpSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { sectorProjection } from './sector-model.mjs';
import { publicSnapshots, createRouteRegistry } from './publication-boundary.mjs';
import { SEARCH_METADATA } from './search-metadata.mjs';
import { SERVICE_PATHWAYS, releasedInstitutionalServices } from './service-pathways.mjs';
import { fileURLToPath } from 'node:url';
import { validateDataset } from './validate.mjs';
import { validatePublishedAgainstApprovals } from './notion-publisher.mjs';
import { auditBuiltUx } from './ux-audit.mjs';
import { applySharedShell } from './shared-shell.mjs';
import { buildDetailRoutes } from './static-detail-routes.mjs';
import { auditPublication } from './publish-qa.mjs';
import { launchReadiness } from './launch-readiness.mjs';
import { assessSEO } from './seo-release.mjs';
import { BUILDING_RELATIONSHIPS } from './building-relations.mjs';
import { createSearchPlan, applySearchPlan } from './search-launch.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
// Execute pure business-rule, Maps, relationship and UX-contract regressions
// on every Cloudflare production build. Do not include build.test.mjs here:
// that suite invokes build.mjs itself, which would recurse.
execFileSync(process.execPath, ['--test', '--test-concurrency=1',
  'scripts/search-intelligence.test.mjs', 'scripts/cross-city-journey.test.mjs', 'scripts/identity-crosswalk.test.mjs', 'scripts/catalog.test.mjs', 'scripts/maps.test.mjs',
  'scripts/service-pathways.test.mjs', 'scripts/building-relations.test.mjs',
  'scripts/measurement.test.mjs', 'scripts/ux-audit.test.mjs',
  'scripts/static-detail-routes.test.mjs', 'scripts/seo-release.test.mjs',
  'scripts/search-launch.test.mjs', 'scripts/ui-components.test.mjs', 'scripts/experience-adapters.test.mjs', 'scripts/responsive-experiences.test.mjs', 'scripts/publication-boundary.test.mjs', 'scripts/shared-shell.test.mjs', 'scripts/unified-search.test.mjs', 'scripts/directory-integration.test.mjs', 'scripts/institutional-profile.test.mjs', 'scripts/building-context.test.mjs', 'scripts/geography-model.test.mjs', 'scripts/service-model.test.mjs', 'scripts/sector-model.test.mjs'
], { cwd: root, stdio: 'inherit' });
const dataset = JSON.parse(readFileSync(join(root, 'data/published.json'), 'utf8'));
const sourceExploration = JSON.parse(readFileSync(join(root, 'data/exploration.json'), 'utf8'));
const approvalManifest = JSON.parse(readFileSync(join(root, 'data/publication-approvals.json'), 'utf8'));
const failures = [...validateDataset(dataset, 'production'), ...validatePublishedAgainstApprovals(dataset, approvalManifest), ...validateDataset(sourceExploration, 'exploration')];
if (dataset.mode !== 'production') failures.push('mode must be production');
if (sourceExploration.mode !== 'exploration') failures.push('exploration must have its own mode');
if (sourceExploration.places.length < dataset.places.length) failures.push('exploration cannot omit approved public records');
for (const record of dataset.places) {
  const candidate = sourceExploration.places.find(p => p.id === record.id);
  if (!candidate || JSON.stringify(candidate) !== JSON.stringify(record)) failures.push(`exploration changed approved record ${record.id}`);
}
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}

const sourceAlamein = ['alamein-01.json','alamein-02.json'].flatMap(name => JSON.parse(readFileSync(join(root,'data',name),'utf8')));
const sourceDetails = JSON.parse(readFileSync(join(root,'data/place-details.json'),'utf8'));
if (sourceDetails.schema_version !== '0.1' || !sourceDetails.records || Array.isArray(sourceDetails.records)) throw Error('Invalid place details schema');
const allowedDetails = new Set(['entity_subtype','floor_suite','unit_code','neighborhood','po_box','postal_code','contact_attribution','operational_status','audit_state','visitor_release_gate','evidence_scope','hotline_hours','entity_code','tenant_evidence_class','next_review','map_evidence_class','source_license','verification_method','relation_evidence']);
for(const [id, details] of Object.entries(sourceDetails.records)){
 if(!sourceExploration.places.some(p=>p.id===id)) throw Error('Orphan research detail '+id);
 if(Object.keys(details).some(key=>!allowedDetails.has(key))) throw Error('Unsafe research detail '+id);
 if(Object.values(details).some(v=>typeof v!=='string'||v.length>5000)) throw Error('Invalid research detail '+id);
}
const sourceReport=launchReadiness(sourceExploration,sourceDetails,sourceAlamein);
if(sourceReport.validation.missing_source_ids.length || sourceReport.validation.unsafe_direction_ids.length || sourceReport.validation.orphan_detail_ids.length || sourceReport.sync.missing_detail_rows.length) {
 console.error('CG-PUBLISH-03 data integrity gate failed',sourceReport.validation,sourceReport.sync.missing_detail_rows);
 process.exit(1);
}

const boundary=publicSnapshots(sourceExploration,sourceDetails,dataset,sourceAlamein);
const exploration=boundary.capital,evidenceDetails=boundary.details,alameinRecords=boundary.alamein;
const registry=createRouteRegistry(exploration,alameinRecords,dataset);
const publicIds=new Set(exploration.places.map(p=>p.id));
const publicAlmIds=new Set(alameinRecords.map(p=>p.id));
const publicRelations=BUILDING_RELATIONSHIPS.filter(g=>publicIds.has(g.buildingId)&&g.placeIds.every(id=>publicIds.has(id)));

const dist = join(root, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, 'data'), { recursive: true });
mkdirSync(join(dist, 'scripts'), { recursive: true });
mkdirSync(join(dist, 'assets'), { recursive: true });
mkdirSync(join(dist, 'assets', 'brand'), { recursive: true });
for (const folder of ['icons','patterns']) cpSync(join(root,'assets','brand',folder),join(dist,'assets','brand',folder),{recursive:true});
for (const name of ['nac-skyline-primary.svg','alamein-skyline-primary.svg','dual-city-panorama-primary.svg']) cpSync(join(root,'assets','brand',name),join(dist,'assets','brand',name));
cpSync(join(root, 'assets', 'brand', 'city-guide-v5.2-primary.svg'), join(dist, 'assets', 'brand', 'city-guide-v5.2-primary.svg'));
mkdirSync(join(dist, 'styles'), { recursive: true });
cpSync(join(root, 'styles/components.css'), join(dist, 'styles/components.css'));
cpSync(join(root, 'scripts/ui-components.mjs'), join(dist, 'scripts/ui-components.mjs'));
cpSync(join(root, 'scripts/experience-adapters.mjs'), join(dist, 'scripts/experience-adapters.mjs'));
cpSync(join(root, 'scripts/responsive-experiences.mjs'), join(dist, 'scripts/responsive-experiences.mjs'));
for (const name of ['place.html', 'alamein.html', 'directory.html', 'services.html', 'buildings.html', 'districts.html', 'sectors.html', 'about.html', 'contact.html', 'terms.html', 'privacy.html', 'styles.css', '404.html']) cpSync(join(root, name), join(dist, name));
const homeMetrics={TOTAL:registry.routes.length,CAPITAL:registry.routes.filter(r=>r.city==='new-capital').length,ALAMEIN:registry.routes.filter(r=>r.city==='new-alamein').length,APPROVED:registry.routes.filter(r=>r.approved).length};
const homepage=readFileSync(join(root,'index.html'),'utf8').replace(/@@(TOTAL|CAPITAL|ALAMEIN|APPROVED)@@/g,(_,key)=>String(homeMetrics[key]));
writeFileSync(join(dist,'index.html'),homepage);
cpSync(join(root,'styles/homepage.css'),join(dist,'styles/homepage.css'));
// Founder-authorized exploration is now the default visitor journey on both
// home and directory. Formal publication approval remains a distinct dataset.
const directoryHtml = readFileSync(join(root, 'directory.html'), 'utf8');
writeFileSync(join(dist, 'explore.html'), directoryHtml);
const approvedHtml = directoryHtml
  .replace(' data-catalog="exploration"', '')
  .replace('دليل استكشافي — حالة التحقق موضحة لكل جهة', 'سجلات تم اعتماد نشرها بعد المراجعة')
  .replace('كل سجلات الدليل متاحة للبحث، بما فيها الجهات قيد البحث. كل بطاقة بتوضح درجة التحقق، ومفيش عنوان غير مؤكد بنقدمه كوجهة زيارة.', 'تعرض هذه الصفحة السجلات المعتمدة للنشر فقط. لعرض جميع الجهات قيد البحث، افتح الدليل الموسع.')
  .replace('href="approved.html">عرض السجلات المعتمدة فقط', 'href="directory.html">عرض جميع سجلات الدليل')
  .replace('EXPLORE ALL LISTINGS', 'APPROVED LISTINGS')
  .replace('نتيجة مع حالة التحقق', 'سجل معتمد للنشر');
writeFileSync(join(dist, 'approved.html'), approvedHtml);
let exploreDetail = readFileSync(join(root, 'place.html'), 'utf8');
exploreDetail = exploreDetail.replace('<body data-page="detail">', '<body data-catalog="exploration" data-page="detail">')
  .replace('المعلومات المعروضة من سجلات معتمدة فقط', 'نسخة استكشافية — تحقق من حالة كل سجل قبل الزيارة')
  .replace('✓ بيانات منشورة بعد مراجعة', '⚠ حالة التحقق تظهر عند تحميل السجل');
writeFileSync(join(dist, 'explore-place.html'), exploreDetail);
cpSync(join(root, 'scripts/app.mjs'), join(dist, 'scripts/app.mjs'));
cpSync(join(root, 'scripts/homepage.mjs'), join(dist, 'scripts/homepage.mjs'));
cpSync(join(root, 'scripts/alamein.mjs'), join(dist, 'scripts/alamein.mjs'));
for(const name of ['alamein-01.json','alamein-02.json']){
 const rows=JSON.parse(readFileSync(join(root,'data',name),'utf8')).filter(p=>publicAlmIds.has(p.id));
 writeFileSync(join(dist,'data',name),JSON.stringify(rows));
}
writeFileSync(join(dist,'data','place-details.json'),JSON.stringify(evidenceDetails));
const institutional=JSON.parse(readFileSync(join(root,'data','institutional-services.json'),'utf8'));
writeFileSync(join(dist,'data','institutional-services.json'),JSON.stringify({...institutional,services:releasedInstitutionalServices(institutional.services)}));
writeFileSync(join(dist,'data','canonical-routes.json'),JSON.stringify(registry));
const sectorRows=JSON.parse(readFileSync(join(root,'data','sector-profiles.json'),'utf8'));
const sectorPublic=sectorProjection(sectorRows.records,registry);
writeFileSync(join(dist,'data','sector-profiles.json'),JSON.stringify({records:sectorPublic}));
for(const name of ['sector-model.mjs','sectors-page.mjs'])cpSync(join(root,'scripts',name),join(dist,'scripts',name));
cpSync(join(root,'scripts/publication-boundary.mjs'),join(dist,'scripts/publication-boundary.mjs'));
cpSync(join(root, 'scripts/catalog.mjs'), join(dist, 'scripts/catalog.mjs'));
cpSync(join(root, 'scripts/maps.mjs'), join(dist, 'scripts/maps.mjs'));
for (const name of ['search-metadata.mjs','identity-crosswalk.mjs','alamein-search.mjs','service-pathways.mjs','services-page.mjs','service-model.mjs','building-relations.mjs','buildings-page.mjs','city-districts.mjs','geography-model.mjs','measurement.mjs']) cpSync(join(root, 'scripts', name), join(dist, 'scripts', name));
for (const name of ['city-skyline.svg', 'financial-architecture.svg', 'civic-architecture.svg', 'city-skyline.webp', 'financial-illustration.webp', 'civic-illustration.webp']) {
  cpSync(join(root, 'assets', name), join(dist, 'assets', name));
}
// Strip held aliases and relationship context from shipped modules; preserve source modules.
writeFileSync(join(dist,'scripts','search-metadata.mjs'),'export const SEARCH_METADATA = Object.freeze('+JSON.stringify(Object.fromEntries(Object.entries(SEARCH_METADATA).filter(([id])=>publicIds.has(id))))+');\n');
const relSource=readFileSync(join(root,'scripts','building-relations.mjs'),'utf8');
const relEnd=relSource.indexOf('export const BUILDING_STATUS_LABELS');
if(relEnd<0)throw Error('Relationship module contract changed');
writeFileSync(join(dist,'scripts','building-relations.mjs'),'export const BUILDING_RELATIONSHIPS = Object.freeze('+JSON.stringify(publicRelations)+');\n'+relSource.slice(relEnd));
const serviceSource=readFileSync(join(root,'scripts','service-pathways.mjs'),'utf8');
const serviceEnd=serviceSource.indexOf('export function serviceEntries');
if(serviceEnd<0)throw Error('Service module contract changed');
writeFileSync(join(dist,'scripts','service-pathways.mjs'),'export const SERVICE_PATHWAYS = Object.freeze('+JSON.stringify(SERVICE_PATHWAYS.filter(g=>g.placeIds.every(id=>publicIds.has(id))))+');\n'+serviceSource.slice(serviceEnd));
writeFileSync(join(dist, 'data/places.json'), JSON.stringify(dataset));
writeFileSync(join(dist, 'data/exploration.json'), JSON.stringify(exploration));
writeFileSync(join(dist, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n');
// Cloudflare Web Analytics: page-level views without cookies or fabricated counters.
// Applied to all generated HTML routes, including exploratory listings and Alamein.
// Load brand fonts without blocking first paint. System fallback remains available.
const fontStylesheet = "https://fonts.googleapis.com/css2?family=Alexandria:wght@300;400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=optional";
const fontLinks = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="'+fontStylesheet.replaceAll('&','&amp;')+'" media="print" onload="this.media=\'all\'"><noscript><link rel="stylesheet" href="'+fontStylesheet.replaceAll('&','&amp;')+'"></noscript>';
const analyticsSnippet = "<script async src=\"https://static.cloudflareinsights.com/beacon.min.js\" data-cf-beacon='{\"token\":\"31d69c5f418f426fae8541a59565a619\"}'></script>";
for (const filename of ['index.html','place.html','explore-place.html','directory.html','explore.html','approved.html','alamein.html','services.html','buildings.html','districts.html','sectors.html','about.html','contact.html','terms.html','privacy.html','404.html']) {
  const file = join(dist, filename);
  const html = readFileSync(file, 'utf8');
  if (!html.includes('static.cloudflareinsights.com/beacon.min.js')) writeFileSync(file, html.replace('</head>', fontLinks + analyticsSnippet + '</head>'));
}

// Shared shell must precede static detail generation so all entity pages inherit it.
cpSync(join(root,'styles/shell.css'),join(dist,'styles/shell.css'));
// BR-08B.5.3: preserve cascade order; one blocking request for catalogue shell.
const catalogueCss=['styles.css','styles/components.css','styles/shell.css'].map(name=>readFileSync(join(root,name),'utf8')).join('\n');
writeFileSync(join(dist,'styles','catalogue.bundle.css'),catalogueCss.replace(/url\(\s*(['"]?)(assets\/[^)'"]+)\1\s*\)/g,(_,q,path)=>'url('+q+'/'+path+q+')'));
cpSync(join(root,'scripts/shell-interactions.mjs'),join(dist,'scripts/shell-interactions.mjs'));
for(const name of ['unified-search.mjs','global-search.mjs'])cpSync(join(root,'scripts',name),join(dist,'scripts',name));
for(const page of ['index.html','directory.html','explore.html','approved.html','place.html','explore-place.html','alamein.html','services.html','buildings.html','districts.html','sectors.html','about.html','contact.html','terms.html','privacy.html','404.html']){
 const file=join(dist,page);let assembled=applySharedShell(readFileSync(file,'utf8'),page);
 if(page==='directory.html'||page==='explore.html'){
  assembled=assembled.replace('<link rel="stylesheet" href="styles.css">','<link rel="stylesheet" href="styles/catalogue.bundle.css">').replace('<link rel="stylesheet" href="styles/components.css"><link rel="stylesheet" href="styles/shell.css">','');
 }
 if(page==='404.html') assembled=assembled.replace(/\b(href|src)="((?![a-z][a-z0-9+.-]*:|\/|#)[^"]+)"/gi,(_,attr,url)=>attr+'="/'+url+'"');
 writeFileSync(file,assembled);
}
const launchReport=launchReadiness(exploration,evidenceDetails,alameinRecords);
writeFileSync(join(dist,'data','launch-readiness.json'),JSON.stringify(launchReport,null,2));
const seoReport=assessSEO(exploration,evidenceDetails,alameinRecords);
const relationshipAudit={
 schema_version:'1.0',generated_at:evidenceDetails.checked_at,notion_master_rows:exploration.places.length,
 curated_building_groups:publicRelations.length,
 curated_place_links:publicRelations.reduce((n,group)=>n+group.placeIds.length,0),
 manual_evidence_only:true,notion_relational_full_sync:false,
 notion_query_block:'Notion views audited; selected relationships only; full public synchronization not approved.',
 source_boundaries:'Links assert that a published source mentions a place associated with a building, not that it is operating, accepting visitors or has an approved entrance.',
 outstanding_review_ids:Object.entries(evidenceDetails.records).filter(([id,detail])=>detail.relation_evidence&&!publicRelations.some(g=>g.buildingId===id||g.placeIds.includes(id))).map(([id])=>id)
};
writeFileSync(join(dist,'data','seo-review.json'),JSON.stringify(seoReport,null,2));
writeFileSync(join(dist,'data','relationship-audit.json'),JSON.stringify(relationshipAudit,null,2));
const sitemapPreview=['<?xml version="1.0" encoding="UTF-8"?>',
 '<!-- CG-PUBLISH-04 PREVIEW ONLY: all pages retain noindex; do not submit this file to Search Console until a permanent domain and editorial approvals exist. -->',
 '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
 ...seoReport.candidates.map(p=>'  <url><loc>https://citygide.pages.dev'+p.path+'</loc></url>'),
 '</urlset>'].join(String.fromCharCode(10))+String.fromCharCode(10);
writeFileSync(join(dist,'sitemap-preview.xml'),sitemapPreview);
console.log('CG-PUBLISH-04 SEO review candidates:',seoReport.candidates.length,'; Notion relation audit groups:',relationshipAudit.curated_building_groups,'; indexing is HOLD.');
writeFileSync(join(dist,'robots.txt'),['User-agent: *','Allow: /','# Pre-launch: HTML meta and X-Robots-Tag noindex remain active. Crawlers must read them.',''].join(String.fromCharCode(10)));
console.log('CG-PUBLISH-03 Notion sync and indexing hold verified:',launchReport.sync.matched_detail_rows,'of',launchReport.sync.notion_master_rows);
const detailCounts = buildDetailRoutes(dist, exploration, alameinRecords);
console.log('Record-specific analytics routes:', detailCounts);
for(const r of registry.routes)if(!existsSync(join(dist,r.path.slice(1))))throw Error('Registry route missing '+r.id);
for(const p of boundary.excluded)if(existsSync(join(dist,'places',p.slug+'.html')))throw Error('Excluded route generated');
console.log('CG-UX-13.0.1 public boundary:',sourceExploration.places.length,'source;',exploration.places.length,'public Capital;',registry.routes.length,'registered routes');
const searchConfig=JSON.parse(readFileSync(join(root,'data/search-launch-config.json'),'utf8'));
const searchPlan=createSearchPlan(searchConfig,seoReport);
const searchReport=applySearchPlan(dist,searchPlan);
console.log('CG-PUBLISH-05 canonical/indexing gate:',searchReport.status, 'approved:',searchReport.approved_count);

// Render the safety notice in the initial HTML, not after catalogue requests.
for (const name of ['directory.html','explore.html','explore-place.html']) {
  const file=join(dist,name);const html=readFileSync(file,'utf8');
  if(html.includes('data-catalog="exploration"')&&!html.includes('class="exploration-banner"')) {
    writeFileSync(file,html.replace(/<main\b[^>]*>/, match=>match+"<aside class=\"exploration-banner\" role=\"note\"><div class=\"container exploration-banner__inner\"><strong>تجربة الدليل الموسّع</strong><p>النتائج تشمل سجلات منشورة وسجلات بحثية غير معتمدة. تحقّق من حالة كل جهة ومصدرها، ولا تتحرك إلى مقر غير مؤكد.</p><a href=\"approved.html\">عرض الجهات المعتمدة فقط ←</a></div></aside>"));
  }
}
const publicationAudit = auditPublication(dist,exploration,alameinRecords);
if(publicationAudit.errors.length){console.error('CG-PUBLISH-02 acceptance gate failed:\\n'+publicationAudit.errors.join('\\n'));process.exit(1);}
console.log('CG-PUBLISH-02 route and privacy gate passed:',publicationAudit.capital,'capital details,',publicationAudit.alamein,'Alamein details.');
const uxProblems = auditBuiltUx(dist);
if (uxProblems.length) {
  console.error('UX acceptance gate failed:\n'+uxProblems.join('\n'));
  process.exit(1);
}
console.log('UX structural acceptance gate passed for 12 public pages.');
console.log(`Built default public exploratory directory: ${exploration.places.length} source records; approved-only view: ${dataset.places.length} founder-approved records; internal notes excluded.`);
