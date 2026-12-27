'use strict';
// node test-pabp.cjs [--scad]
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const db=require('./drivers.json');
for(const m of ['ports','machining','acoustic','accessories','forms-pabp','forms','exports'])require('./'+m+'.js');
const near=(x,y,tol=1e-8)=>assert(Math.abs(x-y)<=tol*Math.max(1,Math.abs(y)),x+' versus '+y);
function fixture(id,model){
 const def=PABPForms[id],bass=db.find(d=>d.model===(model||def.driver)&&d.ohm===8);
 assert(bass,'Chassis fehlt für '+id);
 const p={title:def.name,material:'Birke Multiplex',boxes:2,type:'Geschlossen',bass,port:100,wall:3,fb:50,ql:7,freq:1200,target:110,order:1,loss:0,fill:'Ohne',tweet:null,extra:[],pos:null,auto:false,
  form:{id,...Object.fromEntries(Object.entries(def.fields).map(([k,a])=>[k,a[4]]))}};
 def.init(p);
 return p;
}
const plus=([a,b],[c,d])=>[a+c,b+d],mult=([a,b],[c,d])=>[a*c-b*d,b*c+a*d];
const gain=([x,y],a)=>[a*x,a*y];
// Alternate check: eliminate the cavity pressures from the network and use a
// dimensional transfer polynomial without the solver's Fs normalization.
function level(p,r,f){
 const {fs,qts,vas}=p.bass,F=r.front.fb,R=r.rear.fb,N=p.count;
 const h=fb=>[fb*fb-f*f,f*fb/p.form.ql];
 const A=h(F),B=R?h(R):[1,0];
 const mot=mult([fs*fs-f*f,f*fs/qts],mult(A,B));
 const a=gain(B,-((f*fs)**2)*N*vas/r.front.net);
 const b=gain(A,(R?-f*f:1)*fs*fs*vas/r.rear.net);
 const radiation=plus(gain(B,F**2),gain(A,-((R||0)**2)));
 return 20*Math.log10(f*f*Math.hypot(...radiation)/Math.hypot(...plus(mot,plus(a,b))));
}
function render(p,r){
 const cp=spawnSync('openscad',['-o','-','--export-format','asciistl','-'],{input:r.scad,encoding:'utf8',timeout:60000,maxBuffer:16000000});
 if(cp.error)throw cp.error;
 assert.equal(cp.status,0,cp.stderr);assert.doesNotMatch(cp.stderr,/WARNING:|ERROR:/);
 const open=new Set(),tri=[],lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 let volume=0;
 for(const row of cp.stdout.split('\n')){
  if(!row.trim().startsWith('vertex '))continue;
  const point=row.trim().split(/\s+/).slice(1).map(Number);
  point.forEach((v,i)=>{lo[i]=Math.min(lo[i],v);hi[i]=Math.max(hi[i],v);});
  tri.push(point);
  if(tri.length<3)continue;
  const [[a,b,c],[d,e,f],[g,h,i]]=tri;
  volume+=(a*(e*i-h*f)-b*(d*i-g*f)+c*(d*h-g*e))/6;
  for(let k=0;k<3;k++){
   const u=tri[k],v=tri[(k+1)%3];
   if(!open.delete(v+'|'+u)){assert(!open.has(u+'|'+v));open.add(u+'|'+v);}
  }
  tri.length=0;
 }
 assert.equal(open.size,0);
 assert.deepEqual(lo,[0,0,0]);assert.deepEqual(hi,[p.w,p.d,p.h]);
 const expected=r.panels.reduce((s,q)=>s+q.qty*(q.w*q.h-q.holes.reduce((a,c)=>a+96*Math.sin(2*Math.PI/96)*c.d**2/8,0)),0)*p.t;
 near(volume,expected,.00001);
}
// A synthetic STEP mounting profile on the transverse driver boards. The tube
// apertures must never receive driver bolts, including in twin cabinets.
function mounted(p){
 const {outer,cut,depth}=p.bass;
 const ring=(d,n)=>Array.from({length:n},(_,i)=>[Math.cos(2*Math.PI*i/n)*d/2,Math.sin(2*Math.PI*i/n)*d/2]);
 const mount={outerW:outer,outerH:outer,depth,thickness:p.t,axis:2,offset:8,
  outline:ring(outer,32),body:ring(cut-2,32),cut:{shape:'circle',w:cut,h:cut},
  holes:ring((outer+cut)/2,8).map(([x,y])=>({x,y,d:6.5}))};
 const project=Box.parse({format:'CM-LautsprecherCAD-4',project:{...p,bass:{...p.bass,mount}}});
 const r=Box.solve(project);assert.deepEqual(r.errors,[]);
 assert(!r.panels[0].machining?.some(q=>q.kind==='bolt'));
 const panel=r.panels[4];
 assert.equal(panel.machining.filter(u=>u.kind==='bolt').length,8);
 assert.equal(panel.machining.filter(u=>u.kind==='driver').length,1);
 const files=Plans.files(project,r.panels);
 assert(files['Plattensatz.scad']&&files['Bohrungen.csv']);
 assert.equal((files['Teil-05.dxf'].match(/\bCIRCLE\b/g)||[]).length,9);
 assert(Box.solve({...project,t:p.t+1}).errors.some(s=>s.includes('STEP')));
}
let n=0,probes=0;
for(const [id,m] of Object.entries(PABPForms)){
 const p=fixture(id),num=id==='pa218'||id==='pa221'?2:1,qty=id==='pa12'?3:num===2?7:5;
 const z=m.solve(p);
 assert.deepEqual(z.errors,[]);assert.equal(p.count,num);assert.equal(p.bass.ohm,8);
 const selected=Forms.init({...p,bass:Forms.preset(id,db)},id);
 assert.equal(selected.bass.model,m.driver);assert.deepEqual(selected.form,p.form);
 assert.equal(selected.count,num);assert.equal(selected.boxes,1);
 mounted(selected);
 for(const sealed of [false,true]){
  const project={...selected,boxes:2,form:{...selected.form,rearD:sealed?0:p.form.rearD}};
  const saved=JSON.stringify({format:'CM-LautsprecherCAD-4',project});
  const copy=Box.parse(JSON.parse(saved)),result=Box.solve(copy);
  assert.deepEqual(result.errors,[]);assert.equal(result.low,8/num);
  assert.deepEqual(copy.form,project.form);
  const files=Plans.files(copy,result.panels),nest=JSON.parse(files['Projekt.cmnest']);
  const tubes=sealed?z.front.n:qty;
  assert.equal(files['Gehäuseschnitt.svg'],result.svg);assert.equal(files['Gehaeuse.scad'],result.scad);
  assert.equal(files['Reflexrohre.csv'].trim().split(/\r?\n/).length,1+tubes);
  assert.equal(nest.format,'CM-Nesting-3');assert.equal(nest.files.length,5);
  assert.deepEqual(nest.files.map(o=>o.items[0].qty),[2,2,4,4,2*num]);
  assert.equal((nest.files[0].text.match(/\bCIRCLE\b/g)||[]).length,tubes);
  assert.equal((nest.files[4].text.match(/\bCIRCLE\b/g)||[]).length,1);
 }
 assert.equal(z.panels.length,5);assert.equal(z.panels[4].qty,num);
 assert.equal(z.panels[4].holes[0].d,p.bass.cut);assert.equal(z.panels[0].holes.length,qty);
 assert.equal(z.paLayout.walls.length,num);assert.equal(z.paObstacles.length,2*num+qty);
 const W=p.w-2*p.t,H=p.h-2*p.t,D=p.d-2*p.t;
 near(z.front.gross+num*z.rear.gross,(W-p.t*num)*H*D/1e6);
 near(z.paLayout.right-z.paLayout.left,p.form.frontW);
 for(const q of z.ports){
  assert(p.t+5<q.x-q.outer/2&&q.x+q.outer/2<p.w-p.t-5);
  assert(p.t+5<q.y-q.outer/2&&q.y+q.outer/2<p.h-p.t-5);
  const x0=q.x-q.outer/2,x1=q.x+q.outer/2;
  for(const obstacle of z.paObstacles.filter(a=>!a.name.startsWith('Reflexrohr'))){
   assert(x1<=obstacle.x||x0>=obstacle.x+obstacle.W||q.L<=obstacle.z);
  }
  for(const b of z.ports)if(q!==b)assert(Math.hypot(q.x-b.x,q.y-b.y)>=(q.outer+b.outer)/2+10);
 }
 for(const q of [z.front,z.rear]){
  near(q.gross,q.net+q.loss+q.displaced);
  const radii=q.d/2000,V=q.net/1000,L=(q.L+.732*q.d)/1000;
  near(q.fb,343/(2*Math.PI)*Math.sqrt(q.n*Math.PI*radii**2/(L*V)));
  near(q.displaced,q.n*Math.PI*(q.outer/2)**2*(q.L-p.t)/1e6);
 }
 assert(!/NaN|undefined|Infinity/.test(z.svg+z.scad));
 assert(z.svg.includes('viewBox=')&&z.scad.includes('difference()'));
 near(z.curve(z.peak),0);assert.throws(()=>z.curve(0));assert.equal(z.intervals.length,1);
 for(const sealed of [false,true])for(const ql of [3,7,30])for(const k of [.9,1,1.15]){
  const arg={...p,form:{...p.form,ql,frontL:p.form.frontL*k,rearD:sealed?0:p.form.rearD}};
  const r=m.solve(arg);
  assert.deepEqual(r.errors,[]);assert.equal(r.ports.length,sealed?r.front.n:qty);
  if(sealed){near(r.rear.net,r.rear.gross-r.rear.loss);assert.equal(r.rear.fb,null);}
  const peak=level(arg,r,r.peak);
  for(const f of [10,23.41,31,43.5,50,67,81.97,100,130,222.4,499]){
   near(r.curve(f),level(arg,r,f)-peak);probes++;
  }
  n++;
 }
 const alt=fixture(id,{pa12:'12NLW9300',pa21:'21SW115',pa218:'18SW100',pa221:'21SW115'}[id]);
 assert.deepEqual(m.solve(alt).errors,[]);
 for(const arg of [{bass:null},{count:3},{h:150},{w:50},{d:240},{t:1000},{bass:{...p.bass,depth:900}},{bass:{...p.bass,outer:0}},
   {form:{...p.form,rearD:8}},{form:{...p.form,frontLoss:500}},{form:{...p.form,frontD:450}},{form:{...p.form,rearD:330}},
   {form:{...p.form,frontL:p.d}},{form:{...p.form,frontL:10}},{form:{...p.form,frontW:60}},{form:{...p.form,ql:Infinity}}]){
  const q=m.solve({...p,...arg});assert(q.errors.length,id+' '+JSON.stringify(arg));assert.equal(q.curve,null);assert.equal(q.scad,'');
 }
 if(process.argv.includes('--scad'))render(p,z);
}
console.log('PASS · Vier PA-Bandpässe, '+n+' Abstimmungen, '+probes+' unabhängige Pegelvergleiche'+(process.argv.includes('--scad')?', vier geschlossene OpenSCAD-Körper und Holzvolumen':'')+'.');
