'use strict';
// Exercise every order, independent of crossover routing and the saved hole list.
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const m of ['acoustic','assembly','wiring','chambers','accessories','exports','multi-filter','multi'])require('./'+m+'.js');
const starter=Box.parse(JSON.parse(fs.readFileSync(__dirname+'/examples/Kompaktbox-17.cmls','utf8')));
const driver=(model,outer,cut,depth)=>Box.driver({brand:'Test',model,role:'Mittelton',outer,cut,depth,ohm:8,fs:71,qts:.37,vas:6,sd:86});
function* permutations(keys){
 if(!keys.length){yield [];return;}
 for(const key of keys)for(const rest of permutations(keys.filter(k=>k!==key)))yield [key,...rest];
}
function cabinet(n,type){
 const extra=[{driver:driver('G',143,121,67),qty:1}];
 if(n===4)extra.push({driver:driver('M',109,93,50),qty:1});
 const p={...starter,type,t:20,w:300,h:n===3?900:1120,d:340,extra};
 p.multi={...Multi.defaults(p),heights:n===3?[170,120]:[190,135,118],losses:n===3?[.4,.15]:[.5,.4,.15]};
 return p;
}
const close=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' ≠ '+b);
const xy=({x,y})=>({x,y});
const roundtrip=project=>Box.parse(JSON.parse(JSON.stringify({format:'CM-LautsprecherCAD-3',project})));
let orders=0;
for(const keys of [['lf','e0','ht'],['lf','e0','e1','ht']]){
 const n=keys.length;
 for(const stack of permutations(keys)){
  orders++;
  for(const type of ['Bassreflex','Geschlossen']){
   const p=cabinet(n,type),br=type==='Bassreflex';
   const orig=Box.solve(p);
   assert.deepEqual(orig.errors,[]);
   assert.deepEqual(orig.chambers.map(c=>c.key),keys);
   const heights=[n===3?530:577,...p.multi.heights];
   const losses=[p.loss,...p.multi.losses];
   p.multi.stack=[...stack];
   const before=structuredClone(p);
   const r=Box.solve(p);
   assert.deepEqual(p,before);
   assert.deepEqual(r.errors,[]);
   assert.deepEqual(r.chambers.map(c=>c.key),keys);
   assert.deepEqual(Wiring.ways(p).map(c=>c.key),keys);
   assert.deepEqual(r.chambers.map(c=>c.driver.model),Multi.ordered(p).map(c=>c.model));
   assert.deepEqual(r.chambers.map(c=>c.loss),losses);
   assert.deepEqual(r.chambers.map(c=>c.height),heights);
   assert.deepEqual(r.entries.map(e=>e.key),['ht',...keys.slice(1,-1),'lf',...(br?['lf']:[])]);
   close(r.L,orig.L);close(r.net,orig.net);close(r.totalNet,orig.totalNet);
   close(Box.depthFor(p,r.net),p.d);
   const levels=[];
   let top=p.t;
   for(const key of stack){
    const i=keys.indexOf(key),ch=r.chambers[i];
    close(ch.y,top);
    close(ch.net,(p.w-2*p.t)*(p.d-2*p.t)*heights[i]/1e6-losses[i]-(i?0:r.pv));
    if(i<n-1)close(ch.sim.db(120),orig.chambers[i].sim.db(120));
    top+=heights[i];
    if(key!==stack.at(-1))levels.push(top);
    top+=p.t;
   }
   close(top,p.h);
   assert.deepEqual(Chambers.levels(p),levels);
   assert.deepEqual(r.partitions.map(c=>c.y),levels);
   assert.deepEqual(r.panels.at(-1).levels,levels);
   assert.equal(r.panels.at(-1).qty,n-1);
   const pos=r.entries.map(xy);
   const loaded=roundtrip({...p,pos});
   assert.deepEqual(loaded.multi,p.multi);
   assert.deepEqual(Box.solve(loaded).entries.map(xy),pos);
   const replaced=Assembly.edit(p,'replace','e0',driver('G2',140,118,63));
   assert.deepEqual(replaced.multi.stack,stack);
   r.entries.forEach((e,j)=>{
    const i=keys.indexOf(e.key),ch=r.chambers[i],other=r.chambers[(i+1)%n];
    assert(e.y-e.outer/2>ch.y&&e.y+e.outer/2<ch.y+ch.height);
    close(e.y-ch.y,orig.entries[j].y-orig.chambers[i].y);
    const bad=structuredClone(pos);
    bad[j].y=other.y+other.height/2;
    assert.match(Box.solve({...p,pos:bad}).errors.join(' '),/Kammer/);
    bad[j].y=levels[0];
    assert.match(Box.solve({...p,pos:bad}).errors.join(' '),/Trennboden/);
   });
   if(br){
    const port=r.entries.at(-1),woofer=r.entries.at(-2);
    assert.equal(port.kind,'br');
    assert(port.y-port.d/2>woofer.y+woofer.outer/2);
    assert.equal(port.d,p.port+2*p.wall);
   }
   const dense=structuredClone(p);
   dense.count=2;dense.extra[0].qty=2;dense.tweetCount=2;
   Chambers.fit(dense,Box.baseSolve,44);
   assert.deepEqual(dense.multi.stack,stack);
   const fitted=Box.solve(dense);
   assert.deepEqual(fitted.errors,[]);
   assert.equal(fitted.entries.length,n+3+Number(br));
   for(const entry of fitted.entries){
    const ch=fitted.chambers[keys.indexOf(entry.key)];
    assert(entry.y-entry.d/2>ch.y&&entry.y+entry.d/2<ch.y+ch.height);
   }
   const socket={...Accessories.catalog[2],face:'back',x:p.w/2,y:levels[0]};
   assert.match(Box.solve({...p,accessories:[socket]}).errors.join(' '),/Trennboden/);
   if(br){
    const files=Plans.files(p,r.panels);
    assert(files['Gehaeuse.scad'].includes('trennboeden = '+JSON.stringify(levels)));
    assert.deepEqual(files['Trennboeden.csv'].trim().split('\n').slice(1).map(l=>+l.split(';')[1]),levels);
    assert.equal(JSON.parse(files['Projekt.cmnest']).files.at(-1).items[0].qty,(n-1)*p.boxes);
    assert.deepEqual(r.panels[0].holes.map(xy),pos);
    const dxf=files['Front.dxf'].trim().split(/\r?\n/);
    const circles=[];
    for(let j=0;j<dxf.length;j+=2){
     if(dxf[j]==='0'&&dxf[j+1]==='CIRCLE'){
      const fields={};
      for(let k=j+2;dxf[k]!=='0'&&k<dxf.length;k+=2)fields[dxf[k]]=Number(dxf[k+1]);
      circles.push({x:fields[10],y:p.h-fields[20],d:2*fields[40]});
     }
    }
    assert.equal(circles.length,pos.length);
    circles.forEach(({x,y,d},i)=>{close(x,pos[i].x);close(y,pos[i].y);close(d,r.entries[i].d);});
   }
  }
 }
}
assert.equal(orders,30);
// Two frames would fit on the front, but the openings would hit both side walls.
const narrow=cabinet(3,'Bassreflex');
narrow.multi.stack=['lf','ht','e0'];
narrow.w=305;narrow.extra[0].qty=2;
Chambers.fit(narrow,Box.baseSolve,36);
assert.deepEqual(Box.solve(narrow).errors,[]);
assert(narrow.multi.heights[0]>=2*143);

for(const stack of [[],['ht','lf'],['lf','lf','ht'],['ht','e1','lf'],'lf ht e0']){
 const p=cabinet(3,'Geschlossen');p.multi.stack=stack;
 assert.throws(()=>Box.solve(p),/Kammerreihenfolge/);
 assert.throws(()=>roundtrip(p),/Kammerreihenfolge/);
}
console.log('PASS · 30 Kammerfolgen jeweils geschlossen und mit Reflexrohr, Elektrozuordnung, Montage, Kollision, Größenautomatik und CAD');
