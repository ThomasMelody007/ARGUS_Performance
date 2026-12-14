// Run with node --test tests/supplement-safety.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../app.js'),'utf8');
const extract=(start,end)=>{const a=source.lastIndexOf(start),b=source.indexOf(end,a);assert.ok(a>=0&&b>a);return source.slice(a,b)};
const context=vm.createContext({});
vm.runInContext(extract('const spEvidence={','const spRules=')+extract('function canonicalIngredient(n)','function evidenceReview').split('const spEvidenceCategories=')[0]+extract('function parseActives(x)','function renderSafety()'),context);
const parse=s=>JSON.parse(JSON.stringify(vm.runInContext('parseActives({actives:'+JSON.stringify(s)+'})',context)));
test('vitamin D aliases and IU conversion',()=>{const r=parse('Vitamin D3 | 4000 | IU').rows[0];assert.equal(r.name,'vitamin d');assert.ok(Math.abs(r.amount-0.1)<1e-10);assert.equal(r.unit,'mg')});
test('mass conversions',()=>{const r=parse('creatine monohydrate | 5 | g\nzinc | 1000 | µg').rows;assert.equal(r[0].amount,5000);assert.equal(r[1].amount,1)});
test('invalid quantities flagged',()=>{assert.equal(parse('zinc | -2 | mg\niron | NaN | mg\ncalcium | 3 | unknown').invalid.length,3)});
test('non vitamin D IU remains separate',()=>{assert.equal(parse('vitamin A | 100 | IU').rows[0].unit,'IU')});
