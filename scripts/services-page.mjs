import { emitMeasurement } from './measurement.mjs';
import { canonicalizePlaces, sourceStatusLabel, visitStatusLabel, normalize } from './catalog.mjs';
import { adaptAlameinPlaces } from './alamein-search.mjs';
import { serviceDiscovery, channelContext, approvedServiceProfiles } from './service-model.mjs';
import { registeredPath } from './publication-boundary.mjs';
import { safeExternalUrl } from './ui-components.mjs';
import { directoryReturnUrl, placePurpose } from './catalog.mjs';
import { SERVICE_PATHWAYS, serviceEntries, releasedInstitutionalServices } from './service-pathways.mjs';
const $ = id => document.getElementById(id);
const create = (tag, css, value) => {const el=document.createElement(tag); if(css)el.className=css;if(value!==undefined)el.textContent=value;return el;};
const anchor=(text,href,css='')=>{const el=create('a',css,text);el.href=href;return el;};
try {
  const response=await fetch('data/exploration.json',{cache:'no-store'});
  if(!response.ok)throw new Error('catalogue unavailable');
  const data=await response.json();
  if(data.mode!=='exploration'||!Array.isArray(data.places))throw new Error('invalid catalogue');
  const read=async path=>{const r=await fetch(path);if(!r.ok)throw Error('Public catalogue unavailable');return r.json();};
  const [a,b,registry]=await Promise.all(['data/alamein-01.json','data/alamein-02.json','data/canonical-routes.json'].map(read));
  const places=canonicalizePlaces([...data.places,...adaptAlameinPlaces([...a,...b])]);
  const params=new URLSearchParams(location.search);
  const city=['new-capital','new-alamein'].includes(params.get('city'))?params.get('city'):'';
  $('serviceCity').value=city;
  const hrefFor=id=>'services.html?'+new URLSearchParams({...(city?{city}:{}),...(id?{service:id}:{})});
  $('serviceCity').addEventListener('change',()=>{const next=$('serviceCity').value;location.assign('services.html'+(next?'?city='+encodeURIComponent(next):''));});
  const discovery=serviceDiscovery(places,registry,city);
  const scoped=places.filter(p=>registeredPath(registry,p.id)&&(!city||(p.city||'new-capital')===city));
  $('serviceCoverage').textContent=discovery.length+' مسارات استكشاف · '+scoped.filter(p=>p.kind==='Service'||placePurpose(p)==='public-counter'||p.kind==='Bank').length+' سجلًا لمواقع خدمات أو مواقع مالية في الدليل (ليست خدمات معتمدة)';
  $('serviceInventory').href=directoryReturnUrl({filters:{city,kind:'Service'}});
  const permitted=new Set(['Research','Source Confirmed','Contact Verified','Published']);
  if(!places.every(p=>permitted.has(p.verification)))throw new Error('unapproved status');
  const requested=new URLSearchParams(location.search).get('service')||location.hash.replace(/^#service-/,'');
  const selected=discovery.some(g=>g.id===requested)?requested:'';
  const cards=[];
  if(selected)$('serviceNav').append(anchor('← جميع الخدمات',hrefFor(''),'service-jump'));
  else $('serviceGroups').classList.add('discovery-card-grid');
  for(const group of discovery){
    const entries=group.entries;
    if(!entries.length)continue;
    const href=hrefFor(group.id);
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
    const journey=create('div','cg-service-journey');
    for(const [n,label,desc] of [['01','حدد احتياجك','اقرأ نطاق الخدمة المسجل.'],['02','راجع الجهة','افحص المصدر وقناة التقديم.'],['03','تأكد قبل التحرك','تحقق من المتطلبات والمواعيد والدخول.']]){const step=create('div');step.append(create('span','cg-kicker',n),create('h3','',label),create('p','',desc));journey.append(step);}
    section.append(journey,create('p','cg-service-note','الأهلية والمستندات والرسوم والإجراءات غير معتمدة ضمن هذا المسار؛ راجع المصدر الرسمي.'));

    const list=create('div','service-entities');
    for(const place of entries){
      const expectedPath='/'+(place.city==='new-alamein'?'alamein/'+encodeURIComponent(place.id)+'.html':'places/'+encodeURIComponent(place.slug)+'.html');
      const path=registeredPath(registry,place.id);
      if(path!==expectedPath)continue;
      const detailHref=path+'?return='+encodeURIComponent(directoryReturnUrl({filters:{city:place.city||'new-capital'}}));
      const article=create('article','service-entity');
      const main=create('div','service-entity__main');
      main.append(create('span','service-entity__location',(place.city==='new-alamein'?'العلمين الجديدة':'العاصمة الإدارية')+' · '+(place.zone||'المنطقة قيد المراجعة')));
      const h=create('h3');h.append(anchor(place.name_ar,detailHref));main.append(h);
      main.append(create('p','service-entity__scope',place.service_type||'نطاق الخدمة قيد التحديد بالمصدر'));
      const channels=channelContext(place);
      const info=create('div','cg-service-channels');
      info.append(create('p','','القناة الرقمية: '+channels.digital),create('p','','القناة الحضورية: '+channels.physical));main.append(info);
      const stamps=create('div','service-entity__status');
      stamps.append(create('span','source-status '+(place.verification==='Research'?'source-status--research':'source-status--source'),sourceStatusLabel(place)));
      stamps.append(create('span','visit-status visit-status--'+(place.public_access==='Walk-in Confirmed'?'walkin':place.public_access==='By Appointment'?'appointment':'unknown'),visitStatusLabel(place)));
      main.append(stamps);
      const actions=create('div','service-entity__actions');
      actions.append(anchor('تفاصيل الجهة وشروط الزيارة ←',detailHref,'service-entity__action'));
      if(safeExternalUrl(place.source_url)){const src=anchor('مصدر المعلومات',place.source_url,'service-entity__source');src.target='_blank';src.rel='noopener noreferrer';actions.append(src);}
      article.append(main,actions);list.append(article);
    }
    section.append(list);$('serviceGroups').append(section);
  }
  // Imported services are independent of the curated discovery pathways.
  const serviceResponse=await fetch('data/institutional-services.json',{cache:'no-store'}).catch(()=>null);
  if(serviceResponse?.ok){
    const snapshot=await serviceResponse.json().catch(()=>null);
    const released=snapshot?.schema_version==='1.0'&&Array.isArray(snapshot.services)?releasedInstitutionalServices(snapshot.services):[];
    const profiles=approvedServiceProfiles(released,registry,city);
    if(profiles.length){
      const section=create('section','service-group');
      section.id='service-institutional';
      section.append(create('h2','','الخدمات المؤسسية المعتمدة'));
      for(const service of profiles){
        const item=create('article','service-entity');
        item.append(create('h3','',service.name||service.id));
        const source=anchor('المصدر الرسمي',service.source);source.target='_blank';source.rel='noopener noreferrer';item.append(source);for(const [label,value] of [['الأهلية',service.eligibility],['المتطلبات',service.requirements],['القناة',service.channel]])if(value)item.append(create('p','',label+': '+value));for(const provider of service.providers){const p=places.find(p=>p.id===provider.id);if(p)item.append(anchor(p.name_ar,provider.path));}
        section.append(item);
      }
      $('serviceGroups').append(section);
      $('serviceNav').append(anchor('الخدمات المؤسسية المعتمدة','#service-institutional','service-jump'));
    }
  }
  const input=$('serviceSearch');
  if(selected){input.hidden=true;document.querySelector('label[for="serviceSearch"]').hidden=true;}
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
