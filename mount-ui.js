'use strict';
const fitCache=new WeakMap(),fitStaged=new WeakMap();
let fitQueue=[];
globalThis.fitId=m=>{
 if(m.sha256)return m.sha256;
 if(!m.fingerprint){
  let h=2166136261;
  for(const n of new Uint32Array(m.src.buffer,m.src.byteOffset,m.src.length))h=Math.imul(n^h,16777619);
  m.fingerprint=(h>>>0).toString(16).padStart(8,'0');
 }
 return m.fingerprint;
};
function fitLabel(m){
 const c=m.cut;
 return c.shape==='circle'?'Ø '+fmt(c.d,3):fmt(c.w,3)+' × '+fmt(c.h,3)+(c.shape==='poly'?' · Kontur':'');
}
function fitArt(item,plain=false,selected=false){
 const {x,y,mount:m}=item;
 const sw=Math.max(.25,Math.min(m.outerH,m.outerW)/170),ink=selected?'#ee8029':plain?'#177376':'#23b7aa';
 const shape=(c,fill,stroke,width=sw)=>'<'+(c.shape==='rect'?'rect x="'+(c.x-c.w/2)+'" y="'+(c.y-c.h/2)+'" width="'+c.w+'" height="'+c.h+'"':c.shape==='poly'?'polygon points="'+c.points.join(' ')+'"':'circle cx="'+c.x+'" cy="'+c.y+'" r="'+c.d/2+'"')+' fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
 const all=Machining.cuts({x:0,y:0,mount:m},'driver','A');
 return '<g transform="translate('+x+' '+y+')" data-step-fit="1">'+shape({shape:'poly',points:m.outline},plain?'#e7edf1':'#303a45',selected?ink:'#657988',selected?sw*2:sw)+shape(all[0],plain?'white':'#10161c',ink,sw*1.35)+all.slice(1).map(a=>shape(a,plain?'#176895':'#ffb154',plain?'#113d58':'#ffc073',sw*.4)).join('')+
 '<path d="M-'+(m.outerW*.085)+' 0H'+(m.outerW*.085)+' M0 -'+(m.outerH*.085)+'V'+(m.outerH*.085)+'" stroke="'+ink+'" stroke-width="'+sw+'"/></g>';
}
function fitTarget(d){
 if(!d||p.form&&p.tweet===d)return null;
 if(d.accessory)return (p.accessories||[]).includes(d.accessory)?d.accessory:null;
 return Box.groups(p).find(g=>g.driver===d)?.driver;
}
function fitDrivers(){return [...Box.groups(p).filter(g=>!p.form||g.key!=='ht').map(g=>g.driver),...(p.accessories||[]).map(ModelManager.fitting)];}
function fitAnalyze(m){
 if(!m||!/[.]ste?p$/i.test(m.name))return null;
 let cached=fitCache.get(m);
 if(!cached||cached.thickness!==p.t){
  try{cached={...StepFit.analyze(m,{thickness:p.t}),thickness:p.t,meshId:fitId(m),name:m.name};}
  catch(e){cached={error:e.message,thickness:p.t};}
  fitCache.set(m,cached);
 }
 return cached;
}
function fitSummary(d,m){
 const saved=(d.accessory||d).mount,z=fitAnalyze(m);
 const before=saved?'<div class="fitBadge">Im Projekt · '+fitLabel(saved)+' mm · '+saved.holes.length+' Bohrungen</div>':'';
 if(!z)return before;
 if(z.error)return before+callout('STEP · '+esc(z.error)+' Keine Maßübernahme.',true);
 return before+'<div id="fitFound"><strong>Automatische STEP-Auswertung</strong>'+note('Platte '+fmt(p.t)+' mm · '+fitLabel(z)+' mm · '+z.holes.length+' Bohrungen')+
 button('fitEdit','ruler','STEP prüfen','primary btns')+'</div>';
}
function fitCard({d,z,m},i){
 if(z.error)return '<h3>'+esc(d.model)+'</h3>'+callout(esc(z.error),true);
 const q=d.accessory||d;
 const old=q.mount?.cut?.d??(d.accessory&&q.shape!=='circle'?0:d.cut);
 const limit=z.cut.shape==='circle'&&old>z.cut.d&&old<Math.min(z.outerH,z.outerW)?old:0;
 const allowed=fitTarget(d)||(!d.accessory&&all().includes(d));
 const size=fmt(z.outerW,3)+' × '+fmt(z.outerH,3);
 const preview=limit?{...z,cut:{shape:"circle",d:limit,w:limit,h:limit}}:z;
 const step='<div class="fitPreview"><svg viewBox="'+[-z.outerW*.57,-z.outerH*.57,z.outerW*1.14,z.outerH*1.14].join(' ')+'">'+fitArt({x:0,y:0,mount:preview})+'</svg></div>';
 return '<article class="fitCard" id="fit'+i+'"><div class="fitCheck">'+(allowed?'<input type="checkbox" class="fitUse" checked aria-label="Übernehmen">':'')+'<strong>'+esc(d.brand+' '+d.model)+'</strong><span>STEP · '+fmt(p.t)+' mm</span></div>'+
 '<div class="fitGrid"><div>'+step+note('Türkis · Durchbruch &nbsp; / &nbsp; Orange · Bohrung')+
 summary([['Flansch',size+' mm'],['Durchbruch aus Modell',fitLabel(z)+' mm'],['Tiefe ab Auflage',fmt(z.depth,3)+' mm'],['Überstand',fmt(m.offset,3)+' mm']])+'</div><div>'+
 (z.cut.shape==='circle'?fld('','Durchbruch inkl. Spiel','mm',limit||z.cut.d,'class="fitD" min="'+z.cut.d+'"')+(limit?note('Größeres bisheriges Maß vorbelegt. Spiel und Lochkreis prüfen.'):''):note('Kontur ohne Spiel. Werkzeugradius und Passung im CAM prüfen.'))+
 (z.holes.length?'<div class="fitHoles"><table><thead><tr><th>Aktiv</th><th>X</th><th>Y</th><th>Ø mm</th></tr></thead><tbody>'+z.holes.map(b=>'<tr><td><input aria-label="Bohrung aktiv" type="checkbox" checked></td><td>'+fmt(b.x,3)+'</td><td>'+fmt(b.y,3)+'</td><td>'+fmt(b.d,3)+'</td></tr>').join('')+'</tbody></table></div>'+note('X und Y in mm ab Flanschmitte. Rechts und unten positiv.')+
 '<label>Einheitlicher Bohrer in mm<input type="number" step="any" min="0.1" max="150" class="fitPilot" placeholder="Leer lassen für STEP-Durchmesser"></label>':'')+
 z.warnings.map(x=>callout(esc(x),true)).join('')+(!allowed?note('Das Bauteil zuerst im Projekt platzieren. Dann unter „CAD innen“ erneut öffnen.'):'')+
 '</div></div></article>';
}
function fitMount(row,index){
 const {z,d}=row,host=$('fit'+index),m=structuredClone(z),pilot=host.querySelector('.fitPilot'),diam=host.querySelector('.fitD');
 if(diam){
  const n=diam.valueAsNumber;
  if(!Number.isFinite(n)||n<z.cut.d||n>=Math.min(z.outerW,z.outerH))throw Error('Durchbruch für '+d.model+' prüfen. Er muss zwischen STEP-Durchmesser und Flanschmaß liegen.');
  m.cut.d=m.cut.w=m.cut.h=n;
 }
 if(pilot){
  if(pilot.validity.badInput||pilot.value&&(!pilot.checkValidity()||!Number.isFinite(pilot.valueAsNumber)))throw Error('Bohrdurchmesser prüfen.');
  const active=host.querySelectorAll('tbody input');
  m.holes=m.holes.filter((b,i)=>active[i].checked);
  if(pilot.value)for(const b of m.holes)b.d=pilot.valueAsNumber;
 }
 if(d.accessory&&!d.accessory.modelId)m.meshKey=d.ohm;
 return Machining.read(m);
}
function fitAssign(target,m,accessory){
 target.mount=m;target.depth=m.depth;
 if(accessory)Object.assign(target,{shape:m.cut.shape==='circle'?'circle':'rect',w:m.cut.w,h:m.cut.h,outerW:m.outerW,outerH:m.outerH});
 else Object.assign(target,{cut:Math.max(m.cut.w,m.cut.h),outer:Math.max(m.outerW,m.outerH)});
 return target;
}
function fitUsedDriver(d){
 const m=fitStaged.get(d);
 return m&&m.thickness===p.t?fitAssign(structuredClone(d),m,false):d;
}
function fitAction(op){
 if(op==='fitCommit'){
  const ready=[];
  fitQueue.forEach((v,i)=>{
   if(!$('fit'+i)?.querySelector('.fitUse')?.checked)return;
   if(v.m!==CadMesh.get(v.d)||p.t!==v.z.thickness)throw Error('Modell oder Plattenstärke geändert. Bitte neu prüfen.');
   const target=fitTarget(v.d),m=fitMount(v,i),copy=fitAssign(structuredClone(target||v.d),m,!!v.d.accessory);
   if(v.d.accessory)Accessories.read([copy]);else Box.driver(copy);
   ready.push({d:v.d,m,target});
  });
  if(!ready.length)return notify('Mindestens ein auswertbares Bauteil auswählen.');
  const drivers=Box.groups(p),next=structuredClone(p);
  for(const {d,m,target} of ready){
   if(!target)fitStaged.set(d,m);
   else if(d.accessory)fitAssign(next.accessories[p.accessories.indexOf(target)],m,true);
   else fitAssign(Box.groups(next)[drivers.findIndex(g=>g.driver===d)].driver,m,false);
  }
  Box.solve(next);
  modal.close();changed(()=>{p=next;});
  if(ready.length===1&&!ready[0].target){
   dataSheet(ready[0].d,all().indexOf(ready[0].d));
   notify('STEP-Maße vorgemerkt. Jetzt das Chassis einfügen.');return;
  }
  notify(ready.length+' STEP-Auswertung(en) übernommen. '+(r.errors.length?'Kollisionen und Hinweise prüfen.':'Rückgängig mit Strg+Z.'));return;
 }
 if(op==='fitBack')return cadDialog(cadChosen);
 if(op==='fitAll'||op==='fitEdit'){
  const bulk=op==='fitAll',drivers=bulk?fitDrivers():[cadChosen];
  fitQueue=drivers.map(d=>({d,m:CadMesh.get(d),z:fitAnalyze(CadMesh.get(d))})).filter(q=>q.z);
  const missing=drivers.length-fitQueue.length;
  show('STEP prüfen',note('Auswertung am montierten Bauteil. Modellbohrungen können größer sein als der Vorbohrer für Holz. Nur Durchbrüche und aktivierte Bohrungen werden gefräst. Stufen und Senkungen separat festlegen.')+
   (missing?callout(missing+' Position(en) ohne lokales STEP-Modell. Modellverwaltung oder Dateiimport verwenden.'):'')+
   fitQueue.map(fitCard).join('')+'<div class="row btns">'+(bulk?button('cadManage','box','Modellverwaltung','normal'):button('fitBack','undo','Zurück zur Ausrichtung','normal'))+
   (fitQueue.some(v=>!v.z.error&&(fitTarget(v.d)||!v.d.accessory&&all().includes(v.d)))?button('fitCommit','ruler',bulk||fitTarget(cadChosen)?'Ins Projekt übernehmen':'Zum Einfügen vormerken','primary'):'')+'</div>',true);
 }
}
document.addEventListener('input',e=>{
 const card=e.target.closest('.fitCard');if(!card)return;
 const i=+card.id.slice(3);
 try{const mount=fitMount(fitQueue[i],i);card.querySelector('svg').innerHTML=fitArt({x:0,y:0,mount});}catch{}
});
