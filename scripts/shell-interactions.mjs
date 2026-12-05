// Native disclosures keep links and search available without JavaScript.
const form=document.querySelector('.cg-global-search');
if(form){
 const params=new URLSearchParams(location.search);
 const city=form.elements.namedItem('city'),q=form.elements.namedItem('q');
 if(location.pathname.startsWith('/alamein/'))city.value='new-alamein';
 else if(location.pathname.startsWith('/places/'))city.value='new-capital';
 else if(['new-capital','new-alamein'].includes(params.get('city')))city.value=params.get('city');
 if(params.has('q'))q.value=params.get('q').slice(0,120);
}
const header=document.querySelector('.site-header');
if(header){
 const disclosures=[...header.querySelectorAll('.cg-nav-disclosure')];
 for(const d of disclosures)d.addEventListener('toggle',()=>{if(d.open)for(const other of disclosures)if(other!==d)other.open=false;});
 document.addEventListener('click',e=>{for(const d of header.querySelectorAll('details[open]'))if(!d.contains(e.target))d.open=false;});
 header.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const open=e.target.closest('details[open]')||header.querySelector('details[open]');if(open){open.open=false;open.querySelector('summary')?.focus();e.preventDefault();}});
}
