'use strict';
const formInfo={
 floor15:'Gerade, zurückgesetzte Front mit durchgehendem Schlitzkanal.',
 slant15:'Geneigte Front, einstellbarer Winkel und Bodenport.',
 floor215:'Zwei Tieftöner nebeneinander mit geteiltem Bodenkanal.',
 fold18:'Mehrfach gefalteter Hornweg mit Rückkammer und Mundstegen.',
 pa12:'Kompakter Bandpass mit innenliegendem 12-Zoll-Treiber.',
 pa21:'Ein 21-Zoll-Treiber zwischen zwei abstimmbaren Kammern.',
 pa218:'Zwei 18-Zoll-Treiber teilen sich eine mittlere Kammer.',
 pa221:'Zwei 21-Zoll-Treiber mit getrennten äußeren Kammern.',
 top10:'Kompaktes Trapezgehäuse mit Hochtonhorn und zwei Rohren.',
 top12:'Zweiwege-Topteil mit variabler Rückbreite und TD-194.',
 top15:'Fullrange-Box mit 15-Zoll-Tieftöner und Hochtonhorn.',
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
const formGroups=[
 ['PA-Subwoofer',['floor15','slant15','floor215','fold18']],
 ['PA-Bandpass',['pa12','pa21','pa218','pa221']],
 ['PA-Topteile',['top10','top12','top15']],
 ['Horn und Leitung',['horn','hornexp','horncone','horn2','tl']],
 ['Bandpass und Dipol',['bp4','bp6','open','dipole','wdipole']]
];
function shapeIcon(id){
 const dot=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
 const path=d=>'<path d="'+d+'"/>';
 let v='';
 if(id.startsWith('top'))v=path('M18 5H54V67H18ZM26 10H46V26H26Z')+dot(36,43,13)+dot(36,43,5)+dot(26,61,2)+dot(46,61,2);
 else if(id==='fold18')v=path('M6 66V6H66V66H6M7 39L40 12L55 29L28 50H7M66 21L50 6M66 39L26 58M24 24L34 37L43 31L33 17');
 else if(id.startsWith('horn'))v=path('M6 8H66V64H6ZM49 8V64M6 10L49 28M6 62L49 44M50 24L60 32V40L50 48');
 else if(id==='slant15')v=path('M10 6H62V66H10M10 55H49M24 6L12 55M21 16L35 25L44 27L42 36L31 35L15 43');
 else if(id.startsWith('floor'))v=path('M5 10H67V62H5ZM5 51H52')+(id==='floor215'?dot(21,30,13)+dot(51,30,13)+path('M36 51V62'):dot(36,30,17)+dot(36,30,6));
 else if(id.startsWith('pa')||id.startsWith('bp'))v=path('M4 13H68V59H4ZM25 13V59M25 25L17 30V42L25 47M32 59V41H40V59')+(id.startsWith('pa2')&&id!=='pa21'?path('M47 13V59M47 25L55 30V42L47 47'):path('M54 59V34H61V59'));
 else if(id==='tl')v=path('M12 5H60V67H12V5M35 5V55M47 5V15M12 15L22 20V28L12 33');
 else v=path('M10 14V57H62V14')+dot(36,36,16)+dot(36,36,6);
 return '<svg viewBox="0 0 72 72" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" aria-hidden="true">'+v+'</svg>';
}
function shapeDialog(){
 const tiles=formGroups.map(([group,ids],i)=>'<div class="formSet" data-family="'+i+'"><h3>'+group+'</h3><div class="shapeGrid">'+ids.filter(id=>Forms.defs[id]).map(id=>{
  const def=Forms.defs[id],driver=Forms.preset(id,stock);
  return '<div class="shapeTile" data-alias="'+(id==='fold18'?'Achenbach Falthorn Subhorn 18':id==='floor15'||id==='slant15'?'Jobst JM-Sub15K v2 Bassreflex':def.top?'CD-11Fe TD-194 PA Trapez Horn':id==='floor215'?'Bassreflex Doppelbass':'')+'"><button data-do="shape:'+id+'">'+shapeIcon(id)+'<span><b>'+esc(def.name)+'</b><small>'+esc(formInfo[id])+'</small>'+
   (driver?'<em>'+esc(driver.brand+' '+driver.model+' · '+driver.ohm+' Ω')+'</em>':'')+'</span></button>'+
   (p.bass?button('reuseShape:'+id,'speaker','Mit Hauptchassis','link small'):'')+'</div>';
 }).join('')+'</div></div>').join('');
 show('Bauformen','<div class="shapeFilters"><div class="shapeTools"><input id="shapeSearch" type="search" placeholder="Bauform oder Chassis suchen …" aria-label="Bauform oder Chassis suchen">'+button('new','box','Standard & Mehrwege','normal')+'</div>'+
 '<div class="shapeTabs">'+['Alle',...formGroups.map(v=>v[0])].map((s,i)=>'<button data-family-filter="'+(i-1)+'" class="'+(i?'':'on')+'">'+s+'</button>').join('')+'</div></div>'+
 note('Eine Vorlage startet mit Beispielchassis. „Mit Hauptchassis“ übernimmt deinen Tieftöner. Gehäuse und übrige Bestückung werden neu angelegt.')+
 tiles+'<p class="note" hidden id="noShape">Kein Treffer. Wähle „Alle“ oder kürze den Suchbegriff.</p>',true);
 modal.classList.add('formBrowser');
 let sel=-1;
 const filter=()=>{
  const keys=$('shapeSearch').value.toLowerCase().split(/\s+/).map(normal).filter(Boolean);
  for(const group of modal.querySelectorAll('.formSet')){
   let n=0;
   for(const tile of group.querySelectorAll('.shapeTile')){
    const name=normal(group.querySelector('h3').textContent+tile.textContent+tile.dataset.alias);
    tile.hidden=!keys.every(w=>name.includes(w));if(!tile.hidden)n++;
   }
   group.hidden=!n||sel!==-1&&+group.dataset.family!==sel;
  }
  $('noShape').hidden=!!modal.querySelector('.formSet:not([hidden])');
 };
 $('shapeSearch').oninput=filter;
 for(const b of modal.querySelectorAll('[data-family-filter]'))b.onclick=()=>{
  sel=+b.dataset.familyFilter;modal.querySelectorAll('[data-family-filter]').forEach(v=>v.classList.toggle('on',v===b));filter();modal.scrollTop=0;
 };
 $('shapeSearch').focus();
}
function shapePreset(id,reuse=false){
 const pa=!!Forms.drivers[id],q=preset(pa?'PA':id.startsWith('bp')?'Subwoofer':'HiFi');
 q.title=Forms.defs[id].name;
 q.bass=reuse&&p.bass?p.bass:pa?Forms.preset(id,stock):lookup(['open','dipole','wdipole'].includes(id)?'SPH-220HQ':'SPH-170');
 if(!q.bass)throw Error('Chassis der Vorlage fehlt.');
 if(reuse){q.boxes=p.boxes;q.material=p.material;}
 Forms.init(q,id,Forms.defs[id].top?lookup('CD-11Fe'):null);
 if(reuse){q.boxes=p.boxes;q.material=p.material;}
 return q;
}
function paSource(){
 const id=p.form.id;
 return id==='fold18'?'fold':id==='floor215'||id.startsWith('pa')||id.startsWith('top')?'pa':id==='floor15'||id==='slant15'?'jobst':null;
}
function paRef(){
 const id=paSource();if(!id)return '';
 const lead=id==='jobst'?'Eigene Auslegung nach dem Bodenport-Prinzip. Die Originalpläne und DSP-Daten von Jobst gehören zum Kaufangebot.':id==='fold'?'Eigene Variante nach den veröffentlichten Achenbach-Skizzen. Gehrungen und Montagezugang vor dem Zuschnitt prüfen.':'Eigener PA-Entwurf. Bestückung und Geometrie können vom Bausatz abweichen.';
 return note(lead)+button('web:'+id,'external',id==='jobst'?'Jobst · JM-Sub15K v2':id==='fold'?'Achenbach · Referenzpläne':'PA-Bausätze · Übersicht','link btns');
}
function paMeasure(){
 const data=r.foldTable||r.floorTable||r.topTable;
 if(!data)return '';
 const showCell=v=>Number.isFinite(v)?fmt(v,3):esc(String(v));
 return '<h3>'+(r.foldTable?'Bezugskanten und Gehrungen':r.floorTable?'Maße für den Bodenport':'Breiten und Gehrungen')+'</h3><div class="paData">'+table(data[0].map(showCell),data.slice(1).map(a=>a.map(showCell)))+'</div>'+
 (r.foldTable?'<p>Y von der Vorderkante nach hinten, Z vom Boden nach oben. Alle vier Ecken der Bretter stehen in Brettecken.csv.</p>':'');
}
function shapeDims(){
 return [p.w,p.h,...(p.form.id==='open'?[]:[p.d])].map(v=>fmt(v,2)).join(' × ')+' mm';
}
function shapeLeft(){
 return '<section>'+topRow('Projekt',button('new','new','Vorlage','link'))+fields(sel('mode','Einsatz',Box.modes),fld('boxes','Boxen','Stk.'))+'</section>'+
 '<section>'+topRow('Bauform',button('shapes','layers','Wechseln','link'))+'<h3>'+esc(Forms.defs[p.form.id].name)+'</h3>'+note(esc(formInfo[p.form.id]))+paRef()+'</section>'+
 '<section>'+topRow('Bestückung',Box.size(p)+' je Box')+button('swap:lf','swap',p.bass.brand+' '+p.bass.model,'normal full')+
 summary([['Nennimpedanz pro Chassis',num(p.bass.ohm,2,' Ω')],['Außenmaß',num(p.bass.outer,2,' mm')],['Ausschnitt',num(p.bass.cut,2,' mm')],['Einbautiefe',num(p.bass.depth,2,' mm')]])+
 button('details:lf','inspect','Daten und Quelle','link btns')+button('cadGroup:lf','box','CAD und 3D','link btns')+button('fitAll','ruler','STEP im Projekt prüfen','normal full btns')+(p.tweet?'<div class="divider"></div><h3>Hochton · CD-11Fe + TD-194</h3>'+note('Horn 202 × 202 mm · Durchbruch 177 × 177 mm · Gesamttiefe bis 204 mm')+button('details:ht','inspect','Treiberdaten','link btns')+button('web:waveguide','external','Hornzeichnung','link btns'):'')+(p.count===2?note('Beide Treiber werden gemeinsam ersetzt.'):'')+'</section>'+
 '<section>'+topRow('Bauhinweise')+r.tips.map(v=>note(esc(v))).join('')+'</section>';
}
function shapeRight(){
 const def=Forms.defs[p.form.id];
 const controls=Object.entries(def.fields).map(([k,[label,unit,min,max]])=>fld('',label,unit,p.form[k],'data-shape="'+k+'" min="'+min+'" max="'+max+'"'));
 if(def.isHorn)controls.unshift('<label>Hornprofil<select data-horn-profile>'+Object.entries(Forms.defs).filter(([,v])=>v.isHorn).map(([id,v])=>
  '<option value="'+id+'"'+(id===p.form.id?' selected':'')+'>'+esc(v.name)+'</option>').join('')+'</select></label>');
 return (p.tweet?'<section>'+topRow('Zweiwegeweiche')+fld('freq','Trennfrequenz','Hz')+note('12 dB/Okt. · Butterworth · ab 1.500 Hz. Hochtonpegel und reale Trennung messen.')+button('weiche','cross','Weiche planen','link btns')+'</section>':'')+'<section>'+topRow('Außenmaße')+fields(fld('w','Breite','mm'),fld('h','Höhe','mm'),...(p.form.id==='open'?[]:[fld('d','Tiefe','mm')]))+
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
 (plans&&paMeasure()?'<div class="sheet">'+paMeasure()+'</div>':'')+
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
 const holes=r.panels.flatMap(q=>q.holes.map(c=>[esc(q.name),fmt(c.x,2),fmt(c.y,2),c.mount?fitLabel(c.mount):c.shape==='rect'?fmt(c.w)+' × '+fmt(c.h):'Ø '+fmt(c.d,2)]));
 return '<style>@page{size:A4 portrait;margin:0}.sh-pg{box-sizing:border-box;width:210mm;min-height:295mm;padding:14mm 15mm;font:11pt/1.45 Arial;color:#18384b;background:#fff;margin:auto;break-after:page;overflow-wrap:anywhere}.sh-pg:last-child{break-after:auto}.sh-pg h2{color:#18384b;font-size:15pt;margin:6mm 0 3mm}.sh-pg h1{font-size:19pt;margin:0 0 4mm}.sh-pg table{width:100%;border-collapse:collapse;font:10pt Arial;color:#18384b}.sh-pg td,.sh-pg th{padding:1.9mm;text-align:left;background:white;color:#18384b;border-bottom:1px solid #becdd6}.sh-pg .shapeArt svg{width:100%;height:111mm;max-height:111mm}.sh-pg li{margin:2mm 0}.sh-pg .paData td,.sh-pg .paData th{padding:1.55mm;font-size:9pt}.sh-pg .paData{overflow:visible}.sh-pg .topCircuit svg{width:100%;height:auto;max-height:92mm}.sh-pg .topCircuit{margin:3mm 0}</style>'+
 sheet('Konstruktion',esc(shapeDims()+' · '+p.material+' '+p.t+' mm · '+p.boxes+' Gehäuse')+'<p>'+esc((p.count*p.boxes)+' × '+p.bass.brand+' '+p.bass.model+' gesamt'+(p.tweet?' · '+p.boxes+' × CD-11Fe mit TD-194':''))+'</p>'+shapeDraw()+table(['Parameter','Wert'],r.stats.map(([a,b])=>[esc(a),esc(b)])))+
 sheet('Zuschnitt und Öffnungen',table(['Bauteil','Breite mm','Höhe mm','Je Box','Gesamt'],r.panels.map(q=>[esc(q.name),fmt(q.w,2),fmt(q.h,2),q.qty,q.qty*p.boxes]))+'<p>Abmessungen als Hüllrechteck. Schrägen, Stöße und tatsächliche Öffnungen am Original überprüfen. Innenkonturen nach DXF fertigen. Bohrungen sind mit den jeweiligen Platten im Fräs- und Bohrplan aufgeführt, sofern ein Bohrbild vorliegt.</p>'+table(['Platte','X von links','Y von oben','Schnitt mm'],holes)+'<p>'+esc(p.bass.source)+'</p>')+
 (paMeasure()?sheet('Werkstattmaße',paMeasure()):'')+
 (p.tweet&&x?sheet('Zweiwegeweiche · '+fmt(p.freq)+' Hz','<div class="topCircuit">'+x.schematic+'</div>'+table(['Pos.','Wert','Beschreibung'],x.parts.map(a=>[a.ref,a.value,a.description].map(esc)))+'<p>Rechnerischer Entwurf für ohmsche Nennlasten. Hochtöner und Tieftöner am fertigen Gehäuse messen, Pegel abgleichen und Bauteilbelastbarkeit prüfen. Die Leiterplatte und die Verdrahtung sind im Werkstattpaket enthalten.</p>'):'')+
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
