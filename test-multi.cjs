'use strict';
// Integration checks: disjoint chambers, loaded passive filters, coherent sum, project files.
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const m of ['acoustic','assembly','measured','chambers','multi-filter','multi'])require('./'+m+'.js');
const starter=Box.parse(JSON.parse(fs.readFileSync(__dirname+'/examples/Kompaktbox-17.cmls','utf8')));
const rt=p=>Box.parse(JSON.parse(JSON.stringify({format:'CM-LautsprecherCAD-3',project:p})));
const mid=Box.driver({brand:'Test',model:'M',role:'Mittelton',fs:91,vas:4,qts:.37,sd:66,outer:118,cut:102,depth:51,ohm:6});
const lowmid=Box.driver({brand:'Test',model:'G',role:'Bass',fs:42,vas:12,qts:.41,sd:104,outer:155,cut:124,depth:82,ohm:8});
const near=(x,y,tol=1e-7)=>assert.ok(Number.isFinite(x)&&Math.abs(x-y)<=tol*Math.max(1,Math.abs(y)),x+' versus '+y);
const db=m=>20*Math.log10(Math.max(1e-8,m));
const rad=Math.PI/180;
function fixture(ways,order,type){
 const p=structuredClone(starter);
 Object.assign(p,{order,type,h:ways===3?803:1002,w:270,d:320,extra:(ways===3?[mid]:[lowmid,mid]).map(driver=>({driver,qty:1}))});
 p.multi=Multi.defaults(p);
 return p;
}
// Evaluate the enclosure high-pass transfer independently as s^n / D(s)
// and combine amplitude and phase as scalars instead of complex products.
function mechanical(c,w,fb,ql){
 const x=w/c.driver.fs,alpha=c.qty*c.driver.vas/c.net,q=c.driver.qts;
 let u,v,num;
 if(!fb){
   u=1+alpha-x*x;v=x/q;num=-x*x;
 }else{
   const h=fb/c.driver.fs;
   u=(1-x*x)*(h*h-x*x)-x*x*h/(q*ql)-alpha*x*x;
   v=(1-x*x)*x*h/ql+(h*h-x*x)*x/q;num=x**4;
 }
 return [Math.abs(num)/Math.hypot(u,v),Math.atan2(-num*v,num*u)];
}
let samples=0;
function checkRows(p,r,x,rows,measured=false){
 const n=r.chambers.length,m=p.multi;
 assert.equal(rows.length,721);
 let last=0;
 for(const {f,ways,sum,phase,z} of rows){
   assert(f>last);last=f;
   assert.equal(ways.length,n);
   near(z,x.impedance(f));
   let re=0,im=0;
   for(let i=0;i<n;i++){
     const a=m.freqs[i-1],b=m.freqs[i];
     const t=a?b?(f*f-a*b)/(f*(b-a)):-a/f:f/b;
     const amp=1/Math.sqrt(1+t**(2*p.order));
     const phi=p.order===1?-Math.atan(t):-Math.atan2(Math.SQRT2*t,1-t*t);
     const [level,acoustic]=measured?[10**((76+i)/20),rad*(i*23-12)]:
       i===n-1?[1,0]:mechanical(r.chambers[i],f,i===0&&p.type==='Bassreflex'?p.fb:0,p.ql);
     const mag=amp*level*10**(m.gains[i]/20);
     const arg=phi+acoustic-2*Math.PI*f*(m.offsets[i]/1000)/343;
     near(ways[i],db(mag));
     re+=m.polarities[i]*mag*Math.cos(arg);
     im+=m.polarities[i]*mag*Math.sin(arg);
   }
   near(sum,db(Math.hypot(re,im)));
   const angle=Math.atan2(im,re);
   near(Math.sin(phase*rad),Math.sin(angle));near(Math.cos(phase*rad),Math.cos(angle));
   samples++;
 }
}
assert(!Multi.eligible(starter));
assert.throws(()=>Multi.defaults(starter));
assert(!Multi.eligible({...starter,extra:[{driver:starter.tweet,qty:1}]}));
for(const n of [3,4])for(const order of [1,2])for(const type of ['Geschlossen','Bassreflex']){
 const p=fixture(n,order,type),m=p.multi;
 assert.equal(Multi.ordered(p).length,n);
 assert.deepEqual(Multi.ordered(p).map(d=>d.model),['SPH-170',...(n===4?['G']:[]),'M','DT-107']);
 assert.deepEqual(m.polarities,Array.from({length:n},(_,i)=>order===2&&i%2?-1:1));
 assert.equal(m.freqs.length,n-1);assert(m.freqs.every((f,i)=>f>=20&&f<=20000&&(!i||f>m.freqs[i-1])));
 assert.deepEqual(Multi.read(p,m),m);
 assert.deepEqual(rt(p),p);
 assert.throws(()=>Box.parse({project:p,format:'CM-LautsprecherCAD-2'}));
 for(const [key,value] of [['offsets',2222],['gains',-45],['polarities',0],['heights',0],['losses',-1],['freqs',NaN],['freqs',12000]]){
   const bad=structuredClone(m);bad[key][0]=value;
   assert.throws(()=>Multi.read(p,bad));
 }
 assert.throws(()=>rt({...p,multi:{...m,freqs:m.freqs.map(()=>400)}}));
 assert.throws(()=>rt({...p,multi:{...m,polarities:[1]}}));
 const r=Box.solve(p);
 assert.deepEqual(r.errors,[]);
 assert.equal(r.chambers.length,n);
 const neutral=Multi.design(p,r);
 assert.deepEqual(neutral.ohms,n===3?[8,6,8]:[8,8,6,8]);
 assert.deepEqual(neutral.polarities,m.polarities);
 assert.equal(neutral.labels.length,n);
 near(neutral.multiRows[0].f,10);near(neutral.multiRows.at(-1).f,20000);
 checkRows(p,r,neutral,neutral.multiRows);
 m.polarities[1]*=-1;
 m.offsets[1]=115;
 m.offsets[n-1]=-19;
 m.gains[1]=-3.25;
 m.gains[n-1]=1.7;
 assert.deepEqual(rt(p),p);
 const x=Multi.design(p,r);
 checkRows(p,r,x,x.multiRows);
 assert.deepEqual(x.polarities,m.polarities);
 assert(x.warnings.length);
 near(x.multiRows[351].ways[1]-neutral.multiRows[351].ways[1],-3.25);
 assert(Math.abs(x.multiRows[351].sum-neutral.multiRows[351].sum)>.001);
 const data=x.ohms.map((z,i)=>({
   frd:[[15+i,76+i,i*23-12],[19000,76+i,i*23-12]],
   zma:[[20,z,0],[18000-i*500,z,0]]
 }));
 const rows=Multi.sweep(p,r,x,data);
 near(rows[0].f,20);near(rows.at(-1).f,18000-(n-1)*500);
 checkRows(p,r,x,rows,true);
 const complex=structuredClone(data);
 complex[1].zma.forEach(row=>{row[2]=30;});
 const loaded=Multi.sweep(p,r,x,complex);
 assert(loaded.some((pt,i)=>Math.abs(pt.z-rows[i].z)>.01));
 assert(loaded.some((pt,i)=>Math.abs(pt.ways[1]-rows[i].ways[1])>.01));
 near(loaded[301].ways[0],rows[301].ways[0]);
 assert.throws(()=>Multi.sweep(p,r,x,data.slice(1)));
 const short=structuredClone(data);short[0].zma[1][0]=1000;
 assert.throws(()=>Multi.sweep(p,r,x,short));
 const missing=structuredClone(p);missing.extra[0].driver.vas=null;
 const incomplete=Box.solve(missing),partial=Multi.design(missing,incomplete);
 assert.equal(partial.multiRows,null);
 assert.equal(Multi.sweep(missing,incomplete,partial,data).length,721);
 const adjusted=Assembly.edit(p,'count','e0',2);
 assert.equal(adjusted.extra[0].qty,2);
 assert.deepEqual(adjusted.multi.freqs,m.freqs);
 assert.deepEqual(rt(adjusted),adjusted);
 const updated=Box.solve(adjusted);assert.deepEqual(updated.errors,[]);
 const newx=Multi.design(adjusted,updated);
 near(newx.ohms[1],x.ohms[1]/2);
 checkRows(adjusted,updated,newx,newx.multiRows);
 const doubled=Assembly.edit(p,'count','lf',2);
 near(Multi.design(doubled,Box.solve(doubled)).ohms[0],4);
 doubled.wire='Reihe';
 near(Multi.design(doubled,Box.solve(doubled)).ohms[0],16);
 const fewer=Assembly.edit(p,'remove','e0');
 if(n===4){
   assert.equal(fewer.multi.freqs.length,2);
   const replaced=Assembly.edit(p,'replace','e0',{...lowmid,model:'Ersatz'});
   assert.deepEqual(replaced.extra.map(g=>g.driver.model),['Ersatz','M']);
 }else assert(!fewer.multi);
}
console.log('PASS · '+samples+' Mehrwege-Frequenzpunkte, Modell, Messung, Polung, Laufweg, Pegel, Lasten, Gruppen und Projektformat 3.');
