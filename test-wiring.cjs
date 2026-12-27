'use strict';
const assert=require('node:assert/strict');
require('./wiring.js');
const {options,ways,ohms,files,shape,ref,range}=Wiring;
const driver=(role,ohm=8)=>({role,ohm,brand:'Marke',model:role+' Modell'});
const bass=driver('Bass'),tweet=driver('Hochton',4),mid=driver('Mittelton');
const base={bass,count:1,wire:'Parallel',tweet,order:1};
assert.deepEqual(options(1),['Parallel']);
assert.deepEqual(options(9),['Parallel','Reihe','3 × 3']);
assert.deepEqual(options(10),['Parallel','Reihe','2 × 5','5 × 2']);
assert.deepEqual(options(12),['Parallel','Reihe','2 × 6','3 × 4','4 × 3','6 × 2']);
for(const q of [-1,0,1.5,NaN,Infinity,13])assert.throws(()=>options(q));
assert.throws(()=>ohms(8,3,'2 × 2'));
assert.throws(()=>ohms(8,6,'2 × 2'));
assert.throws(()=>ohms(8,4,'2 × 2;'));
assert.throws(()=>ohms(0,1));
assert.equal(ohms(8,1,'Reihe'),8);
assert.equal(ohms(8,6,'2 × 3'),12);
assert.equal(ohms(8,6,'3 × 2'),16/3);
assert.equal(ohms(8,10,'5 × 2'),3.2);
assert.equal(ohms(8,10,'2 × 5'),20);
assert.equal(ohms(8,10),0.8);
assert.deepEqual(shape(6,'2 × 3'),{wire:'2 × 3',branches:2,series:3});
assert.equal(ref(0,1,0),'J2');
assert.equal(ref(3,10,9),'J5J');
assert.equal(range(1,1),'J3');
assert.equal(range(0,4),'J2A … J2D');
for(const args of [[-1,2,0],[4,2,0],[0,2,-1],[0,1,1],[0,2,1.2],[0,0,0]])
 assert.throws(()=>ref(...args));
