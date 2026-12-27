'use strict';
// node test-floor.cjs [--scad]
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
require('./acoustic.js');require('./forms-floor.js');
const drivers=require('./drivers.json');
const pi=Math.PI;
const near=(x,y,tol=1e-8)=>assert(Number.isFinite(x)&&Math.abs(x-y)<tol*Math.max(1,Math.abs(y)),x+' versus '+y);
function independent(p,r){
 const {w,h,d,t,form:f,bass:b,count:n}=p;
 const W=w-2*t,H=h-2*t,P=f.portH,L=f.portL,R=H-P-t;
 const a=(f.angle||0)*pi/180,c=Math.cos(a);
 // Compute remaining air by subtracting every excluded region from W×H×D.
 const front=W*(R*f.recess+R*R*Math.tan(a)/2+t*R/c);
 const passage=W*L*(P+t),brace=n===2?t*70*R:0;
 const net=(W*H*(d-t)-front-passage-brace)/1e6-f.loss;
 const span=(W-(n-1)*t)/n,area=span*P*1e-6;
 const fb=343/(2*pi)*Math.sqrt(n*area/((net/1000)*(L/1000+1.464*Math.sqrt(area/pi))));
 const g=r.floor;
 near(g.area,n*area*1e6);near(g.net,net);near(g.fb,fb);
 near(g.face*c,R);near(g.trim*c,t*Math.sin(a));
 near(g.board[2][0]-g.board[3][0],t/c);
 near(g.board[3][0]-g.board[0][0],g.face*Math.sin(a));
 const [q]=r.panels;near(q.h,g.face+g.trim);
 for(const [i,v] of q.holes.entries()){
  near(v.x,span/2+i*(span+t));near(v.d,b.cut);
  near((q.h-v.y)*c,R/2);near((q.h-v.y)*Math.sin(a)+f.recess,g.baseY);
  near(t+P+t+(q.h-v.y)*c,g.baseZ);
 }
 // Denominator in Hz by eliminating the port pressure. Compare to the
 // independent polynomial implemented by Box.transfer in normalized s.
 for(const fr of [10,23,37,42.5,fb,90,120,165]){
  const F=b.fs,rr=F*F-fr*fr,ri=fr*F/b.qts;
  const pr=fb*fb-fr*fr,pp=fr*fb/f.ql;
  const real=rr*pr-ri*pp-n*b.vas/net*(fr*F)**2,imag=rr*pp+pr*ri;
  near(r.curve(fr),20*Math.log10(fr**4/Math.hypot(real,imag)));
 }
}
function testScad(p,r){
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'cm-floor-'));
 try{
  fs.writeFileSync(path.join(folder,'box.scad'),r.scad);
  execFileSync('openscad',['--export-format','asciistl','-o','box.stl','box.scad'],{cwd:folder});
  const data=fs.readFileSync(path.join(folder,'box.stl'),'utf8');
  const edges=new Set(),verts=[];let volume=0;
  for(const [,s] of data.matchAll(/vertex ([^\r\n]+)/g)){
   verts.push(s.trim());if(verts.length!==3)continue;
   const [[a,b,c],[d,e,f],[g,h,i]]=verts.map(v=>v.split(/\s+/).map(Number));
   volume+=(a*(e*i-h*f)-b*(d*i-g*f)+c*(d*h-g*e))/6;
   for(let j=0;j<3;j++){
    const u=verts[j],v=verts[(j+1)%3],edge=u+'|'+v;
    assert.notEqual(u,v);assert(!edges.has(edge));
    if(!edges.delete(v+'|'+u))edges.add(edge);
   }
   verts.length=0;
  }
  assert.equal(edges.size,0);
  const wood=r.panels.reduce((s,q)=>s+q.w*q.h*q.qty,0);
  const trim=r.floor.trim*(p.w-2*p.t);
  const bores=p.count*160*p.bass.cut**2*Math.sin(pi/80)/8;
  near(volume,(wood-trim-bores)*p.t,3e-6);
 }finally{fs.rmSync(folder,{recursive:true,force:true});}
}
let variations=0;
for(const [id,m] of Object.entries(FloorForms)){
 const count=id==='floor215'?2:1,slant=id==='slant15';
 const bass=drivers.find(d=>d.model==='15SW100'&&d.ohm===4*count);
 const form={id,...Object.fromEntries(Object.entries(m.fields).map(([k,a])=>[k,a[4]]))};
 const p={bass,count,form,boxes:1,wire:'Parallel'};m.init(p);
 const r=m.solve(p);
 assert.deepEqual(r.errors,[]);assert.equal(r.panels.length,count===2?9:7);
 assert.equal(r.panels[0].holes.length,count);
 assert.equal(r.panels[6].h,form.portL);
 assert.equal(r.panels[6].w,p.w-2*p.t);
 assert.equal(r.floor.obstacles.filter(o=>o.name==='Korb und Magnet').length,count);
 assert.equal(r.floor.obstacles.filter(o=>o.name.includes('Lufteintritt')).length,count);
 assert(!/NaN|undefined|Infinity/.test(r.svg+r.scad+JSON.stringify(r.floorTable)));
 assert(r.svg.includes('viewBox=')&&r.scad.includes('difference(){'));
 assert(r.floorTable.some(q=>q[0]==='Abstimmung'&&q[1]===r.floor.fb));
 near(r.floor.fb,50,.0011);
 assert.throws(()=>r.curve(0));
 independent(p,r);
 for(const dh of [0,70])for(const dw of [0,50])for(const t of [15,16])for(const share of [0,.08])for(const ql of [4,11]){
  const v={...p,t,h:p.h+dh,w:p.w+dw,d:p.d+dw,form:{...form,portL:form.portL*(1+share),ql}};
  const q=m.solve(v);assert.deepEqual(q.errors,[]);independent(v,q);variations++;
 }
 const alt=(f={},obj={})=>m.solve({...p,...obj,form:{...form,...f}});
 const invalid=(...args)=>{
  const v=alt(...args);assert(v.errors.length>0,JSON.stringify(args));assert(!v.scad);
 };
 invalid({portH:5});invalid({portH:490});invalid({recess:500});
 invalid({portL:49});invalid({portL:p.d-p.t-form.portH+1});invalid({loss:300});
 invalid({},{count:3});invalid({},{w:390});invalid({},{t:1000});
 invalid({},{bass:{...bass,cut:null}});invalid({},{bass:{...bass,depth:550}});
 invalid({},{bass:{...bass,mount:{holes:[{x:210,y:0,d:6.5}]}}});
 if(slant){invalid({angle:0});invalid({angle:35});invalid({angle:NaN});}
 if(count===2)invalid({},{wire:'Reihe'});
 const noVas=alt({},{bass:{...bass,vas:null}});
 assert(!noVas.curve&&noVas.scad&&noVas.tips.some(x=>x.includes('Vas')));
 if(process.argv.includes('--scad'))testScad(p,r);
}
assert.equal(variations,96);
console.log('PASS · 3 PA-Bodenports, 96 Varianten, Gehrung und Rohling, Volumen, Abstimmung, 792 Pegelvergleiche und Einbauprüfung.');
