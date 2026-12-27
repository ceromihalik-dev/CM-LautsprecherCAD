'use strict';
const curveEnd=()=>Math.min(500,r.curveMax||500);
const volText=n=>Number.isFinite(n)&&n>=0?num(n,2,' l'):'–';
const volDim=q=>[q.w,q.h,q.d].map(n=>num(n,2)).join(' × ')+' mm';
const volLabel=v=>(v.qty>1?v.qty+' × ':'')+esc(v.name);
function volumeCSV(){
 const rows=Volume.balance(p,r),header=['Bauform','Bereich','Art','Anzahl je Box','Brutto je Raum (l)','Einbauten je Raum (l)','Kanal je Raum (l)','Netto je Raum (l)','Netto je Box in diesem Bereich (l)','Fb (Hz)','Chassis','Anzahl Chassis je Box','Anmerkung'];
 const name=formName(activeForm()),hint=r.volumeNote||'';
 const data=rows.map(v=>[name,v.name,({chamber:'Kammer',path:'Schallweg',open:'Offener Kanal'})[v.kind],v.qty,v.gross,v.net==null?null:v.loss,v.net==null?null:v.port,v.net,v.net==null?null:v.net*v.qty,v.fb,
  (v.driver||p.bass)?.model,v.count??p.count,hint]);
 if(!data.length)data.push([name,'','',0,null,null,null,null,null,null,p.bass?.model,p.count,hint||'Keine Kammer berechenbar.']);
 return Plans.csv([header,...data]);
}
function sectionScene(){
 return '<div id="scene" class="cutScene"><div class="band"><h3>'+esc(formName(activeForm()))+'</h3><div class="mode">'+button('inside','box','CAD innen')+button('plans','layers','Aufbau')+'</div></div>'+
  (r.errors.length?'<div class="formIssue">'+button('tips','warn',r.errors[0],'link')+'</div>':'')+shapeDraw()+'</div>';
}
function volBars(rows){
 const max=Math.max(0,...rows.map(v=>v.gross));
 if(!(max>0))return '';
 return '<div class="volBars">'+rows.map(v=>{
  const seg=(size,cls)=>size>0?'<i class="'+cls+'" style="width:'+Math.min(100,size/max*100)+'%"></i>':'';
  return '<div><span>'+volLabel(v)+'</span><div class="vTrack">'+seg(Volume.litres(v),v.net==null?'air':'usable')+seg(v.loss,'taken')+seg(v.port,'tube')+'</div><b>'+volText(Volume.litres(v))+(v.net==null?' brutto':' netto')+'</b></div>';
 }).join('')+'</div>';
}
function modelStrip(){
 const rows=Volume.balance(p,r),w=p.form?.id==='wdipole';
 let plot;
 if(cabinetReading?.show){
  seriesMap.cabinetFRD=[{fn:cabinetReading.level,color:'var(--green)'}];
  plot=readingHeading('Messung · dB')+'<div class="plot" data-plot="cabinetFRD" data-mini="1"></div>'+
   '<div class="legend"><span>FRD · relativ zum Maximum im Ausschnitt</span><span class="readName">'+esc(cabinetReading.name)+'</span><span class="spacer"></span>Hz</div>';
 }else if(!p.form)plot=graph('bass',true);
 else if(r.curve&&curveEnd()>10)plot=graph('bass',true);
 else plot=readingHeading('Volumen je Bereich')+volBars(rows)+
  note(w?'W-Dipol · Für die gekoppelten offenen Kanäle liegt kein Frequenzmodell vor.':'Frequenzgang fehlt. Prüfe die Geometrie und die T/S-Werte des Chassis.');
 let values;
 if(p.form){
  const first=rows[0],sum=Volume.total(rows),next=rows[1],hz=v=>num(v,1,' Hz');
  const val=v=>volText(Volume.litres(v));
  const tag=v=>volLabel(v)+(v.net==null?' brutto':' netto');
  const data=[
   first?[tag(first),val(first)]:['Gehäusevolumen',p.form.id==='open'?'offen':'–'],
   next?[tag(next),val(next)]:first?.fb?['Abstimmung Fb',hz(first.fb)]:['Chassis je Box',p.count],
   rows[2]?[tag(rows[2]),val(rows[2])]:next&&sum?['Netto je Box',volText(sum)]:['Modell bis',r.curve?hz(curveEnd()):'–'],
   ['Tieftonzweig',num(r.low,2,' Ω')]
  ];
  values='<div class="stats">'+data.map(([k,v])=>'<div><small title="'+k+'">'+k+'</small><b>'+v+'</b></div>').join('')+'</div>';
 }else values=stats();
 return '<div class="strip">'+plot+'</div>'+values;
}
function driverLitres(d){
 const el=$('driverLitres');if(!el||!d)return;
 el.innerHTML=fields(fld('','Chassis je Box','Stk.',1,'id="driverN" min="1" max="10"'),fld('','Geschlossen · Qtc','',0.7071,'id="driverQ" min=".4" max="1.5"'))+'<div id="driverRes"></div>';
 const update=()=>{
  const n=$('driverN').valueAsNumber,q=$('driverQ').valueAsNumber;
  const a=VolumeTarget.driver(d,n,q);
  $('driverRes').innerHTML=summary([['Geschlossen · netto',volText(a.closed)],['Bassreflex · netto',volText(a.reflex)+(a.fb?' bei '+num(a.fb,1,' Hz'):'')]])+
   a.warnings.map(s=>note(esc(s))).join('')+note('Startwerte aus T/S-Daten. Einbau, Platz für den Kanal und reale Belastbarkeit im Projekt prüfen.');
 };
 el.onchange=update;update();
}
function volumeDialog(){
 dismissFormList();
 const doc=projectDoc(),rows=Volume.balance(p,r),sum=Volume.total(rows);
 const heading=esc(formName(activeForm()))+' · je Box';
 const name=v=>volLabel(v)+(v.driver?'<small>'+esc(v.count+' × '+v.driver.model)+'</small>':'');
 const tableHtml=rows.length?table(['Raum','Brutto','Einbauten','Kanal','Netto','Fb'],rows.map(v=>[
  name(v),volText(v.gross),v.net==null?'–':volText(v.loss),v.net==null?'–':volText(v.port),'<b>'+volText(v.net)+'</b>',num(v.fb,1,' Hz')])):'';
 const extra=sum!=null&&rows.length>1?' · Netto gesamt '+volText(sum):'';
 const noteText=(r.volumeNote||'')+(rows.some(v=>v.qty>1)?' Alle Tabellenwerte gelten je Raum.':'');
 const model=p.bass?esc(p.count+' × '+p.bass.brand+' '+p.bass.model):'';
 const current=topRow(heading+extra,button('litresCSV','download','Volumen als CSV','normal small'))+
  (p.form?note(model):'')+tableHtml+(rows.length?volBars(rows):'')+
  (rows.some(v=>v.net!=null)?'<div class="volKey"><span>Netto</span><span>Einbauten</span><span>Reflexkanal</span>'+(rows.some(v=>v.net==null)?'<span>Brutto</span>':'')+'</div>':'')+
  (noteText?note(esc(noteText)):'')+(r.errors.length?callout(esc(r.errors.join(' ')),true):'');
 const paReflex=!!(r.floor||r.top);
 const canFit=p.form?Volume.adjustable(p,rows).length:!!p.bass;
 if(!canFit){
  show('Volumen berechnen','<div class="volBody">'+current+'</div>'+button('close','','Schließen','normal btns'),true);return;
 }
 const compute=(settings={})=>p.form?Volume.recommendation(p,r,settings.targets):VolumeTarget.solve(p,settings);
 const a=compute();
 const controls=(!p.form&&(!r.br||r.chambers)?fld('','Zielgüte Qtc','',0.7071,'id="volQ" min=".4" max="1.5"'):'')+
  a.rows.map((v,i)=>fld('',v.name+(p.form?' · '+v.note.toLowerCase():''),'l','','data-vol="'+v.key+'" placeholder="'+(p.form&&!paReflex?num(v.current,2):'Auto')+'"')).join('');
 const tune=r.br?'<label class="inline"><input type="checkbox" id="volTune" checked> Fb automatisch abstimmen</label>':'';
 show('Volumen berechnen','<div class="volBody" id="volBody">'+current+
  '<div class="divider"></div>'+topRow(p.form?'Wunschvolumen je Raum':'Nettovolumen je Kammer',tune)+
  '<div class="volInputs">'+controls+'</div>'+note(paReflex?'Ohne Eingabe wird die Tiefe bei festem Kanal aus den Chassisdaten vorgeschlagen. Ein eigener Wert hat Vorrang.':p.form?'Trage dein Ziel in Litern ein. Leere Felder behalten den aktuellen Wert. Eine akustische Abstimmung erfordert die Kontrolle der Kurve.':
  'Leere Felder berechnet das Programm aus den Chassisdaten, soweit das Modell es zulässt. Ein eigener Wert hat Vorrang.')+
  '<div id="volOut"></div><div class="volActions">'+button('close','','Abbrechen','normal')+
  '<button class="normal" id="volCompute">'+icon('rotate')+'Neu berechnen</button>'+
  '<button class="primary" id="volApply" disabled>'+icon('check')+'Maße übernehmen</button></div></div>',true);
 const apply=$('volApply'),out=$('volOut');
 let proposal=null;
 function display(result){
  proposal=result.proposal;
  const check=proposal&&Box.solve(proposal),after=check&&Volume.balance(proposal,check);
  const preview=proposal?'<div class="volResult"><b>Vorschlag</b> '+volDim(proposal)+
    (result.fb?' · Fb '+num(result.fb,2,' Hz'):'')+(result.f3?' · f₃ '+num(result.f3,2,' Hz'):'')+'</div>':'';
  const lines=result.rows.map((v,i)=>[
   esc(v.name)+(v.driver?'<small>'+esc(v.qty+' × '+v.driver.model)+'</small>':''),
   volText(v.current),volText(v.target),'<b>'+volText(v.actual)+'</b>',
   p.form?num(after?.[i]?.fb,1,' Hz'):v.target&&v.qty?volText(v.target/v.qty):'–',
   esc(v.note)]);
  const updated=after&&p.form&&after.length>lines.length?volBars(after):'';
  out.innerHTML=preview+(p.form&&!proposal?'':table(['Kammer','Ist','Ziel','Vorschlag',p.form?'Fb neu':'Ziel je Treiber','Ansatz'],lines))+updated+
    (result.errors.length?callout(esc(result.errors.join(' ')),true):'')+
    (result.method?note(esc(result.method)):'')+
    (result.warnings.length?note(result.warnings.map(esc).join('<br>')):'');
  apply.disabled=!proposal||!!result.errors.length;
 }
 $('volBody').oninput=()=>{
  proposal=null;apply.disabled=true;
  out.innerHTML=note('Eingaben geändert. Bitte neu berechnen.');
 };
 const update=()=>{
  const targets={};
  for(const field of modal.querySelectorAll('[data-vol]')){
   if(field.validity.badInput||field.value!=='')targets[field.dataset.vol]=field.valueAsNumber;
  }
  display(compute({targets,qtc:$('volQ')?.valueAsNumber??Math.SQRT1_2,tune:!!$('volTune')?.checked}));
 };
 $('volCompute').onclick=update;
 $('volBody').onkeydown=ev=>{
  if(ev.key==='Enter'&&ev.target.matches('input[type=number]')){ev.stopPropagation();ev.preventDefault();update();}
 };
 apply.onclick=()=>{
  if(apply.disabled||!proposal)return;
  try{
   if(projectDoc()!==doc)throw Error('Das Projekt hat sich geändert. Bitte öffne die Berechnung erneut.');
   const saved=JSON.parse(doc);saved.project=proposal;
   const check=Box.solve(Box.parse(saved));
   if(check.errors.length)throw Error(check.errors.join(' '));
   modal.close();
   changed(()=>{p=proposal;});
   notify('Maße übernommen. Mit Strg+Z machst du die Änderung rückgängig.');
  }catch(e){apply.disabled=true;out.innerHTML=callout(esc(e.message),true);}
 };
 display(a);
}

