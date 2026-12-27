'use strict';
const assert=require('node:assert/strict');
require('./acoustic.js');require('./accessories.js');require('./buy.js');require('./crossover.js');
const ds=require('./drivers.json'),db=require('./suppliers.json');
const rows=Purchase.catalog(ds);
const base=Box.parse(JSON.parse(require('node:fs').readFileSync(__dirname+'/examples/Kompaktbox-17.cmls')));
const x=Cross.calc({freq:3000,order:2,low:8,high:8});
const project=Purchase.plan(base,Box.solve(base),x);
for(const row of rows.concat(project)){
 assert.equal(row.links.length,8);
 assert.deepEqual(row.links.slice(0,4).map(s=>s.shop),['Conrad','Reichelt','Pollin','TME']);
 for(const {url} of row.links)assert(url.startsWith('https://www.google.com/search?q=site%3A'));
 for(const {url} of row.direct)assert.equal(new URL(url).protocol,'https:');
}
for(const v of db.filter(q=>q.brand))assert(ds.some(d=>d.brand===v.brand&&d.model===v.model&&d.ohm===v.ohm));
for(const a of Accessories.catalog.slice(0,6))assert(Purchase.part(a).direct.length);
assert(project.find(a=>a.label.startsWith('L1')).direct.some(a=>a.value==='0.6 mH'));
assert(project.find(a=>a.label.startsWith('C2')).direct.some(a=>a.value==='4.7 µF'));
assert.equal(Purchase.driver({...base.bass,ohm:7.5}).direct.length,0);
assert(Purchase.csv([Purchase.driver({...base.bass,brand:'=1+1'})]).includes("'=1+1"));
assert.equal(Purchase.csv(rows).trim().split('\n').length,rows.length+1);
console.log('PASS Bezugsquellen',rows.length,'Katalogzeilen',db.length,'Artikellinks',rows.filter(a=>a.type==='Chassis'&&a.direct.length).length,'Chassisprofile mit Artikeln');
