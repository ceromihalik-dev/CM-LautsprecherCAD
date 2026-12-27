'use strict';
// node test-custom-exports.cjs [Ausgabeordner für den Importtest]
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
for(const name of ['ports','acoustic','chambers','accessories','forms-line','forms-open','forms-bp','forms'])require('./'+name+'.js');
require('./machining.js');
require('./exports.js');
const p={title:'Prüfbox',w:400,h:600,d:300,t:18,material:'MDF',boxes:2};
const cut={x:125,y:145,d:100,w:100,h:100,shape:'poly',kind:'driver',owner:'T1',label:'Korb',
  points:[[75,95],[175,95],[175,195],[149,195],[149,160],[101,160],[101,195],[75,195]]};
const bolts=[[66,87],[184,87],[184,203],[66,203]].map(([x,y],j)=>({
  x,y,d:4.2,w:4.2,h:4.2,kind:'bolt',shape:'circle',label:'Schraube '+(j+1),owner:'T1'}));
function panelSet(portShape){
  const cfg={portShape,wall:2,portW:276,portH:28,portR:14};
  const port=Ports.position(cfg,{...Ports.makeEntry(cfg,180),x:192,y:538});
  return [
    {name:'Front',w:400,h:600,qty:1,holes:[{x:100,y:140,d:198,label:'Alt'}],machining:[cut,...bolts,port]},
    {name:'Rückwand',w:400,h:600,qty:1,holes:[{x:158,y:83,d:34,label:'Anschluss'}]},
    {name:'Seite',w:264,h:600,qty:2,holes:[]},
    {name:'Boden / Deckel',w:364,h:264,qty:2,holes:[]}
  ];
}
function area(c){
  if(c.shape==='rect')return c.w*c.h;
  if(c.shape!=='poly')return 64*Math.sin(Math.PI/64)*(c.d/2)**2; // STL, 128 Segmente
  const pts=c.points;
  return Math.abs(pts.reduce((a,[x,y],i)=>a+x*pts[(i+1)%pts.length][1]-y*pts[(i+1)%pts.length][0],0))/2;
}
function checkMesh(stl,panels){
  const edges=new Set(),tri=[];
  let volume=0;
  for(const s of stl.split('\n')){
    if(!s.startsWith('  vertex '))continue;
    tri.push(s.slice(9));
    if(tri.length<3)continue;
    const [[a,b,c],[d,e,f],[g,h,i]]=tri.map(v=>v.split(' ').map(Number));
    volume+=(a*(e*i-h*f)-b*(d*i-g*f)+c*(d*h-g*e))/6;
    for(let k=0;k<3;k++){
      const edge=tri[k]+'|'+tri[(k+1)%3];
      assert(!edges.has(edge),'Doppelte gerichtete Kante '+edge);
      edges.add(edge);
    }
    tri.length=0;
  }
  for(const key of edges)assert(edges.has(key.split('|').reverse().join('|')),'Offene Kante '+key);
  const target=p.t*panels.reduce((v,q)=>v+q.qty*(q.w*q.h-(q.machining??q.holes).reduce((a,c)=>a+area(c),0)),0);
  assert(Math.abs(volume-target)<.1,'Volumenabweichung in mm³ '+(volume-target));
}
function save(id,files){
  if(!process.argv[2])return;
  const dir=path.join(process.argv[2],id);
  fs.mkdirSync(dir,{recursive:true});
  for(const [key,data] of Object.entries(files))fs.writeFileSync(path.join(dir,key),data);
}
function run(id,config,panels){
  const files=Plans.files(config,panels),nest=JSON.parse(files['Projekt.cmnest']);
  assert.equal(nest.format,'CM-Nesting-3');
  assert.equal(nest.files.length,panels.length);
  for(const [i,f] of nest.files.entries()){
    const q=panels[i],cuts=q.machining??q.holes;
    assert.equal(f.items[0].qty,q.qty*config.boxes);
    assert.equal(f.text,files[f.name]);
    assert.equal((f.text.match(/\r\n(?:LWPOLYLINE|CIRCLE)\r\n/g)||[]).length,cuts.length+1);
    assert.equal((f.text.match(/\r\n8\r\nBOHRUNG\r\n/g)||[]).length,cuts.filter(c=>c.kind==='bolt').length);
  }
  assert(!files['Ausschnitte.csv'].includes('Alt'));
  assert(files['Front.dxf'].includes('10\r\n75\r\n20\r\n505\r\n'));
  assert(files['Front.dxf'].includes('10\r\n66\r\n20\r\n513\r\n30\r\n0\r\n40\r\n2.1\r\n'));
  assert(files['Front.svg'].includes('points="75,95 175,95 175,195'));
  assert(files['Front.svg'].includes('data-layer="BOHRUNG" cx="66" cy="87" r="2.1"'));
  assert(files['Bohrungen.csv'].includes(';66;87;513;4,2;18;1;2'));
  assert(files['Konturpunkte.csv'].includes(';1;75;95;505'));
  assert(files['Gehaeuse.scad'].includes('multmatrix('));
  checkMesh(files['Gehaeuse.stl'],panels);
  save(id,files);
  return files;
}
for(const shape of ['rect','rounded','oval']){
  const files=run(shape,p,panelSet(shape));
  assert.equal(files['Bohrungen.csv'].trim().split('\n').length,5);
  assert.equal(files['Ausschnitte.csv'].trim().split('\n').length,8);
  if(shape==='rect'){
    assert(files['Front.svg'].includes('x="52" y="522" width="280" height="32"'));
    assert.equal(files['Konturpunkte.csv'].trim().split('\n').length,13);
  }
}
// Alle sechs Platten, asymmetrisch, entgegengesetzte Umlaufrichtungen,
// geschlossene Polylinie und zwei Trennböden.
const [front,back,side,bottom]=panelSet('oval');
const panels=[front,back,...[side,side,bottom,bottom].map((q,i)=>{
  const accessory={...cut,kind:'part',owner:'Z'+i,outerW:126,outerH:122,depth:20};
  if(i%2)accessory.points=cut.points.slice().reverse();
  else accessory.points=[...cut.points,cut.points[0]];
  return {...q,qty:1,accessories:[accessory],machining:[accessory,{...bolts[0],owner:accessory.owner}]};
}),{...bottom,name:'Trennboden',levels:[235,414]}];
const files=run('zubehoer',{...p,accessories:panels.flatMap(q=>q.accessories||[])},panels);
assert.equal(files['Zubehoer.csv'].trim().split('\n').length,5);
assert.equal(files['Bohrungen.csv'].trim().split('\n').length,9);
for(const bad of [{points:[]},{points:[[10,95],[175,95],[175,195]]},{points:[[30,20],[60,NaN],[80,40]]}]){
  const a=panelSet('rect');
  a[0].machining[0]={...cut,...bad};
  assert.throws(()=>Plans.files(p,a));
}
// Project round trip, including a fitted driver, a fitted accessory, an
// oval port, the ordinary circular tweeter and a special cabinet form.
const base=Box.parse(JSON.parse(fs.readFileSync(path.join(__dirname,'examples/Kompaktbox-17.cmls'))));
const points=[[-50,-50],[50,-50],[50,32],[17,50],[-50,50]];
const mount={outerW:132,outerH:132,depth:65,thickness:18,axis:2,offset:8,
  outline:[[-66,-66],[66,-66],[66,66],[-66,66]],body:points,cut:{shape:'poly',w:100,h:100,points},
  holes:bolts.map(({x,y,d})=>({x:x-cut.x,y:y-cut.y,d}))};
