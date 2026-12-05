import { projectBuildingContext } from './experience-adapters.mjs';
import { renderBuildingContext } from './ui-components.mjs';
import { registeredPath } from './publication-boundary.mjs';
import { emitMeasurement } from './measurement.mjs';
import { canonicalizePlaces, sourceStatusLabel, visitStatusLabel, filterPlaces } from './catalog.mjs';
import { adaptAlameinPlaces } from './alamein-search.mjs';
import { curatedBuildings, BUILDING_STATUS_LABELS } from './building-relations.mjs';
const $=id=>document.getElementById(id);
const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};
const link=(text,url,cls='')=>{const el=make('a',cls,text);el.href=url;return el;};
try {
  const res=await fetch('data/exploration.json',{cache:'no-store'});
  if(!res.ok)throw Error('catalogue unavailable');
  const payload=await res.json();
  if(payload.mode!=='exploration'||!Array.isArray(payload.places))throw Error('invalid mode');
  const allowed=new Set(['Published','Contact Verified','Source Confirmed','Research']);
  if(!payload.places.every(p=>allowed.has(p.verification)))throw Error('invalid status');
  const [registryResponse,detailsResponse]=await Promise.all([fetch('data/canonical-routes.json'),fetch('data/place-details.json')]);
  if(!registryResponse.ok||!detailsResponse.ok)throw Error('Public registry unavailable');
  const registry=await registryResponse.json(),details=(await detailsResponse.json()).records;
  const publicPlaces=canonicalizePlaces(payload.places).filter(p=>registeredPath(registry,p.id));
  const groups=curatedBuildings(publicPlaces);
  const id=new URLSearchParams(location.search).get('id');
  if(!id){
    const responses=await Promise.all(['data/alamein-01.json','data/alamein-02.json'].map(async path=>{const r=await fetch(path);if(!r.ok)throw Error('Alamein catalogue unavailable');const rows=await r.json();if(!Array.isArray(rows))throw Error('Invalid Alamein catalogue');return rows;}));
    const buildings=canonicalizePlaces([...payload.places,...adaptAlameinPlaces(responses.flat())]).filter(p=>p.kind==='Building'&&registeredPath(registry,p.id));
    const groupMap=new Map(groups.map(g=>[g.buildingId,g]));
    $('buildingControls').hidden=false;
    $('buildingGroups').classList.add('discovery-card-grid');
    const render=()=>{
      const results=filterPlaces(buildings,{q:$('buildingSearch').value,city:$('buildingCity').value,sort:'relevance'});
      $('buildingCount').textContent=results.length+' مبنى أو أصل عقاري استكشافي';
      const cards=results.map(p=>{
        const group=groupMap.get(p.id),card=make('article','discovery-card building-catalog-card');
        const art=make('div','discovery-card__art','▥');art.setAttribute('aria-hidden','true');
        const body=make('div','discovery-card__body');
        const title=make('h2','',p.name_ar);
        const href=group?'buildings.html?id='+encodeURIComponent(p.id):p.city==='new-alamein'?'alamein/'+encodeURIComponent(p.id)+'.html':'places/'+encodeURIComponent(p.slug)+'.html';
        body.append(make('span','discovery-card__eyebrow',p.city==='new-alamein'?'العلمين الجديدة':'العاصمة الإدارية الجديدة'),title,make('p','',p.address||p.zone),make('span','source-status',sourceStatusLabel(p)),make('p','',group?group.linked.length+' جهات مرتبطة بالمصدر':'لا توجد علاقات جهات معروضة بعد'),link('استكشف المبنى ←',href,'discovery-card__action'));
        card.append(art,body);return card;
      });
      $('buildingGroups').replaceChildren(...(cards.length?cards:[make('p','','لا توجد مبانٍ مطابقة للبحث.')]));
    };
    $('buildingSearch').addEventListener('input',render);$('buildingCity').addEventListener('change',render);render();
  } else {
  const selected=id?groups.filter(group=>group.buildingId===id):groups;
  if(id&&!selected.length)$('buildingGroups').replaceChildren(make('p','building-empty','المبنى غير موجود ضمن العلاقات الموثقة حاليًا. '));
  else {
    $('buildingGroups').replaceChildren();
    if(id)$('buildingJump').append(link('← عرض كل المباني','buildings.html','building-jump'));
    for(const group of selected){
      if(!id)$('buildingJump').append(link(group.building.name_ar+' ('+group.linked.length+')','#building-'+group.buildingId,'building-jump'));
      const section=make('section','building-group');
      section.id='building-'+group.buildingId;
      const title=make('h2');title.append(link(group.building.name_ar,'places/'+encodeURIComponent(group.building.slug)+'.html'));
      const intro=make('div','building-group__intro');
      intro.append(title,make('p','building-group__address',group.building.address));
      intro.append(make('span','building-group__precision','دقة العنوان: '+(group.building.address_precision==='Building Confirmed'?'المبنى محدد والمدخل غير مؤكد':group.building.address_precision==='Floor Confirmed'?'الطابق مسجل، لكن المدخل غير مؤكد':'المنطقة معروفة، المدخل غير مثبت')));
      intro.append(make('span','building-group__status',BUILDING_STATUS_LABELS[group.status]));
      intro.append(make('p','building-group__scope',group.context));
      const source=link('مصدر بيانات المبنى',group.building.source_url,'building-source');source.target='_blank';source.rel='noopener noreferrer';intro.append(source);
      section.append(intro);
      const context=projectBuildingContext(group.building,publicPlaces,registry,details);
      if(context){const holder=make('div','cg-building-context');holder.innerHTML=renderBuildingContext({...context,assetOnly:true});section.append(holder);}
      const list=make('div','building-associated');
      for(const place of group.linked){
        const item=make('article','building-associated__item');
        const head=make('div','building-associated__head');
        head.append(make('span','building-associated__kind',place.kind==='Bank'?'جهة مصرفية':place.kind==='Authority'?'هيئة أو جهة':place.kind==='Company'?'شركة أو منفذ':'جهة'));
        const h=make('h3');h.append(link(place.name_ar,'places/'+encodeURIComponent(place.slug)+'.html'));head.append(h);
        head.append(make('p','building-associated__address',place.address));
        const floor=details[place.id]?.floor_suite;if(typeof floor==='string'&&floor.trim())head.append(make('p','cg-building-note','الدور / المكتب المسجل: '+floor));
        head.append(make('p','cg-building-note',group.context));
        const states=make('div','building-associated__states');
        states.append(make('span','source-status '+(place.verification==='Research'?'source-status--research':'source-status--source'),sourceStatusLabel(place)));
        states.append(make('span','visit-status visit-status--'+(place.public_access==='Walk-in Confirmed'?'walkin':place.public_access==='By Appointment'?'appointment':'unknown'),visitStatusLabel(place)));
        head.append(states);
        const actions=make('div','building-associated__actions');
        actions.append(link('البيانات وشروط الزيارة ←','places/'+encodeURIComponent(place.slug)+'.html','building-associated__action'));
        if(place.source_url?.startsWith('https://')){const src=link('مصدر عنوان الجهة',place.source_url,'building-source');src.target='_blank';src.rel='noopener noreferrer';actions.append(src);}
        item.append(head,actions);list.append(item);
      }
      section.append(list); $('buildingGroups').append(section);
    }
  }
  }
}catch(e){$('buildingGroups').replaceChildren(make('p','building-empty','تعذر تحميل معلومات المباني. جرّب دليل الجهات لاحقًا.'));}

document.getElementById('buildingGroups')?.addEventListener('click', event => {
  if (event.target.closest('a')) emitMeasurement('building_opened', {context:'buildings'});
});
