
/* CG-UX-00E: pure HTML components. Only pass explicitly reviewed public projections.
 * No raw Notion rows, arbitrary HTML, directions, or automatic approval.
 * The caller owns identity resolution, release and field-level evidence validation.
 */
export const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean = v => typeof v === 'string' ? v.trim().slice(0,5000) : '';
const text = v => escapeHtml(clean(v));
const array = v => Array.isArray(v) ? v : [];
const allowedTypes = ['corporate','government','building','service','city','district','finance','sector','relationship'];
export const EXPERIENCE_TYPES = Object.freeze(allowedTypes);
export function safeExternalUrl(value) {
 if(typeof value!=='string'||/[\s\\]/.test(value))return '';
 try {const u=new URL(value);return u.protocol==='https:'&&u.hostname&&!u.username&&!u.password ? u.href : '';}catch{return '';}
}
export function safeEntityPath(value) {
 if(typeof value!=='string')return '';
 return /^(?:\/places\/[a-z0-9]+(?:-[a-z0-9]+)*\.html|\/alamein\/ALM-\d{3}\.html|\/(?:organizations|buildings|services|sectors|cities)\/[a-z0-9]+(?:-[a-z0-9]+)*\/|\/districts\/[a-z0-9-]+\/[a-z0-9-]+\/)$/u.test(value)?value:'';
}
const policies=Object.freeze({
 corporate:{label:'شركة',sections:[['capabilities','القدرات والتخصصات'],['offices','المكاتب والفروع']],facts:['sector','city'],action:'ملف الشركة'},
 government:{label:'جهة حكومية',sections:[['mandate','الاختصاص'],['units','الهيكل المؤسسي'],['services','الخدمات']],facts:['authorityType','city'],action:'ملف الجهة'},
 building:{label:'مبنى',sections:[['tenants','الجهات المرتبطة بالمبنى']],facts:['assetType','buildingCode','address','city'],action:'استكشف المبنى'},
 service:{label:'خدمة',sections:[['eligibility','الأهلية'],['requirements','المتطلبات'],['channels','القنوات الرسمية'],['providers','الجهات المقدمة']],facts:['channel','city'],action:'تفاصيل الخدمة'},
 city:{label:'مدينة',sections:[['districts','المناطق'],['institutions','المؤسسات'],['sectors','القطاعات']],facts:['coverageScope'],action:'استكشف المدينة'},
 district:{label:'منطقة',sections:[['buildings','المباني'],['institutions','المؤسسات'],['sectors','القطاعات']],facts:['city','districtType','coverageScope'],action:'استكشف المنطقة'},
 finance:{label:'مؤسسة مالية',sections:[['network','شبكة المواقع'],['services','الخدمات الموثقة']],facts:['locationRole','city','address'],action:'استكشف المؤسسة'},
 sector:{label:'قطاع',sections:[['capabilities','التخصصات'],['organizations','المؤسسات']],facts:['coverageScope','city'],action:'استكشف القطاع'},
 relationship:{label:'علاقة موثقة',sections:[['related','الكيانات المرتبطة']],facts:['relationType','claimScope','validity'],action:'تفاصيل العلاقة'}
});
const labels={sector:'القطاع',city:'المدينة',authorityType:'نوع الجهة',assetType:'نوع المبنى',buildingCode:'كود المبنى',address:'العنوان',channel:'القناة',coverageScope:'نطاق التغطية',districtType:'نوع المنطقة',locationRole:'صفة الموقع',relationType:'نوع العلاقة',claimScope:'نطاق الإثبات',validity:'الصلاحية الزمنية'};
const states={source:{confirmed:'المصدر مؤكد',review:'المصدر قيد المراجعة',unknown:'حالة المصدر غير معروفة'},operation:{confirmed:'التشغيل مؤكد',review:'التشغيل قيد المراجعة',unknown:'التشغيل غير مؤكد'},visitor:{confirmed:'إتاحة الزيارة مؤكدة',review:'الزيارة تحتاج مراجعة',unknown:'إتاحة الزيارة غير مؤكدة'},publication:{confirmed:'معتمد للنشر',review:'سجل استكشافي',unknown:'اعتماد النشر غير محدد'}};
export function renderStatus(scope,state){
 if(!Object.hasOwn(states,scope))return '';
 const key=Object.hasOwn(states[scope],state)?state:'unknown';
 return '<span class="cg-status cg-status--'+key+'">'+states[scope][key]+'</span>';
}
export function renderEvidence(items){
 const rows=array(items).filter(x=>x?.public===true&&clean(x.scope)&&safeExternalUrl(x.url)&&/^\d{4}-\d{2}-\d{2}$/.test(x.checked||'')).map(x=>'<li><a href="'+escapeHtml(safeExternalUrl(x.url))+'" rel="noopener noreferrer">'+text(x.label||'المصدر')+'</a><span>'+text(x.scope)+'</span><time datetime="'+escapeHtml(x.checked)+'">'+escapeHtml(x.checked)+'</time></li>');
 return rows.length?'<section class="cg-evidence"><h3>المصادر والأدلة</h3><ul>'+rows.join('')+'</ul></section>':'';
}
export function renderFacts(facts,keys){
 const rows=keys.filter(k=>clean(facts?.[k])).map(k=>'<div><dt>'+labels[k]+'</dt><dd><bdi>'+text(facts[k])+'</bdi></dd></div>');
 return rows.length?'<dl class="cg-facts">'+rows.join('')+'</dl>':'';
}
export function renderAction(label,path){const href=safeEntityPath(path);return href?'<a class="cg-action" href="'+escapeHtml(href)+'">'+text(label)+'</a>':'';}
export function renderEmpty(message='لا توجد معلومات موثقة متاحة.'){return '<p class="cg-empty">'+text(message)+'</p>';}
function renderSection(key,label,items){
 const rows=array(items).filter(x=>x?.public===true&&clean(x.label)&&clean(x.scope)).map(x=>{const href=safeEntityPath(x.path);return '<li>'+(href?'<a href="'+escapeHtml(href)+'">'+text(x.label)+'</a>':'<strong>'+text(x.label)+'</strong>')+'<span>'+text(x.scope)+'</span></li>';});
 return rows.length?'<section class="cg-section cg-section--'+key+'"><h3>'+label+'</h3><ul>'+rows.join('')+'</ul></section>':'';
}
function valid(p){return p?.public===true&&allowedTypes.includes(p.type)&&clean(p.name);}
export function renderEntityCard(p){
 if(!valid(p))return '';
 const spec=policies[p.type];
 return '<article class="cg-entity cg-entity--'+p.type+'"><header><span class="cg-kicker">'+spec.label+'</span><h3>'+text(p.name)+'</h3></header>'+renderFacts(p.facts,spec.facts)+renderStatus('source',p.status?.source)+renderStatus('publication',p.status?.publication)+renderAction(spec.action,p.path)+'</article>';
}
export function renderEntityDetail(p){
 if(!valid(p))return '';
 const spec=policies[p.type];
 return '<article class="cg-profile cg-profile--'+p.type+'"><header class="cg-profile__head"><span class="cg-kicker">'+spec.label+'</span><h2>'+text(p.name)+'</h2>'+(clean(p.summary)?'<p>'+text(p.summary)+'</p>':'')+'</header><div class="cg-profile__states">'+['source','operation','visitor','publication'].map(k=>renderStatus(k,p.status?.[k])).join('')+'</div>'+renderFacts(p.facts,spec.facts)+spec.sections.map(([k,label])=>renderSection(k,label,p.sections?.[k])).join('')+renderEvidence(p.evidence)+'</article>';
}

