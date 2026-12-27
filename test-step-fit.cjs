'use strict';
// Run with node test-step-fit.cjs. Optionally supply a folder containing
// local OCCT meshes (model-index id + .f32, flat XYZ triangle arrays).
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
require('./cad-mesh.js');
require('./step-fit.js');

function fixture({axis=2,blind=false,shape='circle',sides=64}={}){
 const xyz=[];
 function tri(a,b,c){xyz.push(...a,...b,...c);}
 function quad(a,b,c,d){tri(a,b,c);tri(a,c,d);}
 function ring(n,fn){
  const points=Array.from({length:n},(_,i)=>fn(Math.cos(2*Math.PI*i/n),Math.sin(2*Math.PI*i/n)));
  points.push(points[0]);return points;
 }
 function band(a,b){for(let i=1;i<a.length;i++)quad(a[i-1],a[i],b[i],b[i-1]);}
 function cap(a,center){for(let i=1;i<a.length;i++)tri(center,a[i-1],a[i]);}
 // Flange with four countersinks. The Ø 8 head recess and Ø 4.2 shaft
 // have deliberately different radii. One optional blind bore has a floor.
 for(const x of [-25,25])for(const y of [-20,20]){
  const frame=z=>ring(48,(u,v)=>{
   const m=Math.max(Math.abs(u),Math.abs(v));return [x+25*u/m,y+20*v/m,z];
  });
  const rim=(z,r)=>ring(48,(u,v)=>[x+r*u,y+r*v,z]);
  const top=rim(-5,4),neck=rim(-2,2.1),base=rim(0,2.1);
  band(frame(0),base);band(top,frame(-5));band(top,neck);band(neck,base);
  if(blind&&x>0&&y<0)cap(neck,[x,y,-2]);
 }
 function rect(z,w,h){return [[-w,-h,z],[w,-h,z],[w,h,z],[-w,h,z],[-w,-h,z]];}
 band(rect(-5,50,40),rect(0,50,40));
 const rear=z=>shape==='rect'?rect(z,18,14):ring(sides,(u,v)=>[20*u,20*v,z]);
 band(rear(0),rear(22));cap(rear(22),[0,0,22]);
 // A lead-out tab starts inside the panel and widens past it. Its long
 // diagonal edge crosses the rear of the panel between mesh vertices.
 if(shape==='tab')quad([17,-2,7],[17,2,7],[47,2,22],[47,-2,22]);
 const src=new Float32Array(xyz.length),j=axis%3,sign=axis<3?1:-1;
 for(let i=0;i<xyz.length;i+=3){
  src[i+(j+1)%3]=sign*xyz[i]+50;
  src[i+(j+2)%3]=-xyz[i+1]+20;
  src[i+j]=-sign*xyz[i+2]+17;
 }
 return CadMesh.orient(src,axis,5);
}
function checkPolygon(points){
 assert(points.length>=3&&points.length<=256);
 for(let i=0;i<points.length;i++){
  const [x,y]=points[i],[a,b]=points[(i+1)%points.length],[c,d]=points[(i+2)%points.length];
  assert((a-x)*(d-y)-(c-x)*(b-y)>0,'Entartete oder nicht konvexe Kontur');
 }
}
for(let axis=0;axis<6;axis++){
 const m=fixture({axis});
 assert.deepEqual(StepFit.suggest(m.src),{axis,offset:5});
 const g=StepFit.analyze(m);
 assert.equal(g.outerW,100);assert.equal(g.outerH,80);assert.equal(g.depth,22);
 assert.equal(g.cut.shape,'circle');assert(Math.abs(g.cut.d-40)<.01);
 assert.deepEqual(g.holes,[-20,20].flatMap(y=>[-25,25].map(x=>({x,y,d:4.2}))));
 checkPolygon(g.outline);checkPolygon(g.body);
}
const blind=StepFit.analyze(fixture({blind:true}));
assert.equal(blind.holes.length,3);assert(!blind.holes.some(q=>q.x>0&&q.y<0));
const rect=StepFit.analyze(fixture({shape:'rect'}));
assert.deepEqual(rect.cut,{shape:'rect',w:36,h:28});
const tab=fixture({shape:'tab'});
const thin=StepFit.analyze(tab,{thickness:6}),thick=StepFit.analyze(tab,{thickness:18});
assert.equal(thin.cut.shape,'circle');assert.equal(thick.cut.shape,'poly');
assert.equal(Math.max(...thick.cut.points.map(q=>q[0])),39);
assert.equal(Math.max(...thin.body.map(q=>q[0])),47);
assert(thin.warnings.some(q=>q.includes('Einführen')));
checkPolygon(thick.cut.points);
const dense=StepFit.analyze(fixture({sides:512}));
checkPolygon(dense.body);assert(Math.abs(dense.cut.d-40)<.02);
assert.throws(()=>StepFit.analyze(tab,{thickness:0}));
assert.throws(()=>StepFit.analyze(CadMesh.orient(tab.src,2,0)));
assert.equal(StepFit.suggest(new Float32Array(9)),null);
console.log('STEP-Geometrietest bestanden.');

if(process.argv[2]){
 const index=require('./desktop/model-index.json');
 let count=0,total=0;
 for(const spec of index){
  const name=(spec.product||spec.model).replace(/[^A-Za-z0-9._-]/g,'_');
  const file=path.join(process.argv[2],name+'.f32');
  if(!fs.existsSync(file))continue;
  const bytes=fs.readFileSync(file);
  const src=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4);
  const auto=StepFit.suggest(src,spec);
  assert(auto&&auto.axis===spec.axis&&Math.abs(auto.offset-spec.offset)<.1,name);
  const g=StepFit.analyze(CadMesh.orient(src,auto.axis,auto.offset));
  const preset=StepFit.analyze(CadMesh.orient(src,spec.axis,spec.offset));
  assert.equal(g.holes.length,preset.holes.length,name);
  assert(g.holes.length>=2,name);assert(Math.abs(g.cut.w-preset.cut.w)<.2,name);
  checkPolygon(g.outline);checkPolygon(g.body);if(g.cut.points)checkPolygon(g.cut.points);
  if(name==='Neutrik_NL4MPXX'){
   assert.deepEqual(g.holes,[{x:-9.5,y:-12,d:3.2},{x:9.5,y:12,d:3.2}]);
   assert.equal(g.cut.shape,'circle');assert(g.cut.d>23&&g.cut.d<24);
  }
  if(name==='PTT8.0X04-NAB-01'){
   assert.equal(g.holes.length,6);
   for(const q of g.holes){assert.equal(q.d,5.2);assert(Math.abs(Math.hypot(q.x,q.y)-105)<.01);}
  }
  if(name==='SB12CACS25-4'){
   assert.equal(g.holes.length,4);assert(g.holes.every(q=>q.d===4.3));
  }
  count++;total+=g.holes.length;
 }
 assert(count>0,'Keine passenden STEP-Netze gefunden.');
 console.log(count+' Modellzuordnungen geprüft, '+total+' Durchgangsbohrungen.');
}
