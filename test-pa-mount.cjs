'use strict';
// Node regression tests. Positions refer to loose plates in mm, not world axes.
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const f of ['machining','acoustic','pa-mount','accessories','fitting-snap','forms-floor','forms-pabp','forms-fold','forms-top','forms','exports'])require('./'+f+'.js');
const db=require('./drivers.json');
const stock=JSON.parse(fs.readFileSync(__dirname+'/examples/Kompaktbox-17.cmls','utf8')).project;
const init=id=>Forms.init({...structuredClone(stock),bass:Forms.preset(id,db)},id,db.find(v=>v.model==='CD-11Fe'));
const place=(face,x,y,i=2,props={})=>({...Accessories.catalog[i],face,x,y,...props});
const box=(p,...accessories)=>Box.solve({...p,accessories});
const ids=Object.keys(Forms.drivers);
const rectangle=(w,h)=>[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];
const flanged=(face,x,y,t)=>({face,x,y,label:'Modell S',w:24,h:24,depth:30,shape:'rect',outerW:80,outerH:36,
 mount:{axis:2,thickness:t,offset:2,depth:30,outerW:80,outerH:36,outline:rectangle(80,36),body:rectangle(24,24),cut:{shape:'rect',w:24,h:24},holes:[{x:-32,y:0,d:4},{x:32,y:0,d:4}]}});
