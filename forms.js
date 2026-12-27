'use strict';
// Special cabinets use their own construction, acoustic model and cutting schedule.
globalThis.Forms=(()=>{
 const defs={...globalThis.LineForms,...globalThis.BPForms,...globalThis.OpenForms,...globalThis.FoldForms,...globalThis.FloorForms,...globalThis.PABPForms,...globalThis.TopForms};
 const count=id=>['wdipole','floor215','pa218','pa221'].includes(id)?2:1;
 const drivers={fold18:['L18P300',8],floor15:['15SW100',4],slant15:['15SW100',4],floor215:['15SW100',8],
  pa12:['12LW1400',8],pa21:['21LW1400',8],pa218:['18NLW9601',8],pa221:['21NLW9601',8],
  top10:['10CMV2',8],top12:['12CMV2',8],top15:['15CMV2',8]};
 // Only 1-inch bolt-on combinations with known envelope and mounting data.
 const topDrivers={'CD-11Fe':[110,59],'CD-11Nd':[100,47],'CD10Nd':[100,66.4]};
 function hornDriver(d){
  if(!d||d.role!=='Hochton'||d.brand!=='Beyma'||d.ohm!==8||d.mount||!Object.hasOwn(topDrivers,d.model))return false;
  const [diam,length]=topDrivers[d.model];return d.outer===diam&&d.depth===length;
 }
 function preset(id,stock){
  const [m,z]=drivers[id]||[];
  return stock.find(a=>a.kind==='Hersteller'&&a.model===m&&a.ohm===z);
 }
 function read(p,source){
  if(typeof source.id!=='string'||!Object.hasOwn(defs,source.id)||!p.bass||!!p.tweet!==!!defs[source.id].top||p.extra.length||p.multi||p.pos||p.count!==count(source.id))throw Error('Bestückung der Bauform ist ungültig.');
  if(defs[source.id].top&&(!hornDriver(p.tweet)||(p.tweetCount||1)!==1||p.order!==2||p.freq<1500))throw Error('Das PA-Topteil benötigt einen passenden 1-Zoll-Horntreiber und eine Weiche ab 1.500 Hz mit 12 dB/Okt.');
  if(drivers[source.id]&&p.wire!=='Parallel')throw Error('Diese PA-Vorlage verwendet eine Parallelschaltung.');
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
 function init(p,id,high=null){
  const def=defs[id];p.form={id};delete p.multi;delete p.sizing;
  delete p.tweetCount;delete p.tweetWire;delete p.accessories;p.type='Geschlossen';p.wire='Parallel';p.tweet=null;p.extra=[];p.pos=null;p.auto=false;
  p.count=count(id);
  if(def.top)p.tweet=high;
  if(drivers[id])p.boxes=1;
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
   for(const c of q.holes)if(!(c.d>0&&Math.min(c.x,q.w-c.x)>(c.w||c.d)/2&&Math.min(c.y,q.h-c.y)>(c.h||c.d)/2))errors.push(q.name+' · Ausschnitt berührt einen Plattenrand.');
  }
  const surface=panels.reduce((s,q)=>s+q.w*q.h*q.qty*p.boxes/1e6,0);
  return {...r,errors:[...new Set(errors)],panels,surface,entries:[],br:false,net:0,sim:null,low:p.bass.ohm/p.count};
 }
 return {defs,init,solve,read,hornProfile,preset,drivers,topDrivers,hornDriver};
})();
