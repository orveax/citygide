import {enrichSectors} from './sector-model.mjs';
import {suggestions} from './unified-search.mjs';
import {adaptAlameinPlaces} from './alamein-search.mjs';
const form=document.querySelector('.cg-global-search');
if(form){
 const input=form.elements.namedItem('q'),city=form.elements.namedItem('city'),panel=document.getElementById('cg-search-popover'),list=document.getElementById('cg-search-options'),count=document.getElementById('cg-search-count');
 const mode=form.getAttribute('action')==='approved.html'?'production':'exploration';
 let promise,version=0;
 const read=async path=>{const r=await fetch(path);if(!r.ok)throw Error('Search unavailable');return r.json();};
 const load=()=>promise??=(async()=>{const [registry,p,...rest]=await Promise.all([read('/data/canonical-routes.json'),read(mode==='production'?'/data/places.json':'/data/exploration.json'),...(mode==='exploration'?[read('/data/alamein-01.json'),read('/data/alamein-02.json')]:[])]);const places=[...p.places,...(rest.length?adaptAlameinPlaces(rest.flat()):[])];const sectors=mode==='exploration'?await read('/data/sector-profiles.json').catch(()=>({records:[]})):{records:[]};return {registry,places:enrichSectors(places,sectors.records||[])};})().catch(e=>{promise=null;throw e;});
 const close=()=>{version++;panel.hidden=true;list.replaceChildren();};
 async function refresh(){const token=++version;const q=input.value.trim();if(q.length<2){close();return;}
 try{const {registry,places}=await load();if(token!==version)return;const hits=suggestions(places,registry,{q,city:city.value,mode});list.replaceChildren();
 for(const hit of hits){const li=document.createElement('li'),link=document.createElement('a'),meta=document.createElement('small');link.href=hit.href;link.textContent=hit.name;meta.textContent=(hit.city==='new-alamein'?'العلمين الجديدة':'العاصمة الإدارية')+' · '+({Company:'شركة',Bank:'بنك',Government:'وزارة',Authority:'هيئة',Building:'مبنى',District:'حي',Service:'موقع خدمة','Business Centre':'مركز أعمال',School:'مدرسة',University:'جامعة'}[hit.kind]||'جهة')+' · '+hit.status;link.append(meta);li.append(link);list.append(li);}
 count.textContent=hits.length?'اقتراحات مطابقة: '+hits.length:'لا توجد اقتراحات؛ يمكنك عرض نتائج البحث.';panel.hidden=false;
 }catch{if(token===version){count.textContent='الاقتراحات غير متاحة؛ استخدم زر البحث.';panel.hidden=false;}}}
 input.addEventListener('input',refresh);city.addEventListener('change',refresh);input.addEventListener('focus',refresh);
 form.addEventListener('keydown',e=>{const links=[...list.querySelectorAll('a')];if(e.key==='Escape'&&!panel.hidden){e.preventDefault();close();input.focus();}else if(e.key==='ArrowDown'&&links.length&&!panel.hidden){e.preventDefault();links[Math.min(links.length-1,links.indexOf(document.activeElement)+1)].focus();}else if(e.key==='ArrowUp'&&links.length&&!panel.hidden){e.preventDefault();const i=links.indexOf(document.activeElement);if(i<=0)input.focus();else links[i-1].focus();}});
 document.addEventListener('click',e=>{if(!form.contains(e.target))close();});form.addEventListener('focusout',e=>{if(e.relatedTarget&&!form.contains(e.relatedTarget))close();});
}
