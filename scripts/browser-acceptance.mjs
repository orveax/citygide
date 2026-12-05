import {chromium} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
const base=process.env.QA_BASE_URL||'http://127.0.0.1:8000';
const browser=await chromium.launch({headless:true});
const results=[];
try {
 for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:740}]){
  const context=await browser.newContext({viewport, reducedMotion:'reduce'});
  const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto(base+'/directory.html?city=new-alamein&q=NUCA',{waitUntil:'domcontentloaded'});
  assert.ok(response.ok());
  await page.waitForSelector('.place-card');
  const card=page.locator('.place-card').filter({has:page.locator('a[href*="ALM-001"]')});
  assert.equal(await card.count(),1);
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
  assert.equal(overflow,false,'horizontal overflow at '+viewport.width);
  assert.equal(await page.locator('.cg-global-search').count(),1);
  assert.equal(await page.locator('#cg-global-city').inputValue(),'new-alamein');
  assert.equal(await page.locator('#cg-global-q').inputValue(),'NUCA');
  if(viewport.width<1051){
   await page.locator('.mobile-nav > summary').click();
   assert.equal(await page.locator('.mobile-nav').getAttribute('open'),'');
   await page.keyboard.press('Escape');
   assert.equal(await page.locator('.mobile-nav').getAttribute('open'),null);
  }
  const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
  const findings=axe.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}));
  const href=await card.locator('a[href*="ALM-001"]').first().getAttribute('href');
  await page.goto(new URL(href,base+'/').href);
  await page.waitForFunction(()=>document.querySelector('#title')?.textContent.includes('البوليفار'));
  assert.equal(await page.locator('#visitBadge').count(),1);
  await page.goto(base+'/services.html');
  await page.waitForSelector('.service-group');
  assert.equal(await page.locator('#service-institutional').count(),0);
  await page.goto(base+'/buildings.html?id=NC-100');
  await page.waitForSelector('#building-NC-100');
  assert.equal(await page.locator('.building-associated__item').count(),3);
  await page.goto(base+'/buildings.html');
  await page.waitForSelector('.building-catalog-card');
  await page.selectOption('#buildingCity','new-capital');
  await page.fill('#buildingSearch','NC-100');
  assert.equal(await page.locator('.building-catalog-card').count(),1);
  await page.locator('.building-catalog-card a').click();
  await page.waitForSelector('#building-NC-100');
  await page.goto(base+'/districts.html');
  await page.waitForSelector('.city-district-card');
  const allDistricts=await page.locator('.city-district-card').count();
  await page.click('[data-city-filter="new-alamein"]');
  assert.equal(await page.locator('[data-city-filter="new-alamein"]').getAttribute('aria-pressed'),'true');
  const almLinks=await page.locator('.city-district-card a').evaluateAll(links=>links.map(a=>a.href));
  assert.ok(almLinks.length&&almLinks.every(url=>new URL(url).searchParams.get('city')==='new-alamein'));
  await page.click('[data-city-filter=""]');
  assert.equal(await page.locator('.city-district-card').count(),allDistricts);
  await page.goto(base+'/services.html');
  await page.waitForSelector('.discovery-card.service-group');
  await page.fill('#serviceSearch','التوثيق');
  await page.locator('.discovery-card.service-group:visible a[href*="service=notary"]').click();
  await page.waitForSelector('#service-notary .service-entity');
  assert.deepEqual(errors,[]);
  results.push({viewport,journey:'passed',overflow,axe:findings});
  await context.close();
 }
  assert.ok(results.every(r=>r.axe.every(v=>!['critical','serious'].includes(v.impact))), 'Critical or serious accessibility violations');
} finally {await browser.close();mkdirSync('qa-results',{recursive:true});writeFileSync('qa-results/browser.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));}