// Typed fact fragment shared with the live DOM card; no links or raw markup.
export function directoryCardFacts(p){
 if(p?.public!==true)return '';
 const keys={corporate:['buildingCode'],government:['buildingCode'],finance:['buildingCode'],building:['buildingCode'],service:['buildingCode'],district:[],education:['buildingCode'],other:[]};
 return Object.hasOwn(keys,p.type)?renderFacts(p.facts,keys[p.type]):'';
}

// CG-UX-17: shared institutional panels; existing visit and map controls remain authoritative.
export function renderInstitutionalPanels(p){
 if(p?.public!==true||!['corporate','government','finance'].includes(p.type))return '';
 const rows=items=>'<dl class="cg-institution-facts">'+array(items).filter(x=>Array.isArray(x)&&clean(x[0])&&clean(x[1])).map(([k,v])=>'<div><dt>'+text(k)+'</dt><dd><bdi>'+text(v)+'</bdi></dd></div>').join('')+'</dl>';
 const title={corporate:'الملف التجاري',government:'الملف الحكومي',finance:'الملف المالي'}[p.type];
 const sections=array(p.sections).map(s=>'<section class="cg-institution-panel"><h3>'+text(s.title)+'</h3>'+(array(s.rows).length?rows(s.rows):renderEmpty(s.empty))+'</section>').join('');
 const contacts=array(p.contacts).filter(c=>safeExternalUrl(c.href)||/^tel:\+?\d{5,18}$/.test(c.href||'')||/^mailto:[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(c.href||'')).map(c=>'<li><a href="'+escapeHtml(c.href)+'" rel="noopener noreferrer">'+text(c.label)+'</a></li>').join('');
 return '<article class="cg-profile cg-profile--'+p.type+' cg-institution-profile"><header class="cg-profile__head"><span class="cg-kicker">'+title+'</span><h2>الهوية المؤسسية</h2><p>'+text(p.name)+'</p>'+(clean(p.english)?'<p lang="en" dir="ltr">'+text(p.english)+'</p>':'')+'</header><div class="cg-profile__states">'+renderStatus('source',p.status?.source)+renderStatus('publication',p.status?.publication)+'</div>'+sections+'<section class="cg-institution-panel"><h3>الموقع والمقر المسجل</h3>'+rows(p.office)+'</section><section class="cg-institution-panel"><h3>قنوات التواصل المدرجة</h3><p>'+text(p.contactScope)+'</p>'+(contacts?'<ul>'+contacts+'</ul>':renderEmpty('لا توجد قناة مؤهلة للعرض في هذا الملف.'))+'</section>'+renderEvidence(p.evidence)+'</article>';
}

// CG-UX-18: display scoped address relationships, never inferred occupancy.
export function renderBuildingContext(p){
 if(p?.public!==true||!['building','relationship'].includes(p.type))return '';
 const labels={'source-listed':'عنوان مذكور بالمصدر','address-correlated':'مطابقة عنوان بين مصدرين','restricted-access':'داخل مبنى ذي دخول مقيد','historical-registration':'عنوان تسجيل تاريخي'};
 const precision={'District Only':'المنطقة فقط','Building Confirmed':'المبنى محدد؛ المدخل غير مؤكد','Floor Confirmed':'الطابق مسجل؛ المدخل غير مؤكد','Entrance Confirmed':'مدخل مسجل؛ راجع شروط الدخول','Pin Verified':'نقطة مسجلة؛ راجع شروط الدخول'};
 const asset=p.asset?renderFacts(p.asset,['assetType','city','buildingCode','address'])+'<p class="cg-building-note">'+text(precision[p.asset.precision]||'دقة العنوان غير محددة')+'</p>':'';
 const edges=array(p.edges).filter(e=>Object.hasOwn(labels,e.status)&&clean(e.scope)).map(e=>{
 const x=p.type==='building'?e.organization:e.building;
 const href=p.mode==='production'&&/^NC-\d+$/.test(x.id)&&/^\/places\/[a-z0-9-]+\.html$/.test(x.path)?'/place.html?slug='+encodeURIComponent(x.path.slice(8,-5)):safeEntityPath(x.path);
 if(!href)return '';
 const source=safeExternalUrl(e.organization.source);
 return '<article class="cg-building-edge"><span class="cg-kicker">'+labels[e.status]+'</span><h3><a href="'+escapeHtml(href)+'">'+text(x.name)+'</a></h3>'+(clean(e.organization.floor)?'<p>الدور / المكتب المسجل: '+text(e.organization.floor)+'</p>':'')+'<p>'+text(e.scope)+'</p><p class="cg-building-note">الإشغال الحالي غير مؤكد من هذه العلاقة.</p>'+(source?'<a href="'+escapeHtml(source)+'" rel="noopener noreferrer">مصدر عنوان الجهة</a>':'')+(clean(e.organization.checked)?'<p class="cg-building-note">آخر مراجعة للسجل: '+text(e.organization.checked)+'</p>':'')+'</article>';
 }).join('');
 return '<article class="cg-profile cg-profile--'+p.type+' cg-building-profile"><header class="cg-profile__head"><span class="cg-kicker">'+(p.type==='building'?'BUILDING PROFILE':'INSTITUTIONAL RELATIONSHIP')+'</span><h2>'+(p.type==='building'?'ملف المبنى والعلاقات':'المبنى المرتبط بالجهة')+'</h2></header>'+asset+(p.assetOnly?'</article>':'<p class="cg-building-note">العلاقات تشير إلى عناوين مذكورة في المصادر، ولا تثبت إشغالًا حاليًا أو السماح بالدخول.</p><div class="cg-building-edges">'+(edges||renderEmpty('لا توجد علاقات مؤهلة للعرض حاليًا؛ لا يعني ذلك خلو المبنى من الجهات.'))+'</div></article>');
}