const doc={...base,...p,bass:{...base.bass,outer:132,cut:100,depth:65,mount},
  accessories:[{x:158,y:180,face:'back',shape:'rect',w:100,h:100,outerW:132,outerH:132,depth:65,mount,label:'Bauteil'}]};
Ports.setShape(doc,'oval');
const cfg=Box.parse(JSON.parse(JSON.stringify({format:'CM-LautsprecherCAD-4',project:doc})));
const solved=Box.solve(cfg);
assert.deepEqual(solved.errors,[]);
const actual=Plans.files(cfg,solved.panels);
checkMesh(actual['Gehaeuse.stl'],solved.panels);
assert.equal(actual['Bohrungen.csv'].trim().split('\n').length,9);
assert.equal(actual['Ausschnitte.csv'].trim().split('\n').length,13);
assert.equal(actual['Rueckwand.dxf'].match(/LWPOLYLINE/g).length,2);
assert.equal(actual['Rueckwand.dxf'].match(/CIRCLE/g).length,4);
save('projekt',actual);
const invalid=structuredClone(solved.panels);
invalid[1].machining[1].x=158;
invalid[1].machining[1].y=180;
assert.throws(()=>Plans.files(cfg,invalid));
const form=Forms.init(structuredClone(cfg),'open'),r=Box.solve(form);
assert.deepEqual(r.errors,[]);
const flat=Plans.files(form,r.panels);
assert.equal(flat['Teil-01.dxf'],Plans.files(form)['Teil-01.dxf']);
assert.equal(flat['Plattensatz.scad'].match(/circle\(/g).length,4);
assert.equal(flat['Teil-01.dxf'].match(/CIRCLE/g).length,4);
assert.equal(flat['Teil-01.dxf'].match(/LWPOLYLINE/g).length,2);
save('offen',flat);
console.log('CM Nesting, DXF, SVG, CSV, SCAD, STL · Konturen, Bohrungen und Reflexöffnungen geprüft');
