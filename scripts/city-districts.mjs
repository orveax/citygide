import {emitMeasurement} from './measurement.mjs';
import {canonicalizePlaces,directoryReturnUrl} from './catalog.mjs';
import {adaptAlameinPlaces} from './alamein-search.mjs';
const target=document.getElementById('districtResults');
const labels={'Government District':'الحي الحكومي','Financial District':'حي المال والأعمال',Other:'المنطقة قيد التحقق',CBD:'منطقة الأعمال المركزية',MU23:'MU23',Downtown:'الداون تاون','Knowledge City':'مدينة المعرفة','Diplomatic District':'الحي الدبلوماسي','Arts & Culture City':'مدينة الفنون والثقافة','Sports City':'المدينة الرياضية',...Object.fromEntries(Array.from({length:8},(_,i)=>['R'+(i+1),'الحي السكني R'+(i+1)]))};
try{
 const [data,a,b]=await Promise.all(['data/exploration.json','data/alamein-01.json','data/alamein-02.json'].map(async path=>{const r=await fetch(path);if(!r.ok)throw Error('Unavailable');return r.json();}));
 if(data.mode!=='exploration'||!Array.isArray(data.places)||!Array.isArray(a)||!Array.isArray(b)||!data.places.every(p=>['Research','Source Confirmed','Contact Verified','Published'].includes(p.verification)))throw Error('Invalid catalogue');
 const places=canonicalizePlaces([...data.places,...adaptAlameinPlaces([...a,...b])]),groups=new Map();
 for(const p of places){const city=p.city||'new-capital',zone=p.zone;if(!zone)continue;const key=city+'|'+zone;const group=groups.get(key)||{city,zone,count:0};group.count++;groups.set(key,group);}
 let selected='';
 const make=(tag,cls,value)=>{const el=document.createElement(tag);if(cls)el.className=cls;el.textContent=value;return el;};
 function render(){
  target.replaceChildren();
  for(const g of [...groups.values()].filter(g=>!selected||g.city===selected).sort((a,b)=>b.count-a.count)){
   const card=make('article','city-district-card','');
   const title=labels[g.zone]||g.zone.replace(/^ALM — /,'');
   const a=make('a','city-district-link','استكشف المنطقة ←');a.href=directoryReturnUrl({filters:{city:g.city,zone:g.zone}});
   card.append(make('span','discovery-card__eyebrow',g.city==='new-alamein'?'العلمين الجديدة':'العاصمة الإدارية الجديدة'),make('h3','',title),make('strong','city-district-count',g.count+' سجل استكشافي'),a);target.append(card);
  }
  document.querySelectorAll('[data-city-filter]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.cityFilter===selected)));
  document.getElementById('districtHeading').textContent=selected==='new-capital'?'أحياء العاصمة الإدارية':selected==='new-alamein'?'مناطق العلمين الجديدة':'جميع الأحياء والمناطق';
 }
 document.querySelectorAll('[data-city-filter]').forEach(el=>el.addEventListener('click',()=>{selected=selected===el.dataset.cityFilter?'':el.dataset.cityFilter;render();}));render();
}catch(err){target.replaceChildren();const p=document.createElement('p');p.textContent='تعذر تحميل تغطية المناطق حاليًا.';target.append(p);}
target?.addEventListener('click',e=>{if(e.target.closest('a'))emitMeasurement('district_opened',{context:'districts'});});
