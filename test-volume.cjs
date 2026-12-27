'use strict';
// Verify the fitting operation independently of the view and the GUI.
const assert=require('node:assert/strict'),fs=require('node:fs');
for(const m of ['wiring','ports','machining','acoustic','pa-mount','accessories','chambers','forms-bp',
 'forms-line','forms-open','forms-fold','forms-floor','forms-pabp','forms-top','forms','volume-target','volume'])require('./'+m+'.js');
const db=require('./drivers.json'),seed=fs.readFileSync(__dirname+'/examples/Kompaktbox-17.cmls');
const close=(a,b)=>assert(Math.abs(a-b)<.015,a+' vs '+b);
const base=Box.parse(JSON.parse(seed)),r=Box.solve(base);
close(Volume.total(Volume.balance(base,r)),r.net);
let fit=0;
for(const id of Object.keys(Forms.defs)){
 const p=structuredClone(base);
 p.bass=Forms.preset(id,db)||db.find(x=>x.brand==='MONACOR'&&x.model===(OpenForms[id]?'SPH-220HQ':'SPH-170'));
 Forms.init(p,id,db.find(d=>d.model==='CD-11Fe'));
 const orig=JSON.stringify(p),s=Box.solve(p),rows=Volume.balance(p,s);
 assert.deepEqual(s.errors,[],id);
 const auto=Volume.recommendation(p,s);
 if(s.floor||s.top){
  assert(auto.proposal,id+' '+auto.warnings);
  const a=Box.solve(auto.proposal);
  assert.deepEqual(a.errors,[]);
  close(a.volumes[0].fb,rows[0].fb*Math.sqrt(rows[0].net/a.volumes[0].net));
  assert.deepEqual(p.form,auto.proposal.form);
 }else assert(!auto.proposal);
 if(id==='open'){
  assert.equal(Volume.total(rows),null);
  assert(!Volume.recommendation(p,s,{c0:20}).proposal);continue;
 }
 const keys=Volume.adjustable(p,rows),targets={};
 for(const [i,v] of keys.entries())targets['c'+i]=Volume.litres(v)*1.05;
 const a=Volume.recommendation(p,s,targets);
 assert.deepEqual(a.errors,[],id+' '+a.errors);
 assert(a.proposal,id);
 const q=Box.parse({project:a.proposal,format:'CM-LautsprecherCAD-4'});
 const b=Box.solve(q);
 assert.deepEqual(b.errors,[],id);
 keys.forEach((v,i)=>close(Volume.litres(b.volumes[i]),targets['c'+i]));
 if(rows[1]?.qty===2&&rows[1].kind==='chamber')close(Volume.total(b.volumes),targets.c0+2*targets.c1);
 if(Forms.defs[id].isHorn)close(q.d-q.form.rear,p.d-p.form.rear);
 assert(!Volume.recommendation(p,s,{c0:-1}).proposal);
 assert(!Volume.recommendation(p,s,{c0:1e10}).proposal);
 assert.equal(JSON.stringify(p),orig);fit++;
}
assert.equal(fit,20);
console.log('PASS 20 fitted cabinets, 6 automatic PA alignments, roundtrip, repeated chambers and 3 open types');
