// CG-UX-00G: opt-in responsive compositions for reviewed public projections.
import {EXPERIENCE_TYPES,escapeHtml,renderEntityCard,renderEntityDetail,renderEmpty} from './ui-components.mjs';
const layouts=Object.freeze({corporate:'list',government:'grouped',building:'gallery',service:'tasks',city:'editorial',district:'gallery',finance:'list',sector:'taxonomy',relationship:'grouped'});
const esc=escapeHtml;
export function renderDiscovery(type,records,{heading='استكشف الدليل'}={}){
 if(!EXPERIENCE_TYPES.includes(type)||!Array.isArray(records))return '';
 const cards=records.filter(p=>p?.type===type).map(renderEntityCard).filter(Boolean);
 return '<section class="cg-experience cg-discovery cg-discovery--'+type+'" dir="rtl"><header class="cg-discovery__head"><h2>'+esc(heading)+'</h2><p role="status">'+cards.length+' سجل في نطاق العرض</p></header><div class="cg-results cg-results--'+layouts[type]+'">'+(cards.join('')||renderEmpty())+'</div></section>';
}
export function renderResponsiveDetail(p){const html=renderEntityDetail(p);return html?'<div class="cg-experience cg-detail cg-detail--'+p.type+'" dir="rtl">'+html+'</div>':'';}
// Native disclosure remains usable without script; caller supplies already-rendered trusted filter controls separately.
// This primitive does not construct query parameters or change publication mode.
export function renderFilterDisclosure({id,label='خيارات التصفية'}={}){
 if(typeof id!=='string'||!/^cg-[a-z][a-z0-9-]*$/.test(id))return '';
 return '<details class="cg-filter-disclosure"><summary>'+esc(label)+'</summary><div class="cg-filter-fields" id="'+id+'"></div></details>';
}
