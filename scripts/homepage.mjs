// BR-13.2: homepage discovery only; no catalogue fetch or card renderer.
import {directoryReturnUrl} from './catalog.mjs';
import {emitMeasurement} from './measurement.mjs';
const form=document.getElementById('searchForm');
if(form){
 const params=new URLSearchParams(location.search);
 const city=form.elements.namedItem('city'),q=form.elements.namedItem('q');
 if(['new-capital','new-alamein'].includes(params.get('city')))city.value=params.get('city');
 if(params.has('q'))q.value=params.get('q').slice(0,120);
 // Preserve historical home URLs carrying advanced directory filters.
 if(['zone','kind','sector','purpose','sort','view','page'].some(key=>params.has(key))){
  location.replace(directoryReturnUrl({filters:Object.fromEntries(params),page:Number(params.get('page'))||1}));
 }else{
  form.addEventListener('submit',event=>{
   event.preventDefault();
   const filters={q:q.value,city:city.value};
   emitMeasurement('search_submitted',{context:'home',filterCount:Object.values(filters).filter(Boolean).length});
   location.assign(directoryReturnUrl({filters}));
  });
 }
}