// A measurement is a separate, temporary view. Never replace a simulation,
// extrapolate beyond a measurement or silently reuse it for another project.
let cabinetReading=null;
function readingHeading(title){
 return '<div class="heading"><h3>'+title+'</h3><div class="readTools">'+
  (cabinetReading?button('cabinetSwitch','wave',cabinetReading.show?'Modell':'Messkurve','link')+
    ib('cabinetForget','x','Messkurve entfernen'):button('cabinetFile','folder','FRD laden','link','Messkurve von 10 bis 500 Hz laden · nur bis zur nächsten Projektänderung'))+
  button('sim','expand','Simulation','link')+'</div></div>';
}
document.getElementById('cabinetFile').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 const doc=projectDoc();
 try{
  if(file.size>4194304)throw Error('Messdatei zu groß. Höchstens 4 MB.');
  const samples=Measured.parse(await file.text(),'frd');
  if(doc!==projectDoc())throw Error('Projekt geändert. Lade die Messung erneut.');
  const start=Math.max(10,samples[0][0]),end=Math.min(500,samples.at(-1)[0]);
  if(end<=start)throw Error('Die Messung muss einen Bereich zwischen 10 und 500 Hz abdecken.');
  const read=f=>{
   let a=0,b=samples.length-1;
   while(b-a>1){
    const c=(a+b)>>1;
    if(samples[c][0]<f)a=c;else b=c;
   }
   const [x,y]=samples[a],[u,v]=samples[b];
   return y+(v-y)*Math.log(f/x)/Math.log(u/x);
  };
  const max=Math.max(read(start),read(end),...samples.filter(([f])=>f>=start&&f<=end).map(v=>v[1]));
  cabinetReading={start,end,level:f=>read(f)-max,doc,name:file.name,show:true};
  render();
  notify('Messkurve geladen. Eine Änderung am Projekt entfernt die Zuordnung.');
 }catch(err){notify(err.message);}
};
