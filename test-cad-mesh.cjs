'use strict';
require('./cad-mesh.js');require('./acoustic.js');
const assert=require('node:assert/strict');
const db=require('./drivers.json');
const refs=require('./cad-data.json');
for(const c of refs){
 const d=db.find(d=>c.brand===d.brand&&c.model===d.model&&d.ohm===c.ohm);
 assert(d,c.model);assert.equal(new URL(c.url).protocol,'https:');
 if(c.outer)assert.equal(c.outer,d.outer);
 if(c.magnet)assert(c.magnet<d.cut);
}
const gt=db.filter(d=>d.brand==='JBL'&&/^GT2-/.test(d.model));
assert.deepEqual(gt.map(d=>[d.model,d.ohm,d.fs,d.qts,d.vas,d.xmax,d.outer,d.cut,d.depth]),[
 ['GT2-8',4,49.5,.489,16.31,4.25,null,177,90],['GT2-10',4,43.9,.572,37.87,7,null,230,123],['GT2-12',4,29.5,.42,114.9,8,null,280,140]
]);
for(const d of gt)assert(Number.isFinite(Box.transfer(d,1,44).db(50)));
const buf=new ArrayBuffer(84+50),data=new DataView(buf);
data.setUint32(80,1,true);
[0,0,0,12,44,0,30,0,90].forEach((a,i)=>data.setFloat32(96+4*i,a,true));
const src=CadMesh.parse(buf);
assert.equal(src.length,9);
assert.deepEqual(CadMesh.orient(src,2,0).size,[30,44,90]);
for(let i=0;i<6;i++)assert.equal(CadMesh.orient(src,i,1).size[2],[30,44,90][i%3]);
const mesh=CadMesh.attach(gt[0],{src,axis:2,offset:5});assert.equal(Math.min(mesh.pts[2],mesh.pts[5],mesh.pts[8]),-5);
assert(CadMesh.has(gt[0])&&!CadMesh.has(gt[1]));
CadMesh.attach(gt[0],null);assert(!CadMesh.has(gt[0]));
const ascii='solid A\nfacet normal 0 0 1\nouter loop\n vertex 0 0 0\n vertex 12 44 0\n vertex 30 0 90\nendloop\nendfacet\nendsolid A';
const binary=t=>new TextEncoder().encode(t).buffer;
assert.deepEqual(CadMesh.parse(binary(ascii)),src);
assert.throws(()=>CadMesh.parse(binary(ascii.replace('30','NaN'))));
assert.throws(()=>CadMesh.parse(buf.slice(0,-1)));
assert.throws(()=>CadMesh.orient(src,18));
console.log('PASS GT², '+refs.length+' CAD-Verweise, STL-Binär, ASCII, Achsen, Modellgrenzen und Fehlereingaben');
