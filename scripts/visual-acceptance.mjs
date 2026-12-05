import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
const base=process.env.QA_BASE_URL||'http://127.0.0.1:8000';
const routes=[
 ['sectors','sectors.html','#sectorResults article'],['sector-profile','directory.html?sector=ict&q=Odoo','.place-card'],['home','index.html','.place-card'],['directory','directory.html','.place-card'],
 ['approved','approved.html','.place-card'],['explore','explore.html','.place-card'],
 ['place','alamein/ALM-001.html','#visitBadge'],['legacy-alamein','alamein.html','.alamein-entry'],
 ['services','services.html','.service-group'],['buildings','buildings.html','.building-catalog-card'],
 ['districts','districts.html','.city-district-card'],['about','about.html','main'],
 ['contact','contact.html','main'],['privacy','privacy.html','main'],['terms','terms.html','main'],['404','404.html','main']
];
const report=[];mkdirSync('qa-results/visual',{recursive:true});
const browser=await chromium.launch();
try {
 for(const viewport of [{width:1440,height:900},{width:768,height:1024},{width:390,height:844},{width:320,height:740}]){
  const context=await browser.newContext({viewport,reducedMotion:'reduce'});
  for(const [name,route,ready] of routes){
   const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
   const item={name,route,viewport,errors};report.push(item);
   try {
    const response=await page.goto(new URL(route,base+'/').href,{waitUntil:'domcontentloaded'});
    item.status=response?.status();
    await page.locator(ready).first().waitFor({state:'attached',timeout:10000});
    await page.evaluate(async()=>{await document.fonts.ready});
    await page.screenshot({path:'qa-results/visual/'+viewport.width+'-'+name+'.png',fullPage:true,animations:'disabled',timeout:20000});
    Object.assign(item,await page.evaluate(()=>({overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),lang:document.documentElement.lang,dir:document.documentElement.dir,h1:document.querySelectorAll('h1').length,bodyFont:getComputedStyle(document.body).fontFamily,brand:getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()})));
    item.pass=(item.status===200||(name==='404'&&item.status===404))&&item.overflow<=1&&item.lang==='ar'&&item.dir==='rtl'&&item.h1===1&&!errors.length;
   }catch(e){item.pass=false;item.failure=e.message;}
   await page.close();
  }
  await context.close();
 }
}finally{await browser.close();writeFileSync('qa-results/visual.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));}
if(report.some(r=>!r.pass))process.exitCode=1;
