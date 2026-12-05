import {readFileSync} from 'node:fs';
const r=JSON.parse(readFileSync(process.argv[2]||'qa-results/lighthouse.json','utf8'));
if(r.runtimeError)throw Error(r.runtimeError.message||'Invalid Lighthouse run');
const checks=[
 ['performance',r.categories.performance.score,0.9,'min'],
 ['accessibility',r.categories.accessibility.score,0.95,'min'],
 ['LCP',r.audits['largest-contentful-paint'].numericValue,2500,'max'],
 ['CLS',r.audits['cumulative-layout-shift'].numericValue,0.1,'max'],
 ['TBT',r.audits['total-blocking-time'].numericValue,200,'max']
].map(([metric,actual,budget,op])=>({metric,actual,budget,pass:Number.isFinite(actual)&&(op==='min'?actual>=budget:actual<=budget)}));
console.log(JSON.stringify(checks));
if(checks.some(c=>!c.pass))process.exitCode=1;
