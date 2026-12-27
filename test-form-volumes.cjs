'use strict';
// Run with node test-form-volumes.cjs. All quantities are per physical box.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const m of ['wiring','ports','machining','acoustic','pa-mount','accessories','forms-bp',
 'forms-line','forms-open','forms-fold','forms-floor','forms-pabp','forms-top','forms'])require('./'+m+'.js');
const db=require('./drivers.json');
const seed=fs.readFileSync(path.join(__dirname,'examples/Kompaktbox-17.cmls'));
const near=(x,y,tol=1e-8)=>assert(Number.isFinite(x)&&Math.abs(x-y)<tol,x+' ≠ '+y);
const sum=(values,field)=>values.reduce((s,v)=>s+v[field]*v.qty,0);
const tube=(diameter,wall,depth)=>Math.PI*(diameter/2+wall)**2*depth/1e6;
const area=pts=>Math.abs(pts.reduce((a,[x,y],i)=>{
 const [x0,y0]=pts.at(i-1);return a+(x0-x)*(y0+y)/2;
},0));
function project(id){
 const p=Box.parse(JSON.parse(seed)),model=OpenForms[id]?'SPH-220HQ':'SPH-170';
 p.bass=Forms.preset(id,db)||db.find(x=>x.brand==='MONACOR'&&x.model===model);
 return Forms.init(p,id,db.find(d=>d.model==='CD-11Fe'));
}
function solve(p,changes={}){
 const q={...p,form:{...p.form,...changes}},before=JSON.stringify(q),r=Box.solve(q);
 assert.deepEqual(r.errors,[],p.form.id+' '+r.errors.join(' '));
 assert.equal(JSON.stringify(q),before,'Volume calculation must not change dimensions or tuning');
 return r;
}
const tubeCounts={bp4:[1,0],bp6:[1,1],pa12:[2,1],pa21:[3,2],pa218:[3,2],pa221:[3,2]};
const ids=Object.keys(Forms.defs);
assert.equal(ids.length,21);
for(const id of ids){
 const p=project(id),r=solve(p),v=r.volumes;
 const {w,h,d,t,form:f}=p,W=w-2*t,H=h-2*t,D=d-2*t;
 assert.deepEqual(v,solve({...p,boxes:3}).volumes,'Volumes per box for '+id);
 assert.deepEqual(Forms.defs[id].solve({...p,w:1}).volumes,[],'Invalid width for '+id);
 for(const q of v){
  assert.equal(typeof q.name,'string');
  assert(q.name.length&&['chamber','path','open'].includes(q.kind));
  assert(Number.isInteger(q.qty)&&q.qty>=1);
  assert(q.gross>0&&[q.gross,q.loss,q.port].every(x=>Number.isFinite(x)&&x>=0));
  if('fb' in q)assert(Number.isFinite(q.fb)&&q.fb>0);
  if(q.net===null)assert(r.volumeNote?.length>0);
  else{
   assert(q.net>0&&q.kind==='chamber');
   near(q.net+q.loss+q.port,q.gross);
  }
 }
 if(id==='open'){
  assert.deepEqual(v,[]);
  assert(r.volumeNote.includes('Schallwand'));
 }else if(id==='dipole'||id==='wdipole'){
  const pair=id==='wdipole';
  assert.deepEqual(v.map(q=>q.qty),[1,pair?2:1]);
  assert(v.every(q=>q.kind==='open'&&q.net===null));
  near(sum(v,'gross'),(pair?W-2*t:W)*H*(d-t)/1e6);
  near(v[0].gross,H*(pair?f.gap*(d-t):W*f.front)/1e6);
  const moved=solve(p,pair?{gap:f.gap+5}:{front:f.front+5}).volumes;
  assert(moved[0].gross>v[0].gross);
  near(sum(moved,'gross'),sum(v,'gross'));
 }else if(id==='tl'){
  assert.deepEqual(v.map(q=>q.kind),['path']);
  near(v[0].gross,W*(D*H-t*(H-f.gap))/1e6);
  near(solve(p,{gap:f.gap+10}).volumes[0].gross-v[0].gross,W*t*10/1e6);
 }else if(LineForms[id]){
  assert.deepEqual(v.map(q=>q.kind),['chamber','path']);
  assert(v.every(q=>q.net===null));
  near(v[0].gross,W*H*f.rear/1e6);
  near(r.length,D-f.rear);
  // Integrate the clear cross-section from the CAD edges, including each bend.
  const side=id==='horn'?r.cheek.slice(1,3).map(([x,y])=>[y,w/2-x]):
   [r.polygons[0][0],...r.polygons.slice(0,-1).map(poly=>poly[1])];
  near(v[1].gross,area([...side,...side.slice().reverse().map(([x,y])=>[x,-y])])*H/1e6);
  const moved=solve(p,{rear:f.rear+10}).volumes;
  near(moved[0].gross-v[0].gross,W*H*10/1e6);
  assert(moved[1].gross<v[1].gross);
 }else if(id==='fold18'){
  assert.deepEqual(v.map(q=>q.kind),['chamber','chamber','path']);
  near(v[0].gross,r.fold.volume);near(v[0].net,r.fold.net);near(v[0].loss,f.taken);
  near(v[1].gross,r.fold.front);
  // Subtract the three excluded areas and every mouth brace from the full
  // rectangle. The front chamber extends into the driver cutout in V4.
  const pts=n=>r.foldObstacles.find(o=>o.name===n).points;
  const [A,B]=pts('V1'),[C,F]=pts('V3'),[,,corner,heel]=pts('V4');
  const [front,turn]=pts('F1'),[,back]=pts('F2'),[top,end]=pts('F3');
  const free=(d-t-A[0])*H-area([A,B,C,F,corner,heel])-
   area([front,turn,back,[d-t,t]])-area([top,end,[d-t,h-t]]);
  const braces=r.foldObstacles.filter(o=>/^M/.test(o.name)).reduce((s,o)=>s+(o.x1-o.x0)*area(o.points),0);
  near(v[1].gross+v[2].gross,(W*free-braces)/1e6+tube(p.bass.cut,0,t)+f.cone,2e-5);
  const revised=solve(p,{taken:f.taken+1,cone:f.cone+2}).volumes;
  near(revised[0].net,v[0].net-1);near(revised[1].gross,v[1].gross+2);
  near(revised[2].gross,v[2].gross);
 }else if(tubeCounts[id]){
  const pa=!!PABPForms[id],bays=pa?p.count:1;
  assert.deepEqual(v.map(q=>q.qty),[1,bays]);
  near(sum(v,'gross'),D*(pa?H*(W-bays*t):W*(H-t))/1e6);
  near(v[0].gross,D*(pa?H*f.frontW:W*f.frontH)/1e6);
  for(const [i,prefix] of ['front','rear'].entries()){
   const n=tubeCounts[id][i],q=v[i];
   near(q.loss,f[prefix+'Loss']);
   near(q.port,n?n*tube(f[prefix+'D'],f.wall,f[prefix+'L']-t):0);
   near(q.net,r[prefix].net);
   if(n)near(q.fb,r[prefix].fb);else assert(!('fb' in q));
  }
  const moved=solve(p,pa?{frontW:f.frontW+2}:{frontH:f.frontH+2}).volumes;
  near(sum(moved,'gross'),sum(v,'gross'));assert(moved[0].gross>v[0].gross);
  near(sum(solve(p,{rearLoss:f.rearLoss+1}).volumes,'net'),sum(v,'net')-bays);
  if(pa){
   const closed=solve(p,{rearD:0}).volumes[1];
   assert(!('fb' in closed));near(closed.port,0);near(closed.net,v[1].net+v[1].port);
  }
 }else if(FloorForms[id]){
  assert.deepEqual(v.map(q=>q.qty),[1]);
  const R=H-f.portH-t,a=(f.angle||0)*Math.PI/180;
  const inset=(f.recess+t/Math.cos(a))*R+R*R*Math.tan(a)/2;
  near(v[0].gross,W*((d-t)*H-inset-f.portL*(f.portH+t))/1e6);
  near(v[0].port,0);near(v[0].loss,f.loss+(p.count===2?70*R*t/1e6:0));
  near(v[0].net,r.floor.net);near(v[0].fb,r.floor.fb);
  near(solve(p,{portL:f.portL+2}).volumes[0].gross,v[0].gross-2*W*(f.portH+t)/1e6);
 }else if(TopForms[id]){
  assert.deepEqual(v.map(q=>q.qty),[1]);
  const theta=Math.atan((w-f.rearW)/2/d);
  near(v[0].gross,H*D*((w+f.rearW)/2-2*t/Math.cos(theta))/1e6);
  near(v[0].port,2*tube(f.airD,f.wall,f.tubeL-t));
  near(v[0].loss,f.loss);near(v[0].net,r.top.net);near(v[0].fb,r.top.fb);
  near(solve(p,{loss:f.loss+1}).volumes[0].net,v[0].net-1);
 }else assert.fail(id);
}
console.log('Kammervolumina für '+ids.length+' Sonderformen erfolgreich geprüft.');
