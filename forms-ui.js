'use strict';
const formInfo={
 tl:'Einmal gefaltete Leitung mit rückwärtigem Austritt.',
 horn:'Gerade Wangen mit gleichmäßig zunehmender Breite.',
 hornexp:'Exponentieller Flächenzuwachs mit drei bis acht Segmenten je Seite.',
 horncone:'Quadratischer Flächenverlauf eines Kegels bei konstanter Innenhöhe.',
 horn2:'Zwei gerade Abschnitte mit frei wählbarer Knickposition und Zwischenbreite.',
 bp4:'Subwoofer mit geschlossener Rückkammer und einem Port.',
 bp6:'Zwei getrennt abgestimmte Kammern und zwei Ports.',
 open:'Einzelne Schallwand mit freier Rückseite.',
 dipole:'Dipol mit symmetrischem Rahmen und versetzbarer Schallwand.',
 wdipole:'Zwei gegenläufig montierte Chassis mit gemeinsamem Mittelkanal.'
};
function shapeDialog(){
 show('Bauformen',note('Wähle einen neuen Entwurf. Die Vorlagen enthalten passende Beispielchassis. Über „Mit Hauptchassis“ übernimmst du den aktuellen Haupttreiber in die neue Bauform. Maße und die übrige Bestückung werden neu angelegt.')+
 '<div class="shapeGrid">'+Object.keys(formInfo).filter(id=>Forms.defs[id]).map(id=>{
  const def=Forms.defs[id];
  return '<div class="shapeTile"><button data-do="shape:'+id+'"><b>'+esc(def.name)+'</b><small>'+esc(formInfo[id])+'</small></button>'+
   (p.bass?button('reuseShape:'+id,'speaker','Mit Hauptchassis','link small'):'')+'</div>';
 }).join('')+'<div class="shapeTile">'+button('new','box','Standard & Mehrwege','normal')+note('Geschlossen, Bassreflex, drei und vier Wege.')+'</div></div>',true);
}
function shapePreset(id,reuse=false){
 const q=preset(id.startsWith('bp')?'Subwoofer':'HiFi');
 q.title=Forms.defs[id].name;q.bass=reuse&&p.bass?p.bass:lookup(['open','dipole','wdipole'].includes(id)?'SPH-220HQ':'SPH-170');
 if(reuse){q.boxes=p.boxes;q.material=p.material;}
 return Forms.init(q,id);
}
function shapeDims(){
 return [p.w,p.h,...(p.form.id==='open'?[]:[p.d])].map(v=>fmt(v,2)).join(' × ')+' mm';
}
function shapeLeft(){
 return '<section>'+topRow('Projekt',button('new','new','Vorlage','link'))+fields(sel('mode','Einsatz',Box.modes),fld('boxes','Boxen','Stk.'))+'</section>'+
 '<section>'+topRow('Bauform',button('shapes','layers','Wechseln','link'))+'<h3>'+esc(Forms.defs[p.form.id].name)+'</h3>'+note(esc(formInfo[p.form.id]))+'</section>'+
 '<section>'+topRow('Bestückung',p.count+' je Box')+button('swap:lf','swap',p.bass.brand+' '+p.bass.model,'normal full')+
 summary([['Nennimpedanz pro Chassis',num(p.bass.ohm,2,' Ω')],['Außenmaß',num(p.bass.outer,2,' mm')],['Ausschnitt',num(p.bass.cut,2,' mm')],['Einbautiefe',num(p.bass.depth,2,' mm')]])+
 button('details:lf','inspect','Daten und Quelle','link btns')+button('cadGroup:lf','box','CAD und 3D','link btns')+button('fitAll','ruler','STEP im Projekt prüfen','normal full btns')+(p.count===2?note('Beide Treiber werden gemeinsam ersetzt.'):'')+'</section>'+
 '<section>'+topRow('Bauhinweise')+r.tips.map(v=>note(esc(v))).join('')+'</section>';
}
function shapeRight(){
 const def=Forms.defs[p.form.id];
 const controls=Object.entries(def.fields).map(([k,[label,unit,min,max]])=>fld('',label,unit,p.form[k],'data-shape="'+k+'" min="'+min+'" max="'+max+'"'));
 if(def.isHorn)controls.unshift('<label>Hornprofil<select data-horn-profile>'+Object.entries(Forms.defs).filter(([,v])=>v.isHorn).map(([id,v])=>
  '<option value="'+id+'"'+(id===p.form.id?' selected':'')+'>'+esc(v.name)+'</option>').join('')+'</select></label>');
 return '<section>'+topRow('Außenmaße')+fields(fld('w','Breite','mm'),fld('h','Höhe','mm'),...(p.form.id==='open'?[]:[fld('d','Tiefe','mm')]))+
 fields(sel('material','Material',['Birke Multiplex','MDF','Sperrholz','Spanplatte']),fld('t','Stärke','mm'))+'</section>'+
 '<section>'+topRow('Auslegung')+'<div class="shapeInputs">'+controls.join('')+'</div>'+note('Die Maße bleiben beim Chassiswechsel fest. Werte an der Zeichnung kontrollieren.')+'</section>'+
 '<section>'+topRow('Rechenwerte')+summary(r.stats.map(([a,b])=>[esc(a),esc(b)]))+'</section>';
}
function shapeDraw(){
 return r.svg&&!/NaN|Infinity/.test(r.svg)?'<div class="shapeArt">'+r.svg+'</div>':note('Abmessungen korrigieren.');
}
function hornDimensions(){
 const rows=r.hornTable.slice(1).map(([key,...nums])=>[key,...nums.map(v=>fmt(v,2))]);
 return table(['Teil','Ab Hals','Weite','Innen','Außen','Rohling','Hals °','Mund °'],rows)+
  '<p>Alle Längen in mm. W1 beginnt am Hals. Abstand und lichte Weite gelten am Ende jedes Segments. Innen und außen sind die fertigen Kantenlängen.</p>'+
  '<p>Winkel vom rechten Schnitt aus messen. Das Vorzeichen zeigt, wohin sich die äußere Schnittkante verschiebt. Plus zeigt zum Mund, Minus zum Hals. Die Gegenseite spiegelbildlich bauen.</p>';
}
function shapeCurve(){
 if(!r.curve)return note('Für diese Ausführung stehen die geometrischen Kennwerte zur Verfügung.');
 const rows=Array.from({length:421},(_,i)=>{const f=10*(Math.min(500,r.curveMax||500)/10)**(i/420);return {f,ways:[r.curve(f)]};});
 return '<div class="sheet">'+topRow('Näherungsmodell',button('shapeCSV','download','CSV','normal small'))+note(esc(r.curveLabel))+
 (rows.every(v=>Number.isFinite(v.ways[0]))?mwPlot(rows,[],false,'electric'):note('Keine gültige Kurve. Abmessungen prüfen.'))+'</div>';
}
function shapeCenter(){
 const plans=tab==='plans',sim=tab==='sim';
 return '<div class="page"><div class="bigtitle"><h2>'+esc(Forms.defs[p.form.id].name)+'</h2>'+button('shapes','layers','Bauformen','normal small')+'</div>'+
 (r.errors.length?callout(esc(r.errors.join(' ')),true):'')+
 (sim?shapeCurve():'')+
 (!plans?'<div class="sheet">'+shapeDraw()+'</div>':'')+
 (plans?'<div class="sheet">'+topRow('Zuschnitt · '+p.boxes+' Boxen')+table(['Platte','B mm','H mm','Gesamt'],r.panels.map(q=>[esc(q.name),fmt(q.w,2),fmt(q.h,2),q.qty*p.boxes]))+
 note('Maße des umschließenden Rechtecks. Konturen gemäß DXF und Zeichnung fertigen.')+'</div>':'')+
 (r.hornTable?'<div class="sheet">'+topRow('Hornwangen und Gehrungen')+hornDimensions()+'</div>':'')+
 '<div class="sheet">'+topRow('Aufbau',button('export','download','Ausgabe','link'))+'<ol>'+r.steps.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol></div></div>';
}
function shapeValues(){
 const lines=['Hz;'+r.curveLabel.replace(/;/g,',')];
 for(let i=0;i<=420;i++){
  const f=10*(Math.min(500,r.curveMax||500)/10)**(i/420);lines.push([f,r.curve(f)].map(v=>v.toFixed(5).replace('.',',')).join(';'));
 }
 return '\ufeff'+lines.join('\r\n')+'\r\n';
}
function shapeReport(){
 const heading='<div style="font-size:10pt;border-bottom:1mm solid #18384b;padding:0 0 3mm;margin-bottom:6mm">CM LautsprecherCAD · '+esc(Forms.defs[p.form.id].name)+(p.title===Forms.defs[p.form.id].name?'':' · '+esc(p.title))+'</div>';
 const sheet=(title,body)=>'<article class="sh-pg">'+heading+'<h1>'+title+'</h1>'+body+'</article>';
 const inputs=table(['Eingabe','Wert'],Object.entries(Forms.defs[p.form.id].fields).map(([k,[label,unit]])=>[esc(label),fmt(p.form[k],3)+' '+esc(unit)]));
 const holes=r.panels.flatMap(q=>q.holes.map(c=>[esc(q.name),fmt(c.x,2),fmt(c.y,2),c.mount?fitLabel(c.mount):'Ø '+fmt(c.d,2)]));
 return '<style>@page{size:A4 portrait;margin:0}.sh-pg{box-sizing:border-box;width:210mm;min-height:295mm;padding:14mm 15mm;font:11pt/1.45 Arial;color:#18384b;background:#fff;margin:auto;break-after:page;overflow-wrap:anywhere}.sh-pg:last-child{break-after:auto}.sh-pg h2{color:#18384b;font-size:15pt;margin:6mm 0 3mm}.sh-pg h1{font-size:19pt;margin:0 0 4mm}.sh-pg table{width:100%;border-collapse:collapse;font:10pt Arial;color:#18384b}.sh-pg td,.sh-pg th{padding:1.9mm;text-align:left;background:white;color:#18384b;border-bottom:1px solid #becdd6}.sh-pg .shapeArt svg{width:100%;height:111mm;max-height:111mm}.sh-pg li{margin:2mm 0}</style>'+
 sheet('Konstruktion',esc(shapeDims()+' · '+p.material+' '+p.t+' mm · '+p.boxes+' Gehäuse')+'<p>'+esc((p.count*p.boxes)+' × '+p.bass.brand+' '+p.bass.model+' gesamt')+'</p>'+shapeDraw()+table(['Parameter','Wert'],r.stats.map(([a,b])=>[esc(a),esc(b)])))+
 sheet('Zuschnitt und Öffnungen',table(['Bauteil','Breite mm','Höhe mm','Je Box','Gesamt'],r.panels.map(q=>[esc(q.name),fmt(q.w,2),fmt(q.h,2),q.qty,q.qty*p.boxes]))+'<p>Abmessungen als Hüllrechteck. Schrägen, Stöße und tatsächliche Öffnungen am Original überprüfen. Innenkonturen nach DXF fertigen. Bohrungen sind mit den jeweiligen Platten im Fräs- und Bohrplan aufgeführt, sofern ein Bohrbild vorliegt.</p>'+table(['Platte','X von links','Y von oben','Schnitt mm'],holes)+'<p>'+esc(p.bass.source)+'</p>')+
 (r.hornTable?sheet('Hornwangen und Gehrungen',hornDimensions()+'<h2>Auslegung</h2>'+inputs):'')+
 sheet(r.hornTable?'Montage und Modellgrenzen':'Montage und Auslegung',(r.hornTable?'':inputs)+'<ol>'+r.steps.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol>'+r.tips.map(t=>'<p>'+esc(t)+'</p>').join('')+(r.curve?'<p>'+esc(r.curveLabel)+' · Werte in Simulation.csv</p>':''))+machiningSheets(p,r);
}
document.addEventListener('change',ev=>{
 const el=ev.target,k=el.dataset.shape;
 if(p.form&&el.dataset.hornProfile!==undefined){
  try{
   const next=Forms.hornProfile(p,el.value);
   changed(()=>{
    if(p.title===Forms.defs[p.form.id].name)p.title=Forms.defs[next.id].name;
    p.form=next;
   });
  }catch(e){el.value=p.form.id;notify(e.message);}
  return;
 }
 if(!k||!p.form)return;
 try{
  if(!el.value)throw Error('Wert angeben.');
  const valid=Forms.read(p,{...p.form,[k]:+el.value});
  changed(()=>p.form=valid);
 }catch(e){el.value=p.form[k];notify(e.message);}
});
