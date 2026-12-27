'use strict';
// node test-top.cjs [--scad]
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
for(const m of ['acoustic','machining','forms-top','forms','wiring','exports'])require('./'+m+'.js');
const db=require('./drivers.json');
const stock=JSON.parse(fs.readFileSync(__dirname+'/examples/Kompaktbox-17.cmls','utf8')).project;
const init=id=>Forms.init({...structuredClone(stock),bass:Forms.preset(id,db)},id,db.find(v=>v.model==='CD-11Fe'));
const pi=Math.PI;
const near=(x,y,tol=1e-8)=>assert(Number.isFinite(x)&&Math.abs(x-y)<=tol*Math.max(1,Math.abs(y)),x+' versus '+y);
const area=pts=>Math.abs(pts.reduce((a,[x,y],i)=>a+x*pts[(i+1)%pts.length][1]-y*pts[(i+1)%pts.length][0],0))/2;
const parse=project=>Box.parse({format:'CM-LautsprecherCAD-4',project});
const mm=(x,y)=>assert(Math.abs(x-y)<1e-5,x+' mm vs '+y+' mm');
function check(p,r){
 assert.deepEqual(r.errors,[]);
 const {w,h,t,d,bass:b,form:f}=p,{rearW:R,airD:D,wall,tubeL:L,hornY:hy}=f;
 const a=Math.atan2(w-R,2*d),angle=a*180/pi,run=t*Math.tan(a),k=t/Math.cos(a);
 const H=h-2*t,side=Math.hypot(d,(w-R)/2),od=D+2*wall;
 const top=r.top,[front,back,left,right,cap,base]=r.panels;
 near(top.angle,angle);near(top.shift,run);near(top.side,side);near(top.k,k);
 near(top.H,H);assert(angle>=0&&angle<=22);
 const caps=[[0,0],[w,0],[(w+R)/2,d],[(w-R)/2,d]];
 const A=k+run,B=(w-R)/2+k-run;
 const inner=[[A,t],[w-A,t],[w-B,d-t],[B,d-t]];
 // Airspace derived from the inner contour, excluding both tube bodies
 // from the rear face of the baffle onwards. SI units for the resonance.
 const gross=area(inner)*H,net=(gross-2*(L-t)*pi*(od/2)**2)/1e6-f.loss;
 const aperture=2*pi*(D/2000)**2,effL=(L+.732*D)/1000;
 const fb=343/(2*pi)*Math.sqrt(aperture/((net/1000)*effL));
 near(top.net,net);near(top.fb,fb);
 assert.equal(r.panels.length,6);
 for(const q of r.panels)assert.equal(q.qty,1);
 for(const q of [cap,base]){
  near(q.w,w);near(q.h,d);assert.deepEqual(q.outline,caps);
 }
 for(const q of [front,back,left,right])near(q.h,H);
 mm(front.w,w-2*k);mm(back.w,w-2*B);
 for(const q of [left,right])mm(q.w,side+run);
 assert.equal(r.topTable.length,5);
 const spans=[[w-2*k,w-2*A],[R-2*k,w-2*B],[side,side],[side,side]];
 for(const [i,[outer,inside]] of spans.entries()){
  const [name,u,v,s,deg]=r.topTable[i+1];
  assert.equal(name,r.panels[i].name);
  near(u,outer);near(v,inside);near(s,run);near(deg,angle);
 }
 // Independent sum of the four beveled wall sections.
 near(spans.reduce((sum,[u,v])=>sum+t*(u+v)/2,0),area(caps)-area(inner));
 const [horn,lf,port1,port2]=front.holes;
 assert.deepEqual(front.holes.map(c=>c.kind),['horn','driver','br','br']);
 assert.equal(horn.shape,'rect');near(horn.w,177);near(horn.h,177);
 near(horn.x,w/2-k);near(horn.y,hy);near(lf.x,horn.x);near(lf.d,b.cut);
 assert(hy>=108&&lf.y-b.outer/2-hy-101>=7);
 assert(lf.y+b.outer/2+7<=port1.y-od/2);
 near(port1.y,port2.y);near(port1.x+port2.x,2*horn.x);
 assert(port2.x-port1.x-od>=8&&L+D<=d-t);
 assert.equal(r.ports.length,2);
 for(const [i,c] of [port1,port2].entries()){
  const port=r.ports[i];
  near(port.x,c.x);near(port.y,c.y);near(c.d,od);
  near(port.d,D);near(port.outer,od);near(port.L,L);
  assert(Math.min(c.x,2*horn.x-c.x)-od/2>=L*Math.tan(a)+5);
 }
 assert.equal(top.obstacles.length,4);
 for(const [i,c] of front.holes.entries()){
  const o=top.obstacles[i];
  near((o.x0+o.x1)/2,c.x+k);near((o.z0+o.z1)/2,h-t-c.y);
  near(o.x1-o.x0,c.d);near(o.z1-o.z0,c.d);
  near(o.y0,0);near(o.y1,[145+59,b.depth,L+D,L+D][i]);
 }
 assert(r.svg.includes('TD-194')&&r.scad.includes('polygon('));
 assert(!/NaN|undefined|Infinity/.test(r.svg+r.scad+JSON.stringify(r.topTable)));
 assert(r.steps.join(' ').includes('CD-11Fe'));
 // Coupled driver and vent response in Hz. No assumed tuning or volume.
 for(const fr of [10,23,37,42.5,fb,90,120,165]){
  const F=b.fs,rr=F*F-fr*fr,ri=fr*F/b.qts;
  const pr=fb*fb-fr*fr,pp=fr*fb/f.ql;
  const real=rr*pr-ri*pp-b.vas/net*(fr*F)**2,imag=rr*pp+pr*ri;
  near(r.curve(fr),20*Math.log10(fr**4/Math.hypot(real,imag)));
 }
 return gross;
}
function testScad(p,r,gross){
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'cm-top-'));
 try{
  fs.writeFileSync(path.join(folder,'box.scad'),r.scad);
  execFileSync('openscad',['--export-format','binstl','-o','box.stl','box.scad'],{cwd:folder,stdio:"pipe"});
  const data=fs.readFileSync(path.join(folder,'box.stl'));
  const edges=new Set(),triangles=data.readUInt32LE(80);let volume=0;
  assert.equal(data.length,84+50*triangles);assert(triangles>0);
  for(let n=0;n<triangles;n++){
   const verts=[0,1,2].map(j=>[0,1,2].map(k=>data.readFloatLE(96+50*n+12*j+4*k)));
   const [[a,b,c],[d,e,f],[g,h,i]]=verts;
   volume+=(a*(e*i-h*f)-b*(d*i-g*f)+c*(d*h-g*e))/6;
   for(let j=0;j<3;j++){
    const u=verts[j],v=verts[(j+1)%3],edge=u+'|'+v;
    assert.notDeepEqual(u,v);assert(!edges.has(edge));
    if(!edges.delete(v+'|'+u))edges.add(edge);
   }
  }
  assert.equal(edges.size,0);
  const outer=area(r.panels[4].outline)*p.h;
  const bores=r.panels[0].holes.slice(1).reduce((sum,c)=>sum+128*c.d**2*Math.sin(pi/64)/8,177**2);
  near(volume,outer-gross-p.t*bores,2e-6);
 }finally{fs.rmSync(folder,{recursive:true,force:true});}
}

