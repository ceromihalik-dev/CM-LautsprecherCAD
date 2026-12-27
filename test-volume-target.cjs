'use strict';
// Run with node test-volume-target.cjs
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
for(const m of ['wiring','ports','machining','acoustic','accessories','chambers','assembly','multi-filter','multi','volume-target'])require('./'+m+'.js');
const example=name=>Box.parse(JSON.parse(fs.readFileSync(path.join(__dirname,'examples',name+'.cmls'))));
const near=(x,y,tol=1e-8)=>assert(Math.abs(x-y)<=tol,x+' ≠ '+y);
const solve=(p,opts)=>{
 const before=structuredClone(p);
 const out=VolumeTarget.solve(p,opts);
 assert.deepEqual(p,before,'input project changed');
 if(out.proposal){
  const q=out.proposal,check=Box.solve(q);
  assert.deepEqual(out.errors,[]);
  assert.deepEqual(check.errors,[]);
  assert.notEqual(q.bass,p.bass);
  for(const key of ['pos','accessories','count','boxes','type','material','t','loss','auto','wire','wall','port','portShape','portW','portH','portR'])assert.deepEqual(q[key],p[key],key);
  if(p.multi){
   assert.deepEqual(q.multi.stack,p.multi.stack);
   assert.deepEqual(q.multi.losses,p.multi.losses);
  }
  assert(!q.sizing);
  near(check.net,out.rows[0].target,.001);
  near(check.gross,check.net+p.loss+check.pv,.0001);
  assert.equal(out.f3,check.sim?.f3??null);
  assert.equal(out.peak,check.sim?.peak??null);
  if(check.br){assert.equal(out.fb,q.fb);assert(check.L>=q.t&&check.L<q.d-q.t);}
  else assert.equal(out.fb,null);
  for(const [i,row] of out.rows.entries()){
   near(row.actual,check.chambers?.[i].net??check.net);
   near(row.current,Box.solve(p).chambers?.[i].net??Box.solve(p).net);
  }
  // All proposals must survive a project round-trip.
  Box.parse({format:'CM-LautsprecherCAD-4',project:q});
 }else assert(out.errors.length>0);
 return out;
};
const good=(...args)=>{const a=solve(...args);assert(a.proposal,a.errors.join('\n'));return a;};
const reject=(...args)=>{const a=solve(...args);assert.equal(a.proposal,null);return a;};
const box=example('Kompaktbox-17'),sealed={...box,type:'Geschlossen'};
const reference=good(sealed);
const target=box.bass.vas/(.5/box.bass.qts**2-1);
near(reference.rows[0].target,target);
near(Box.solve(reference.proposal).sim.qc,Math.SQRT1_2,.00001);
near(good({...sealed,count:2,boxes:7}).rows[0].target,2*target);
near(Box.solve(good(sealed,{qtc:.85}).proposal).sim.qc,.85,.00001);
near(good({...sealed,sizing:Assembly.base(sealed),auto:false},{targets:{lf:20}}).rows[0].target,20);
assert.match(reject(sealed,{qtc:.44}).errors.join(),/Qtc/);
assert.match(reject(sealed,{qtc:NaN}).errors.join(),/Qtc/);
for(const targets of [{lf:0},{lf:Infinity},{lf:10001},{bad:10},{ht:1}])reject(sealed,{targets});
reject({...box,bass:null,count:0});
reject({...box,form:{id:'fold'}});
const noTS={...box,bass:{...box.bass,fs:null,vas:null}};
assert.match(reject(noTS).errors.join(),/T\/S/);
const handmade=good(noTS,{targets:{lf:24}});
assert.equal(handmade.f3,null);assert.equal(handmade.fb,noTS.fb);
assert.match(handmade.warnings.join(),/T\/S/);
assert.equal(good({...sealed,bass:{...box.bass,fs:null}}).f3,null);
assert.match(reject({...box,bass:{...box.bass,cut:null}}).errors.join(),/Ausschnitt/);
reject({...sealed,bass:{...box.bass,depth:3000}});
reject({...sealed,pos:[{x:0,y:0},{x:0,y:0}]});
good({...sealed,pos:Box.solve(sealed).entries.map(({x,y})=>({x,y}))});

const br=good(box);
assert(br.f3>0&&br.f3<box.bass.fs&&br.peak<1);
assert(br.fb>=.5*box.bass.fs&&br.fb<=2*box.bass.fs);
assert.equal(good(box,{tune:false}).fb,box.fb);
near(good(box,{targets:{lf:24}}).rows[0].actual,24,.001);
reject(box,{targets:{lf:1200},tune:false});
for(const shape of ['oval','rect','rounded']){
 const q=structuredClone(box);Ports.setShape(q,shape);good(q);
}
for(const name of ['3-Wege','4-Wege','10-Chassis']){
 const p=example(name);
 for(const type of ['Geschlossen','Bassreflex']){
  const a=good({...p,type});
  assert.deepEqual(a.rows.map(v=>v.key),['lf',...p.extra.map((g,i)=>'e'+i),'ht']);
  assert.equal(a.rows.at(-1).target,null);
  for(const row of a.rows.slice(1,-1)){
   const d=row.driver;
   near(row.target,row.qty*d.vas/(.5/d.qts**2-1));
   if(Math.abs(row.target-row.actual)>.001)assert(a.warnings.some(s=>s.includes(row.name)));
  }
 }
}
const three=example('3-Wege'),targets={lf:50,e0:16,ht:12};
const explicit=good(three,{targets});
for(const row of explicit.rows)near(row.actual,targets[row.key],.001);
reject(three,{targets:{lf:50,e0:1,ht:1}});
const missing=structuredClone(three);
missing.extra[0].driver.vas=null;
const result=good(missing);
assert.equal(result.rows[1].target,null);
assert.match(result.warnings.join(),/T\/S/);
assert.equal(good(example('Mehrwege')).rows.length,1);

const d=box.bass;
const one=VolumeTarget.driver(d),two=VolumeTarget.driver(d,2);
near(one.closed,target);near(two.closed,2*target);
near(two.reflex,2*one.reflex,.01);near(one.fb,two.fb);
assert(one.fb>0&&one.reflex>0);
assert(Box.transfer(d,1,one.reflex,one.fb,7).peak<1);
assert.equal(VolumeTarget.driver(d,1,d.qts).closed,null);
assert.equal(VolumeTarget.driver({...d,fs:null}).closed,one.closed);
assert.equal(VolumeTarget.driver({...d,fs:null}).reflex,null);
assert.equal(VolumeTarget.driver({...d,fs:950}).fb,null);
for(const a of [VolumeTarget.driver(null),VolumeTarget.driver(box.tweet),VolumeTarget.driver(noTS.bass),VolumeTarget.driver(d,0),VolumeTarget.driver(d,11),VolumeTarget.driver(d,1,NaN)]){
 assert.deepEqual([a.closed,a.reflex,a.fb],[null,null,null]);assert(a.warnings.length);
}
console.log('VolumeTarget: T/S comparison, sealed, vented, multi-chamber, custom goals and constraints passed.');
