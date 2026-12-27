'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
require('./forms-line.js');
const bass=require('./drivers.json').find(d=>d.model==='SPH-170'&&d.brand==='MONACOR');
const near=(x,y,tol=1e-8)=>assert(Math.abs(x-y)<tol,x+' ≠ '+y);
function fixture(id){
 const def=LineForms[id];
 const p={bass,tweet:null,count:1,extra:[],boxes:2,form:{id,...Object.fromEntries(Object.entries(def.fields).map(([k,v])=>[k,v[4]]))}};
 def.init(p);
 assert.equal(p.bass,bass);
 return p;
}
for(const [id,form] of Object.entries(LineForms)){
 const p=fixture(id),before=JSON.stringify(p),r=form.solve(p);
 assert.equal(JSON.stringify(p),before);
 assert.deepEqual(r.errors,[]);
 assert.equal(r.panels.reduce((s,q)=>s+q.qty,0),id==='tl'?7:10);
 const holes=r.panels.flatMap(q=>q.holes);
 assert.equal(holes.length,1);assert.equal(holes[0].d,150);
 for(const q of r.panels){
  assert(q.w>0&&q.h>0&&q.qty>0);
  for(const a of q.holes)assert(Math.min(a.x,a.y,q.w-a.x,q.h-a.y)>a.d/2);
 }
 assert(!/NaN|undefined|Infinity/.test(r.svg+r.scad));
 assert(r.svg.includes('viewBox=')&&r.scad.includes('cylinder('));
 assert(r.curveLabel.includes('Volumenstrom'));
 for(let i=0;i<=500;i++)assert(Number.isFinite(r.curve(10*50**(i/500))));
 for(const e of [{w:80},{t:100},{bass:{...bass,cut:null}},{count:2},{bass:{...bass,depth:2000}},{form:{...p.form,lossDB:-1}}]){
  const er=form.solve({...p,...e});
  assert(er.errors.length>0&&er.panels.length===0&&!er.curve);
 }
 if(process.argv[2]){
  fs.mkdirSync(process.argv[2],{recursive:true});
  for(const k of ['scad','svg'])fs.writeFileSync(path.join(process.argv[2],id+'.'+k),r[k]);
 }
}
const p=fixture('tl'),r=LineForms.tl.solve(p);
assert.deepEqual(r.panels.map(q=>[q.w,q.h]),[[229,1054],[229,922],[229,922],[318,1090],[229,318]]);
assert.equal(r.panels[0].holes[0].y,155);
// Constant-area folded line, closed above the driver, pressure zero at mouth.
// Exact transfer cosh(gamma * source offset) / cosh(gamma * complete length).
const mag=(f,L)=>Math.hypot(Math.sinh(p.form.lossDB*L*Math.LN10/20),Math.cos(2*Math.PI*f*L/343));
for(const f of [1,20,40,120,200,370,500])near(r.curve(f),20*Math.log10(mag(f,.155)/mag(f,2.144)));
const altered=(p,values)=>LineForms[p.form.id].solve({...p,form:{...p.form,...values}});
assert(altered(p,{lossDB:4}).curve(40)<r.curve(40));
assert(altered(p,{slot:90}).curve(40)!==r.curve(40));
for(const invalid of [{front:260},{gap:1000},{slot:1000},{offset:60}])assert(altered(p,invalid).errors.length>0);
const h=fixture('horn'),horn=LineForms.horn.solve(h);
const [deck,rear,cheek,wedge]=horn.panels;
assert.deepEqual([deck.w,deck.h,rear.w,rear.h],[554,232,554,232]);
assert.equal(deck.holes[0].y,116);
const length=h.d-2*h.t-h.form.rear;
const run=length*h.t/wedge.w;
const projected=h.t*Math.hypot(1,run/length);
near(h.form.throat+2*run+2*projected,h.w-2*h.t);
near(cheek.w,Math.hypot(length,run)+h.t*run/length);
assert(altered(h,{throat:200}).curve(140)!==horn.curve(140));
for(const invalid of [{throat:120},{throat:550},{rear:800},{rear:55}])assert(altered(h,invalid).errors.length>0);
// Independent, finer spatial mesh using right-end pressure/flow propagation
// with midpoint areas. The 64-section implementation should converge to it.
function hornReference(f){
 let a=0,b=0,c=1,d=0;
 const n=1024,step=length/n/1000,phase=2*Math.PI*f*step/343,alpha=step*h.form.lossDB*Math.LN10/20;
 for(let j=n-1;j>=0;j--){
  const area=(h.h-2*h.t)*(h.form.throat+2*run*(j+.5)/n)*1e-6;
  const z=1.2*343/area;
  const x=Math.cosh(alpha)*Math.cos(phase),y=Math.sinh(alpha)*Math.sin(phase);
  const u=Math.sinh(alpha)*Math.cos(phase),v=Math.cosh(alpha)*Math.sin(phase);
  [a,b,c,d]=[x*a-y*b+z*(u*c-v*d),x*b+y*a+z*(u*d+v*c),x*c-y*d+(u*a-v*b)/z,x*d+y*c+(u*b+v*a)/z];
 }
 return -20*Math.log10(Math.hypot(c,d));
}
for(const f of [10,40,100,120,155,200,250,300,330])near(horn.curve(f),hornReference(f),.03);
console.log('PASS · Transmissionline und Horn, analytische Viertelwellenleitung, 1024-Segment-Vergleich, Einbaugrenzen, Zuschnitt und Rohlinge');
