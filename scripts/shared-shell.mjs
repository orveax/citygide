// CG-UX-14.1: static shared shell, using only existing public destinations.
import {escapeHtml} from './ui-components.mjs';
const groups=[
 ['استكشف','directory.html',[['دليل الجهات','directory.html'],['المباني','buildings.html'],['السجلات المعتمدة','approved.html']]],
 ['المدن','districts.html',[['كل المدن والأحياء','districts.html'],['العاصمة الإدارية','districts.html?city=new-capital'],['العلمين الجديدة','districts.html?city=new-alamein']]],
 ['المؤسسات','directory.html?kind=Government',[['الوزارات','directory.html?kind=Government'],['الهيئات','directory.html?kind=Authority'],['البنوك','directory.html?kind=Bank']]],
 ['الأعمال','directory.html?kind=Company',[['الشركات','directory.html?kind=Company'],['مراكز الأعمال','directory.html?kind=Business+Centre'],['القطاعات','sectors.html']]],
 ['الخدمات','services.html',[['مسارات الخدمات','services.html'],['مواقع الخدمات','directory.html?kind=Service']]]
];
const brand=(footer=false)=>'<a class="brand'+(footer?' brand--footer':'')+'" href="index.html" aria-label="دليل المدن — الرئيسية"><img class="cg-brand-symbol" src="/assets/brand/city-guide-v5.2-primary.svg" width="56" height="64" alt="" aria-hidden="true"><span class="brand-copy"><strong>دليل المدن</strong><small lang="en" dir="ltr">CITY GUIDE</small></span></a>';
const link=(label,href,page)=>'<a href="'+escapeHtml(href)+'"'+(href===page?' aria-current="page" class="active"':'')+'>'+escapeHtml(label)+'</a>';
function menu(page,mobile=false){
 return groups.map(([label,href,children])=>'<div class="cg-nav-group">'+link(label,href,page)+'<details class="cg-nav-disclosure"><summary aria-label="'+escapeHtml('روابط '+label)+'"><span aria-hidden="true">⌄</span></summary><div class="cg-nav-links">'+children.map(([l,h])=>link(l,h,page)).join('')+'</div></details></div>').join('')+(mobile?link('عن الدليل','about.html',page)+link('تواصل معنا','contact.html',page):'');
}
export function renderShellHeader(page,{approved=false}={}){
 const target=approved?'approved.html':'directory.html';
 const home=page==='index.html';
 // Approved catalogue search cannot silently become exploration.
 return '<header class="site-header"><div class="cg-shell container'+(home?' cg-shell--home':'')+'"><div class="cg-shell__top">'+brand()+(home?'':'<form class="cg-global-search" role="search" aria-label="البحث في دليل المدن" action="'+target+'" method="get"><label class="cg-sr-only" for="cg-global-city">المدينة</label><select id="cg-global-city" name="city"><option value="">كل المدن</option><option value="new-capital">العاصمة الإدارية</option><option value="new-alamein"'+(page==='alamein.html'?' selected':'')+'>العلمين الجديدة</option></select><label class="cg-sr-only" for="cg-global-q">ابحث عن جهة أو خدمة</label><input id="cg-global-q" name="q" type="search" maxlength="120" placeholder="ابحث عن جهة أو خدمة" autocomplete="off" aria-describedby="cg-search-hint"><button type="submit">بحث</button><span id="cg-search-hint" class="cg-sr-only">اكتب حرفين لعرض اقتراحات من الدليل؛ لا تعني إتاحة الزيارة.</span><div class="cg-search-popover" id="cg-search-popover" hidden><p role="status" id="cg-search-count"></p><ul id="cg-search-options"></ul></div></form>')+'<details class="mobile-nav"><summary aria-label="فتح قائمة التنقل"><span></span><span></span><span></span></summary><nav aria-label="التنقل للموبايل">'+link('الرئيسية','index.html',page)+menu(page,true)+'</nav></details></div><nav class="desktop-nav" aria-label="التنقل الرئيسي">'+menu(page)+link('عن الدليل','about.html',page)+'</nav></div></header>';
}
export function renderShellFooter(page){
 const blocks=[['استكشف',[['دليل الجهات','directory.html'],['الخدمات','services.html'],['المباني','buildings.html'],['المدن والأحياء','districts.html']]],['المدن',[['العاصمة الإدارية','directory.html?city=new-capital'],['العلمين الجديدة','alamein.html'],['السجلات المعتمدة','approved.html']]],['عن الدليل',[['عن الدليل','about.html'],['تصحيح أو اقتراح معلومة','contact.html'],['شروط الاستخدام','terms.html'],['الخصوصية','privacy.html']]]];
 return '<footer class="footer"><div class="container cg-footer-grid"><div class="cg-footer-brand">'+brand(true)+'<p>دليل مستقل للجهات والمؤسسات والخدمات في المدن المصرية الجديدة. تحقق من المصدر قبل الزيارة.</p></div>'+blocks.map(([h,items])=>'<div class="cg-footer-group"><h2>'+h+'</h2>'+items.map(([l,url])=>link(l,url,page)).join('')+'</div>').join('')+'</div><div class="container footer__bottom"><span>المعلومات لا تعني اعتماد الدخول أو التشغيل.</span><a href="https://orveax.com/ar/" target="_blank" rel="noopener noreferrer">Developed by ORVEAX ←</a></div></footer>';
}
export function applySharedShell(html,page){
 const header=/<header class="site-header">[\s\S]*?<\/header>/g,footer=/<footer class="footer">[\s\S]*?<\/footer>/g;
 if([...html.matchAll(header)].length!==1||[...html.matchAll(footer)].length!==1)throw Error('Shared shell anchors missing or duplicated: '+page);
 const approved=page==='approved.html'||page==='place.html';
 return html.replace(header,()=>renderShellHeader(page,{approved})).replace(footer,()=>renderShellFooter(page)).replace('</head>','<link rel="stylesheet" href="styles/components.css"><link rel="stylesheet" href="styles/shell.css"></head>').replace('</body>','<script type="module" src="scripts/shell-interactions.mjs"></script><script type="module" src="scripts/global-search.mjs"></script></body>');
}
