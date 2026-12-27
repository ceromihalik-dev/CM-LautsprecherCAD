'use strict';
// Exercise the PA projection with real starter data, including the second
// physical plate represented by a shared panel in the bandpass templates.
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const m of ['acoustic','machining','accessories','pa-mount','forms-top','forms-floor','forms-pabp','forms-fold','forms','pa-cad','driver-cad'])require('./'+m+'.js');
const db=require('./drivers.json'),cad=require('./cad-data.json');
globalThis.CadIndex={get:d=>cad.find(q=>q.brand===d.brand&&q.model===d.model&&d.ohm===q.ohm)};
const base=JSON.parse(fs.readFileSync(__dirname+'/examples/Kompaktbox-17.cmls')).project;
const init=id=>Forms.init({...structuredClone(base),bass:Forms.preset(id,db)},id,db.find(v=>v.model==='CD-11Fe'));
const close=(a,b)=>assert(Math.abs(a-b)<.0001,a+' vs '+b);
const near=(a,b)=>a.forEach((v,i)=>close(v,b[i]));
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const valid=s=>assert.doesNotMatch(s,/NaN|Infinity|undefined|<script/);
let meshes=0,projections=0,boards=0,accessories=0;
for(const id of Object.keys(Forms.drivers)){
 const p=init(id),r=Box.solve(p),{w,h,d,t}=p;
 assert.deepEqual(r.errors,[],id);
 assert(PaCad.supported(p));
 const before=JSON.stringify([p,r]);
 const scene=PaCad.scene(p,r);
 assert.equal(scene.boards.length,r.panels.reduce((s,q)=>s+q.qty,0));
 for(const b of scene.boards){
  boards++;
  assert.equal(b.points.length,8);
  for(const pt of b.points)assert(pt.every((v,i)=>v>=-.0001&&v<=[w,h,d][i]+.0001),id+' / '+b.name);
 }
 const drivers=scene.items.filter(v=>v.driver===p.bass);
 assert.equal(drivers.length,p.count);
 assert.equal(scene.items.filter(v=>v.port).length,r.ports?.length||0);
 for(const item of scene.items){
  const {u,v,n}=item;
  for(const axis of [u,v,n])close(dot(axis,axis),1);
  close(dot(u,v),0);close(dot(u,n),0);close(dot(n,v),0);
 }
 const coord=Cad3.files(p,r);
 assert.equal(coord['Einbauten.scad'],undefined,'Never add a generic cuboid to the PA model');
 const csv=coord['Einbaumasse.csv'];valid(csv);
 assert.equal(csv.trim().split('\r\n').length,1+scene.items.length);
 for(const [i,row] of csv.trim().split('\r\n').slice(1).entries()){
  const cols=row.split(';').map(s=>Number(s.replace(',','.')));
  const {center:[x,y,z],n}=scene.items[i];
  near(cols.slice(6,9),[x,z,h-y]);near(cols.slice(-3),[n[0],n[2],-n[1]]);
 }
 for(const [angle,pitch] of [[48,16],[0,0],[90,0],[180,0],[0,90],[-75,-35]]){
  const svg=Cad3.render(p,r,{angle,pitch,hideShell:pitch===90,route:pitch!==90});
  valid(svg);projections++;
  assert.equal((svg.match(/data-board=/g)||[]).length,6*scene.boards.filter(a=>pitch!==90||!a.shell).length);
  assert.equal(svg.includes('data-route='),!!r.fold&&pitch!==90);
 }
 if(r.fold){
  const b=drivers[0],{driver:[Z,H],axis:[a,s]}=r.fold;
  near(b.center,[w/2,h-H,Z]);near(b.n,[0,-a,-s]);near(b.v,[0,s,-a]);
  assert.deepEqual(b.sections.map(row=>row.map(v=>v||0)),[[460,0],[460,15],[412,15],[300,144],[220,174],[220,202]]);
  assert.equal(scene.route.length,r.foldStations.length);
  const q=structuredClone(p);q.form.shift+=.1;
  const shifted=PaCad.scene(q,Box.solve(q)).items[0];
  near(shifted.center,[w/2,h-H-.1*s,Z+.1*a]);
 }
 if(r.floor){
  const angle=r.floor.angle*Math.PI/180;
  for(const [i,a] of drivers.entries()){
   near(a.center,[r.floor.axes[i]+t,h-(r.floor.z0+r.floor.z1)/2,(r.floor.yA+r.floor.yB)/2]);
   near(a.n,[0,Math.sin(angle),Math.cos(angle)]);
  }
 }
 if(r.paLayout){
  for(const [i,v] of drivers.entries()){
   const wall=r.paLayout.walls[i];
   near(v.center,[wall.plane,h/2,d/2]);near(v.n,[wall.sign,0,0]);
  }
  const q=structuredClone(p);q.form.rearD=0;
  const closed=PaCad.scene(q,Box.solve(q));
  assert.equal(closed.items.filter(v=>v.port).length,r.front.n);
 }
 if(r.top){
  const ht=scene.items.find(v=>v.driver===p.tweet);
  near(ht.center,[w/2,t+p.form.hornY,145]);close(ht.D,p.tweet.depth);
  const horn=scene.items.find(v=>v.horn);
  close(horn.W,177);close(horn.A,202);
  close(scene.boards[0].points[2][0]-scene.boards[0].points[3][0],p.form.rearW);
 }
 // Test the local mesh projection at the mounting origin. The side-mounted
 // and tilted drivers must face in different directions even for the same mesh.
 let used=0;
 globalThis.CadMesh={has:()=>true,draw:(desc,project,e)=>{
  const item=scene.items.filter(a=>a.driver)[used++];
  assert.equal(desc,item.driver);near([e.x,e.y],[0,0]);
  const k=.9*Math.min(700/w,460/h),at=project(0,0,0);
  near(at,[350+k*(item.center[0]-w/2),230+k*(item.center[1]-h/2),-item.center[2]]);
  const end=project(0,0,1);
  near(end.map((v,i)=>v-at[i]),[k*item.n[0],k*item.n[1],-item.n[2]]);
  meshes++;return '<image data-cad-model="true"/>';
 }};
 const mesh=Cad3.render(p,r,{angle:0,pitch:0});
 assert.equal((mesh.match(/data-cad-model/g)||[]).length,Box.size(p));
 assert(!Cad3.render(p,r,{skipMesh:true}).includes('data-cad-model'));
 delete globalThis.CadMesh;
 assert.equal(JSON.stringify([p,r]),before);
 for(const face of Accessories.faces(p,r)){
  const q={...p,accessories:[{...Accessories.catalog[1],face:face.id,x:face.w/2,y:face.h/2}]};
  const all=PaCad.scene(q,r).items.filter(v=>v.fitting);
  assert.equal(all.length,face.qty);accessories+=all.length;
  for(const v of all){
   const [x,y,z]=v.center;
   if(v.side==='Deckel'||v.side==='Boden')near([x,z],[w/2,d/2]);
   if(face.paFace==='back')near([x,y,z],[w/2,h/2,d]);
   if(face.paFace==='pair')near([y,z],[h/2,d/2]);
   if(r.top&&['left','right'].includes(face.paFace))close(Math.min(x,w-x),r.top.slope*z);
  }
  valid(Cad3.render(q,r));
 }
 for(const a of [{w:60,h:60,d:60},{w:61,h:62,d:120,t:59},{w:60,d:62,t:60}]){
  const q={...p,...a},bad=Box.solve(q);
  assert(bad.errors.length);
  const art=Cad3.render(q,bad);valid(art);
  if(!bad.panels.length)assert(!art.includes('data-board'));
 }
}
console.log('PASS · PA-CAD · '+boards+' Platten · '+projections+' Ansichten · '+meshes+' Modelltransformationen · '+accessories+' Zubehörpositionen');
