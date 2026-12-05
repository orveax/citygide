import { emitMeasurement } from './measurement.mjs';
import { canonicalizePlaces, sourceStatusLabel, visitStatusLabel, normalize } from './catalog.mjs';
import { SERVICE_PATHWAYS, serviceEntries, releasedInstitutionalServices } from './service-pathways.mjs';
const $ = id => document.getElementById(id);
const create = (tag, css, value) => {const el=document.createElement(tag); if(css)el.className=css;if(value!==undefined)el.textContent=value;return el;};
const anchor=(text,href,css='')=>{const el=create('a',css,text);el.href=href;return el;};
try {
  const response=await fetch('data/exploration.json',{cache:'no-store'});
  if(!response.ok)throw new Error('catalogue unavailable');
  const data=await response.json();
  if(data.mode!=='exploration'||!Array.isArray(data.places))throw new Error('invalid catalogue');
  const places=canonicalizePlaces(data.places);
  const permitted=new Set(['Research','Source Confirmed','Contact Verified','Published']);
  if(!places.every(p=>permitted.has(p.verification)))throw new Error('unapproved status');
  const requested=new URLSearchParams(location.search).get('service')||location.hash.replace(/^#service-/,'');
  const selected=SERVICE_PATHWAYS.some(g=>g.id===requested)?requested:'';
  const cards=[];
  if(selected)$('serviceNav').append(anchor('← جميع الخدمات','services.html','service-jump'));
  else $('serviceGroups').classList.add('discovery-card-grid');
  for(const group of SERVICE_PATHWAYS){
    const entries=serviceEntries(places,group);
    if(!entries.length)continue;
    const href='services.html?service='+encodeURIComponent(group.id);
    $('serviceNav').append(anchor(group.label+' ('+entries.length+')',href,'service-jump'));
    if(!selected){
      const card=create('article','discovery-card service-group');
      const art=create('div','discovery-card__art',({notary:'▤',attestation:'✓','e-signature':'✎',investors:'▣',citizens:'◎',banking:'▥'})[group.id]||'◈');art.setAttribute('aria-hidden','true');
      const body=create('div','discovery-card__body');
      body.append(create('h2','',group.label),create('p','',group.description),create('span','discovery-card__eyebrow',entries.length+' جهات مرتبطة بالمصدر'),anchor('استكشف الخدمة ←',href,'discovery-card__action'));
      card.append(art,body);$('serviceGroups').append(card);cards.push({card,text:normalize(group.label+' '+group.description+' '+group.id)});continue;
    }
    if(group.id!==selected)continue;
    const section=create('section','service-group');
    section.id='service-'+group.id;
    const head=create('div','service-group__head');
    const title=create('h2','',group.label);
    head.append(title,create('p','',group.description),create('span','service-channel',group.channel));
    section.append(head);
    const list=create('div','service-entities');
    for(const place of entries){
      const article=create('article','service-entity');
      const main=create('div','service-entity__main');
      main.append(create('span','service-entity__location',place.zone==='Government District'?'الحي الحكومي':place.zone==='Financial District'?'حي المال والأعمال':'المنطقة قيد المراجعة'));
      const h=create('h3');h.append(anchor(place.name_ar,'places/'+encodeURIComponent(place.slug)+'.html'));main.append(h);
      main.append(create('p','service-entity__scope',place.service_type||'نطاق الخدمة قيد التحديد بالمصدر'));
      const stamps=create('div','service-entity__status');
      stamps.append(create('span','source-status '+(place.verification==='Research'?'source-status--research':'source-status--source'),sourceStatusLabel(place)));
      stamps.append(create('span','visit-status visit-status--'+(place.public_access==='Walk-in Confirmed'?'walkin':place.public_access==='By Appointment'?'appointment':'unknown'),visitStatusLabel(place)));
      main.append(stamps);
      const actions=create('div','service-entity__actions');
      actions.append(anchor('تفاصيل الجهة وشروط الزيارة ←','places/'+encodeURIComponent(place.slug)+'.html','service-entity__action'));
      if(place.source_url?.startsWith('https://')){const src=anchor('مصدر المعلومات',place.source_url,'service-entity__source');src.target='_blank';src.rel='noopener noreferrer';actions.append(src);}
      article.append(main,actions);list.append(article);
    }
    section.append(list);$('serviceGroups').append(section);
  }
  // Imported services are independent of the curated discovery pathways.
  const serviceResponse=await fetch('data/institutional-services.json',{cache:'no-store'}).catch(()=>null);
  if(serviceResponse?.ok){
    const snapshot=await serviceResponse.json().catch(()=>null);
    const released=snapshot?.schema_version==='1.0'&&Array.isArray(snapshot.services)?releasedInstitutionalServices(snapshot.services):[];
    if(released.length){
      const section=create('section','service-group');
      section.id='service-institutional';
      section.append(create('h2','','الخدمات المؤسسية المعتمدة'));
      for(const service of released){
        const item=create('article','service-entity');
        item.append(create('h3','',service.name||service.id));
        const source=anchor('المصدر الرسمي',service.source_url);source.target='_blank';source.rel='noopener noreferrer';item.append(source);
        section.append(item);
      }
      $('serviceGroups').append(section);
      $('serviceNav').append(anchor('الخدمات المؤسسية المعتمدة','#service-institutional','service-jump'));
    }
  }
  const input=$('serviceSearch');
  if(selected){input.closest('.discovery-controls').hidden=true;}
  else {
    const render=()=>{let count=0;const q=normalize(input.value);for(const item of cards){item.card.hidden=!!q&&!item.text.includes(q);if(!item.card.hidden)count++;}$('serviceCount').textContent=count+' مسارات خدمات';};
    input.addEventListener('input',render);render();
  }
  const first=$('serviceGroups').firstElementChild;
  if(first?.tagName==='P')first.remove();
  if(!$('serviceGroups').children.length)$('serviceGroups').append(create('p','','لا توجد خدمات قابلة للعرض حاليًا.'));
}catch(error){
  $('serviceGroups').replaceChildren(create('p','services-error','تعذر تحميل دليل الخدمات. راجع دليل الجهات أو حاول لاحقًا.'));
}
document.getElementById('serviceGroups')?.addEventListener('click', event => {
  if (event.target.closest('a')) emitMeasurement('service_opened', {context:'services'});
});