function output(p){
 const before=JSON.stringify(p),res=files(p);
 assert.equal(JSON.stringify(p),before);
 assert.deepEqual(res,files(p));
 const svg=res['Verdrahtung.svg'],csv=res['Verdrahtung.csv'];
 assert.ok(csv.startsWith('\uFEFF"Weg";"Ausgang";"Schaltung auf Platine"'));
 const rows=csv.trim().split('\r\n').slice(1).map(row=>row.slice(1,-1).split('";"'));
 const height=Number(svg.match(/viewBox="0 0 1000 (\d+)"/)[1]);
 assert.ok(height>=354&&height<=1056);
 assert.doesNotMatch(svg,/undefined|NaN|Infinity|<script/i);
 assert.match(svg,/Keine Brücken setzen/);
 assert.equal([...svg.matchAll(/>D\d+<\/text>/g)].length,rows.length);
 assert.equal(new Set(rows.map(r=>r[1])).size,rows.length);
 assert.equal(new Set(rows.flatMap(r=>r.slice(12,14))).size,2*rows.length);
 const drawings=[...svg.matchAll(/<g data-output="([^"]+)">(.*?)<\/g>/g)];
 assert.equal(drawings.length,rows.length);
 for(const [i,row] of rows.entries()){
  assert.equal(row.length,15);
  assert.equal(row[7],'D'+(i+1));
  assert.equal(drawings[i][1],row[1]);
  const labels=[...drawings[i][2].matchAll(/<text [^>]+>(.*?)<\/text>/g)].map(m=>m[1]);
  const normal=row[12]===row[1]+'.1';
  assert.deepEqual(labels,[row[7],'Öffnung '+row[14],'Strang '+row[5]+'   /   Position '+row[6],
   row[1]+'.1',normal?'+':'−',row[1]+'.2',normal?'−':'+']);
 }
 return {rows,svg,csv,height};
}
for(let n=1;n<=10;n++){
 assert.equal(options(n).length,Array.from({length:n},(_,i)=>i+1).filter(d=>!(n%d)).length);
 for(const wire of options(n)){
  for(const order of [1,2]){
   const p={...base,tweetCount:n,tweetWire:wire,order};
   const {rows}=output(p);
   assert.equal(rows.length,n+1);
   const branches=rows.filter(v=>v[0]==='Hochton'&&v[6]==='1').length;
   assert.equal(ways(p)[1].ohm,tweet.ohm*n/(branches*branches));
   assert.equal(rows[1][order===1?12:13],ref(1,n,0)+'.1');
   assert.equal(rows.at(-1)[order===1?13:12],ref(1,n,n-1)+'.2');
  }
 }
}
const p4={...base,count:4,wire:'2 × 2',extra:[{driver:mid,qty:3,wire:'Reihe'},{driver:mid,qty:2}],tweetCount:3,tweetWire:'Reihe',multi:{polarities:[-1,1,-1,-1]}};
assert.deepEqual(ways(p4).map(g=>[g.key,g.qty,g.wire,g.ohm]),[
 ['lf',4,'2 × 2',8],['e0',3,'Reihe',24],['e1',2,'Parallel',4],['ht',3,'Reihe',12]
]);
const four=output(p4);
assert.deepEqual(four.rows[0].slice(12),['J2A.2','J2A.1','9']);
assert.deepEqual(four.rows[1].slice(12),['J2B.2','J2B.1','10']);
assert.deepEqual(four.rows[4].slice(12),['J3A.1','J3A.2','4']);
assert.deepEqual(four.rows[7].slice(12),['J4A.2','J4A.1','7']);
assert.deepEqual(four.rows[11].slice(12),['J5C.2','J5C.1','3']);
assert.deepEqual(output({...p4,multi:{...p4.multi,stack:['lf','e1','ht','e0']}}),four);
assert.equal(output({...p4,wire:'Parallel',tweetWire:'Parallel',extra:[{driver:mid,qty:3},{driver:mid,qty:2}]}).height,four.height);
assert.equal(output({...base,extra:[{driver:mid,qty:1}],multi:{polarities:[1,-1,1]}}).rows[1][13],'J3.1');
assert.equal(output({...base,count:9}).rows.length,10);
assert.throws(()=>files({...base,count:11}));
assert.throws(()=>files({...p4,count:10,wire:'Parallel'}));
assert.throws(()=>files({...p4,multi:null}));
assert.throws(()=>files({...p4,multi:{polarities:[1,1,1,0]}}));
assert.throws(()=>files({...base,tweet:null}));
const custom=output({...base,bass:{...bass,brand:'=1+3',model:'<script>&"Test";\nD'}} );
assert.ok(custom.svg.includes('&lt;script&gt;&amp;&quot;Test&quot;; D'));
assert.ok(custom.csv.includes("'=1+3"));
// Enumerate every combination of path counts and string lengths fitting a
// 12-driver box. Cycle through phase masks or try every mask in a full run.
function *sets(n,remaining=12,prefix=[]){
 if(!n){yield prefix;return;}
 for(let qty=1;qty<=Math.min(10,remaining-n+1);qty++){
  for(const wire of options(qty))yield*sets(n-1,remaining-qty,[...prefix,{qty,wire}]);
 }
}
let count=0;
for(const n of [2,3,4]){
 const masks=n===2?2:2**n;
 for(const groups of sets(n)){
  const [lf]=groups,ht=groups.at(-1),extra=groups.slice(1,-1).map(g=>({...g,driver:mid}));
  const holes=[ht,...groups.slice(1,-1),lf].flatMap(g=>Array(g.qty).fill(g));
  for(let m=0;m<(process.env.ALL_POLARITIES?masks:1);m++){
   const mask=count++%masks;
   const pol=n===2?[1,mask?-1:1]:groups.map((_,i)=>mask&(1<<i)?-1:1);
   const p={...base,count:lf.qty,wire:lf.wire,tweetCount:ht.qty,tweetWire:ht.wire,extra,order:mask+1,multi:{polarities:pol}};
   const rows=files(p)['Verdrahtung.csv'].trim().split('\r\n').slice(1).map(row=>row.slice(1,-1).split('";"'));
   assert.equal(rows.length,holes.length);
   let seq=0;
   groups.forEach((g,i)=>{
    const {qty,wire}=g;
    const series=wire==='Reihe'?qty:wire==='Parallel'?1:Number(wire.split(' × ')[1]);
    for(let k=0;k<qty;k++){
     const row=rows[seq++],pin='J'+(i+2)+(qty===1?'':'ABCDEFGHIJ'[k]);
     assert.equal(row[1],pin);
     assert.equal(+row[3],qty/series);
     assert.equal(+row[4],series);
     assert.equal(+row[5],1+Math.floor(k/series));
     assert.equal(+row[6],1+k%series);
     assert.equal(row[7],'D'+seq);
     assert.equal(row[12],pin+(pol[i]===1?'.1':'.2'));
     assert.equal(row[13],pin+(pol[i]===1?'.2':'.1'));
     assert.equal(+row[14],holes.indexOf(g)+k+1);
    }
   });
  }
 }
}
assert.equal(count,process.env.ALL_POLARITIES?99068:7410);
console.log('Verdrahtung für '+count+' Kombinationen mit 2 bis 4 Wegen, Pinpaaren und Öffnungsnummern geprüft.');
