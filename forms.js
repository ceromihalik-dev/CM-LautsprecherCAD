'use strict';
// Special cabinets use their own construction, acoustic model and cutting schedule.
globalThis.Forms=(()=>{
 const defs={...globalThis.LineForms,...globalThis.BPForms,...globalThis.OpenForms};
 const count=id=>id==='wdipole'?2:1;
 function read(p,source){
  if(typeof source.id!=='string'||!Object.hasOwn(defs,source.id)||!p.bass||p.tweet||p.extra.length||p.multi||p.pos||p.count!==count(source.id))throw Error('Bestückung der Bauform ist ungültig.');
  const result={id:source.id};
  for(const [k,[label,unit,min,max]] of Object.entries(defs[source.id].fields)){
   const v=source[k];
   if(k==='segments'&&!Number.isInteger(v))throw Error('Eine ganze Zahl für die Segmente angeben.');
   if(!Number.isFinite(v)||v<min||v>max)throw Error(label+' · '+min+' bis '+max+' '+unit+' eingeben.');
   result[k]=v;
  }
  return result;
 }
 // Keep dimensions, driver and accessory coordinates when comparing profiles.
 function hornProfile(p,id){
  if(!defs[p.form?.id]?.isHorn||!defs[id]?.isHorn)throw Error('Bitte ein Hornprofil wählen.');
  const form={id};
  for(const [k,a] of Object.entries(defs[id].fields))form[k]=p.form[k]??a[4];
  if(id==='horn2'&&p.form.middle==null){
   const span=p.w-4*p.t-form.throat;
   form.middle=Math.min(5000,Math.max(31,Math.floor(form.throat+.3*Math.max(1,span))));
  }
  return read(p,form);
 }
 function init(p,id){
  const def=defs[id];p.form={id};delete p.multi;delete p.sizing;
  delete p.tweetCount;delete p.tweetWire;delete p.accessories;p.type='Geschlossen';p.wire='Parallel';p.tweet=null;p.extra=[];p.pos=null;p.auto=false;
  p.count=count(id);
  for(const [k,a] of Object.entries(def.fields))p.form[k]=a[4];
  def.init(p);
  p.form=read(p,p.form);return p;
 }
 function solve(p){
  const r=defs[p.form.id].solve(p);
  const errors=r.errors.slice();
  if(!p.bass.outer||!p.bass.depth||!p.bass.cut)errors.push('Außenmaß, Ausschnitt und Einbautiefe zum Fertigen ergänzen.');
  if(!r.panels?.length)errors.push('Keine gültige Plattengeometrie.');
  const panels=(r.panels||[]).map(q=>({...q,holes:q.holes||[]}));
  for(const q of panels){
   if(![q.w,q.h,q.qty].every(n=>Number.isFinite(n)&&n>0)||!Number.isInteger(q.qty))errors.push(q.name+' · Abmessungen prüfen.');
   for(const c of q.holes)if(!(c.d>0&&Math.min(c.x,c.y,q.w-c.x,q.h-c.y)>c.d/2))errors.push(q.name+' · Ausschnitt berührt einen Plattenrand.');
  }
  const surface=panels.reduce((s,q)=>s+q.w*q.h*q.qty*p.boxes/1e6,0);
  return {...r,errors:[...new Set(errors)],panels,surface,entries:[],br:false,net:0,sim:null,low:p.bass.ohm/p.count};
 }
 return {defs,init,solve,read,hornProfile};
})();
