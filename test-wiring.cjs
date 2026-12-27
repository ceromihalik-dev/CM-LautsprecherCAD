'use strict';
const assert=require('node:assert/strict');
require('./wiring.js');
const {options,ways,ohms,files}=Wiring;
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
function output(p){
 const before=JSON.stringify(p),res=files(p);
 assert.equal(JSON.stringify(p),before);
 assert.deepEqual(res,files(p));
 const svg=res['Verdrahtung.svg'],csv=res['Verdrahtung.csv'];
 const rows=csv.trim().split('\r\n').slice(1).map(row=>row.slice(1,-1).split('";"'));
 const height=Number(svg.match(/viewBox="0 0 1000 (\d+)"/)[1]);
 assert.ok(height>=378&&height<=1138);
 assert.doesNotMatch(svg,/undefined|NaN|Infinity|<script/i);
 assert.equal([...svg.matchAll(/>D\d+<\/text>/g)].length,rows.length);
 for(const [i,row] of rows.entries()){
  assert.equal(row.length,14);
  assert.equal(row[7],'D'+(i+1));
  assert.ok(svg.includes('>'+row[7]+'</text>'));
  // Each wire running between two chassis must be reciprocal.
  for(const [col,sign] of [[12,'+'],[13,'−']]){
   const link=row[col];
   if(link.startsWith('J'))assert.ok([row[1]+'.1',row[1]+'.2'].includes(link));
   else{
    const [,id,s]=link.match(/^D(\d+) ([+−])$/);
    const peer=rows[id-1];
    assert.notEqual(s,sign);
    assert.equal(peer[1],row[1]);
    assert.equal(peer[5],row[5]);
    assert.equal(peer[s==='+'?12:13],row[7]+' '+sign);
   }
  }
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
   const branches=rows.filter(v=>v.includes('J3.1')).length;
   assert.equal(rows.filter(v=>v.includes('J3.2')).length,branches);
   assert.equal(ways(p)[1].ohm,tweet.ohm*n/(branches*branches));
   assert.equal(rows[1][order===1?12:13],'J3.1');
   assert.equal(rows.at(-1)[order===1?13:12],'J3.2');
  }
 }
}
const p4={...base,count:4,wire:'2 × 2',extra:[{driver:mid,qty:3,wire:'Reihe'},{driver:mid,qty:2}],tweetCount:3,tweetWire:'Reihe',multi:{polarities:[-1,1,-1,-1]}};
assert.deepEqual(ways(p4).map(g=>[g.key,g.qty,g.wire,g.ohm]),[
 ['lf',4,'2 × 2',8],['e0',3,'Reihe',24],['e1',2,'Parallel',4],['ht',3,'Reihe',12]
]);
const four=output(p4);
assert.deepEqual(four.rows[0].slice(-2),['D2 −','J2.1']);
assert.deepEqual(four.rows[1].slice(-2),['J2.2','D1 +']);
assert.deepEqual(four.rows[4].slice(-2),['J3.1','D6 +']);
assert.deepEqual(four.rows[7].slice(-2),['J4.2','J4.1']);
assert.deepEqual(four.rows[11].slice(-2),['J5.2','D11 +']);
assert.equal(output({...p4,wire:'Parallel',tweetWire:'Parallel',extra:[{driver:mid,qty:3},{driver:mid,qty:2}]}).height,1138);
assert.equal(output({...base,extra:[{driver:mid,qty:1}],multi:{polarities:[1,-1,1]}}).rows[1][13],'J3.1');
assert.equal(output({...base,count:9}).rows.length,10);
assert.throws(()=>files({...p4,count:10,wire:'Parallel'}));
assert.throws(()=>files({...p4,multi:null}));
assert.throws(()=>files({...p4,multi:{polarities:[1,1,1,0]}}));
assert.throws(()=>files({...base,tweet:null}));
const custom=output({...base,bass:{...bass,brand:'=1+3',model:'<script>&"Test";\nD'}} );
assert.ok(custom.svg.includes('&lt;script&gt;&amp;&quot;Test&quot;; D'));
assert.ok(custom.csv.includes("'=1+3"));
console.log('Verdrahtung: 2–4 Wege, alle Teiler, Polarität, Pinpaare und SVG/CSV geprüft.');
