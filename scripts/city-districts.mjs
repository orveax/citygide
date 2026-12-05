import {emitMeasurement} from './measurement.mjs';
import {canonicalizePlaces,directoryReturnUrl,sourceStatusLabel} from './catalog.mjs';
import {adaptAlameinPlaces} from './alamein-search.mjs';
import {geographyModel,geographySelection,geoHref} from './geography-model.mjs';
const $=id=>document.getElementById(id);
const target=$('districtResults'),profile=$('geoProfile');
const make=(tag,cls,value)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(value!==undefined)e.textContent=value;return e;};
const link=(label,href,cls)=>{const a=make('a',cls,label);a.href=href;return a;};
const categories=[['buildings','المباني'],['businesses','الشركات والأعمال'],['government','الجهات الحكومية'],['finance','المواقع المالية'],['services','مواقع الخدمات'],['districts','سجلات المناطق'],['other','التعليم وجهات أخرى']];
const kinds={buildings:['Building'],businesses:['Company','Business Centre'],government:['Government','Authority'],finance:['Bank'],services:['Service'],districts:['District'],other:['School','University']};
const labels={Building:'مبنى',Company:'شركة','Business Centre':'مركز أعمال',Government:'وزارة',Authority:'هيئة',Bank:'موقع مالي',Service:'موقع خدمة',District:'منطقة',School:'مدرسة',University:'جامعة'};
function metrics(m){const grid=make('div','cg-geo-metrics');for(const [key,label] of [['total','سجلات الدليل'],...categories]){const item=make('div');item.append(make('strong','',String(m[key])),make('span','',label));grid.append(item);}return grid;}
try{
 const [data,a,b,registry]=await Promise.all(['data/exploration.json','data/alamein-01.json','data/alamein-02.json','data/canonical-routes.json'].map(async path=>{const r=await fetch(path);if(!r.ok)throw Error('Unavailable');return r.json();}));
 if(data.mode!=='exploration'||!Array.isArray(data.places)||!Array.isArray(a)||!Array.isArray(b)||!Array.isArray(registry.routes)||!data.places.every(p=>['Research','Source Confirmed','Contact Verified','Published'].includes(p.verification)))throw Error('Invalid catalogue');
 const model=geographyModel(canonicalizePlaces([...data.places,...adaptAlameinPlaces([...a,...b])]),registry);
 const params=new URLSearchParams(location.search);
 let selected=params.get('city')||'',zone=params.get('zone')||'';
 for(const c of model){const holder=$('geo-summary-'+c.id);if(holder){holder.append(make('strong','',c.metrics.total+' سجلًا · '+c.zones.length+' نطاقًا مسجلًا'),link('ملف المدينة ←',geoHref(c.id)));}}
 function render(){
  const state=geographySelection(model,selected,zone);
  if(state.invalid){selected='';zone='';}
  const city=state.invalid?null:state.city,district=state.invalid?null:state.district;
  profile.replaceChildren();profile.hidden=!city&&!state.invalid;
  if(state.invalid)profile.append(make('p','cg-geo-note','النطاق المطلوب غير موجود في الدليل الحالي؛ تُعرض جميع المناطق.'));
  if(city){
   const current=district||city;
   const nav=make('nav','cg-geo-crumb');nav.setAttribute('aria-label','المسار الجغرافي');nav.append(link('كل المدن','districts.html'),make('span','',' / '),link(city.name,geoHref(city.id)));if(district)nav.append(make('span','',' / '+district.name));
   profile.append(nav,make('h2','',current.name),metrics(current.metrics),make('p','cg-geo-note','الأعداد تخص سجلات الأماكن المؤهلة ضمن النطاق المسجل؛ لا تثبت حدودًا إدارية رسمية أو تشغيلًا أو استقبالًا للجمهور.'));
   const controls=make('div','cg-geo-links');
   controls.append(link('كل سجلات النطاق ←',directoryReturnUrl({filters:{city:city.id,zone:district?.zone||''}})));
   for(const [key,label] of categories){if(!current.metrics[key])continue;for(const kind of kinds[key])if(current.entries.some(p=>p.kind===kind))controls.append(link(labels[kind]||label,directoryReturnUrl({filters:{city:city.id,zone:district?.zone||'',kind}})));}
   profile.append(controls);
   if(district){
    const inventory=make('div','cg-geo-inventory');
    for(const [key,label] of categories){const entries=current.entries.filter(p=>key==='other'?!categories.slice(0,-1).some(([k])=>kinds[k].includes(p.kind)):kinds[key].includes(p.kind));if(!entries.length)continue;
     const section=make('section','cg-geo-inventory-group');section.append(make('h3','',label+' ('+entries.length+')'));
     const list=make('ul');for(const p of entries){const row=make('li');row.append(link(p.name,p.path+'?return='+encodeURIComponent(directoryReturnUrl({filters:{city:city.id,zone:district.zone,kind:p.kind}}))),make('small','',sourceStatusLabel(p)));list.append(row);}section.append(list);inventory.append(section);
    }profile.append(inventory);
   }
  }
  target.replaceChildren();
  for(const g of model.filter(c=>!selected||c.id===selected).flatMap(c=>c.zones).sort((a,b)=>b.metrics.total-a.metrics.total)){
   const card=make('article','city-district-card cg-geo-district');
   card.append(make('span','discovery-card__eyebrow',model.find(c=>c.id===g.city).name),make('h3','',g.name),make('strong','city-district-count',g.metrics.total+' سجل استكشافي'),make('p','cg-geo-note',g.metrics.buildings+' مبنى · '+g.metrics.businesses+' أعمال · '+g.metrics.government+' حكومية · '+g.metrics.finance+' مالية'),link('ملف المنطقة ←',geoHref(g.city,g.zone),'city-district-link'),link('كل النتائج ←',directoryReturnUrl({filters:{city:g.city,zone:g.zone}}),'city-district-link'));target.append(card);
  }
  document.querySelectorAll('[data-city-filter]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.cityFilter===selected)));
  $('districtHeading').textContent=selected==='new-capital'?'أحياء العاصمة الإدارية':selected==='new-alamein'?'مناطق العلمين الجديدة':'جميع الأحياء والمناطق';
 }
 document.querySelectorAll('[data-city-filter]').forEach(el=>el.addEventListener('click',()=>{selected=el.dataset.cityFilter;zone='';history.replaceState(null,'',selected?geoHref(selected):'districts.html');render();}));render();
}catch{target.replaceChildren(make('p','','تعذر تحميل تغطية المناطق حاليًا.'));}
target?.addEventListener('click',e=>{if(e.target.closest('a'))emitMeasurement('district_opened',{context:'districts'});});
