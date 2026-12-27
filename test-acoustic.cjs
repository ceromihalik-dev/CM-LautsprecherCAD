// node test-acoustic.cjs · requires the project files acoustic.js and drivers.json only
'use strict';
const assert=require('node:assert/strict');
require('./acoustic.js');
const catalog=require('./drivers.json');
const pi=Math.PI;
const near=(x,y,tol=1e-8,context='')=>{
  assert.ok(Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<=tol*Math.max(1,Math.abs(y)),
    context+' · erhalten '+x+' · erwartet '+y);
};
const bass={brand:'Test',model:'LF',role:'Bass',ohm:8,fs:40,qts:0.5,vas:36,outer:185,cut:150,depth:73,source:''};
const tweeter={brand:'Test',model:'HF',role:'Hochton',ohm:8,fs:1200,outer:96,cut:70,depth:32,source:''};
const base={title:'Prüfmuster',mode:'HiFi',material:'MDF',fill:'Wandauflage',wire:'Parallel',count:1,boxes:2,type:'Geschlossen',
  w:300,h:500,d:350,t:20,loss:1.076,fb:40,ql:7,wall:2,port:60,freq:3000,order:2,target:36,bass,tweet:null,pos:null};
const br={type:'Bassreflex'};
const parse=p=>Box.parse({format:'CM-LautsprecherCAD-1',project:{...base,...p}});
const solve=p=>Box.solve(parse(p));

// 260 × 460 × 310 mm inner dimensions, 36 l net, alpha=1 and Qtc=1/sqrt(2).
const c=solve({});
assert.deepEqual(c.errors,[]);
assert.deepEqual([c.iw,c.ih,c.id],[260,460,310]);
near(c.gross,37.076);near(c.net,36);near(c.ideal,36);
near(c.pv,0);near(c.L,0);near(c.surface,1.5424);
near(Box.depthFor(base,36),350);
assert.deepEqual(c.panels.map(x=>[x.w,x.h,x.qty]),[[300,500,1],[300,500,1],[310,500,2],[260,310,2]]);
assert.deepEqual(c.panels[0].holes.map(({x,y,d})=>[x,y,d]),[[150,250,150]]);
assert.ok(c.panels.slice(1).every(p=>!p.holes.length));
const fc=40*Math.SQRT2;
near(c.sim.fc,fc);near(c.sim.qc,Math.SQRT1_2);
near(c.sim.db(fc),-10*Math.log10(2));
near(c.sim.delay(fc),1000/(80*pi),1e-6);
// f3 searches exactly -3.000 dB, not the half-power point at -3.0103 dB.
near(c.sim.f3,fc/(10**0.3-1)**0.25,1e-7);
for(const f of [10,20,40,60,100,1000]) near(c.sim.db(f),-10*Math.log10(1+(fc/f)**4));

// Independent Helmholtz check in SI units. The air column is 60 mm in diameter.
// Only the part of the 64 mm outer cylinder behind the front panel displaces net volume.
const r=solve(br);
assert.deepEqual(r.errors,[]);
const area=pi*0.03**2,outer=pi*0.032**2;
const effectiveLength=r.L/1000+0.732*0.06;
near(343/(2*pi)*Math.sqrt(area/(r.net/1000*effectiveLength)),40);
near(r.pv,outer*(r.L-20));
near(r.net+r.pv,36);
near(r.L,103.46377684535);
near(r.net,35.7314977913);
near(r.sim.f3,38.3545123321,1e-6);
near(r.sealed.f3,c.sim.f3);
near(Box.depthFor({...base,...br},r.net),350);
assert.equal(r.panels[0].holes[1].d,64);
for(const v of [22,30,40,55]) {
  const d=Box.depthFor({...base,...br},v), test=solve({...br,d});
  assert.deepEqual(test.errors,[]);
  near(test.net,v);
}
const doubled=solve({count:2});
assert.deepEqual(doubled.errors,[]);
near(doubled.low,4);near(doubled.ideal,72);near(doubled.sim.fc,40*Math.sqrt(3));
near(solve({count:2,wire:'Reihe'}).low,16);
const four=solve({wire:'2 × 2',count:4,h:1000});
assert.deepEqual(four.errors,[]);near(four.low,8);near(four.ideal,144);
assert.ok(solve({wire:'Parallel',count:4,h:1000}).tips.some(t=>t.includes('Mindestimpedanz')));
assert.equal(solve({bass:{...bass,qts:0.8}}).ideal,null);
assert.equal(solve({bass:{...bass,vas:null}}).sim,null);
const custom=solve({tweet:tweeter,pos:[{x:100,y:110},{x:160,y:350}]});
assert.deepEqual(custom.errors,[]);
assert.deepEqual(custom.entries.map(e=>[e.kind,e.x,e.y]),[['tw',100,110],['lf',160,350]]);
assert.ok(solve({...br,fill:'Locker gefüllt'}).damping.includes('Port'));
assert.ok(solve({tweet:tweeter,freq:1000}).tips.some(t=>t.includes('Hochtönerresonanz')));

