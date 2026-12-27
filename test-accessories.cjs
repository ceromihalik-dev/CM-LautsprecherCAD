'use strict';
// Accessory placement uses local panel coordinates, millimetres, depth from the mounting face.
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const k of ['accessories','acoustic','chambers','forms-line','forms-open','forms-bp','forms'])require('./'+k+'.js');
const A=Accessories;
const template=Box.parse(JSON.parse(fs.readFileSync(__dirname+'/examples/Kompaktbox-17.cmls')));
const item=(face,x,y,i=5,changes={})=>({...A.catalog[i],face,x,y,...changes});
const B={...template,w:300,h:710,d:380,t:20,type:'Geschlossen',tweet:null};
function solve(base,...accessories){
 const p={...base,accessories};
 const r=p.form?Forms.solve(p):p.multi?Chambers.solve(p,Box.baseSolve||Box.solve):(Box.baseSolve||Box.solve)(p);
 const result=A.apply(p,r);
 assert.strictEqual(result,r);return result;
}
const error=(v,pattern)=>assert.match(v.errors.join(' '),pattern);
const OK=r=>assert.deepEqual(r.errors,[]);
const one=item('back',135,545,1);
assert.deepEqual(A.read(),[]);
assert.equal(A.catalog.length,8);
for(const [i,row] of A.catalog.entries()){
 const a=item('back',160,200,i);assert.deepEqual(A.read([{...a,unwanted:1}]),[a]);
 assert(!Object.hasOwn(row,'face'));
}
assert.equal(A.read(Array(40).fill(one)).length,40);
for(const invalid of [{},Array(41).fill(one),[null],new Array(1),
 ...[{face:'__proto__'},{label:''},{shape:'oval'},{x:Infinity},{y:'2'},{w:0},{outerH:1},{w:NaN},{depth:-1}].map(m=>[{...one,...m}]),
 [item('back',110,400,2,{h:45})],[item('back',110,400,2,{outerW:45})]])
 assert.throws(()=>A.read(invalid));
const untouched=solve(B);OK(untouched);assert.equal(untouched.panels.length,4);
const items=[one,item('left',150,150,0),item('right',170,380,0),item('bottom',130,175,3),item('top',110,95,2),item('front',65,91,5)];
const p={...B,accessories:items};
const r=solve(B,...items);OK(r);
assert.deepEqual(A.faces(p,r).map(q=>[q.id,q.w,q.h,q.qty,q.accessories.length]),[
 ['front',300,710,1,1],['back',300,710,1,1],['left',340,710,1,1],['right',340,710,1,1],['bottom',260,340,1,1],['top',260,340,1,1]]);
assert.deepEqual(r.panels[0].holes,untouched.panels[0].holes);
assert.equal(r.surface,untouched.surface);
const copy=structuredClone(r.panels);OK(A.apply(p,r));assert.deepEqual(r.panels,copy);
error(solve(B,item('front',15,250)),/Rand/);
error(solve(B,item('back',160,24)),/Rand/);
error(solve(B,item('top',-50,110)),/Rand/);
error(solve(B,item('left',91,18)),/Rand/);
error(solve(B,item('s4',80,84)),/Platte/);
error(solve(B,item('left',91,100,5,{depth:290})),/Einbautiefe/);
error(solve(B,item('front',150,355)),/Überlappt/);
error(solve(B,item('front',250,355)),/Überlappt/);
error(solve(B,item('back',150,355,1,{depth:320})),/kollidiert/);
error(solve(B,one,item('back',192,550)),/Überlappt/);
error(solve(B,one,item('back',158,556,1)),/Überlappt/);
error(solve(B,item('back',100,110),item('back',110,120)),/Überlappt/);
OK(solve(B,item('back',100,110),item('back',125,135)));
OK(solve(B,one,item('back',194,594)));
const deep={depth:170};
error(solve(B,item('left',280,151,5,deep),item('right',60,151,5,deep)),/Einbautiefe/);
OK(solve(B,item('left',280,151,5,deep),item('right',280,151,5,deep)));
error(solve(B,item('top',50,100,5,{depth:400}),item('bottom',50,100,5,{depth:400})),/Einbautiefe/);
error(solve(B,item('back',75,150,2,{depth:140}),item('front',225,150,2,{depth:250})),/Einbautiefe/);
OK(solve(B,item('back',75,150,2,{depth:140}),item('front',75,150,2,{depth:250})));
const mid={brand:'Test',model:'M',role:'Mittelton',outer:143,cut:121,depth:67,ohm:8,fs:71,qts:.37,vas:6};
const three={...B,tweet:template.tweet,h:900,extra:[{driver:mid,qty:1}],multi:{heights:[170,120],losses:[.4,.15]}};
const multi=solve(three,item('back',40,100));OK(multi);
assert.equal(multi.panels.length,7);assert.equal(multi.panels[6].qty,2);
assert.deepEqual(multi.panels[6].levels,[140,330]);
assert.deepEqual(multi.panels[6].accessories,[]);
for(const face of ['front','back','left','right'])error(solve(three,item(face,58,150)),/Trennboden/);
error(solve(three,item('back',58,130)),/Trennboden/);
OK(solve(three,item('back',58,129)));
error(solve(three,item('bottom',170,137,5,{depth:580})),/Trennboden/);
error(solve(three,item('top',170,137,5,{depth:148})),/Trennboden/);
const defs={bp4:[0,1,2,3],bp6:[0,1,2,3],tl:[0,1,3,4],horn:[1,4,5],hornexp:[1,4,5],horncone:[1,4,5],horn2:[1,4,5],open:[0],dipole:[0,1,2],wdipole:[1,2,3,4]};
for(const [id,indexes] of Object.entries(defs)){
 const q=Forms.init(structuredClone(template),id);
 const r=Forms.solve(q);OK(r);
 assert.deepEqual(A.faces(q,r).map(a=>a.id),indexes.map(i=>'s'+i));
 const plate=A.faces(q,r)[0],loc=item(plate.id,plate.w/2,plate.h*.19);
 const source=structuredClone(r.panels);
 const result=solve(q,loc);
 assert.deepEqual(result.panels.map(({w,h,name,qty,holes})=>({w,h,name,qty,holes})),source.map(({w,h,name,qty,holes})=>({w,h,name,qty,holes})));
 assert.deepEqual(result.panels[indexes[0]].accessories,[loc]);
 assert.deepEqual(A.faces({...q,accessories:[loc]},result)[0].accessories,[loc]);
 for(const [i,panel] of source.entries())if(!indexes.includes(i))
   error(solve(q,item('s'+i,panel.w/2,panel.h/2)),/Platte/);
 if(id==='bp6'){
   error(solve(q,item('s1',75,197)),/Trennboden/);
   error(solve(q,item('s0',155,107)),/Überlappt/);
   error(solve(q,item('s1',155,450,1,{depth:230})),/Rohr|Reflexrohr/);
 }
 if(id==='open')error(solve(q,item('s0',plate.holes[0].x,plate.holes[0].y)),/Überlappt/);
 if(id==='tl')error(solve(q,item('s3',q.t+q.form.front+4,380)),/Leitbrett/);
 if(id==='dipole')error(solve(q,item('s1',q.form.front+5,68)),/Schallwand/);
}
console.log('PASS · Zubehör, 8 Vorlagen, Validierung, sechs Außenflächen, Kollisionsprüfung, Trennböden und zehn Sonderformen.');
