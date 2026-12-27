'use strict';
// node test-forms-bp.cjs [--scad]
require('./forms-bp.js');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
const bass=require('./drivers.json').find(d=>d.model==='SPH-170'&&d.brand==='MONACOR');
const near=(x,y,tol=1e-8)=>assert(Number.isFinite(x)&&Math.abs(x-y)<tol*Math.max(1,Math.abs(y)),x+' versus '+y);
const mul=([a,b],[c,d])=>[a*c-b*d,a*d+b*c];
const plus=([a,b],[c,d])=>[a+c,b+d];
const scale=([a,b],n)=>[a*n,b*n];
// Independent dimensionful polynomial after eliminating both cavity pressures.
// GF = s² + Bf s / Ql + Bf², GR analogously. Closed rear uses GR = 1.
function ref(p,r,f){
 const fs=p.bass.fs,ql=p.form.ql;
 const g=fb=>[fb*fb-f*f,f*fb/ql];
 const u=g(r.front.fb),v=r.rear.fb?g(r.rear.fb):[1,0];
 const d=plus(mul([fs*fs-f*f,f*fs/p.bass.qts],mul(u,v)),
     plus(scale(v,-1*(f*fs)**2*p.bass.vas/r.front.net),
          scale(u,(r.rear.fb?-f*f:1)*fs*fs*p.bass.vas/r.rear.net)));
 const n=scale(plus(scale(v,r.front.fb**2),scale(u,-1*(r.rear.fb||0)**2)),-f*f);
 return 20*Math.log10(Math.hypot(...n)/Math.hypot(...d));
}
let curves=0;
for(const [id,m] of Object.entries(BPForms)){
 const six=id==='bp6';
 const p={bass,count:1,boxes:2,form:{id,...Object.fromEntries(Object.entries(m.fields).map(([k,v])=>[k,v[4]]))}};
 m.init(p);
 const r=m.solve(p);
 assert.deepEqual(r.errors,[]);
 assert.equal(p.bass,bass);assert.equal(r.panels.length,5);
 assert.equal(r.panels.reduce((s,v)=>s+v.qty,0),7);
 assert.deepEqual(r.panels.map(q=>[q.w,q.h,q.qty]),[[310,580,1],[310,580,1],[309,580,2],[274,309,2],[274,309,1]]);
 assert.deepEqual(r.panels[4].holes.map(c=>[c.x,c.y,c.d]),[[137,154.5,150]]);
 assert.equal(r.panels[0].holes.length,six?2:1);
 assert.equal(r.split,196);
 near(r.front.gross+r.rear.gross,(p.w-2*p.t)*(p.h-3*p.t)*(p.d-2*p.t)/1e6);
 for(const [i,c] of [r.front,r.rear].entries()){
   near(c.gross,c.net+c.loss+c.displaced);
   if(!c.fb){assert(!six&&i===1);continue;}
   const q=r.panels[0].holes[i];
   near(q.x,155);near(q.y,i?450.64:107);near(q.d,c.d+2*p.form.wall);
   const area=Math.PI*(c.d/2000)**2;
   const length=(c.L+.732*c.d)/1000;
   near(c.fb,343/(2*Math.PI)*Math.sqrt(area/((c.net/1000)*length)));
   near(c.displaced,Math.PI*(q.d/2000)**2*(c.L-p.t));
 }
 assert(!/NaN|undefined|Infinity/.test(r.svg+r.scad));
 assert(r.svg.includes('viewBox=')&&r.scad.includes('difference()'));
 near(r.curve(r.peak),0);assert.throws(()=>r.curve(0));
 for(const ql of [3,7,30])for(const fs of [26,38,53]){
   const q={...p,bass:{...bass,fs},form:{...p.form,ql}};
   const z=m.solve(q);
   assert.deepEqual(z.errors,[]);
   for(let i=0;i<=200;i++){
     const f=10*50**(i/200);
     near(z.curve(f),ref(q,z,f)-ref(q,z,z.peak));curves++;
   }
 }
 const bad=(values={},other={})=>m.solve({...p,...other,form:{...p.form,...values}});
 for(const c of [bad({frontL:12}),bad({frontL:400}),bad({frontH:530}),bad({frontD:160}),bad({frontLoss:30}),bad({ql:Infinity}),
    bad({},{w:185}),bad({},{count:2}),bad({},{bass:{...bass,depth:450}})]){
   assert(c.errors.length);assert.equal(c.scad,'');
 }
 if(six){
   assert(bad({rearL:400}).errors.length);
   assert(bad({},{bass:{...bass,depth:234}}).errors.length);
   const cancel=bad({frontH:263,rearL:p.form.frontL,rearD:p.form.frontD,rearLoss:p.form.frontLoss});
   assert(cancel.errors.length&&!cancel.curve);
 }
 const noCAD=bad({},{bass:{...bass,outer:null}});
 assert(noCAD.errors.length&&Number.isFinite(noCAD.curve(42)));
 const noTS=bad({},{bass:{...bass,fs:null}});
 assert(!noTS.curve&&noTS.scad&&!noTS.errors.length);
 if(process.argv.includes('--scad')){
   const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cm-bp-'));
   try{
     fs.writeFileSync(path.join(dir,'box.scad'),r.scad);
     execFileSync('openscad',['-o','box.stl','box.scad'],{cwd:dir,stdio:'inherit'});
     assert(fs.statSync(path.join(dir,'box.stl')).size>10000);
   }finally{fs.rmSync(dir,{recursive:true,force:true});}
 }
}
console.log('PASS · Bandpass 4 und 6, '+curves+' Referenzpegel, Rohrabstimmung, Nettovolumina, Zuschnitt und Fehlerfälle.');
