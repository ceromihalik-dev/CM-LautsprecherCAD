'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
for(const name of ['acoustic','chambers','accessories','forms-line','forms-open','forms-bp','forms','exports'])require('./'+name+'.js');
const base=Box.parse(JSON.parse(fs.readFileSync(path.join(__dirname,'examples/Kompaktbox-17.cmls'))));
function cut(face,x,y,w,h,shape='rect'){
 return {face,label:face+' Test',x,y,w,h,shape,outerW:w,outerH:h,depth:20};
}
const p={...base,w:420,h:780,d:400,t:19,type:'Geschlossen',accessories:[
 cut('front',75,110,66,50),cut('front',286,88,30,30,'circle'),
 cut('back',300,420,120,80),cut('back',70,110,48,48,'circle'),
 cut('left',150,160,132,82),cut('right',160,270,120,65),
 cut('bottom',100,110,52,52,'circle'),cut('top',200,180,80,40)
]};
const mid={...p.bass,model:'M',outer:150,cut:130};
const three={...p,h:1120,extra:[{driver:mid,qty:1}],multi:{heights:[190,200],losses:[.4,.15]},
 accessories:[cut('front',65,110,40,52),cut('back',245,805,88,60),cut('back',120,90,30,30,'circle'),
 cut('left',205,820,60,40),cut('right',140,310,46,46,'circle'),
 cut('bottom',140,120,110,50),cut('top',202,90,74,60)]};
function checkSTL(stl,p,r){
 const edges=new Set(),tri=[];
 let volume=0;
 for(const line of stl.split('\n')){
  if(!line.startsWith('  vertex '))continue;
  tri.push(line.slice(9));
  if(tri.length<3)continue;
  const [[a,b,c],[d,e,f],[g,h,i]]=tri.map(v=>v.split(' ').map(Number));
  volume+=(a*(e*i-h*f)-b*(d*i-g*f)+c*(d*h-g*e))/6;
  for(let n=0;n<3;n++){
   const k=tri[n]+'|'+tri[(n+1)%3];
   assert(!edges.has(k),'Doppelte Kante '+k);
   edges.add(k);
  }
  tri.length=0;
 }
 for(const k of edges)assert(edges.has(k.split('|').reverse().join('|')),'Offene Kante '+k);
 const holes=r.entries.reduce((a,e)=>a+Math.PI*(e.d/2)**2,0);
 const extra=p.accessories.reduce((s,c)=>s+(c.shape==='rect'?c.w*c.h:Math.PI*c.w*c.h/4),0);
 const expected=p.w*p.h*p.d-(r.totalGross||r.gross)*1e6-p.t*(holes+extra);
 assert(Math.abs(volume/expected-1)<.0002,volume+' vs '+expected);
}
function report(id,files){
 if(!process.argv[2])return;
 const target=path.join(process.argv[2],id);fs.mkdirSync(target,{recursive:true});
 for(const [name,v] of Object.entries(files))fs.writeFileSync(path.join(target,name),v);
}
for(const q of [p,three]){
 const r=Box.solve(q);assert.deepEqual(r.errors,[]);
 const files=Plans.files(q,r.panels);
 assert.equal(files['Zubehoer.csv'].trim().split('\n').length,1+q.accessories.length);
 assert.equal(files['Ausschnitte.csv'].trim().split('\n').length,1+q.accessories.length+r.entries.length);
 const nest=JSON.parse(files['Projekt.cmnest']);
 assert.deepEqual(nest.files.map(q=>q.items[0].qty),q.multi?[2,2,2,2,2,2,4]:[2,2,2,2,2,2]);
 assert.match(files['Seite-links.svg'],/<rect stroke="#1649af"/);
 assert.equal((files['Front.dxf'].match(/LWPOLYLINE/g)||[]).length,2);
 if(q===p){
  assert.match(files['Boden.dxf'],/CIRCLE/);
  assert.match(files['Seite-links.dxf'],/10\r\n84\r\n20\r\n579\r\n/);
  assert.match(files['Gehaeuse.scad'],/translate\(\[119,129,-1\]\)/);
  assert.match(files['Gehaeuse.scad'],/translate\(\[-1,165,579\]\)/);
 }
 checkSTL(files['Gehaeuse.stl'],q,r);report(q.multi?'geteilt':'normal',files);
}
const line=Forms.init(structuredClone(base),'tl');
line.accessories=[cut('s1',75,330,64,44),cut('s3',100,300,30,30,'circle')];
const lineFiles=Plans.files(line,[]);
assert(lineFiles['Plattensatz.scad']&&!lineFiles['Gehaeuse.scad']&&!lineFiles['Gehaeuse.stl']);
assert.match(lineFiles['Teil-02.svg'],/width="64" height="44"/);
assert.match(lineFiles['Teil-04.dxf'],/CIRCLE/);
assert.match(lineFiles['Zubehoer.csv'],/;2;4/);report('tl',lineFiles);
for(const id of ['bp4','bp6','horn','hornexp','horncone','horn2','open','dipole','wdipole']){
 const q=Forms.init(structuredClone(base),id);
 const face=Accessories.faces(q,Forms.solve(q))[0];
 q.accessories=[cut(face.id,face.w*.22,face.h*.19,18,18,'circle')];
 const files=Plans.files(q,[]);
 assert(files['Plattensatz.scad']&&!files['Gehaeuse.scad']);
 assert.match(files['Plattensatz.scad'],/circle\(d=18\)/);
 assert.match(files['Zubehoer.csv'],/;18;18;20/);
 const nest=JSON.parse(files['Projekt.cmnest']);
 assert.match(nest.files[+face.id.slice(1)].text,/CIRCLE/);
 report(id,files);
}
console.log('PASS · Zubehör, sechs Seiten, Trennwände, DXF, SVG, CM Nesting, CSV, OpenSCAD, STL-Kanten und Materialvolumen');
