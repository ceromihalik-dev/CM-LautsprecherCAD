'use strict';
require('./crossover.js');
require('./measured.js');
const assert=require('node:assert/strict');
const {parse,solve}=Measured;
const eq=(a,b,t=1e-8)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<t,a+' statt '+b);
const flat=(m,a=0)=>[[200,m,a],[20000,m,a]];
const ideal={lf:flat(90),hf:flat(90),lt:flat(4),ht:flat(8)};
const file='\ufeff* Test\r\n# Kommentar\n; Freitext\n! Kopf\n 2.0e2\t89,5  -125,8\n2e4 90 170 // Ende';
assert.deepEqual(parse(file,'frd'),[[200,89.5,-125.8],[20000,90,170]]);
assert.deepEqual(parse('200;4,2;0\n20000;4,2;0','zma'),flat(4.2));
assert.deepEqual(parse('200, 89.5, 0\n20000,89.5,0','frd'),flat(89.5));
for(const invalid of ['20 3\n30 4','12 0 1\n30 5 0','100 -3 0\n200 5 0','10 8 0\n9 8 0','0 8 0\n2 8 0','100 8 0\n100 8 1','12 8 0','12 4 0\n14 4 NaN','12 4 0\n14 4 1e500','23 4.5 0 1\n30 4 0'])assert.throws(()=>parse(invalid,'zma'));
const long=Array.from({length:15000},(_,i)=>(i+1)+' 8 0').join('\n');
assert.equal(parse(long,'zma').length,15000);
assert.throws(()=>parse(long+'\n16000 8 0','zma'),/15.000/);
assert.throws(()=>parse(file,'txt'));
for(const order of [1,2]){
  const x=Cross.calc({freq:2000,order,low:4,high:8});
  const response=solve(x,ideal,false), flipped=solve(x,ideal,true);
  assert.equal(response.length,601);
  for(const [i,p] of response.entries()){
    eq(p.hz,200*100**(i/600));
    const [l,h]=x.response(p.hz);
    eq(p.low,90+l);eq(p.high,90+h);eq(p.ohm,x.impedance(p.hz));
    eq(p.ohm,flipped[i].ohm);eq(p.low,flipped[i].low);eq(p.high,flipped[i].high);
    if(order===1)eq(p.sum,90);
  }
  if(order===2){eq(response[300].sum,-300);eq(flipped[300].sum,93.01029995664);}
  // Reference values independently derived by reducing parallel impedances and forming the series divider.
  const real={lf:flat(86.4,-10),lt:flat(6,30),hf:flat(90.1,60),ht:flat(9,-35)};
  const [ohm,l,h,s,rev]=order===1?[9.39563860608426,83.15488908486495,85.61322288958729,84.82224137283805,89.2343364266575]:
    [4.489572763650286,86.9115252244738,88.1127504923078,71.78812461636008,93.54525533112496];
  const a=solve(x,real,false)[300],b=solve(x,real,true)[300];
  eq(a.ohm,ohm);eq(a.low,l);eq(a.high,h);eq(a.sum,s);eq(b.sum,rev);
  const wrapped=solve(x,{...real,lf:[[200,80,170],[20000,92.8,-170]],lt:[[200,4,0],[20000,8,60]]})[300];
  const expected=solve(x,{...real,lf:flat(86.4,180)})[300];
  eq(wrapped.sum,expected.sum);eq(wrapped.ohm,expected.ohm);
  const overlap=solve(x,{...ideal,hf:[[150,90,0],[6200,90,0]],lt:[[900,8,0],[12000,8,0]]});
  eq(overlap[0].hz,900);eq(overlap.at(-1).hz,6200);
  assert.throws(()=>solve(x,{...ideal,ht:[[20000,8,0],[40000,8,0]]}),/gemeinsamen/);
  assert.throws(()=>solve(x,{...ideal,lf:null}));
  assert.throws(()=>solve(x,{...ideal,lt:[[20,0,0],[20000,8,0]]}));
}
console.log('PASS · FRD/ZMA-Import, Bereichsgrenzen, Phasensprung, komplexe Lasten, beide Polungen, 1. und 2. Ordnung.');
