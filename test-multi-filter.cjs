'use strict';
// node test-multi-filter.cjs [--drc]
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
require('./multi-filter.js');
const near=(x,y)=>assert(Math.abs(x-y)<1e-8*Math.max(1,Math.abs(y)),x+' versus '+y);
const equalZ=([a,b],[c,d])=>{near(a,c);near(b,d);};
const mag=z=>Math.hypot(...z);
const times=([a,b],[c,d])=>[a*c-b*d,a*d+b*c];
const plus=([a,b],[c,d])=>[a+c,b+d];
const minus=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const inv=([r,x])=>[r/(r*r+x*x),-x/(r*r+x*x)];
const sample={freqs:[400,3000],order:2,ohms:[4,8,6],boxes:2};
for(const invalid of [{order:3},{freqs:[300,300]},{freqs:[0,1]},{freqs:[3000,150]},{freqs:[80]},
 {ohms:[8,0,8]},{ohms:[1,2,NaN]},{polarities:[1,1]},{polarities:[1,1,0]},{boxes:2.5}])
  assert.throws(()=>MFilter.design({...sample,...invalid}),RangeError);
const ref=MFilter.design(sample);
for(const [f,z] of [[-1],[0],[20,[[1,0]]],[100,[null,8,8]],[500,[[1,0],[0,0],[1,0]]]])
  assert.throws(()=>ref.point(f,z),RangeError);
assert.deepEqual(MFilter.suggest([{},{},{}]),[400,3000]);
assert.deepEqual(MFilter.suggest([{},{},{},{fs:1500}]),[100,600,3750]);
assert.deepEqual(ref.polarities,[1,-1,1]);
const flipped=MFilter.design({...sample,polarities:[1,1,-1]});
assert.deepEqual(flipped.point(409),ref.point(409));
assert.ok(flipped.parts.find(p=>p.ref==='J4').description.includes('1 an −'));
assert.ok(flipped.schematic.includes('J4.1   W3 −'));
const elements=b=>b.files['Weiche.cir'].split('\n').filter(l=>/^[CLR]\d/.test(l)).map(t=>t.split(' '));

// Independent modified nodal analysis of exported netlist. IN=1 V, RET=0 V.
// Solve for all other node voltages by complex Gaussian elimination.
function nodal(b,f,loads){
 const list=elements(b),nodes=[...new Set(list.flatMap(e=>e.slice(1,3)))].filter(s=>!['0','IN'].includes(s));
 const n=nodes.length,w=2*Math.PI*f;
 const rows=nodes.map(()=>Array.from({length:n+1},()=>[0,0]));
 const links=list.map(([ref,a,c,v])=>{
   const y=ref[0]==='L'?[0,-1/(w*v)]:ref[0]==='C'?[0,w*v]:
     inv(loads?loads[Number(ref.slice(1))-1]:[+v,0]);
   for(const [u,t] of [[a,c],[c,a]]){
     const i=nodes.indexOf(u),j=nodes.indexOf(t);
     if(i<0)continue;
     rows[i][i]=plus(rows[i][i],y);
     if(j>=0)rows[i][j]=minus(rows[i][j],y);
     if(t==='IN')rows[i][n]=plus(rows[i][n],y);
   }
   return {a,c,y};
 });
 for(let i=0;i<n;i++){
   let largest=i;
   for(let j=i+1;j<n;j++)if(mag(rows[j][i])>mag(rows[largest][i]))largest=j;
   [rows[i],rows[largest]]=[rows[largest],rows[i]];
   const scale=inv(rows[i][i]);
   rows[i]=rows[i].map(z=>times(z,scale));
   for(let j=0;j<n;j++)if(j!==i){
     const k=rows[j][i];
     rows[j]=rows[j].map((z,l)=>minus(z,times(k,rows[i][l])));
   }
 }
 const at=name=>rows[nodes.indexOf(name)][n];
 let current=[0,0];
 for(const {a,c,y} of links)if(a==='IN')current=plus(current,times(y,minus([1,0],at(c))));
 return {input:inv(current),branches:b.polarities.map((_,i)=>at('OUT'+(i+1)))};
}