// Malformed imports must fail before calculation. Impossible constructions return explicit errors.
assert.throws(()=>Box.parse({format:'wrong',project:base}));
for (const invalid of [{type:'Horn'},{wire:'2 × 2'},{count:1.1},{boxes:0},{d:NaN},{t:Infinity},{fb:0},{wall:-1},
  {order:3},{pos:[]},{pos:[{x:0,y:Infinity}]},{bass:tweeter},{tweet:bass},{bass:{...bass,ohm:0}},
  {bass:{...bass,fs:-40}},{bass:{...bass,cut:185}},{bass:{...bass,model:''}}]) assert.throws(()=>parse(invalid));
for (const [invalid,pattern] of [
  [{w:60,t:40},/Innenraum/],[{loss:40},/Innenvolumen/],
  [{bass:{...bass,depth:400}},/tiefer/],[{bass:{...bass,cut:null}},/Ausschnitt/],
  [{pos:[{x:5,y:50}]},/Rand/],[{count:2,pos:[{x:150,y:240},{x:150,y:250}]},/überschneiden/],
  [{...br,port:10},/kürzer/],[{...br,port:100},/Rückwand/],[{...br,port:200},/keine passende Länge/]
]) assert.match(solve(invalid).errors.join(' '),pattern);
assert.equal(solve({...br,port:200}).sim,null);
assert.ok(solve({...br,port:90}).tips.some(t=>t.includes('Rohrdurchmesser')));

// Independent complex-polynomial evaluation. s = j f/Fs.
// Closed D(s) = A(s)+alpha, reflex D(s) = A(s) B(s)+alpha s².
// Compute analytic group delay via Im(D'/D), independently of the phase differences in Box.transfer.
const mul=([a,b],[c,d])=>[a*c-b*d,a*d+b*c];
const plus=([a,b],[c,d])=>[a+c,b+d];
function reference(d,v,fb,ql,f) {
  const x=f/d.fs,h=fb/d.fs,alpha=d.vas/v;
  const A=[1-x*x,x/d.qts],Ap=[-2*x,1/d.qts];
  const B=[h*h-x*x,h*x/ql],Bp=[-2*x,h/ql];
  const [a,b]=fb?plus(mul(A,B),[-alpha*x*x,0]):plus(A,[alpha,0]);
  const [da,db]=fb?plus(plus(mul(Ap,B),mul(A,Bp)),[-2*alpha*x,0]):Ap;
  return {db:10*Math.log10(x**(fb?8:4)/(a*a+b*b)),delay:1000*(a*db-b*da)/((a*a+b*b)*2*pi*d.fs)};
}
const keys=new Set(), makers=new Set();
let runs=0,probes=0,eligible=0;
for(const item of catalog) {
  const d=Box.driver(item);
  assert.deepEqual(d,item);
  const key=[d.brand,d.model,d.ohm,d.kind].join(' / ');
  assert.ok(!keys.has(key),key);keys.add(key);makers.add(d.brand);
  assert.equal(new URL(d.source).protocol,'https:');
  assert.ok(!d.cut||!d.outer||d.outer>d.cut,key);
  assert.ok(d.publication&&['Test','Hersteller','Archiv'].includes(d.kind),key);
  if(d.role==='Hochton'||!d.vas||!d.fs||!d.qts) continue;
  eligible++;
  for(const v of [5,30,100]) for(const fb of [0,42]) {
    const ql=7, t=Box.transfer(d,1,v,fb,ql);
    assert.ok(Number.isFinite(t.peak)&&Number.isFinite(t.peakAt),key);
    assert.ok(t.f3>0&&t.f3<=2000,key);
    near(t.db(t.f3),-3,1e-5,key);
    for(const f of [10,20,42,d.fs,80,150,500,1000]) {
      const expected=reference(d,v,fb,ql,f);
      near(t.db(f),expected.db,1e-9,key+' dB bei '+f+' Hz');
      near(t.delay(f),expected.delay,2e-5,key+' ms bei '+f+' Hz');
      probes++;
    }
    runs++;
  }
}
assert.ok(catalog.length>=850&&makers.size>=60&&eligible>700);
assert.equal(runs,eligible*6);
console.log('PASS · Geometrie, Gehäuse, Rohr, Verschaltung und Eingabeprüfung · '+catalog.length+' Chassis, '+eligible+' mit Bassmodell, '+runs+' Läufe, '+probes+' Pegel- und Laufzeitvergleiche.');