const sets={
 fold18:['back','left','right','bottom','top'],
 floor:['back','left','right','top'],
 pa:['front','back','pair','lids'],
 top:['back','left','right','top','bottom']
};
const near=(x,y)=>assert(Math.abs(x-y)<1e-5,x+' vs '+y);
const diag=(p,parts)=>p.form.id+' '+parts.map(v=>[v.face,v.x,v.y].join('/')).join(' ');
let accepted=0,blocked=0,twins=0;
function clear(p,...parts){
 const r=box(p,...parts);
 assert.deepEqual(r.errors,[],diag(p,parts)+' '+r.errors.join(', '));accepted++;
 return r;
}
function reject(p,reason,...parts){
 const r=box(p,...parts);
 assert.match(r.errors.join(' '),reason,diag(p,parts)+' '+r.errors.join(', '));blocked++;
}
// The reverse projection must arrive at the original point even on a beveled
// side blank whose width is not an integer. Verify the actual snap as well.
function pair(p,a,target,mirror=true){
 const faces=Accessories.faces(p,Box.solve(p));
 const src=faces.find(v=>v.id===a.face),dst=faces.find(v=>v.id===target);
 assert.equal(src.mate,dst.id);assert.equal(dst.mate,src.id);
 const at=FittingSnap.project(a,dst);
 near(at.x,mirror?dst.w-a.x:a.x);near(at.y,a.y);
 const b={...a,...at,face:target},back=FittingSnap.project(b,src);
 near(back.x,a.x);near(back.y,a.y);
 const seek={x:at.x+1,y:at.y+2};
 const snap=FittingSnap.find(seek,dst,[a],-1,'opposite',3);
 assert.deepEqual(snap.q,at);assert.deepEqual(snap.guides,['x','y']);
 assert.deepEqual(FittingSnap.find(seek,dst,[a],-1,'off',3).q,seek);
 clear(p,a,b);twins++;
}
assert.equal(ids.length,11);
for(const id of ids){
 const p=init(id),base=Box.solve(p),faces=Accessories.faces(p,base);
 const kind=id==='fold18'?id:id.startsWith('pa')?'pa':id.startsWith('top')?'top':'floor';
 assert.deepEqual(base.errors,[],id);
 assert.deepEqual(faces.map(q=>q.paFace),sets[kind],id);
 for(const face of faces){
  assert.match(PAMount.view(face),/Rohling/);
  assert(!PAMount.view(face).includes('undefined'));
  const center=FittingSnap.find({x:face.w/2+1,y:face.h/2-2},face,[],-1,'center',3).q;
  near(center.x,face.w/2);near(center.y,face.h/2);
 }
 const rear=faces.find(q=>q.paFace==='back'),x=rear.w/2,y=rear.h/2;
 const jack=place(rear.id,x,y,1);
 clear(p,jack);
 reject(p,/Überlappt|Abstand/,jack,{...jack,x:x+5});
 reject(p,/Rand|Nachbarplatte/,{...jack,x:15});
 reject(p,/nicht verfügbar/,{...jack,face:'s99'});
 reject(p,/überschreitet|Nachbarplatte/,{...jack,depth:p.d+100});
 // A small synthetic STEP section with two flange holes on all 11 rear walls.
 const a=flanged(rear.id,x,y,p.t);
 const doc=Box.parse({format:'CM-LautsprecherCAD-4',project:{...p,accessories:[a]}});
 const r=Box.solve(doc);assert.deepEqual(r.errors,[],id);
 const q=r.panels[+a.face.slice(1)];
 assert.deepEqual(q.machining.map(c=>c.kind),['part','bolt','bolt']);
 assert.deepEqual(Machining.checkPanel(q),[]);
 for(const [j,c] of q.machining.slice(1).entries()){
  assert(Math.abs(c.x-x-(j?32:-32))<=.00051);assert(Math.abs(c.y-y)<=.00051);assert.equal(c.d,4);
 }
 const files=Plans.files(doc,r.panels);
 assert(files['Projekt.cmnest']&&files['Bohrungen.csv']&&files['Plattensatz.scad']);
 reject(p,/Plattenstärke/,{...a,mount:{...a.mount,thickness:p.t+1}});
 reject(p,/überschneidet|kollidiert/,{...a,mount:{...a.mount,holes:[{x:0,y:0,d:4}]}});
 // Unusable cabinet dimensions must not crash either the solver or editor.
 for(const bad of [{w:60,h:60,d:60},{w:61,h:62,d:120,t:59},{w:60,d:62,t:60}]){
  const broken={...doc,...bad},result=Box.solve(broken);
  assert(result.errors.length,id+' accepted broken dimensions');
  assert(Array.isArray(Accessories.faces(broken,result)));
 }
 if(kind==='floor'){
  pair(p,place('s3',355,260,0),'s2');
  reject(p,/Bodenport/,place('s3',160,515));
  clear(p,place('s3',360,515));
  reject(p,/Korb und Magnet/,place('s3',220,280,2,{depth:100}));
  reject(p,/Schallwand/,place('s3',id==='slant15'?100:35,125));
  clear(p,place('s3',id==='slant15'?35:100,125));
  reject(p,/nicht verfügbar/,place('s5',100,125));
 }
 if(kind==='top'){
  pair(p,place('s3',195,140),'s2');
  pair(p,place('s4',p.w*.41,p.d-65),'s5',false);
  // Inside the bounding rectangle, outside the actual sloping cap edge.
  reject(p,/Nachbarplatte/,place('s4',27,p.d-65));
  clear(p,place('s4',p.w/2,p.d-65));
  reject(p,/Horn und Treiber/,place('s1',x,115,2,{depth:p.d-195}));
  clear(p,place('s1',x,115,2,{depth:p.d-210}));
  reject(p,/Tiefmitteltöner/,place('s3',60,r.panels[0].holes[1].y,2,{depth:90}));
  reject(p,/Horn und Treiber/,place('s3',120,115,2,{depth:140}));
 }
 if(kind==='pa'){
  // Front and back are independent. Identical side and lid blanks are pairs.
  pair(p,place('s0',p.w*.75,35,5),'s1');
  for(const name of ['pair','lids'])assert.equal(faces.find(q=>q.paFace===name).qty,2);
  clear(p,place('s2',p.d-95,p.h/2),place('s3',p.w/2-p.t,p.d-110));
  const port=base.panels[0].holes[0];
  reject(p,/Reflexrohr/,place('s0',port.x,port.y));
  // A central divider on the front must be mirrored onto the rear.
  const wall=base.paObstacles.find(o=>o.name==='Treiberwand');
  reject(p,/Treiberwand/,place('s1',p.w-wall.x-wall.W/2,35,5));
 }
}
{
 const p=init('fold18');
 pair(p,place('s2',390,220,0),'s1');
 pair(p,place('s4',150,455),'s3',false);
 // Both points are inside F3's bounding box. Only the first hits the board.
 reject(p,/F3/,place('s2',830,145));
 clear(p,place('s2',830,250));
 reject(p,/V2/,place('s2',415,625));
 reject(p,/M1/,place('s4',250,100));
 clear(p,place('s4',160,100));
}
{
 const p=init('floor15');
 // Each component fits alone. Their installed bodies meet behind a corner.
 const rear=place('s1',24,220),right=place('s3',450,235,2,{depth:55});
 clear(p,rear);clear(p,right);reject(p,/Einbautiefe kollidiert/,rear,right);
 // The recess ends at X=50. The cut starts at X=58, but one bolt lies at 38.
 reject(p,/Bohrung 1.*Schallwand/,flanged('s3',70,250,p.t));
 const bp=init('pa12');
 reject(bp,/Bohrung 1.*Nachbarplatte/,flanged('s1',45,108,bp.t));
 clear(bp,place('s1',191,35,5));
}
{
 const p=init('top10');
 // The far end crosses the inner face of the opposite wall before it exits
 // the outer trapezoid. Check the same case from either beveled side.
 for(const face of ['s2','s3']){
  const x=face==='s3'?230:Box.solve(p).panels[2].w-230;
  clear(p,place(face,x,16,5,{depth:230}));
  reject(p,/Nachbarplatte/,place(face,x,16,5,{depth:250}));
 }
}
console.log('PASS · 11 PA-Vorlagen, '+accepted+' freie Platzierungen, '+blocked+' Kollisionen und Sperren, '+twins+' Gegenstücke, 11 STEP-Exporte und 33 ungültige Gehäuse.');