function exported(p,r){
 const files=Plans.files(p,r.panels),nest=JSON.parse(files['Projekt.cmnest']);
 assert.equal(nest.files.length,6);
 for(const q of nest.files)assert.equal(q.text,files[q.name]);
 assert.equal(files['Gehaeuse.scad'],r.scad);
 assert.match(files['Ausschnitte.csv'],/TD-194.+Rechteck.+177;177/);
 assert.equal(files['Gehrungen.csv'].trim().split(/\r?\n/).length,5);
 const decimal=s=>Number(s.replace(',','.'));
 const tubes=files['Reflexrohre.csv'].trim().split(/\r?\n/).slice(1);
 assert.equal(tubes.length,2);
 for(const line of tubes)assert.deepEqual(line.split(';').slice(1).map(decimal),[p.form.airD,p.form.airD+2*p.form.wall,p.form.tubeL,p.boxes]);
 // A square horn is a closed internal polyline, leaving only three circles.
 const face=files['Teil-01.dxf'];
 assert.equal(face.match(/CIRCLE/g).length,3);assert.equal(face.match(/LWPOLYLINE/g).length,2);
 // A synthetic STEP basket is taller than wide. Preserve the two independent
 // collision extents and its fixing hole even on a beveled baffle.
 const rect=(w,h)=>[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];
 const {cut:c,outer:o,depth}=p.bass;
 const mount={axis:2,thickness:p.t,offset:2,depth,outerW:o,outerH:o,outline:rect(o,o),
  body:rect(c+2,c+6),cut:{shape:'rect',w:c,h:c},holes:[{x:0,y:(c+o)/4,d:2}]};
 const mounted=parse({...p,bass:{...p.bass,mount}}),solved=Box.solve(mounted);
 assert.deepEqual(solved.errors,[]);
 const ob=solved.top.obstacles[1];
 near(ob.x1-ob.x0,c+2);near(ob.z1-ob.z0,c+6);
 const plans=Plans.files(mounted,solved.panels);
 assert(plans['Bohrungen.csv']&&plans['Plattensatz.scad']);
 assert.equal(plans['Teil-01.dxf'].match(/LWPOLYLINE/g).length,3);
}
const withScad=process.argv.includes('--scad');
let variants=0,invalid=0;
for(const size of [10,12,15]){
 const id='top'+size,p=init(id),r=Box.solve(p),f=p.form;
 assert.equal(p.bass.model,size+'CMV2');assert.equal(p.bass.ohm,8);
 assert.equal(p.tweet.model,'CD-11Fe');assert.equal(p.tweet.ohm,8);
 assert.equal(p.count,1);assert.equal(p.mode,'PA');
 assert.equal(p.order,2);assert(p.freq>=1500);
 const gross=check(p,r);exported(p,r);
 const angled=deg=>({...p,w:700,d:350,form:{...f,rearW:700-700*Math.tan(deg*pi/180)}});
 const end=angled(21.995);check(end,Box.solve(end));variants++;
 assert.match(Box.solve(angled(22.005)).errors.join(' '),/22°/);invalid++;
 if(withScad)testScad(p,r,gross);
 const roundTrip=parse(JSON.parse(JSON.stringify(p)));
 check(roundTrip,Box.solve(roundTrip));
 for(const fraction of [0,.5,1])for(const t of [14,15,16])for(const add of [0,2])for(const ql of [4,11]){
  const rearW=p.w-(p.w-f.rearW)*fraction;
  const v={...p,t,freq:1500,h:p.h+20,d:p.d+20,form:{...f,rearW,tubeL:add?t:f.tubeL,loss:f.loss+add,ql,wall:f.wall+.5,airD:f.airD+2,hornY:f.hornY+5}};
  check(v,Box.solve(v));variants++;
 }
 const noTS=Box.solve({...p,bass:{...p.bass,vas:null}});
 assert.deepEqual(noTS.errors,[]);assert.equal(noTS.curve,null);assert.match(noTS.tips.join(' '),/Vas/);
 for(const edit of [{h:p.h-100},{w:100},{d:160},{tweet:null},{freq:1499},{order:1},
  {tweet:{...p.tweet,model:'andere'}},{tweet:{...p.tweet,ohm:4}},{tweet:{...p.tweet,mount:{}}},
  {bass:{...p.bass,depth:0}},{bass:{...p.bass,depth:p.d}},{bass:{...p.bass,outer:p.w}},
  {w:750,d:340,form:{...f,rearW:300}},
  ...[{rearW:p.w+1},{rearW:30},{hornY:105},{hornY:p.h},{tubeL:p.t-1},
      {tubeL:p.d-p.t-f.airD+1},{airD:180},{loss:200}].map(m=>({form:{...f,...m}}))]){
  const q=Box.solve({...p,...edit});
  assert(q.errors.length,id+' accepted '+JSON.stringify(edit));invalid++;
 }
 for(const change of [{count:2},{tweetCount:2},{wire:'Reihe'},{order:1},{freq:1499},{freq:NaN},{w:NaN},{tweet:null},
   ...Object.keys(TopForms[id].fields).flatMap(key=>[NaN,Infinity,-1].map(n=>({form:{...f,[key]:n}})))]){
  assert.throws(()=>parse({...p,...change}));invalid++;
 }
}
console.log('Trapez-Topteile 10/12/15″ · '+variants+' Geometrie- und Simulationsvarianten · '+invalid+' ungültige Eingaben'+(withScad?' · 3 geschlossene OpenSCAD-Netze, Volumen geprüft':''));