function boardCheck(b){
 const {files,dim:[W,H]}=b;
 const expected=new Map([['J1',['IN','RET']]]);
 b.polarities.forEach((_,i)=>expected.set('J'+(i+2),['OUT'+(i+1),'RET']));
 for(const [ref,a,c] of elements(b))if(ref[0]!=='R')expected.set(ref,[a,c==='0'?'RET':c]);
 const pads=new Map(),edges=new Map();
 for(const fp of files['Weiche.kicad_pcb'].split('(footprint ').slice(1)){
   const [,ref,sx,sy]=fp.match(/^"CM_(\w+)".+?\(at ([\d.]+) ([\d.]+)\)/);
   if(ref.startsWith('H'))continue;
   for(const [,pin,ax,ay,net] of fp.matchAll(/\(pad "(\d)" thru_hole circle \(at ([-\d.]+) ([-\d.]+)\).*?\(net \d+ "(\w+)"\)/g)){
     const key=(+sx-25+Number(ax))+','+(H-(+sy-12+Number(ay)));
     assert.equal(net,expected.get(ref)[pin-1]);
     pads.set(key,net);
   }
 }
 assert.equal(pads.size,expected.size*2);
 const sorted=[...pads.keys()].sort();
 const link=(x,y)=>{if(!edges.has(x))edges.set(x,new Set());edges.get(x).add(y);};
 for(const layer of ['Weiche-B_Cu.gbl','Weiche-F_Cu.gtl']){
   const points=[];let last;
   for(const [,sx,sy,operation] of files[layer].matchAll(/X(\d+)Y(\d+)D(\d+)\*/g)){
     const x=+sx/1e6,y=+sy/1e6,key=x+','+y;
     assert(x>=3&&x<=W-3&&y>=3&&y<=H-3);
     if(operation==='03')points.push(key);
     if(operation==='01'){link(last,key);link(key,last);}
     last=key;
   }
   assert.deepEqual(points.sort(),sorted);
 }
 const drill=name=>[...files[name].matchAll(/X([.\d]+)Y([.\d]+)/g)].map(([,x,y])=>+x+','+(+y)).sort();
 assert.deepEqual(drill('Weiche-PTH.drl'),sorted);
 assert.deepEqual(drill('Weiche-NPTH.drl'),[5,W-5].flatMap(x=>[5,H-5].map(y=>x+','+y)).sort());
 for(const key of sorted){
   const set=new Set([key]);
   for(const p of set)for(const next of edges.get(p)||[])set.add(next);
   assert.deepEqual(sorted.filter(p=>set.has(p)),sorted.filter(p=>pads.get(p)===pads.get(key)));
 }
 if(process.argv.includes('--drc')){
   const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cm-multi-'));
   try{
     fs.writeFileSync(path.join(dir,'Weiche.kicad_pcb'),files['Weiche.kicad_pcb']);
     execFileSync('kicad-cli',['pcb','drc','--exit-code-violations','--output','drc.txt','Weiche.kicad_pcb'],{cwd:dir,stdio:'inherit'});
   }finally{fs.rmSync(dir,{recursive:true,force:true});}
 }
}

let gains=0,nodalRuns=0;
for(const order of [1,2])for(const ways of [3,4]){
 const freqs=ways===3?[400,3000]:[120,550,3000];
 const ohms=[4,6,8,3.8].slice(0,ways);
 const b=MFilter.design({order,freqs,ohms,boxes:2});
 assert.equal(b.parts.length,ways+1+(2*ways-2)*order);
 assert.equal(Object.keys(b.files).length,14);
 for(const file of Object.values(b.files))assert(!/NaN|undefined|Infinity/.test(file));
 const bom=b.files['Stueckliste.csv'].trim().split('\n').slice(1);
 assert.equal(bom.length,b.parts.length);assert(bom.every(row=>row.includes(';1;2;')));
 near(b.minimum.ohm,b.impedance(b.minimum.hz));
 for(let i=0;i<freqs.length;i++){
   const h=b.response(freqs[i]);
   near(h[i],-10*Math.log10(2));near(h[i+1],-10*Math.log10(2));
 }
 for(let i=1;i<freqs.length;i++)near(b.response(Math.sqrt(freqs[i-1]*freqs[i]))[i],0);
 for(let j=0;j<=120;j++){
   const f=20*10**(j/40),r=b.response(f);
   for(let i=0;i<ways;i++){
     const a=freqs[i-1],c=freqs[i];
     const normalized=i===0?f/c:i===ways-1?a/f:(f*f-a*c)/(f*(c-a));
     near(r[i],-10*Math.log10(1+normalized**(2*order)));gains++;
   }
 }
 for(const f of [13,50,120,190,256,400,550,1200,3100,5040,16000,22000]){
   for(const loads of [undefined,ohms.map((z,i)=>[z*.87,(i%2?-1:1)*(.5+f*.00047)])]){
     const actual=b.point(f,loads),expected=nodal(b,f,loads);
     equalZ(actual.input,expected.input);
     actual.branches.forEach((z,i)=>equalZ(z,expected.branches[i]));nodalRuns++;
   }
 }
 boardCheck(b);
}
console.log('PASS · '+gains+' Filterpegel, '+nodalRuns+' unabhängige komplexe Netzlösungen, vier KiCad-, Gerber- und Bohrdatenvergleiche.');
