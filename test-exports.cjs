'use strict';
// node test-exports.cjs [Zielordner für das Prüfprojekt]
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
require('./exports.js');
const p={title:'Prüfbox',w:300,h:520,d:340,t:19,material:'MDF',boxes:2};
const panels=[
  {name:'Front',w:300,h:520,qty:1,holes:[
    {x:150,y:120,d:141,label:'Woofer'},{x:75,y:300,d:101.5,label:'Port links'},
    {x:225,y:312,d:100,label:'Port rechts'},{x:140,y:415,d:40,label:'Messöffnung'}]},
  {name:'Rückwand',w:300,h:520,qty:1,holes:[{x:64,y:90,d:51,label:'Anschluss'}]},
  {name:'Seite',w:302,h:520,qty:2},
  {name:'Boden / Deckel',w:262,h:302,qty:2,holes:[]}
];
const files=Plans.files(p,panels),nest=JSON.parse(files['Projekt.cmnest']);
assert.equal(nest.format,'CM-Nesting-3');
assert.equal(nest.work.materials[0].thickness,19);
assert.deepEqual(nest.files.map(f=>f.items[0].qty),[2,2,4,4]);
assert.equal(nest.files[0].text,files['Front.dxf']);
assert.equal((files['Front.dxf'].match(/CIRCLE/g)||[]).length,4);
assert.ok(files['Front.dxf'].includes('10\r\n150\r\n20\r\n400\r\n'));
assert.ok(files['Front.svg'].includes('cx="150" cy="120" r="70.5"'));
assert.ok(files['Ausschnitte.csv'].includes('101,5'));
assert.ok(files['Zuschnitt.csv'].includes('262;302;19;2;2;4;'));
assert.ok(files['Gehaeuse.scad'].includes('rueckwand = [[64,90,51]]'));
assert.throws(()=>Plans.files({...p,boxes:0},panels));
const near=structuredClone(panels);
near[0].holes[0].x=80;
assert.throws(()=>Plans.files(p,near));
near[0].holes[0].x=149;
near[0].holes[0].y=300;
assert.throws(()=>Plans.files(p,near));

function checkSTL(stl,p,panels) {
  // Jede gerichtete Kante hat genau eine Gegenkante. Das signierte
  // Materialvolumen muss dem Sollwert entsprechen (polygonisierte Kreise).
  const edges=new Map();
  let volume=0,triangles=0,face=[];
  for(const s of stl.split('\n')) {
    if(!s.startsWith('  vertex '))continue;
    face.push(s.slice(9));
    if(face.length===3){
      const [[a,b,c],[d,e,f],[g,h,i]]=face.map(v=>v.split(' ').map(Number));
      volume+=(a*(e*i-h*f)-b*(d*i-g*f)+c*(d*h-g*e))/6;
      for(let j=0;j<3;j++){
        const key=face[j]+'|'+face[(j+1)%3];
        assert(!edges.has(key),'Doppelte gerichtete Kante '+key);
        edges.set(key,1);
      }
      face=[];
      triangles++;
    }
  }
  for(const k of edges.keys())assert(edges.has(k.split('|').reverse().join('|')),'Offene Kante '+k);
  const {w,h,d,t}=p;
  const expected=w*h*d-(w-2*t)*(h-2*t)*(d-2*t)-t*panels.flatMap(a=>a.holes||[]).reduce((sum,c)=>sum+Math.PI*(c.d/2)**2,0);
  assert(triangles>=24&&Math.abs(volume/expected-1)<0.001);
  return triangles;
}
const nf=checkSTL(files['Gehaeuse.stl'],p,panels);
for(const holes of [[],[{x:70,y:175,d:90},{x:180,y:175,d:90}],[{x:80,y:125,d:78},{x:220,y:203,d:78}]]){
  const next=panels.map((q,i)=>({...q,holes:i?[]:holes}));
  checkSTL(Plans.files(p,next)['Gehaeuse.stl'],p,next);
}
if(process.argv[2]){
  fs.mkdirSync(process.argv[2],{recursive:true});
  for(const [name,text] of Object.entries(files))fs.writeFileSync(path.join(process.argv[2],name),text);
}
console.log('CM-Nesting, Zuschnitte, DXF, SVG, SCAD-Parameter, STL-Topologie und Volumen OK.',nf,'Dreiecke im Prüfmodell.');
