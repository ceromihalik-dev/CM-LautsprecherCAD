'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
require('./acoustic.js');require('./accessories.js');require('./chambers.js');require('./driver-cad.js');
const p=Box.parse(JSON.parse(fs.readFileSync(path.join(__dirname,'examples/Kompaktbox-17.cmls'))));
const testSVG=(s,W=700,H=460)=>{
 assert.match(s,/^<svg .*<\/svg>$/s);
 assert.ok(s.includes('viewBox="0 0 '+W+' '+H+'"'));
 assert.doesNotMatch(s,/NaN|undefined|Infinity|<script/);
 assert.equal((s.match(/<g>/g)||[]).length,(s.match(/<\/g>/g)||[]).length);
};
const r=Box.solve(p),initial=JSON.stringify([p,r]);
const file=(p,r)=>Cad3.files(p,r)['Einbauten.scad'];
const csv=(p,r)=>Cad3.files(p,r)['Einbaumasse.csv'];
assert.deepEqual(Object.keys(Cad3.files(p,r)),['Einbauten.scad','Einbaumasse.csv']);
testSVG(Cad3.render(p,r));
assert.ok(!file(p,r).includes('d1='));
assert.match(csv(p,r),/Hüllkörper/);
assert.match(csv(p,r),/Reflexrohr/);
assert.equal(JSON.stringify([p,r]),initial);

const frontUsages=[];
globalThis.CadIndex={get:q=>{
 frontUsages.push(q);
 return q===p.bass?{magnet:98,magnetDepth:35,flange:6}:q===p.tweet?{magnet:18}:null;
}};
const detailed=file(p,r);
assert.deepEqual(frontUsages,[p.tweet,p.bass]);
assert.match(detailed,/d1=[0-9.]+,d2=98/);
assert.match(detailed,/cylinder\(d=98, h=35\)/);
assert.match(detailed,/translate\(\[0,0,-6\]\)/);
assert.match(detailed,/cylinder\(d=18, h=0.1\)/);
assert.match(csv(p,r),/Hüllkörper mit Magnetkontur/);
assert.match(csv(p,r),/Magnetprofil/);
assert.match(Cad3.render(p,r),/#e0872c/);

// Matrix origins, local +X and mounting normals must match the CAD cabinet,
// including mirrored cuts on the left wall and on the rear.
const {w,h,d,t}=p,X=44,Y=66;
const cases={
 front:[[X,0,h-Y],[1,0,0],[0,1,0]],
 back:[[w-X,d,h-Y],[-1,0,0],[0,-1,0]],
 left:[[0,d-t-X,h-Y],[0,-1,0],[1,0,0]],
 right:[[w,t+X,h-Y],[0,1,0],[-1,0,0]],
 top:[[t+X,t+Y,h],[1,0,0],[0,0,-1]],
 bottom:[[t+X,t+Y,0],[1,0,0],[0,0,1]]
};
const accessories=Object.keys(cases).map((face,i)=>({
 face,x:X,y:Y,shape:i%2?'circle':'rect',w:26,h:i%2?26:18,outerW:36,outerH:i%2?36:24,
 depth:34,label:'=something();<script>&'
}));
const cab={...p,accessories};
const scad=file(cab,r),data=csv(cab,r);
assert.doesNotMatch(scad,/NaN|undefined|Infinity|something|<script/);
assert.ok(data.includes("'=something()"));
const matrices=[...scad.matchAll(/multmatrix\((\[.*?\])\) \{ \/\/ Nr\. \d+ · Zubehör/g)].map(v=>JSON.parse(v[1]));
assert.equal(matrices.length,6);
for(const [i,[origin,u,n]] of Object.values(cases).entries()){
 const column=j=>matrices[i].slice(0,3).map(row=>row[j]);
 assert.deepEqual(column(3),origin);assert.deepEqual(column(0),u);assert.deepEqual(column(2),n);
}
for(const angle of [0,32,90,120,180,270,359,-93]){
 for(const pitch of [-80,0,45,80]){
  const svg=Cad3.render(cab,r,{angle,pitch,zoom:1.04},880,615);
  testSVG(svg,880,615);
  assert.match(svg,/&lt;script&gt;&amp;/);
  assert.match(svg,/#9966c7/);
 }
}
const mid={brand:'Test',model:'M',role:'Mittelton',outer:143,cut:121,depth:67,ohm:8,fs:71,qts:.37,vas:6};
const four={...p,type:'Geschlossen',w:300,h:1120,d:340,t:20,loss:1.6,
 extra:[{driver:mid,qty:1},{driver:{...mid,model:'M2'},qty:1}],multi:{heights:[190,190,118],losses:[.5,.4,.15]}};
const multi=Box.solve(four);
assert.equal(multi.partitions.length,3);
frontUsages.length=0;
const parts=file(four,multi);
assert.deepEqual(frontUsages,[p.tweet,mid,four.extra[1].driver,p.bass]);
for(const {y} of multi.partitions)assert.ok(parts.includes('translate([20,20,'+(four.h-y-20)+']) cube([260,300,20])'));
assert.match(Cad3.render(four,multi),/#bb8b42/);
testSVG(Cad3.render(four,multi));

require('./fittings-art.js');
const handle={...p,accessories:[{...accessories[0],label:'Griffschale'}]};
assert.match(Cad3.render(handle,r,{angle:0,pitch:0}),/data-fitting-kind="handle"/);
assert.doesNotMatch(Cad3.render(handle,r,{angle:180,pitch:0}),/data-fitting-kind=/);

// Local STL previews replace the corresponding drawing only, never SCAD.
let f;
globalThis.CadMesh={
 has:q=>q===p.bass,
 draw(q,proj,e){
  assert.equal(q,p.bass);assert.equal(e,r.entries[1]);
  f=proj;
  return '<g data-mesh="1"></g>';
 }
};
for(const angle of [0,180]){
 const svg=Cad3.render(p,r,{angle,pitch:0});
 assert.ok(svg.includes('data-mesh="1"'));assert.ok(!svg.includes('Magnetprofil'));
 const A=f(0,0,0),B=f(0,0,100),C=f(100,0,0),D=f(0,100,0);
 assert.equal(A.length,3);
 assert.equal(A[2]>B[2],angle===0);
 assert.equal(C[0]>A[0],angle===0);
 assert.ok(D[1]>A[1]);
}
assert.equal(file(p,r),detailed);
globalThis.CadMesh.draw=()=>null;
assert.match(Cad3.render(p,r),/Magnetprofil/);
delete globalThis.CadMesh;delete globalThis.CadIndex;
assert.throws(()=>Cad3.render({...p,form:{id:'tl'}},r));
console.log('PASS · CAD Einbauten, 6 Montageflächen, Drehung, Kammern, Profile, Hüllkörper, SCAD, CSV und lokaler STL-Hook');
