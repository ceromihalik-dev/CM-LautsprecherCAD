'use strict';
// Exercise independent SI-unit calculations, projected centrelines, shape
// validity, hole positions and sizing on standard and four-way cabinets.
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const m of ['machining','acoustic','assembly','wiring','chambers','multi-filter','multi'])require('./'+m+'.js');
const starter=file=>Box.parse(JSON.parse(fs.readFileSync(__dirname+'/examples/'+file+'.cmls')));
const simple=starter('Kompaktbox-17'),multi=starter('4-Wege');
const rt=project=>Box.parse(JSON.parse(JSON.stringify({format:'CM-LautsprecherCAD-4',project})));
const near=(a,b,tol=1e-8)=>assert(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),a+' ≠ '+b);
const polyArea=p=>p.reduce((s,[x,y],i)=>{const [u,v]=p.at(i-1);return s+u*y-v*x;},0)/2;
const verify=(p,r)=>{
 const g=Ports.geometry(p),e=r.entries.at(-1),cut=r.panels[0].holes.at(-1);
 assert.deepEqual(r.errors,[]);
 const {area,outerArea,equiv}=g;
 near(343/(2*Math.PI)*Math.sqrt((area*1e-6)/(r.net*.001*(r.L+.732*equiv)*.001)),p.fb);
 near(r.pv,outerArea*(r.L-p.t)/1e6);
 near(r.gross,r.net+p.loss+r.pv);
 near(Box.depthFor(p,r.net),p.d);
 near(e.d,Math.max(g.w,g.h));
 assert.deepEqual(cut,Ports.hole(e));
 if(g.shape!=='circle'){
  const outer=Ports.points(p,e.x,e.y);
  const mach=r.panels[0].machining.at(-1);
  assert.equal(mach.kind,'br');
  assert.equal(mach.shape,cut.shape);assert.equal(mach.x,e.x);assert.equal(mach.y,e.y);
  assert.deepEqual(Ports.outline(mach),Ports.outline(cut));
  if(g.shape==='rect')assert.equal(cut.shape,'rect');
  else {assert.equal(cut.shape,'poly');assert.deepEqual(cut.points,outer);}
  for(const [ring,A,w,h] of [[outer,outerArea,g.w,g.h],[e.innerPoints,area,g.innerW,g.innerH]]){
   assert(ring.length>=4&&new Set(ring.map(q=>q.join(','))).size===ring.length);
   const xs=ring.map(q=>q[0]),ys=ring.map(q=>q[1]);
   near(Math.min(...xs),e.x-w/2,.00001);near(Math.max(...xs),e.x+w/2,.00001);
   near(Math.min(...ys),e.y-h/2,.00001);near(Math.max(...ys),e.y+h/2,.00001);
   near(polyArea(ring),A,.002);
  }
  if(p.multi){
   const cell=r.chambers[0];
   assert(e.y-g.h/2>cell.y&&e.y+g.h/2<cell.y+cell.height);
  }
 }
};
let tests=0;
for(const starter of [simple,multi])for(const shape of Object.keys(Ports.options)){
 let p=structuredClone(starter);
 Ports.setShape(p,shape);
 near(Ports.geometry(p).area,Math.PI*p.port*p.port/4,.0001);
 if(shape==='rounded')Ports.setSize(p,'portR',8);
 const original=rt(p),net=Box.solve(original).net;
 for(const n of [1,2,4,8,2,1]){
  p=Assembly.edit(p,'count','lf',n);
  assert.deepEqual(p,rt(p));verify(p,Box.solve(p));
  near(Box.solve(p).net,net*n,.004);
  tests++;
  if(p.multi){
   const q=structuredClone(p);
   q.multi.stack=['lf','e0','ht','e1'];
   const shifted=Box.solve(q);verify(q,shifted);
   q.pos=shifted.entries.map(({x,y})=>({x,y}));
   q.pos.at(-1).x+=4;
   verify(q,Box.solve(rt(q)));
   tests+=2;
  }
 }
 near(Ports.geometry(original).area,Ports.geometry(p).area);
 Ports.setShape(p,'circle');
 assert(!('portW' in p)&&!('portH' in p)&&!('portR' in p));
 near(p.port,Ports.geometry(original).equiv,.0001);
}
const p={...simple,tweet:null,w:300,h:520,d:300,wall:3,portShape:'rect',portW:156,portH:21};
near(Ports.geometry(p).area,156*21);near(Ports.geometry(p).outerArea,162*27);
const rounded={...p,portShape:'rounded',portR:8};
near(Ports.geometry(rounded).area,156*21-(4-Math.PI)*64);
near(Ports.geometry(rounded).outerArea,162*27-(4-Math.PI)*121);
const oval={...p,portShape:'oval'};
near(Ports.geometry(oval).area,156*21*Math.PI/4);
const circle=Ports.geometry({...oval,portH:156});
near(circle.outerArea,Math.PI*81*81);
// A slot near a driver has much less height than a circle of its width.
const test=(port,y)=>Box.solve({...port,pos:[{x:150,y:240},{x:150,y}]});
for(const q of [p,rounded,oval]){
 verify(q,test(q,353));
 assert(test(q,342).errors.some(v=>v.includes('überschneiden')));
 assert(test(q,500).errors.some(v=>v.includes('Rand')));
 const edge={...q,pos:[{x:150,y:240},{x:99,y:353}]};
 assert(Box.solve(edge).errors.some(v=>v.includes('Rand')));
}
const square=Ports.position(p,{...Ports.makeEntry(p,100),x:175,y:250});
const ellipse=Ports.position(oval,{...Ports.makeEntry(oval,100),x:175,y:250});
assert(Ports.overlap(square,{outer:6,x:254,y:263}));
assert(!Ports.overlap(ellipse,{outer:6,x:254,y:263}));
assert(Ports.overlap(ellipse,{outer:6,x:175,y:250}));
for(const bad of [{portShape:'ovalXYZ'},{portShape:'__proto__'},{portW:NaN},{portH:4},{portH:1401},{portR:10.55},{portR:-1}]){
 assert.throws(()=>rt({...rounded,...bad}));
}
const manual=structuredClone(rounded);
Ports.setSize(manual,'portH',12);
assert.equal(manual.portR,6);
assert.throws(()=>Ports.setSize(manual,'portR',8));
const fixed={...manual,auto:false,pos:[{x:150,y:240},{x:150,y:353}]};
Ports.setShape(fixed,'oval');
assert.equal(fixed.pos.at(-1).y,353);
const fixedMore=Assembly.edit(fixed,'count','lf',2);
assert.equal(fixedMore.portW,fixed.portW);assert.equal(fixedMore.portH,fixed.portH);
const closed={...rounded,type:'Geschlossen'};
assert.equal(Box.solve(closed).L,0);assert.equal(Box.solve(closed).entries.length,1);
assert.deepEqual(rt(closed),closed);
// A rendered panel, the exploded view and both CAD documents use the same
// contour, even when the opening is tall and the ellipse is very narrow.
require('./driver-cad.js');require('./buy.js');
const enclosure=require('node:vm').runInNewContext(fs.readFileSync(__dirname+'/drawing.js','utf8')+';enclosure',{Ports,fmt:n=>String(n)});
for(const cfg of [p,rounded,oval,{...oval,portW:42,portH:92}]){
 const r=Box.solve(cfg),e=r.entries.at(-1),g=Ports.geometry(cfg);
 const outside=Ports.outline(e);
 const coords=outside.join(' ');
 for(const front of [true,false]){
  const svg=enclosure(cfg,r,{angle:32,pitch:18,zoom:1,explode:true,front,dims:true}).svg;
  assert(svg.includes('points="'+coords+'"'));
  if(!front)assert(svg.includes('points="'+e.innerPoints.join(' ')+'"'));
  assert.doesNotMatch(svg,/NaN|undefined|Infinity/);
 }
 const files=Cad3.files(cfg,r),solid=files['Einbauten.scad'];
 const local=ring=>JSON.stringify(ring.map(([x,y])=>[+(x-e.x).toFixed(5),+(y-e.y).toFixed(5)]));
 assert(solid.includes('polygon(points='+local(outside)+')'));
 assert(solid.includes('polygon(points='+local(e.innerPoints)+')'));
 assert(files['Einbaumasse.csv'].includes(g.label));
 assert.doesNotMatch(solid,/NaN|undefined|Infinity/);
 const svg=Cad3.render(cfg,r);
 assert(svg.includes('fill-rule="evenodd"'));
 assert.doesNotMatch(svg,/NaN|undefined|Infinity/);
 const parts=Purchase.plan(cfg,r,null);
 assert(parts.some(row=>row.info.includes(g.label)));
 assert(!parts.some(row=>row.label==='Bassreflexrohr'));
}
// A mixed plate may span several sheets. Verify that every physical bolt
// is listed once, in local top-left coordinates, without the legacy disk.
const fixture=structuredClone(p);
const points=Array.from({length:64},(_,i)=>({x:84*Math.cos(Math.PI*i/32),y:84*Math.sin(Math.PI*i/32),d:3.25}));
const sq=(w,h)=>Ports.outline({x:0,y:0,w,h});
fixture.bass.mount=Machining.read({cut:{shape:'circle',d:150,w:150,h:150},outerW:185,outerH:185,depth:77,axis:2,thickness:p.t,offset:0,outline:sq(185,185),body:sq(150,150),holes:points});
fixture.bass.depth=77;
const result=Box.solve(fixture);
assert.deepEqual(result.errors,[]);
const context={Ports,Machining,fmt:v=>String(v),esc:v=>String(v)};
require('node:vm').runInNewContext(fs.readFileSync(__dirname+'/report.js','utf8'),context);
const html=context.machiningSheets(fixture,result);
assert.equal((html.match(/<article class="machinePg">/g)||[]).length,5);
assert.equal((html.match(/<td>Bohrung<\/td>/g)||[]).length,64);
assert.equal((html.match(/<td>Kreis<\/td>/g)||[]).length,1);
assert.equal((html.match(/<td>Rechteck<\/td>/g)||[]).length,1);
assert(html.includes('<td>234</td><td>'+result.entries[0].y+'</td><td>Ø 3.25</td>'));
console.log('PASS · '+tests+' Gehäuse und Reflexkanäle, 4 Öffnungen, Flächen, Länge, Volumen, Positionen, Kammern, Abstand und Größenautomatik.');
