// node test-crossover.cjs [--drc] · optional DRC requires kicad-cli on PATH
'use strict';
require('./crossover.js');
const assert=require('node:assert/strict');
const fs=require('node:fs'), os=require('node:os'), path=require('node:path');
const exec=require('node:child_process').execFileSync;
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8, a+' statt '+b);
const modes=[1,2], sample={freq:2400,low:4,high:8,order:2};
for(const invalid of [{freq:0},{freq:NaN},{low:-1},{high:Infinity},{order:3}]) {
  assert.throws(()=>Cross.calc({...sample,...invalid}),RangeError);
}
let count=0;
for(const order of modes) for(const [low,high] of [[4,8],[8,4],[8,8],[2,16],[3.6,6.2]]) for(const freq of [80,350,2400,5000]) {
  const x=Cross.calc({freq,low,high,order});
  const {L1,L2=Infinity,C1=0,C2}=x.raw;
  for(const f of [12,40,120,980,2400,10000,22000,freq]) {
    const w=2*Math.PI*f;
    // Independently evaluate |1 / (1 + Zseries · (1/R + Yshunt))|.
    const [lo,hi]=x.response(f);
    close(lo,-20*Math.log10(Math.hypot(1-w*w*L1*C1,w*L1/low)));
    close(hi,-20*Math.log10(Math.hypot(1-1/(w*w*C2*L2),1/(w*C2*high))));
    if(low===high) close(x.impedance(f),low);
    assert.ok(x.impedance(f)>0 && Number.isFinite(x.impedance(f)));
    count+=2;
  }
  const mean=(1/low+1/high)/2, delta=(1/low-1/high)*(order===1?0.5:Math.SQRT1_2);
  close(x.impedance(freq),1/Math.hypot(mean,delta));
  assert.ok(x.minimum.hz>=20 && x.minimum.hz<=20000);
  close(x.impedance(x.minimum.hz),x.minimum.ohm);
  for(const level of x.response(freq)) close(level,-3.01029995664);
  assert.equal(x.parts.length,order===1?5:7);
  assert.equal(x.files['Stueckliste.csv'].trim().split('\n').length,x.parts.length+1);
  assert.equal(Object.keys(x.files).length,14);
  assert.ok(x.parts.find(p=>p.ref==='J3').description.includes(order===1?'1 an +':'1 an −'));
  for(const [k,s] of Object.entries(x.files)) {
    assert.ok(!/NaN|undefined|Infinity/.test(s),k);
    assert.ok(s.length>30,k);
  }
}
function checkBoard(order) {
  const two=order===2, {files}=Cross.calc({...sample,order});
  const padNets={'10,63':'IN','10,53':'RET','140,90':'LOW','140,80':'RET','140,37':'HIGH','140,27':'RET','23,83':'IN','73,83':'LOW','31,32':'IN','66,32':'HIGH'};
  if(two) Object.assign(padNets,{'103,100':'LOW','103,65':'RET','109,56':'HIGH','109,6':'RET'});
  const pads=Object.keys(padNets).sort(), graph=new Map();
  const link=(a,b)=>{if(!graph.has(a)) graph.set(a,new Set());graph.get(a).add(b);};
  for(const file of ['Weiche-B_Cu.gbl','Weiche-F_Cu.gtl']) {
    const raw=files[file],flashes=[];
    assert.ok(raw.includes('%FSLAX46Y46*%')&&raw.includes('%MOMM*%')&&raw.trim().endsWith('M02*'));
    let prev=null;
    for(const [,sx,sy,op] of raw.matchAll(/X(\d+)Y(\d+)D(\d+)\*/g)) {
      const x=+sx/1e6,y=+sy/1e6,k=x+','+y;
      assert.ok(x>=3&&x<=147&&y>=3&&y<=107);
      if(op==='03') flashes.push(k);
      if(op==='01') {assert.ok(prev);link(prev,k);link(k,prev);}
      prev=k;
    }
    assert.deepEqual(flashes.sort(),pads);
  }
  const holes=key=>[...files[key].matchAll(/X([0-9.]+)Y([0-9.]+)/g)].map(([,x,y])=>+x+','+(+y)).sort();
  assert.deepEqual(holes('Weiche-PTH.drl'),pads);
  assert.deepEqual(holes('Weiche-NPTH.drl'),['5,5','145,5','145,105','5,105'].sort());
  const visited=new Set();
  for(const first of pads) {
    if(visited.has(first)) continue;
    const set=new Set([first]);
    for(const pt of set) {
      visited.add(pt);
      for(const q of graph.get(pt)||[]) set.add(q);
    }
    assert.deepEqual(pads.filter(p=>set.has(p)),pads.filter(p=>padNets[p]===padNets[first]));
  }
  assert.equal(visited.size,graph.size);
  if(process.argv.includes('--drc')) {
    const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cm-cross-'));
    try {
      fs.writeFileSync(path.join(dir,'Weiche.kicad_pcb'),files['Weiche.kicad_pcb']);
      exec('kicad-cli',['pcb','drc','--exit-code-violations','--output','drc.txt','Weiche.kicad_pcb'],{cwd:dir,stdio:'inherit'});
    } finally { fs.rmSync(dir,{recursive:true,force:true}); }
  }
}
modes.forEach(checkBoard);
console.log('PASS · '+count+' Zweigpegel, Grenzwerte, Stücklisten, Gerber-Netze, Bohrbilder und beide Ordnungen.');
