'use strict';
// Run with node test-forms-open.cjs [--scad]. Rendering uses pipes only.
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
require('./forms-open.js');
const db=require('./drivers.json');
const solve=p=>OpenForms[p.form.id].solve(p);
const near=(x,y,e=1e-8)=>assert(Math.abs(x-y)<=e,x+' ≠ '+y);
function project(id,model='SPH-220HQ'){
 const bass=Object.freeze({...db.find(d=>d.model===model&&d.brand==='MONACOR')});
 const form={id};
 const def=OpenForms[id];
 for(const [k,[label,unit,min,max,value]] of Object.entries(def.fields)){
  assert(label&&unit==='mm'&&value>=min&&value<=max);
  form[k]=value;
 }
 const p={bass,form};
 def.init(p);
 assert.equal(p.bass,bass);
 assert.equal(p.count,id==='wdipole'?2:1);
 return p;
}
function check(p,expected){
 const snapshot=structuredClone(p);
 const r=solve(p);
 assert.deepEqual(p,snapshot);
 assert.deepEqual(r.errors,[]);
 assert.equal(r.panels.reduce((s,q)=>s+q.qty,0),expected);
 assert.equal(r.panels.reduce((s,q)=>s+q.holes.length*q.qty,0),p.count);
 assert.equal(r.scad.match(/difference\(\)/g).length,p.count);
 assert.equal(r.scad.match(/%translate/g).length,p.count);
 assert.match(r.svg,/^<svg [^>]+viewBox=.*<\/svg>$/);
 assert(!/NaN|Infinity|undefined|<script/.test(r.svg+r.scad+JSON.stringify(r.stats)));
 assert(r.stats.every(a=>a.length===2&&a.every(k=>typeof k==='string'&&k.length)));
 assert(r.steps.length>1&&r.tips.length);
 for(const q of r.panels){
  assert(q.w>0&&q.h>0&&q.qty>=1);
  for(const c of q.holes){
   assert.equal(c.d,p.bass.cut);
   assert(Math.min(c.x,q.w-c.x,c.y,q.h-c.y)>=p.bass.outer/2-1e-5);
  }
 }
 if(r.curve){
  assert(r.curveLabel);
  for(let f=1;f<=20000;f*=1.01)assert(Number.isFinite(r.curve(f))&&r.curve(f)<=0);
  near(r.curve(2)-r.curve(1),20*Math.log10(2),.002);
 }
 return r;
}
function reject(p,regexp){
 const r=solve(p);
 assert.match(r.errors.join(' '),regexp);
 assert.equal(r.panels.length,0);
 assert.equal(r.scad,'');
 assert(!/NaN|Infinity/.test(r.svg));
}
// Integrate the triangulated solid independently and compare with the material
// inventory. The preview-only driver markers must never become part of a board.
function render(p,r){
 const cp=spawnSync('openscad',['-o','-','--export-format','asciistl','-'],{
  input:r.scad,encoding:'utf8',maxBuffer:12e6,timeout:60000});
 if(cp.error)throw cp.error;
 assert.equal(cp.status,0,cp.stderr);
 assert.doesNotMatch(cp.stderr,/WARNING:|ERROR:/);
 const edges=new Set(),tri=[],lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 let volume=0;
 for(const line of cp.stdout.split('\n')){
  if(!line.trim().startsWith('vertex '))continue;
  const v=line.trim().split(/\s+/).slice(1).map(Number);
  v.forEach((value,i)=>{lo[i]=Math.min(lo[i],value);hi[i]=Math.max(hi[i],value)});
  tri.push(v);
  if(tri.length<3)continue;
  const [a,b,c]=tri;
  volume+=(a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6;
  for(let i=0;i<3;i++){
   const u=tri[i],v=tri[(i+1)%3];
   if(!edges.delete(v+'|'+u)){assert(!edges.has(u+'|'+v));edges.add(u+'|'+v)}
  }
  tri.length=0;
 }
 assert.equal(edges.size,0);
 assert.deepEqual(lo,[0,0,0]);
 assert.deepEqual(hi,[p.w,p.form.id==='open'?p.t:p.d,p.h]);
 const area=d=>160*Math.sin(2*Math.PI/160)*d*d/8;
 const predicted=r.panels.reduce((s,q)=>s+q.qty*(q.w*q.h-q.holes.reduce((n,c)=>n+area(c.d),0)),0)*p.t;
 near(volume,predicted,predicted*.00002);
}
for(const [id,n] of [['open',1],['dipole',5],['wdipole',9]]){
 for(const model of ['SPH-170','SPH-220HQ']){
  const p=project(id,model),r=check(p,n);
  if(process.argv.includes('--scad')&&model==='SPH-220HQ')render(p,r);
  reject({...p,bass:null},/Chassis/);
  reject({...p,bass:{...p.bass,cut:null}},/Ausschnitt/);
  reject({...p,count:3},/Chassis/);
  reject({...p,extra:[{qty:1,driver:p.bass}]},/Chassis/);
  reject({...p,t:0},/positiv/);
  reject({...p,h:50},/Korb/);
  const control=Object.keys(OpenForms[id].fields)[0];
  reject({...p,form:{...p.form,[control]:NaN}},/zwischen/);
 }
}
const a=project('open');
Object.assign(a,{w:640,h:720,t:21,d:NaN});
Object.assign(a.form,{axis:390,offset:60});
const ra=check(a,1);
assert.deepEqual(ra.panels[0].holes[0],{x:380,y:330,d:194,label:'SPH-220HQ'});
near(ra.curve(343000/(2*520)),0);
near(ra.curve(343000/520),-100);
a.d=1600;
assert.equal(solve(a).scad,ra.scad);
a.form.offset=-240;
reject(a,/Korb/);
const h=project('dipole');
Object.assign(h,{w:420,h:510,t:19,d:380});
Object.assign(h.form,{front:140,axis:310});
const rh=check(h,5);
assert.deepEqual(rh.panels.map(q=>[q.w,q.h,q.qty]),[[382,472,1],[380,472,2],[420,380,2]]);
assert.equal(rh.panels[0].holes[0].y,181);
near(rh.curve(343000/760),0);
h.form.front=300;
reject(h,/Magnet/);
h.form.front=368;
reject(h,/freier Kanal/);
const w=project('wdipole');
Object.assign(w,{w:404,h:430,d:386,t:20});
Object.assign(w.form,{gap:84,projection:22});
const rw=check(w,9);
assert.deepEqual(rw.panels.map(q=>[q.w,q.h,q.qty]),[[386,390,2],[386,390,2],[404,386,2],[120,390,2],[84,390,1]]);
assert.deepEqual(rw.panels[0].holes[0],{x:193,y:195,d:194,label:'SPH-220HQ'});
assert.equal(rw.curve,undefined);
assert.equal(rw.stats[2][1],'40 mm');
assert.equal(rw.stats[3][1],'52 mm');
reject({...w,w:296},/Magnet/);
reject({...w,d:260},/Kanalabschlüssen/);
w.form.projection=42;
reject(w,/Mittelkanal/);
w.form.projection=3;
reject(w,/Xmax/);
// Optional catalogue-wide integration: geometry only, no assumption of
// acoustic suitability for the chosen form.
if(process.argv.includes('--catalog')){
 require('./forms.js');
 require('./acoustic.js');
 const source=require('node:path').join(__dirname,'examples/Kompaktbox-17.cmls');
 const template=JSON.parse(require('node:fs').readFileSync(source,'utf8')).project;
 const all=db.filter(d=>d.outer&&d.cut&&d.depth&&d.role!=='Hochton');
 for(const id of Object.keys(OpenForms)){
  for(const bass of all){
   const p=Forms.init({...template,bass},id);
   const q=Box.parse({format:'CM-LautsprecherCAD-3',project:p});
   assert.deepEqual(q.form,p.form);
   const r=Box.solve(q);
   assert.deepEqual(r.errors,[],id+' · '+bass.brand+' '+bass.model);
   assert(r.surface>0&&Number.isFinite(r.surface));
  }
 }
 console.log(all.length+' Katalogprofile in allen drei Geometrien geprüft.');
}
console.log('Offene Schallwand, H- und W-Dipol geprüft'+(process.argv.includes('--scad')?' · OpenSCAD-Volumen und Netze stimmen.':'.'));
