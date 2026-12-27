'use strict';
// Non-PA enclosures, including mismatched front and rear cut origins,
// horn mitres and assemblies with more than one copy of a cutting blank.
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const m of ['acoustic','machining','accessories','pa-mount','forms-line','forms-bp','forms-open','forms','pa-cad','driver-cad'])require('./'+m+'.js');
const db=require('./drivers.json'),cad=require('./cad-data.json');
globalThis.CadIndex={get:d=>cad.find(q=>q.brand===d.brand&&q.model===d.model&&d.ohm===q.ohm)};
const base=JSON.parse(fs.readFileSync(__dirname+'/examples/Kompaktbox-17.cmls')).project;
function init(id){
 const model=['open','dipole','wdipole'].includes(id)?'SPH-220HQ':'SPH-170';
 return Forms.init({...structuredClone(base),bass:db.find(d=>d.model===model&&d.kind==='Hersteller')},id);
}
const close=(a,b)=>assert(Math.abs(a-b)<.0001,a+' vs '+b);
const near=(a,b)=>a.forEach((v,i)=>close(v,b[i]));
const valid=s=>assert.doesNotMatch(s,/NaN|Infinity|undefined|<script/);
const ids=['bp4','bp6','tl','horn','hornexp','horncone','horn2','open','dipole','wdipole'];
let boards=0,projections=0,meshes=0,fittings=0;
assert(!PaCad.supported(base));
assert(!PaCad.supported({form:{id:'unknown'}}));
for(const id of ids){
 const p=init(id),{w,h,d,t,form:f}=p;
 if(id==='open')f.offset=-37;
 if(id==='dipole')f.front+=15;
 if(id==='tl')f.slot-=12;
 const r=Box.solve(p),before=JSON.stringify([p,r]);
 assert.deepEqual(r.errors,[],id);assert(PaCad.supported(p));
 const scene=PaCad.scene(p,r);
 assert.equal(scene.boards.length,r.panels.reduce((s,q)=>s+q.qty,0));
 for(const b of scene.boards){
  boards++;
  assert.equal(b.points.length,b.name.startsWith('Keilleiste')?6:8);
  assert.equal(new Set(b.points.map(v=>v.join(','))).size,b.points.length);
  for(const pt of b.points)assert(pt.every((v,i)=>v>=-.0001&&v<=[w,h,id==='open'?t:d][i]+.0001),id+' / '+b.name);
 }
 const drivers=scene.items.filter(v=>v.driver===p.bass),a=drivers[0];
 assert.equal(drivers.length,p.count);
 if(id==='bp4'||id==='bp6'){
  near(a.center,[w/2,t+f.frontH,d/2]);near(a.n,[0,1,0]);
  const pipes=scene.items.filter(v=>v.port);
  assert.equal(pipes.length,id==='bp4'?1:2);
  pipes.forEach((pipe,i)=>{
   const q=i?r.rear:r.front;
   near(pipe.center,[w/2,q.y,0]);near([pipe.D,pipe.W,pipe.bore],[q.L,q.outer,q.d]);
  });
 }else if(id==='tl'){
  near(a.center,[w/2,t+f.offset,0]);
  const bend=h-t-f.gap/2,back=d-3*t-f.front;
  near(scene.route[1],[w/2,bend,t+f.front/2]);near(scene.route[2],[w/2,bend,d-t-back/2]);
  near(scene.route.at(-1),[w/2,t+f.slot/2,d]);
 }else if(id.startsWith('horn')){
  const L=d-f.rear-2*t;
  near(a.center,[w/2,h/2,L+t]);near(a.n,[0,0,1]);assert(a.back);
  near(scene.route[0],[w/2,h/2,L]);near(scene.route[1],[w/2,h/2,0]);
  const cheeks=scene.boards.filter(b=>/Wange|Hornwange/.test(b.name));
  const n=id==='horn'?1:id==='horn2'?2:f.segments;
  assert.equal(cheeks.length,2*n);
  for(let i=0;i<n;i++){
   const left=cheeks[i].points,right=cheeks[n+i].points;
   left.forEach(([x,y,z],j)=>near(right[j],[w-x,y,z]));
   if(i>0){
    // Consecutive segments must share both edges of the bevel.
    near(left[0],cheeks[i-1].points[1]);near(left[3],cheeks[i-1].points[2]);
   }
   if(id!=='horn'){
    const [,distance,width]=r.hornTable[i+1];
    near(left[1],[(w-width)/2,t,L-distance]);
   }else near(left[2],[(w-f.throat)/2,t,L]);
  }
 }else if(id==='wdipole'){
  for(const [i,b] of drivers.entries()){
   const sign=i?1:-1;
   near(b.center,[(w+sign*f.gap)/2,h/2,d/2]);near(b.n,[sign,0,0]);
  }
 }else near(a.center,[w/2+(f.offset||0),h-f.axis,f.front||0]);
 const coord=Cad3.files(p,r);
 assert.deepEqual(Object.keys(coord),['Einbaumasse.csv']);
 const csv=coord['Einbaumasse.csv'];valid(csv);
 const data=csv.trim().split('\r\n').slice(1);
 assert.equal(data.length,scene.items.length);
 for(const [i,row] of data.entries()){
  const cols=row.split(';').map(s=>Number(s.replace(',','.')));
  const {center:[x,y,z],n}=scene.items[i];
  near(cols.slice(6,9),[x,z,h-y]);near(cols.slice(-3),[n[0],n[2],-n[1]]);
 }
 assert.equal(PaCad.hasRoute(p),scene.route.length>0);
 for(const [angle,pitch] of [[48,16],[0,0],[90,0],[180,0],[0,90],[-75,-35]]){
  const svg=Cad3.render(p,r,{angle,pitch,hideShell:pitch===90,route:pitch!==90});
  valid(svg);projections++;
  const visible=scene.boards.filter(a=>pitch!==90||!a.shell);
  assert.equal((svg.match(/data-board=/g)||[]).length,visible.reduce((n,b)=>n+b.points.length/2+2,0));
  assert.equal(svg.includes('data-route='),scene.route.length>0&&pitch!==90);
 }
 let used=0;
 globalThis.CadMesh={has:()=>true,draw:(desc,project,e)=>{
  const item=drivers[used++];
  assert.equal(desc,item.driver);near([e.x,e.y],[0,0]);
  const k=.9*Math.min(700/w,460/h),at=project(0,0,0);
  near(at,[350+k*(item.center[0]-w/2),230+k*(item.center[1]-h/2),-item.center[2]]);
  for(const [i,axis] of [item.u,item.v,item.n].entries()){
   const pt=project(+(i===0),+(i===1),+(i===2));
   near(pt.map((v,j)=>v-at[j]),[k*axis[0],k*axis[1],-axis[2]]);
  }
  meshes++;return '<image data-cad-model="true"/>';
 }};
 const mesh=Cad3.render(p,r,{angle:0,pitch:0});
 assert.equal((mesh.match(/data-cad-model/g)||[]).length,p.count);
 assert(!Cad3.render(p,r,{skipMesh:true}).includes('data-cad-model'));
 delete globalThis.CadMesh;
 for(const face of Accessories.faces(p,r)){
  const x=face.w*.41,y=face.h*.35;
  const q={...p,accessories:[{...Accessories.catalog[1],face:face.id,x,y}]};
  const all=PaCad.scene(q,r).items.filter(v=>v.fitting);
  assert.equal(all.length,face.qty);fittings+=all.length;
  for(const {center,side} of all){
   const b=scene.boards.find(b=>b.name===side);
   assert(b,id+' / '+side);
   center.forEach((v,i)=>{
    const coords=b.points.map(pt=>pt[i]);
    assert(v>=Math.min(...coords)-.001&&v<=Math.max(...coords)+.001);
   });
  }
  if(id==='tl'&&face.id==='s1')near(all[0].center,[w-t-x,t+f.slot+y,d]);
  if(id==='wdipole'&&face.id==='s3'){
   near(all[0].center,[t+x,t+y,0]);near(all[1].center,[w-t-x,t+y,0]);
  }
  valid(Cad3.render(q,r));
 }
 assert.equal(JSON.stringify([p,r]),before);
 const q={...p,w:60,h:60,d:60,t:40},bad=Box.solve(q);
 assert(bad.errors.length);
 const art=Cad3.render(q,bad);valid(art);
 assert(!art.includes('data-board'));
}
for(const id of ['hornexp','horncone']){
 const p=init(id);
 for(const n of [3,4,6,7,8]){
  p.form.segments=n;
  const r=Box.solve(p);assert.deepEqual(r.errors,[]);
  assert.equal(PaCad.scene(p,r).boards.length,8+2*n);
  valid(Cad3.render(p,r));
 }
}
console.log('PASS · CAD für '+ids.length+' weitere Bauformen · '+boards+' Platten · '+projections+' Ansichten · '+meshes+' Modelltransformationen · '+fittings+' Zubehörpositionen');
