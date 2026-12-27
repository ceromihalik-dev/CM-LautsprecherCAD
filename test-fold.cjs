'use strict';
// Run with node test-fold.cjs. Optional output folder receives the CAD set.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const n of ['machining','acoustic','accessories','forms-fold','forms','pa-mount','exports'])require('./'+n+'.js');
const near=(x,y,tol=1e-4)=>assert(Math.abs(x-y)<tol,x+' ≠ '+y);
const seed=Box.parse(JSON.parse(fs.readFileSync(path.join(__dirname,'examples/Kompaktbox-17.cmls'))));
seed.bass=Forms.preset('fold18',require('./drivers.json'));
const p=Forms.init(seed,'fold18'),before=JSON.stringify(p),r=Box.solve(p);
assert.deepEqual(r.errors,[]);
assert.equal(JSON.stringify(p),before);
assert.equal(p.bass.model,'L18P300');assert.equal(p.bass.ohm,8);
assert.deepEqual([p.w,p.h,p.d,p.t,p.boxes],[536,1000,1000,18,1]);
assert.equal(r.panels.length,15);
assert.equal(r.panels.reduce((s,q)=>s+q.qty,0),16);
assert.deepEqual(r.panels.slice(0,5).map(a=>[a.w,a.h]),[[500,964],[1000,1000],[1000,1000],[500,1000],[500,1000]]);
assert.equal(r.foldTable.length,10);
assert.equal(r.foldCorners.length,45);
assert.equal(r.foldObstacles.length,12);
const part=id=>r.panels.find(a=>a.name.startsWith(id+' '));
const obs=id=>r.foldObstacles.find(a=>a.name===id);
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const geo=rr=>{
 for(const [id,y1,z1,y2,z2,blank,alpha,beta] of rr.foldTable.slice(1)){
  const [a,b,c,d]=rr.foldObstacles.find(q=>q.name.split(' ')[0]===id).points;
  assert.deepEqual([a,b],[[y1,z1],[y2,z2]]);
  const t=rr.panels[1].h-rr.panels[0].h,L=distance(a,b);
  const u=[(y2-y1)/L,(z2-z1)/L],n=[-u[1],u[0]];
  near(Math.abs(dot(sub(c,b),n)),t/2);near(Math.abs(dot(sub(d,a),n)),t/2);
  near(dot(sub(d,a),u),t/2*Math.tan(alpha*Math.PI/180));
  near(dot(sub(c,b),u),t/2*Math.tan(beta*Math.PI/180));
  const xy=[a,b,c,d].map(v=>dot(v,u));
  near(Math.max(...xy)-Math.min(...xy),blank);
  near(rr.panels.find(q=>q.name.startsWith(id+' ')).h,blank);
 }
 assert(!/NaN|Infinity|undefined/.test(rr.svg+rr.scad));
 assert(rr.foldStations.every((a,i)=>a.area>0&&(!i||a.run>rr.foldStations[i-1].run)));
};
geo(r);
near(part('V4').h,540);near(part('F1').h,443.56147);near(part('F2').h,306.83546);
near(part('F3').h,399.80995);near(part('M2').h,351.141);
assert.equal(part('M2').w,241);assert.equal(part('M2').qty,2);
assert.deepEqual(part('M1').outline,[[0,0],[160,0],[160,772],[0,964]]);
assert.equal(part('V4').holes.length,1);
const hole=part('V4').holes[0];near(hole.x,250);near(hole.y,251.9477,.01);near(hole.d,418);
near(distance(obs('V4').points[1],r.fold.driver),hole.y);
near(r.fold.volume,56.0922382);near(r.fold.net,49.5922382);
near(r.fold.vent,12.04418);near(r.fold.length,1689.5055);
near(r.foldStations.at(-1).area,(964-18*Math.hypot(330,120)/330)*482);
for(let i=0;i<421;i++)assert(Number.isFinite(r.curve(10*(r.curveMax/10)**(i/420))));
// Independent complex transfer matrices with unscaled SI impedance. The
// terminal load used SciPy J1 and Struve H1, independent of the quadrature.
for(const [f,dB] of [[10,-25.5809165],[23.07541835,-8.92018536],[34.3395395,1.1283585],
 [77.6272396,15.75771645],[136.17528385,17.20728507],[177.9045643,16.23711874]])
 near(r.curve(f),dB,5e-6);
const variant=extra=>Box.solve({...p,form:{...p.form,...extra}});
for(const v of [{taken:9},{peak:56.2},{start:52},{cone:7},{attenuation:1.55}]){
 const other=variant(v);assert.deepEqual(other.errors,[]);geo(other);
 assert(Math.abs(other.curve(55)-r.curve(55))>1e-5);
}
for(const v of [{fs:30},{vas:160},{qts:.4}]){
 const other=Box.solve({...p,bass:{...p.bass,...v}});
 assert(Math.abs(other.curve(55)-r.curve(55))>1e-5);
}
const missing=Box.solve({...p,bass:{...p.bass,fs:null}});
assert.deepEqual(missing.errors,[]);assert(!missing.curve);
for(const v of [{w:492},{h:280},{t:59},{bass:{...p.bass,depth:330}},{count:2}]){
 const q={...p,...v};
 assert(Box.solve(q).errors.length>0);assert.throws(()=>Plans.files(q));
}
for(const v of [{taken:60},{peak:47},{shift:5},{start:60},{attenuation:0}])assert(variant(v).errors.length>0);
for(const d of [1050,1160])for(const h of [1040,1110])for(const t of [15,18,21]){
 const other=Box.solve({...p,d,h,t});assert.deepEqual(other.errors,[]);geo(other);
}
const saved=Box.parse(JSON.parse(JSON.stringify({format:'CM-LautsprecherCAD-4',project:p})));
const reload=Box.solve(saved);
assert.deepEqual(reload.foldCorners,r.foldCorners);
const files=Plans.files(saved,reload.panels);
for(const name of ['Faltbretter.csv','Brettecken.csv','Gehaeuse.scad','Hornschnitt.svg','Projekt.cmnest','Montage.txt'])assert(files[name]?.length>0,name);
const cm=JSON.parse(files['Projekt.cmnest']);
assert.equal(cm.files.length,15);
assert.equal(cm.files.reduce((sum,item)=>sum+item.items[0].qty,0),16);
assert(cm.files[8].text.includes('CIRCLE'));assert(cm.files[8].text.includes('209'));
assert(cm.files.at(-1).text.includes('772')||cm.files.at(-1).text.includes('192'));
assert.deepEqual(Accessories.faces(p,r).map(v=>v.paFace),['back','left','right','bottom','top']);
const withHandle=(x,y)=>Box.solve({...p,accessories:[{...Accessories.catalog[0],x,y,face:'s2'}]}).errors;
assert.deepEqual(withHandle(520,175),[]);
assert(withHandle(190,790).some(a=>a.includes('V1')||a.includes('V2')));
if(process.argv[2]){
 fs.mkdirSync(process.argv[2],{recursive:true});
 for(const [name,data] of Object.entries(files))fs.writeFileSync(path.join(process.argv[2],name),data);
}
console.log('PASS · Gefaltetes 18″-Horn, 16 Bretter, Schrägen, Chassis, 421 Frequenzpunkte, Kammer, Kollision, DXF und Nesting.');
