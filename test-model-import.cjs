'use strict';
require('./model-import.js');
const assert=require('node:assert/strict');
const {request}=require('./desktop/models.cjs');
const entries=require('./desktop/model-index.json'),db=require('./drivers.json');
const bin=bytes=>new Uint8Array(bytes).buffer;
async function test(){
 assert.equal(entries.length,51);
 assert.equal(new Set(entries.map(q=>q.id)).size,entries.length);
 const files=new Map();
 for(const q of entries){
  assert.match(q.sha256,/^[a-f0-9]{64}$/);assert.match(q.id,/^[a-zA-Z0-9._-]+$/);
  assert(q.bytes>100&&q.bytes<ModelImport.max&&q.axis>=0&&q.axis<=5&&Number.isFinite(q.offset));
  if(!q.product)assert(db.some(d=>q.brand===d.brand&&q.model===d.model&&q.ohm===d.ohm));
  else assert(q.w<=q.outerW&&q.h<=q.outerH&&q.depth>0);
  files.set(q.sha256,q.bytes);
 }
 assert.equal(files.size,42);
 let called=false;
 await assert.rejects(request('https://example.org/a.stp',()=>{called=true;}));assert(!called);
 const id=entries[0].id;
 await assert.rejects(request(id,async(url,o)=>{assert.equal(o.redirect,'error');assert.equal(url,entries[0].url);return new Response('<html></html>');}),/geändert/);
 await assert.rejects(request(id,async()=>new Response('no',{status:404})),/HTTP 404/);
 await assert.rejects(request(id,async()=>new Response('bad',{headers:{'Content-Length':1e9}})),/64 MB/);
 await assert.rejects(ModelImport.parse('a.stp',bin([0,1,2])),/STEP/);
 await assert.rejects(ModelImport.parse('a.zip',bin([1,2,3])),/ZIP/);
 await assert.rejects(ModelImport.parse('a.exe',bin([0,1,2])),/STEP/);
 console.log('PASS CAD-Modellindex, 42 Herstellerdateien für 51 Artikel, Größen- und Integritätsprüfung.');
}
test().catch(e=>{console.error(e);process.exitCode=1;});
