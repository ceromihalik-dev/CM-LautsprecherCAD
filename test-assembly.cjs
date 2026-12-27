'use strict';
// Counts, mixed assemblies, migration and size constraints from the actual catalogue.
const assert=require('node:assert/strict');
require('./acoustic.js');require('./assembly.js');
const stock=require('./drivers.json');
const start=Box.parse(JSON.parse(require('node:fs').readFileSync(__dirname+'/examples/Kompaktbox-17.cmls')));
const edit=Assembly.edit;
const dims=p=>[p.w,p.h,p.d,p.port];
const baseNet=Box.solve(start).net;
const dd=stock.find(d=>d.model==='SPH-170');
const cmp=new Intl.Collator('de',{numeric:true,sensitivity:'base'}).compare;
for(let i=1;i<stock.length;i++)assert.ok((cmp(stock[i-1].brand,stock[i].brand)||cmp(stock[i-1].model,stock[i].model))<=0);
for(const maker of ['CARPOWER','JBL','Philips','Kenwood','Visaton','Focal','Eton'])assert(stock.some(d=>d.brand===maker));
assert.deepEqual(stock.filter(d=>d.model==='SONIC-10MK2').map(d=>[d.kind,d.fs,d.vas]),[['Hersteller',33,20],['Test',42,10.4]]);
assert(stock.filter(d=>/klang/i.test(d.publication)).length>90);
const roundtrip=p=>Box.parse(JSON.parse(JSON.stringify({format:'CM-LautsprecherCAD-2',project:p})));
const double=edit(start,'add',null,dd);
assert.equal(double.count,2);assert.equal(start.count,1);assert.deepEqual(double.extra,[]);
assert.deepEqual(roundtrip(double),double);
let box=double;
for(let n of [2,3,4,8,2,1]){
 box=edit(box,'count','lf',n);
 const res=Box.solve(box);
 assert.deepEqual(res.errors,[]);assert.equal(res.entries.length,n+2);
 assert.ok(Math.abs(res.net-n*baseNet)<.01);
 assert.ok(Math.abs(box.port-start.port*Math.sqrt(n))<=.005);
 assert.equal(box.fb,start.fb);
 if(n===2)assert.deepEqual(dims(box),dims(double));
}
assert.deepEqual(dims(box),dims(start));
const originalClosed={...start,type:'Geschlossen'};
const two=edit(originalClosed,'count','lf',2);
assert.ok(Math.abs(Box.solve(two).net-Box.solve(originalClosed).net*2)<.01);
assert.equal(two.port,originalClosed.port);
const fixed=edit({...start,auto:false},'count','lf',2);
assert.deepEqual(dims(fixed),dims(start));assert(Box.solve(fixed).errors.length>0);
assert.deepEqual(Box.solve(edit(fixed,'fit')).errors,[]);
const second=stock.find(d=>d.brand==='CARPOWER'&&d.model==='SONIC-10MK2');
let mixed=edit(double,'add',null,second);
assert.equal(mixed.extra.length,1);
assert.deepEqual(Box.solve(mixed).errors,[]);
assert.deepEqual(Box.solve(mixed).entries.map(q=>q.kind),['tw','extra','lf','lf','br']);
let promoted=edit(mixed,'main','e0');
assert.equal(promoted.bass.model,second.model);assert.equal(promoted.extra[0].qty,2);
assert.equal(edit(mixed,'remove','lf').bass.model,second.model);
assert.deepEqual(dims(edit(mixed,'remove','e0')),dims(double));
let empty=edit(edit(mixed,'remove','e0'),'remove','lf');
empty=edit(empty,'remove','ht');
assert.equal(Box.size(roundtrip(empty)),0);assert(Box.solve(empty).errors.length);
assert.equal(Box.solve({...empty,type:'Geschlossen'}).entries.length,0);
assert.equal(edit(empty,'add',null,dd).bass.model,dd.model);
assert.throws(()=>edit(mixed,'count','lf',11));assert.throws(()=>roundtrip({...mixed,sizing:{...mixed.sizing,net:-1}}));
assert.throws(()=>roundtrip({...mixed,count:8,extra:[{driver:second,qty:4}]}));
const tsOnly=stock.find(d=>d.brand==='JBL'&&!d.outer&&d.fs&&d.vas&&d.qts);
const incomplete=Box.solve(edit(start,'replace','lf',tsOnly));
assert(incomplete.sim&&incomplete.errors.some(e=>e.includes('Ausschnitt')));
const cadOnly=stock.find(d=>d.brand==='Philips'&&d.role!=='Hochton'&&d.outer&&d.cut&&d.depth&&!d.vas);
const mechanical=Box.solve(edit(start,'replace','lf',cadOnly));
assert.equal(mechanical.sim,null);assert.deepEqual(mechanical.errors,[]);
let tests=0,grid=0,limits=0;
for(const driver of stock.filter(d=>d.role!=='Hochton'&&d.outer&&d.cut&&d.depth)){
 const single=edit(start,'replace','lf',driver);
 for(const n of [1,2,4,8]){
  const p=edit(single,'count','lf',n),res=Box.solve(roundtrip(p));
  assert.equal(res.entries.length,n+2);
  if(p.pos)grid++;
  if(res.errors.length){
   // Vent diameter is bounded. An infeasible design must give an explicit error.
   assert(n===8&&p.port===400&&res.errors.every(e=>e.includes('Rohr kürzer')),driver.model+' '+res.errors);
   assert.equal(res.sim,null);limits++;
  }
  tests++;
 }
}
console.log('PASS · Katalog, Gruppen, Größenautomatik, geschlossene Box, Bassreflex, Format 1 und 2');
console.log({tests,grid,limits,from:dims(start),to:dims(double),baseNet,doubled:Box.solve(double).net});
