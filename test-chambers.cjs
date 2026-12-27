'use strict';
// Run with node test-chambers.cjs [optional output directory].
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
require('./acoustic.js');require('./chambers.js');require('./exports.js');
const baseSolve=Box.baseSolve||Box.solve;
const solve=p=>Chambers.solve(p,baseSolve);
const near=(x,y,tol=1e-8)=>assert(Math.abs(x-y)<=tol,x+' ≠ '+y);
const mid={brand:'Test',model:'M',role:'Mittelton',outer:143,cut:121,depth:67,ohm:8,fs:71,qts:.37,vas:6};
const mf={...mid,model:'M2',outer:109,cut:93,depth:50,fs:115,qts:.45,vas:3};
const tpl=Box.parse(JSON.parse(fs.readFileSync(path.join(__dirname,'examples/Kompaktbox-17.cmls'))));
const three={...tpl,type:'Geschlossen',w:300,h:900,d:340,t:20,loss:1.6,
 extra:[{driver:mid,qty:1}],multi:{heights:[170,120],losses:[.4,.15]}};
const four={...three,h:1120,type:'Bassreflex',extra:[...three.extra,{driver:mf,qty:1}],
 multi:{heights:[190,135,118],losses:[.5,.4,.15]}};
assert(!Chambers.active(tpl));assert(!Chambers.active({...three,multi:null}));
assert(Chambers.active(three));assert(Chambers.active(four));
assert(!Chambers.active({...four,extra:[{driver:four.tweet,qty:1}]}));
const result=solve(three);
assert.deepEqual(result.errors,[]);
assert.deepEqual(result.partitions.map(c=>c.y),[140,330]);
assert.deepEqual(result.chambers.map(c=>[c.key,c.y,c.height]),[['lf',350,530],['e0',160,170],['ht',20,120]]);
assert.deepEqual(result.entries.map(c=>c.key),['ht','e0','lf']);
near(result.chambers[0].net,260*300*530/1e6-1.6);
near(result.chambers[1].net,260*300*170/1e6-.4);
near(result.chambers[2].net,260*300*120/1e6-.15);
near(result.totalNet,result.totalGross-2.15);
near(result.totalGross,260*300*(900-4*20)/1e6);
near(Chambers.depthFor(three,result.net),three.d);
near(result.chambers[1].sim.fc,mid.fs*Math.sqrt(1+mid.vas/result.chambers[1].net));
near(result.chambers[1].sim.qc,mid.qts*result.chambers[1].sim.fc/mid.fs);
near(result.chambers[1].sim.polar(result.chambers[1].sim.fc)[1],Math.PI/2);
assert(Math.abs(result.chambers[1].sim.polar(20000)[1])<.02);
assert.equal(result.chambers[2].sim,null);
near(result.sim.fc,tpl.bass.fs*Math.sqrt(1+tpl.bass.vas/result.chambers[0].net));
assert.equal(result.ih,860);
assert.equal(result.panels[4].qty,2);
assert.equal(result.panels[4].w,260);assert.equal(result.panels[4].h,300);
near(result.surface,(300*900*2+300*900*2+260*300*4)*2/1e6);
assert.deepEqual(Chambers.bassBox(three).multi,undefined);
assert(!result.tips.some(t=>t.includes('Zusatzchassis')));
const rf=solve(four);
assert.deepEqual(rf.errors,[]);
assert.deepEqual(rf.chambers.map(c=>c.key),['lf','e0','e1','ht']);
assert.deepEqual(rf.entries.map(c=>c.key),['ht','e0','e1','lf','lf']);
assert.ok(rf.entries[2].y<rf.entries[1].y);
assert.deepEqual(rf.partitions.map(c=>c.y),[138,293,503]);
assert.equal(rf.chambers[0].height,577);
near(rf.totalGross,(1120-5*20)*260*300/1e6);
near(rf.net+rf.pv,577*260*300/1e6-four.loss);
near(rf.totalNet+rf.pv,rf.totalGross-(1.6+.5+.4+.15));
near(rf.L,Box.portSpec(four).C/rf.net-.732*four.port);
const h=four.fb/four.bass.fs,alpha=four.count*four.bass.vas/rf.net;
near(rf.sim.polar(four.fb)[1],Math.atan2((h*h-1)/four.ql,-alpha-h/(four.bass.qts*four.ql)));
assert(Math.abs(rf.sim.polar(20000)[1])<.02);
near(Chambers.depthFor(four,rf.net),four.d);
const changed=solve({...four,multi:{...four.multi,heights:[200,135,118]}});
near(changed.gross,rf.gross-10*260*300/1e6);
near(changed.totalGross,rf.totalGross);
assert.notEqual(changed.sim.f3,rf.sim.f3);
assert.notEqual(changed.chambers[1].sim.fc,rf.chambers[1].sim.fc);
near(changed.chambers[2].sim.fc,rf.chambers[2].sim.fc);
const moved=rf.entries.map(({x,y})=>({x,y}));
moved[1].x+=12;moved[2].x-=3;moved.at(-1).x+=22;
const rr=solve({...four,pos:moved});
assert.deepEqual(rr.errors,[]);assert.deepEqual(rr.entries.map(({x,y})=>({x,y})),moved);
moved[1].y=rf.partitions[1].y;
assert.match(solve({...four,pos:moved}).errors.join(' '),/Trennboden/);
moved[1].y=rf.entries[2].y;
assert.match(solve({...four,pos:moved}).errors.join(' '),/Kammer/);
const vent=structuredClone(four);vent.pos=rf.entries.map(({x,y})=>({x,y}));vent.pos.at(-1).y=506;
assert.match(solve(vent).errors.join(' '),/Trennboden/);
assert.match(solve({...three,h:300}).errors.join(' '),/Basskammer/);
const overflow=structuredClone(three);overflow.multi.losses[0]=50;
assert.match(solve(overflow).errors.join(' '),/Einbauten/);
const missing=structuredClone(three);missing.extra[0].driver.vas=null;
const rm=solve(missing);assert.equal(rm.chambers[1].sim,null);assert(rm.sim);
missing.extra[0].driver.depth=null;
assert.match(solve(missing).errors.join(' '),/Einbautiefe/);
const small=structuredClone(four);
Object.assign(small,{w:130,h:300,d:150,multi:{heights:[70,80],losses:[0,.2]}});
Chambers.fit(small,baseSolve,24);
const sr=solve(small);
assert.deepEqual(sr.errors,[]);
near(sr.net,24,.001);
assert.equal(small.pos,null);
assert.deepEqual(small.multi.losses,[0,.2,.12]);
const larger=structuredClone(three);larger.extra[0].qty=2;
Chambers.fit(larger,baseSolve,result.net);
const lr=solve(larger);
assert.deepEqual(lr.errors,[]);
near(lr.chambers[1].sim.fc,mid.fs*Math.sqrt(1+2*mid.vas/lr.chambers[1].net));
const tooDeep=structuredClone(three);tooDeep.extra[0].driver.depth=400;
assert.match(solve(tooDeep).errors.join(' '),/tiefer/);
// Oriented closed edges and integrated volume independently check the STL
// triangle winding including every top and bottom face of every divider.
function meshCheck(stl,p,r){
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
 const expected=p.w*p.h*p.d-r.totalGross*1e6-p.t*holes;
 near(volume/expected,1,.0005);
}
for(const [p,r] of [[three,result],[four,rf],[larger,lr],[small,sr]]){
 const pack=Plans.files(p,r.panels),nest=JSON.parse(pack['Projekt.cmnest']);
 const qty=r.partitions.length;
 assert.deepEqual(nest.files.map(o=>o.items[0].qty),[2,2,4,4,qty*2]);
 assert.equal(nest.files.at(-1).name,'Trennboden.dxf');
 assert(pack['Trennboden.svg'].includes('width="'+r.iw+'mm"'));
 assert.equal(pack['Trennboeden.csv'].trim().split('\n').length,1+qty);
 assert(pack['Gehaeuse.scad'].includes('trennboeden = '+JSON.stringify(r.panels[4].levels)));
 meshCheck(pack['Gehaeuse.stl'],p,r);
 if(process.argv[2]&&(p===three||p===four)){
  const d=path.join(process.argv[2],p===three?'drei':'vier');
  fs.mkdirSync(d,{recursive:true});
  for(const [name,text] of Object.entries(pack))fs.writeFileSync(path.join(d,name),text);
 }
}
const wrong=structuredClone(rf.panels);
assert.throws(()=>Plans.files(four,wrong.slice(0,4)),/Trennböden/);
wrong[4].qty=2;assert.throws(()=>Plans.files(four,wrong));
wrong[4].qty=3;wrong[4].levels[1]=wrong[4].levels[0]+four.t;
assert.throws(()=>Plans.files(four,wrong));
const cut=structuredClone(result.panels);
cut[0].holes[1].y=140;assert.throws(()=>Plans.files(three,cut),/Trennboden/);
console.log('PASS · 3 und 4 Wege, Kammerbilanzen, T/S, Reflexrohr, Stückzahlen, Positionsprüfung, automatisches Anpassen, CAD inkl. STL und CM Nesting');
