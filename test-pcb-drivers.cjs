'use strict';
// node test-pcb-drivers.cjs [--drc] · independent board, netlist and CAM checks.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
require('./wiring.js');
require('./crossover.js');
require('./multi-filter.js');

function generate(order,configuration){
 const ways=configuration.map(([branches,series],i)=>{
   const qty=branches*series,wire=series===1?'Parallel':branches===1?'Reihe':branches+' × '+series;
   const driver={ohm:[8,4,6,3.8][i]};
   return {qty,wire,driver,ohm:driver.ohm*series/branches};
 });
 const ohms=ways.map(g=>g.ohm),params={order,ways,boxes:3};
 return ways.length===2?Cross.calc({...params,freq:2300,low:ohms[0],high:ohms[1]}):
   MFilter.design({...params,freqs:ways.length===3?[450,2800]:[120,550,2700],ohms,polarities:[-1,1,-1,1].slice(0,ways.length)});
}

function drc(files){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cm-pcb-'));
 try{
   fs.writeFileSync(path.join(dir,'Weiche.kicad_pcb'),files['Weiche.kicad_pcb']);
   execFileSync('kicad-cli',['pcb','drc','--exit-code-violations','--output','drc.txt','Weiche.kicad_pcb'],{cwd:dir});
 }catch(e){
   if(fs.existsSync(path.join(dir,'drc.txt')))console.error(fs.readFileSync(path.join(dir,'drc.txt'),'utf8'));
   throw e;
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
}

function verify(order,configuration,withDRC=false){
 const board=generate(order,configuration);
 const {files,dim:[W,H],parts,outputs}=board;
 const n=configuration.length,total=configuration.reduce((s,[a,b])=>s+a*b,0);
 assert.equal(outputs.length,total);
 assert.equal(parts.length,order*(2*n-2)+1+total);
 assert.equal(new Set(parts.map(p=>p.ref)).size,parts.length);
 assert.equal(Object.keys(files).length,14);
 for(const [key,data] of Object.entries(files))assert(!/NaN|undefined|Infinity/.test(data),key);
 assert(!board.board.includes('gemeinsamer Rückleiter'));
 const expected=new Map([['J1',['IN','RET']]]);
 const netlist=files['Weiche.cir'].split('\n').filter(l=>/^[CLR]/.test(l)).map(t=>t.split(' '));
 assert.equal(netlist.length,parts.length-1);
 for(const [ref,a,b,v] of netlist)if(ref[0]!=='R'){
   expected.set(ref,[a,b==='0'?'RET':b]);
   assert.equal(Number(v),board.raw[ref]);
 }
 let index=0;
 for(const [i,[parallel,series]] of configuration.entries()){
   const out=n===2?['LOW','HIGH'][i]:'OUT'+(i+1);
   const polarity=n===2?(i&&order===2?-1:1):(i%2?1:-1);
   const z=[8,4,6,3.8][i];
   let admittance=0;
   for(let b=0;b<parallel;b++){
     let prev=out,resistance=0;
     for(let j=0;j<series;j++){
       const k=b*series+j;
       const ref='J'+(i+2)+(parallel*series>1?String.fromCharCode(65+k):'');
       const next=j+1===series?'RET':'LINK'+(i+1)+'_'+(k+1);
       expected.set(ref,[prev,next]);
       assert.deepEqual(outputs[index++],{ref,way:i+1,position:k+1,branch:b+1,polarity,ohm:z,a:prev,b:next});
       const line=netlist.find(([r])=>r==='R'+ref);
       assert.deepEqual(line,['R'+ref,prev,next==='RET'?'0':next,String(z)]);
       resistance+=+line[3];
       const desc=parts.find(p=>p.ref===ref).description;
       assert.equal(desc,'Chassis D'+index+' · Strang '+(b+1)+' · '+(polarity===1?'1 an + und 2 an −':'1 an − und 2 an +'));
       assert(board.board.includes('>'+ref+'</text>')&&board.schematic.includes('>'+ref+'</text>'));
       assert(board.board.includes('>D'+index+'</text>'));
       assert(files['Stueckliste.csv'].includes('\n'+ref+';1;3;Weg '+(i+1)+';'+desc));
       assert(files['Hinweise.txt'].includes(ref+'.1 = '+prev+'    '+ref+'.2 = '+next+' '));
       prev=next;
     }
     assert.equal(prev,'RET');
     admittance+=1/resistance;
   }
   assert(Math.abs(1/admittance-z*series/parallel)<1e-8);
 }

 // Convert KiCad's footprint-local coordinates into Gerber points in mm.
 const pads=new Map(),edges=new Map(),trackIDs=new Map(),names=new Map(),refs=new Set();
 const pcb=files['Weiche.kicad_pcb'];
 const key=(x,y)=>(x-25)+','+(H-(y-12));
 for(const [,id,net] of pcb.matchAll(/^\(net (\d+) "(\w+)"\)/gm))names.set(id,net);
 for(const fp of pcb.split('(footprint ').slice(1)){
   const [,ref,sx,sy]=fp.match(/^"CM_(\w+)".+?\(at ([\d.]+) ([\d.]+)\)/);
   if(ref.startsWith('H'))continue;
   assert(!refs.has(ref)&&expected.has(ref));refs.add(ref);
   const pair=[...fp.matchAll(/\(pad "(\d)" thru_hole circle \(at ([-\d.]+) ([-\d.]+)\).*?\(drill ([\d.]+)\).*?\(net (\d+) "(\w+)"\)/g)];
   assert.equal(pair.length,2);
   if(ref[0]==='J'){
     assert.equal(+pair[0][2],+pair[1][2]);
     assert.equal(+pair[1][3]-pair[0][3],10);
   }
   for(const [,pin,ax,ay,drill,id,net] of pair){
     const pt=key(+sx+Number(ax),+sy+Number(ay));
     assert.equal(names.get(id),net);
     assert.equal(net,expected.get(ref)[pin-1]);
     assert.equal(+drill,ref[0]==='J'?2:1.6);
     assert(!pads.has(pt));
     pads.set(pt,net);
   }
 }
 assert.equal(refs.size,expected.size);
 assert.equal(pads.size,2*expected.size);
 for(const [,x1,y1,x2,y2,id] of pcb.matchAll(/\(segment \(start ([\d.]+) ([\d.]+)\) \(end ([\d.]+) ([\d.]+)\) \(width 3\) \(layer "B.Cu"\) \(net (\d+)\)/g)){
   const a=key(+x1,+y1),b=key(+x2,+y2);
   assert.notEqual(a,b);assert(names.has(id));assert(!trackIDs.has(a+'>'+b));
   trackIDs.set(a+'>'+b,names.get(id));
 }
 const sorted=[...pads.keys()].sort();
 const link=(x,y)=>{if(!edges.has(x))edges.set(x,new Set());edges.get(x).add(y);};
 const segments=new Map();
 for(const layer of ['Weiche-B_Cu.gbl','Weiche-F_Cu.gtl']){
   const points=[];let last;
   for(const [,sx,sy,operation] of files[layer].matchAll(/X(\d+)Y(\d+)D(\d+)\*/g)){
     const x=+sx/1e6,y=+sy/1e6,pt=x+','+y;
     assert(x>=3&&x<=W-3&&y>=3&&y<=H-3);
     if(operation==='03')points.push(pt);
     if(operation==='01'){
       const seg=last+'>'+pt;
       assert(trackIDs.has(seg)&&!segments.has(seg));
       segments.set(seg,trackIDs.get(seg));
       link(last,pt);link(pt,last);
     }
     last=pt;
   }
   assert.deepEqual(points.sort(),sorted);
 }
 assert.equal(segments.size,trackIDs.size);
 const drill=name=>[...files[name].matchAll(/X([.\d]+)Y([.\d]+)/g)].map(([,x,y])=>+x+','+(+y)).sort();
 assert.deepEqual(drill('Weiche-PTH.drl'),sorted);
 assert.deepEqual(drill('Weiche-NPTH.drl'),[5,W-5].flatMap(x=>[5,H-5].map(y=>x+','+y)).sort());
 const visited=new Set();
 for(const pt of sorted){
   if(visited.has(pt))continue;
   const set=new Set([pt]),net=pads.get(pt);
   for(const p of set){
     visited.add(p);
     for(const next of edges.get(p)||[]){
       assert.equal(segments.get(p+'>'+next)||segments.get(next+'>'+p),net);
       set.add(next);
     }
   }
   const other=sorted.filter(p=>pads.get(p)===net);
   assert(other.length>=2);
   assert.deepEqual(sorted.filter(p=>set.has(p)),other);
 }
 assert.equal(visited.size,edges.size);
 if(withDRC&&process.argv.includes('--drc')){drc(files);checked++;}
 count++;
}

let count=0,checked=0;
for(const order of [1,2]){
 // Every valid shape, on low, mid and high outputs, up to 12 drivers total.
 for(let n=2;n<=4;n++)for(let row=0;row<n;row++){
   for(let q=2;q<=Math.min(10,13-n);q++)for(let a=1;a<=q;a++){
     if(q%a)continue;
     verify(order,Array.from({length:n},(_,i)=>i===row?[a,q/a]:[1,1]));
   }
 }
 for(const config of [
   [[3,3],[1,1]],[[2,5],[1,2]],[[1,2],[10,1]],[[1,1],[1,10],[1,1]],
   [[2,2],[1,2],[2,1],[1,2]],[[2,3],[2,1],[1,2],[2,1]]
 ])verify(order,config,true);
 const single=generate(order,[[1,1],[1,1]]);
 assert.deepEqual(single.dim,[150,110]);
 assert.equal(single.outputs,undefined);
 assert.throws(()=>generate(order,[[10,1],[3,1]]),RangeError);
 assert.throws(()=>generate(order,[[11,1],[1,1]]),RangeError);
}
const low={qty:2,wire:'Reihe',ohm:16,driver:{ohm:8}},high={qty:1,wire:'Parallel',ohm:8,driver:{ohm:8}};
for(const ways of [[low],[low,high,high],[{...low,wire:'3 × 2'},high],[{...low,ohm:2},high],[{...low,driver:{ohm:4}},high]])
 assert.throws(()=>Cross.calc({freq:2000,order:1,low:16,high:8,ways}),RangeError);
console.log('PASS · '+count+' Platinen mit je einem Lötpaar pro Chassis, Netzlisten, Polarität, Kupfer und Bohrungen. KiCad DRC '+checked+'.');
