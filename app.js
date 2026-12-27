'use strict';
Object.assign(icons,{
  wave:'M2 12h3l3-9 4 18 4-15 3 6h3',
  cross:'M3 19V5m0 8h6l6-8h6M9 13l6 6h6M17 2v6m-2-3h4',
  chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  print:'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z',
  eye:'M2 12q10-16 20 0-10 16-20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  speaker:'M5 2h14v20H5zM16 14a4 4 0 1 1-8 0 4 4 0 1 1 8 0M11 6h2'
});
const appApi=globalThis.desktopAPI,modal=$('modal');
const lookup=model=>stock.find(x=>x.model===model&&x.kind==='Hersteller');
function preset(mode='HiFi'){
 const base={mode,auto:true,extra:[],title:'Kompaktbox 17 · Stereo',w:260,h:460,d:310,t:18,material:'Birke Multiplex',type:'Bassreflex',boxes:2,
 bass:lookup('SPH-170'),tweet:lookup('DT-107'),count:1,wire:'Parallel',loss:1.6,fb:40,ql:7,wall:2,port:62,fill:'Wandauflage',freq:3000,order:2,pos:null,target:24};
 const mods={'HiFi':{},'Kfz':{title:'Kofferraum · 8 Zoll',w:340,h:290,d:240,bass:lookup('APS 8 R'),tweet:null,type:'Geschlossen',loss:1.1,boxes:1,target:15,port:50,fb:42},
 PA:{title:'PA · 12 Zoll Tiefmittelton',w:420,h:610,d:390,bass:lookup('TF1220'),tweet:null,loss:3,fb:53,port:100,target:75},
 Subwoofer:{title:'Subwoofer · 12 Zoll',w:440,h:460,d:450,bass:lookup('CS 300 S4'),tweet:null,type:'Geschlossen',material:'MDF',t:22,boxes:1,loss:3,port:80,fb:32,target:68}};
 return {...base,...mods[mode]};
}
const viewDefault=()=>({angle:31,pitch:14,zoom:1,front:false,dims:true,explode:false});
let p=preset(),r,x,view=viewDefault(),tab='model',dirty=false,backup=null,historyStack=[],redoStack=[],refSim=null,geom,drag,autoState,staged=null;
let own=[];
try{own=JSON.parse(localStorage.getItem('cmls.own')||'[]').map(Box.driver);document.documentElement.classList.toggle('light',localStorage.getItem('cmls.theme')==='light');}catch{}
const all=()=>[...own,...stock];
const num=(v,d=1,unit='')=>v==null||!Number.isFinite(v)?'–':fmt(v,d)+unit;
const button=(act,ic,txt='',cl='',title='',disable=false)=>'<button data-do="'+esc(act)+'" class="'+cl+'" '+(disable?'disabled ':'')+'title="'+esc(title||txt)+'" aria-label="'+esc(title||txt)+'">'+(ic?icon(ic):'')+(txt?'<span>'+esc(txt)+'</span>':'')+'</button>';
const ib=(a,i,t,on=false)=>button(a,i,'','icon'+(on?' on':''),t);
const note=s=>'<p class="note">'+s+'</p>';
const callout=(s,bad=false)=>'<div class="callout'+(bad?' bad':'')+'">'+s+'</div>';
const topRow=(t,extra='')=>'<div class="heading"><h2>'+t+'</h2>'+extra+'</div>';
const options=(items,selected)=>items.map(v=>'<option value="'+esc(v)+'" '+(String(v)===String(selected)?'selected':'')+'>'+esc(v)+'</option>').join('');
const sel=(k,t,items)=>'<label>'+t+'<select data-key="'+k+'">'+options(items,p[k])+'</select></label>';
const fld=(k,t,unit='',v=p[k],special='')=>'<label>'+esc(t)+'<span class="num"><input type="number" step="any" '+(special||'data-key="'+k+'"')+' class="'+(unit?'unit-input':'')+'" value="'+esc(v??'')+'" '+(Box.bounds[k]?'min="'+Box.bounds[k][0]+'" max="'+Box.bounds[k][1]+'"':'')+'>'+ (unit?'<i>'+unit+'</i>':'')+'</span></label>';
const fields=(...s)=>'<div class="fields '+(s.length===3?'tri':'')+'">'+s.join('')+'</div>';
const summary=(rows,highlight=false)=>'<dl class="summary">'+rows.map(([k,v],i)=>'<dt>'+k+'</dt><dd class="'+(highlight&&i===rows.length-1?'mainval':'')+'">'+v+'</dd>').join('')+'</dl>';
const table=(cols,rows)=>'<table><thead><tr>'+cols.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+rows.map(a=>'<tr>'+a.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
const rowItem=(a,ic,t,s,disabled=false)=>'<button class="item" data-do="'+a+'" '+(disabled?'disabled':'')+'>'+icon(ic)+'<span class="caption"><b>'+esc(t)+'</b><small>'+esc(s)+'</small></span></button>';
function notify(msg){
 if(modal.open){$('notice').textContent=msg;$('notice').hidden=false;return;}
 const n=$('toast');clearTimeout(notify.timeout);n.textContent=msg;n.hidden=false;notify.timeout=setTimeout(()=>n.hidden=true,3700);
}
function show(title,html,wide=false){
 modal.className=wide?'wide':'';
 modal.innerHTML='<div class="dialog-top"><h2>'+esc(title)+'</h2>'+ib('close','x','Schließen')+'</div><div class="dialog-body">'+html+'<p class="note warn" id="notice" hidden></p></div>';
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function setProject(v,d=false){
 cadReset();faceId='back';partSel=-1;partDrag=null;clearLab();measuredSet=null;p=structuredClone(v);dirty=d;tab='model';historyStack=[];redoStack=[];refSim=null;view=viewDefault();modal.close();render();
}
function changed(mut){
 const prev=structuredClone(p);mut();
 if(JSON.stringify(p)!==JSON.stringify(prev)){historyStack.push(prev);if(historyStack.length>80)historyStack.shift();redoStack=[];dirty=true;}
 render();
}
function calc(){
 r=Box.solve(p);
 if(Box.groups(p).some(g=>g.driver.brand==='Purifi'&&g.driver.model==='PTT1.3T04-HAG-01'))
  r.tips.unshift('WG104 · Ø 81 mm Durchbruch prüfen. Die Stufe Ø 93 mm und die bündige Frontmontage separat nach Zeichnung ergänzen.');
 x=isMW()?multiCalculate():p.bass&&p.tweet&&!p.extra?.length?Cross.calc({freq:p.freq,low:r.low,high:Wiring.ways(p).at(-1).ohm,order:p.order,ways:Wiring.ways(p),boxes:p.boxes}):null;
}
function head(){
 $('title').value=p.title;
 document.title=(dirty?'• ':'')+p.title+' | CM LautsprecherCAD';
 refresh('nav',button('new','new','Neu')+button('open','folder','Öffnen')+button('save','save','Speichern','','Projekt speichern · Strg+S')+
 '<span class="sep"></span>'+button('updates','rotate',autoState?.phase==='download'?autoState.progress+' %':'Updates')+
 ib('theme',document.documentElement.classList.contains('light')?'moon':'sun','Design wechseln')+ib('help','help','Hilfe · F1')+button('export','download','Exportieren','export'));
 refresh('ribbon',(p.form?[['model','box','Schnittmodell'],['sim','wave','Simulation'],['plans','layers','Bauplan']]:[['model','box','3D-Modell'],['inside','box','CAD innen'],['front','ruler','Schallwand'],['sim','wave','Simulation'],['weiche','cross','Frequenzweiche'],['pcb','chip','Platine'],['plans','layers','Bauplan']]).map(([key,i,t])=>button(key,i,t,tab===key?'on':'')).join('')+
 '<span class="sep"></span>'+button('accessory','layers','Zubehör',tab==='accessory'?'on':'')+button('shapes','layers','Bauformen')+button('catalog','library','Chassis')+button('nest','nest','CM Nesting')+
 '<div class="spacer"></div>'+button('undo','undo','','icon','Rückgängig · Strg+Z',!historyStack.length)+button('redo','undo','','icon flip','Wiederholen · Strg+Y',!redoStack.length));
}
function right(){
 if(tab==='inside')return insideSettings();
 if(tab==='accessory')return partSettings();
 if(p.form)return shapeRight();
 const common='<section>'+topRow('Gehäuse',button('target','target','Zielvolumen','link'))+'<div class="mode">'+['Geschlossen','Bassreflex'].map(t=>button('type:'+t,null,t,p.type===t?'on':'')).join('')+'</div>'+
 '<div class="adapt"><label><input type="checkbox" id="autoSize" '+(p.auto?'checked':'')+'> Größe automatisch anpassen</label>'+ib('sizeInfo','help','Größenautomatik erklären')+'</div>'+
 '<div style="margin-top:12px">'+fields(fld('w','Breite','mm'),fld('h','Höhe','mm'),fld('d','Tiefe','mm'))+'</div>'+
 '<div class="row btns"><div style="flex:1.8">'+sel('material','Material',['Birke Multiplex','MDF','Sperrholz','Spanplatte'])+'</div><div style="flex:1">'+fld('t','Stärke','mm')+'</div></div>'+
 fields(fld('loss',isMW()?'Einbauten Bass':'Einbauten','l'),sel('fill','Dämmung',['Ohne','Wandauflage','Locker gefüllt']))+
 note(isMW()?'Die Gehäuseart und das Zielvolumen gelten für den Bass. Die übrigen Kammern sind geschlossen.':'Außenmaße je Box. Verdrängung aller Einbauten ohne Rohr selbst eintragen.')+(p.auto&&p.sizing?note('Ziel je Hauptchassis · '+num(p.sizing.net/p.sizing.count,2,' l')+' netto'):'')+'</section>';
 const port=r.br?'<section>'+topRow('Bassreflexrohr',ib('portHelp','help','Rohrabstimmung erklären'))+fields(fld('fb','Abstimmung','Hz'),fld('port','Innen-Ø','mm'),fld('wall','Wand','mm'))+
 '<div style="height:14px"></div>'+summary([['Rohrlänge inkl. Front',r.L>=p.t?num(r.L,1,' mm'):'prüfen'],['Ausschnitt',num(p.port+2*p.wall,2,' mm')]],false)+'</section>':'';
 let specific='';
 if(tab==='front')specific=stackControls()+'<section>'+topRow('Mittelpunkte',button('center','target','Verteilen','link'))+note('Von links und oben in mm. Ausschnitte direkt in der Zeichnung verschieben.')+r.entries.map((e,i)=>'<div class="note" style="margin:12px 0 6px">'+(i+1)+' · '+esc(e.label)+'</div>'+fields(...['x','y'].map(k=>fld('',k.toUpperCase(),'mm',e[k],'data-pos="'+i+'-'+k+'"')))).join('')+'</section>';
 if(tab==='sim')specific='<section>'+topRow(isMW()?'Bassvergleich':'Vergleich')+button('pin','layers',refSim?'Vergleich ersetzen':'Kurve merken','normal full')+(refSim?button('unpin','x','Vergleich entfernen','link full'):'')+(r.br?'<div class="btns">'+fld('ql','Angenommene Verlustgüte QL')+'</div>':'')+'</section>';
 if(['weiche','pcb'].includes(tab)&&x&&!isMW())specific='<section>'+topRow('Filter')+fld('freq','Trennfrequenz','Hz')+'<label>Flankensteilheit<select data-key="order"><option value="1" '+(p.order===1?'selected':'')+'>6 dB/Okt. · 1. Ordnung</option><option value="2" '+(p.order===2?'selected':'')+'>12 dB/Okt. · Butterworth</option></select></label><div style="height:16px"></div>'+summary([['Tiefton',num(r.low,2,' Ω')],['Hochton',num(Wiring.ways(p).at(-1).ohm,2,' Ω')],['Minimum im Modell',num(x.minimum.ohm,2,' Ω')]])+note('Reine Widerstandslasten. Die reale Impedanz muss gemessen werden.')+'</section>';
 const volume='<section>'+topRow(isMW()?'Basskammer':'Volumen')+summary([['Innen brutto',num(r.gross,2,' l')],['Einbauten','− '+num(p.loss,2,' l')],...(r.br?[['Rohr im Innenraum','− '+num(r.pv,2,' l')]]:[]),['Netto',r.net>0?num(r.net,2,' l'):'prüfen']],true)+'</section>';
 return (isMW()&&['weiche','sim','pcb'].includes(tab)?multiControls():'')+specific+(isMW()&&['plans','front'].includes(tab)?mwSettings():'')+common+(isMW()&&!['plans','front'].includes(tab)?mwSettings():'')+port+volume+'<section>'+button('tips','auto','Entwurf prüfen','primary full')+'</section>';
}
function footer(){
 $('status').innerHTML=(r.errors.length?button('tips','warn',r.errors.length+' Probleme prüfen','warn'):button('tips','check','Geometrie plausibel','status-ok'))+
 '<span class="sep"></span><span>'+(p.form?shapeDims():fmt(p.w)+' × '+fmt(p.h)+' × '+fmt(p.d)+' mm')+'</span><span>'+esc(p.material)+' · '+fmt(p.t)+' mm</span><span class="spacer"></span><span>'+(dirty?'Ungespeicherte Änderungen':'')+'</span><span>'+all().length+' Datensätze</span><span>'+p.boxes*r.panels.reduce((a,v)=>a+v.qty,0)+' Platten</span>';
}
function stats(){
 return '<div class="stats">'+[[isMW()?'Netto Bass':'Netto je Box',r.net>0?num(r.net,1,' l'):'–'],['Grenzfrequenz f₃',num(r.sim?.f3,1,' Hz')],r.br?['Abstimmung Fb',num(p.fb,1,' Hz')]:['Güte Qtc',num(r.sim?.qc,3)],['Tieftonzweig',num(r.low,2,' Ω')]].map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div>';
}
const seriesMap={};
function series(mode){
 const key=mode==='delay'?'delay':'db';
 if(mode==='filters')return ['Tiefpass','Hochpass'].map((name,i)=>({name,fn:f=>x.response(f)[i],color:i?'var(--green)':'var(--accent)'}));
 if(!r.sim)return [];
 const s=[{name:p.type,fn:r.sim[key],color:'var(--accent)'}];
 if(r.sealed)s.push({name:'Geschlossen',fn:r.sealed[key],color:'var(--blue)',dash:true});
 if(refSim)s.push({name:refSim.name,color:'var(--green)',fn:refSim.sim[key]});
 return s;
}
function graph(mode='bass',mini=false){
 const s=series(mode);if(!s.length)return note('Keine Kurve verfügbar. Hauptchassis, Parameter und Volumen prüfen.');
 seriesMap[mode]=s;
 const title=mode==='filters'?'Filterzweige · dB':mode==='delay'?'Gruppenlaufzeit · ms':'Bassfrequenzgang · dB';
 return '<div class="heading"><h3>'+title+'</h3>'+(mini?button('sim','expand','Simulation','link'):'<span class="muted">Hz</span>')+'</div>'+
 '<div class="plot" data-plot="'+mode+'" data-mini="'+(+mini)+'"></div><div class="legend">'+s.map(l=>'<span><i style="background:'+l.color+'"></i>'+esc(l.name)+'</span>').join('')+'<span class="spacer"></span><span class="muted">Hz</span></div>';
}
function center(){
 if(tab==='inside')return insidePage();
 if(tab==='accessory')return accessoryCenter();
 if(p.form)return shapeCenter();
 if(isMW()&&['sim','weiche','pcb'].includes(tab))return multiPage();
 if(tab==='front'||tab==='model')return '<div id="scene"><div class="band"><div class="mode">'+button('model','box','3D',!view.front?'on':'')+button('front','ruler','Front',view.front?'on':'')+button('split','layers','Zerlegt',view.explode&&!view.front?'on':'')+'</div><div class="tools">'+ib('dims','ruler','Maße einblenden',view.dims)+ib('fit','fit','Ansicht einpassen')+'</div></div>'+
 '<div id="model" class="'+(view.front?'flat':'')+'"></div><div class="scene-foot"><span>'+icon('mouse')+(view.front?'Kreise verschieben':'Ziehen zum Drehen · Mausrad zum Zoomen')+'</span><div class="zoom">'+ib('minus','minus','Verkleinern')+'<span id="zoomVal">'+fmt(100*view.zoom,0)+' %</span>'+ib('plus','add','Vergrößern')+'</div></div></div>'+
 '<div class="strip">'+graph('bass',true)+'</div>'+stats();
 if(tab==='sim')return '<div class="page">'+(p.extra?.length?callout('Nur der Hauptweg wird simuliert. Zusatzchassis benötigen eine akustische Trennung. Verdrängung einschließlich der separaten Kammern eingeben.'):'')+'<div class="bigtitle"><h2>Simulation</h2>'+button('curveCSV','download','Rechenwerte als CSV','normal small','Berechnete Punkte als CSV')+'</div><div class="sheet">'+graph()+'</div><div class="sheet">'+graph('delay')+'</div>'+
 '<div class="sheet">'+topRow('Kleinsignalmodell')+note('Relativer Pegel bezogen auf den Durchlassbereich. Die gestrichelte Horizontale markiert −3 dB. Die Kurve enthält weder den Raum noch die Frequenzweiche, Schallwandbeugung, Maximalpegel oder Verzerrungen.')+
 (r.sim?'<div style="height:14px"></div>'+summary([['f₃',num(r.sim.f3,2,' Hz')],...(r.br?[['Verlustgüte QL',num(p.ql,2)],['f₃ ohne Rohr, Öffnung verschlossen',num(r.sealed?.f3,2,' Hz')]]:[['Resonanz Fc',num(r.sim.fc,2,' Hz')],['Systemgüte Qtc',num(r.sim.qc,3)]]),['Pegel bei 40 Hz',num(r.sim.db(40),2,' dB')],['Laufzeit bei 40 Hz',num(r.sim.delay(40),2,' ms')]]):'')+'</div></div>'+stats();
 if(tab==='plans')return planPage();
 if(Multi.eligible(p))return '<div class="page"><div class="sheet">'+topRow('Getrennte Kammern und Weiche')+note('Zusatzgruppen liegen zwischen Bass und Hochtöner. Die Mitteltöner folgen der Reihenfolge in der Bestückung. Für getrennte Kammern werden die Öffnungen neu verteilt.')+button('mwEnable','wave',(2+p.extra.length)+' Wege berechnen','primary full btns')+'</div></div>';
 if(p.extra?.length||!p.bass)return '<div class="page"><div class="sheet">'+topRow('Mehrere Chassistypen')+note('Das Gehäuse berücksichtigt alle Chassis. Die Weiche kann einen Hauptweg aus gleichen Treibern und genau einen Hochtöner berechnen. Für die aktuelle Bestückung wird deshalb keine Platine erzeugt.')+button('plans','layers','Bauplan ansehen','normal btns')+'</div></div>';
 if(!x)return '<div class="page"><div class="sheet">'+topRow('Zweiwegeweiche')+note('Dieses Gehäuse hat keinen separaten Hochtöner. Ergänze einen, um eine passive Zweiwegeweiche zu entwerfen. Für einzelne Subwoofer ist hier kein aktiver Tiefpass vorgesehen.')+button('pickTw','add','Hochtöner wählen','primary full')+'</div></div>';
 const board=tab==='pcb';
 return '<div class="page"><div class="bigtitle"><h2>'+(board?'Leiterplatte':'Passive Zweiwegeweiche')+'</h2>'+button('crossZip','download','Weichenpaket','normal small')+'</div>'+
 '<div class="sheet">'+topRow(board?'Bestückungsseite · '+x.dim.join(' × ')+' mm':'Schaltplan · '+fmt(p.freq)+' Hz')+'<div class="white">'+(board?x.board:x.schematic)+'</div></div>'+
 (board?'':labPanel()+'<div class="sheet">'+graph('filters')+'</div>')+callout('Prototyp für ohmsche Lasten. '+esc(x.notes.at(-1)))+
 '<div class="sheet">'+topRow('Stückliste je Box')+crossTable()+x.notes.slice(0,-1).map(s=>note(esc(s))).join('')+'</div></div>';
}
function crossTable(){
 return table(['Pos.','Wert','Beschreibung','Bezug'],x.parts.map((a,i)=>[...[a.ref,a.value,a.description].map(esc),button('supplierCross:'+i,'external','Suche','link')]))+
 '<div class="divider"></div>'+topRow('Verdrahtung · '+Box.size(p)+' Chassis',button('supplierList','external','Einkauf','link'))+
 (x.minimum.ohm<4?callout('Niedrige Last · '+num(x.minimum.ohm,2,' Ω')+'. Verschaltung und Verstärkerfreigabe prüfen.',true):'')+
 '<div class="white">'+Wiring.files(p)['Verdrahtung.svg']+'</div>'+note('Für jedes Chassis gibt es zwei eigene Lötaugen. Gruppen sind auf der Platine verschaltet. Die erste Zahl gibt die Anzahl paralleler Stränge an, die zweite die Anzahl in Reihe. Messungen für die gesamte Gruppe laden. Prüfe Spulenwiderstand, Bauraum und Strombelastbarkeit vor dem Bau.');
}
function planPage(){
 return '<div class="page"><div class="bigtitle"><h2>Bauplan</h2>'+button('pdf','print','PDF','normal small')+button('nest','nest','CM Nesting','normal small')+'</div>'+
 (r.errors.length?callout(esc(r.errors.join(' ')),true):'')+
 '<div class="sheet">'+topRow('Zuschnitt · '+p.boxes+' Box'+(p.boxes>1?'en':''))+table(['Bauteil','Breite','Höhe','Gesamt'],r.panels.map(q=>[q.name,fmt(q.w)+' mm',fmt(q.h)+' mm',q.qty*p.boxes+' Stk.']))+
 note(esc(p.material)+' · '+fmt(p.t)+' mm · '+fmt(r.surface,3)+' m² vor Verschnitt. Die Front und Rückwand decken die gesamte Fläche ab.')+'</div>'+
 (isMW()?multiChamberPanel():'')+
 '<div class="sheet">'+topRow('Chassis für alle Boxen')+table(['Modell','Je Box','Gesamt','Daten'],Box.groups(p).map(g=>[esc(g.driver.brand+' '+g.driver.model),g.qty,g.qty*p.boxes,esc(g.driver.kind||'Projekt')]))+'</div>'+
 '<div class="sheet">'+topRow('Schallwand',button('front','edit','Bearbeiten','link'))+table(['Ausschnitt','X links','Y oben','Ø'],r.entries.map(q=>[esc(q.label),fmt(q.x,3),fmt(q.y,3),fmt(q.d)]))+note('Alle Mittelpunkte in mm von links oben. Vor dem Fräsen am Chassis prüfen. Schrauben, Senkungen und Anschlussfeld separat anzeichnen.')+'</div>'+
 '<div class="sheet">'+topRow('Montage')+'<ol><li>Rohmaße und Materialdicke prüfen. Platten zuschneiden, Ausschnitte vorfräsen und Chassis probeweise einsetzen.</li><li>Boden und Deckel zwischen die durchgehenden Seiten setzen. Rechtwinklig verleimen. Rückwand vollflächig auf die Kanten setzen.</li><li>Anschlussfeld und Kabelwege planen. Streben, Weiche und Dämmung befestigen. '+esc(r.damping)+'</li><li>'+(r.br?'Rohr mit '+num(r.L,1)+' mm Gesamtlänge einpassen. ':'')+'Front luftdicht verleimen. Chassis mit Dichtband einsetzen und verschrauben.</li><li>Verdrahtung, Impedanz und Polarität kontrollieren. Bei kleinem Pegel auf Undichtigkeiten prüfen und anschließend messen.</li></ol>'+button('export','download','Werkstattunterlagen','primary full')+'</div></div>';
}
function drawModel(){
 if(tab==='inside')return cadPaint();
 const m=$('model');if(!m)return;
 if(Math.min(r.iw,r.ih,r.id)<=0){m.innerHTML=callout('Außenmaße und Plattenstärke prüfen.',true);return;}
 geom=enclosure(p,r,view,Math.max(300,m.clientWidth),Math.max(150,m.clientHeight));m.innerHTML=geom.svg;
 $('zoomVal').textContent=fmt(100*view.zoom,0)+' %';
}
function plots(){
 for(const el of document.querySelectorAll('.plot')){
  const id=el.dataset.plot,mini=el.dataset.mini==='1',s=seriesMap[id],wide=id==='filters',delay=id==='delay';
  const W=el.clientWidth,H=el.clientHeight;
  el.innerHTML=chart(s,{id,W,H,delay,mini,wide});
  const cursor=el.querySelector('.cursor');
  el.onpointermove=e=>{
   const X=e.clientX-el.getBoundingClientRect().left,x0=mini?36:48,x1=W-21;
   if(X<x0||X>x1){cursor.innerHTML='';return;}
   const f=10*(wide?2000:50)**((X-x0)/(x1-x0));
   let content=num(f,1,' Hz')+'   '+s.map(l=>num(l.fn(f),1)).join(' / ')+(delay?' ms':' dB');
   const ww=content.length*6.8+20,left=Math.max(2,Math.min(W-ww-2,X+8));
   cursor.innerHTML='<path d="M'+X+' 8 V'+(H-25)+'" stroke="var(--title)" stroke-dasharray="3 3"/><rect x="'+left+'" y="0" width="'+ww+'" height="23" fill="var(--title)" rx="4"/><text x="'+(left+8)+'" y="16" fill="var(--nav)" font-size="11">'+content+'</text>';
  };
  el.onpointerleave=()=>cursor.innerHTML='';
 }
}
// Preserve actual controls on a change event. A subsequent click or Tab must
// reach the neighbouring field even when dimensions trigger a full redraw.
function refresh(id,html){
 const t=document.createElement('template');t.innerHTML=html;
 function sync(a,b){
  const ca=Array.from(a.childNodes),cb=Array.from(b.childNodes);
  ca.slice(cb.length).forEach(n=>n.remove());
  cb.forEach((v,i)=>{
   const u=ca[i];if(!u){a.append(v);return;}
   if(u.nodeType!==v.nodeType||u.nodeName!==v.nodeName||u.nodeName==='svg'){u.replaceWith(v);return;}
   if(v.nodeType===3){if(v.data!==u.data)u.data=v.data;return;}
   for(const at of Array.from(u.attributes))if(!v.hasAttribute(at.name))u.removeAttribute(at.name);
   for(const at of v.attributes)if(u.getAttribute(at.name)!==at.value)u.setAttribute(at.name,at.value);
   const selValue=v.value;sync(u,v);
   if(u.matches('select'))u.value=selValue;
   if(u.matches('input[type=checkbox]'))u.checked=v.checked;
   if(u.matches('input')&&u.value!==v.value)u.value=v.value;
  });
 }
 sync($(id),t.content);
}
function render(reset=false){
 const scroll=['left','middle','right'].map(id=>$(id).scrollTop);
 calc();head();refresh('left',left());refresh('right',right());refresh('middle',center());footer();
 ['left','middle','right'].forEach((id,i)=>$(id).scrollTop=reset?0:scroll[i]);drawModel();plots();
}
function switchTab(t){
 tab=t;view.front=tab==='front';view.explode=false;view.zoom=1;modal.close();render(true);
}
function zoomBy(f){view.zoom=Math.min(3,Math.max(.4,view.zoom*f));drawModel();}
$('middle').addEventListener('wheel',e=>{if(e.target.closest('#model')){e.preventDefault();zoomBy(e.deltaY<0?1.1:1/1.1);}},{passive:false});
$('middle').onpointerdown=e=>{
 if(!e.target.closest('#model')||e.button!==0||!geom)return;
 const hole=e.target.closest('[data-hole]')?.dataset.hole;
 if(view.front&&hole==null)return;
 drag={X:e.clientX,Y:e.clientY,hole,angle:view.angle,pitch:view.pitch,orig:structuredClone(p),coords:r.entries.map(({x,y})=>({x,y}))};
 $('middle').setPointerCapture(e.pointerId);
};
$('middle').onpointermove=e=>{
 if(!drag)return;
 const dx=e.clientX-drag.X,dy=e.clientY-drag.Y;
 if(!view.front){view.angle=Math.max(3,Math.min(78,drag.angle+dx*.32));view.pitch=Math.max(2,Math.min(59,drag.pitch+dy*.28));}
 else{
  const c=drag.coords[drag.hole];p.pos=structuredClone(drag.coords);
  p.pos[drag.hole]={x:Math.min(p.w,Math.max(0,Math.round(c.x+dx/geom.k))),y:Math.min(p.h,Math.max(0,Math.round(c.y+dy/geom.k)))};
  calc();
  for(const a of ['x','y'])document.querySelector('[data-pos="'+drag.hole+'-'+a+'"]').value=p.pos[drag.hole][a];
  footer();
 }
 drawModel();
};
$('middle').onlostpointercapture=()=>{
 if(drag&&view.front&&JSON.stringify(drag.orig)!==JSON.stringify(p)){historyStack.push(drag.orig);redoStack=[];dirty=true;render();}
 drag=null;
};
window.addEventListener('resize',()=>{drawModel();plots();});
const resize=new ResizeObserver(()=>{drawModel();plots();});resize.observe($('middle'));
function custom(d={}){
 const field=(k,t)=>'<label>'+t+'<input maxlength="'+(k==='source'?1000:90)+'" id="custom-'+k+'" value="'+esc(d[k]||'')+'"></label>';
 show('Eigenes Chassis',fields(field('brand','Hersteller'),field('model','Modell'),'<label>Typ<select id="custom-role">'+options(Box.roles,d.role)+'</select></label>')+
 '<div class="fields tri">'+Object.entries(Box.attributes).map(([k,t])=>fld('',t,'',d[k]??'','id="custom-'+k+'"')).join('')+'</div>'+field('source','Datenblatt, Revision oder Notiz')+
 note('Nennimpedanz, Hersteller und Modell sind Pflicht. Für die Simulation Fs, Qts und Vas ergänzen. Für CAD werden alle drei Montagemaße benötigt.')+
 '<div class="row btns">'+button('backCatalog',null,'Zurück','normal')+button('addDriver','save','Speichern und einsetzen','primary full')+'</div>');
}
function storeOwn(arr){
 if(arr.length>5000)throw Error('Die lokale Bibliothek ist auf 5.000 eigene Datensätze begrenzt.');
 try{localStorage.setItem('cmls.own',JSON.stringify(arr));}catch{throw Error('Lokaler Speicher ist voll oder gesperrt. Eigene Bibliothek vorher sichern.');}
 own=arr;
}
function catalogCSV(drivers){
 const fields=['brand','model','role',...Object.keys(Box.attributes),'kind','publication','source','note'];
 const cell=v=>{
  if(typeof v==='number')return String(v).replace('.',',');
  const t=String(v??'').replace(/[;\n\r\t]/g,' ').trim();
  return /^[=+@-]/.test(t)?"'"+t:t;
 };
 return '\ufeff'+[fields.join(';'),...drivers.slice().sort(sortDrivers).map(d=>fields.map(k=>cell(d[k])).join(';'))].join('\r\n')+'\r\n';
}
function parseCatalog(s){
 s=s.replace(/^\ufeff/,'').trim();
 if(s.startsWith('['))return JSON.parse(s).map(Box.driver);
 const rows=s.split(/\r?\n/).filter(q=>q.trim());
 const cols=rows.shift().split(';').map(k=>k.trim());
 if(!cols.includes('model'))throw Error('Erwartet wird JSON oder eine CSV mit Spaltennamen und Semikolon.');
 return rows.map(line=>{const a=line.split(';').map(q=>q.trim());if(a.length!==cols.length)throw Error('Spaltenzahl der CSV stimmt nicht.');return Box.driver(Object.fromEntries(cols.map((k,i)=>[k,Object.hasOwn(Box.attributes,k)?a[i].replace(',','.'):a[i]])));});
}
$('catalogFile').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{
  if(f.size>4000000)throw Error('Katalog größer als 4 MB.');
  const rows=parseCatalog(await f.text()),seen=new Set(all().map(d=>Assembly.keyOf({...d,kind:'Eigene'}))),arr=[];
  for(const q of rows){const key=Assembly.keyOf({...q,kind:'Eigene'});if(!seen.has(key)){seen.add(key);arr.push({...q,kind:'Eigene'});}}
  storeOwn([...arr,...own]);pick();footer();notify(arr.length+' neue Einträge importiert.');
 }catch(err){notify(err.message);}
};
function tips(){
 if(p.form)return show('Bauform prüfen',r.errors.map(e=>callout(esc(e),true)).join('')+r.tips.map(e=>note(esc(e))).join(''));
 show('Entwurf prüfen',(r.errors.length?r.errors.map(s=>callout(esc(s),true)).join(''):callout('Platten und kreisförmige Öffnungen passen rechnerisch. Montagebohrungen, Kabel, Weiche und Streben vor Ort prüfen.'))+
 '<div class="divider"></div>'+topRow('Dämmung')+note(esc(r.damping))+note('Die Materialwahl wird in die Bauanleitung übernommen. Eine akustische Volumenänderung durch Dämmung ist im Modell nicht eingerechnet.')+
 '<div class="divider"></div>'+topRow('Abstimmung und Einbau')+r.tips.map(s=>note(esc(s))).join('')+note('Hubgrenzen, Leistung und Strömungsgeschwindigkeit sind vor einem Betrieb mit hohem Pegel separat zu prüfen.')+
 '<div class="row btns">'+button('front','ruler','Schallwand','normal')+button('target','target','Volumen anpassen','normal')+'</div>');
}
function targetDialog(){
 show('Tiefe aus Nettovolumen',note('Breite, Höhe und Plattenstärke bleiben gleich. Die Rechnung zieht Einbauten und gegebenenfalls das Reflexrohr ab.')+
 '<div class="btns">'+fld('target','Zielvolumen je Box','l',p.target,'id="targetVol"')+'</div>'+
 (r.ideal&&!r.br?button('ideal',null,'Qtc 0,707 · '+fmt(r.ideal,2)+' l übernehmen','link btns'):'')+
 '<div class="callout btns" id="calculated"></div><div class="btns">'+button('setDepth','check','Tiefe übernehmen','primary full')+'</div>');
 $('targetVol').oninput=()=>{
  const v=Number($('targetVol').value),depth=Box.depthFor(p,v);
  const candidate={...p,d:+depth.toFixed(2)},res=Box.solve(candidate);
  const ok=v>=.1&&v<=10000&&depth>=60&&depth<=2500&&r.iw>0&&r.ih>0&&Math.abs(res.net-v)<Math.max(.1,.001*v)&&(!res.br||res.L>=p.t&&res.L<depth-p.t);
  $('calculated').textContent=ok?'Neue Außentiefe '+fmt(depth,2)+' mm'+(res.errors.length?' · '+res.errors[0]:''):'Volumen oder Rohr passt nicht in den zulässigen Bereich.';
  modal.querySelector('[data-do=setDepth]').disabled=!ok;
 };
 $('targetVol').oninput();
}
function newDialog(){
 show('Neues Projekt',button('shapes','layers','Weitere Bauformen · Horn, Transmissionline, Bandpass, Dipol','normal full')+note('Wähle einen bearbeitbaren Startentwurf. Die Vorlagen dienen zur Planung und sind nicht akustisch eingemessen.')+
 [...Box.modes,'3 Wege','4 Wege','10 Chassis'].map((k,i)=>{const a=i===6?tenPreset():i>=4?multiPreset(i-1):preset(k);return rowItem('preset:'+i,'speaker',k+' · '+a.title,a.bass.brand+' '+a.bass.model+' · '+a.type+' · '+a.w+' × '+a.h+' × '+a.d+' mm');}).join(''));
}
function replaceProject(v){
 if(!dirty){setProject(v);return;}
 backup=v;show('Entwurf ersetzen?',note('Die Änderungen am aktuellen Projekt sind noch nicht gespeichert.')+'<div class="row btns">'+button('close',null,'Abbrechen','normal')+button('discard',null,'Verwerfen','normal danger')+button('saveFirst','save','Erst speichern','primary')+'</div>');
}
function openString(s){
 try{replaceProject(Box.parse(JSON.parse(s.replace(/^\ufeff/,''))));}catch(err){notify('Projekt nicht geöffnet. '+err.message);}
}
$('projectFile').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 if(f.size>4*1024*1024)return notify('Projekt größer als 4 MB.');
 try{openString(await f.text());}catch(err){notify(err.message);}
};
function help(){
 show('CM LautsprecherCAD · Hilfe','<div class="guide">'+
 '<h3>Eine Box planen</h3><ol><li>Unter „Neu“ eine Vorlage wählen. Die Bibliothek sortiert Modelle nach Hersteller. T/S steht für die Daten der Basssimulation, CAD für die Montageabmessungen. Die Quellenfilter unterscheiden Herstellerangaben, Tests, Archive und eigene Einträge. Mit einem Klick auf den Projektnamen umbenennen. „Einsatz“ ändert nur den Nutzungshinweis. Vorlagen ändern auch die Bestückung und Maße.</li><li>„Chassis hinzufügen“ ergänzt die Box. Ein Klick auf eine bestehende Gruppe ersetzt diese gezielt. Plus und Minus ändern die Stückzahl, der Papierkorb entfernt eine ganze Gruppe. „Boxen“ zählt vollständige Gehäuse. Bis zu zwölf Chassis je Box sind möglich. Zusatzchassis werden in der Konstruktion, im Bauplan und beim Export berücksichtigt. Für drei oder vier Wege nutze die Standbox-Vorlagen. Bei passender Bestückung aktiviert die linke Schaltfläche die Kammern und die Mehrwegeweiche. Die mittleren Gruppen sind von tief nach hoch geordnet. Jedes Chassis hat ein eigenes Lötaugenpaar. Die Platine verschaltet die Gruppen. Wähle die Verschaltung je Gruppe. Die erste Zahl nennt parallele Stränge, die zweite Chassis in Reihe. Die Weiche versorgt auch zehn Chassis, verteilt auf zwei bis vier Wege. Das Weichenpaket enthält den Verdrahtungsplan.</li><li>Die Größenautomatik passt Gehäuse und Reflexrohr bei Änderungen der Bestückung an. Für feste Maße ausschalten. Außenmaße und Plattenstärke in mm eintragen. Das Feld „Einbauten“ ist die geschätzte Verdrängung aller Chassis, Streben, Weiche und Anschlüsse in Litern pro Box. Die Verdrängung des Rohres wird berechnet.</li><li>In „Schallwand“ ändern die Pfeile die Reihenfolge der Chassis oder Kammern. Kreise verschieben oder die Mittelpunkte eingeben. „Verteilen“ zentriert alle Öffnungen neu. Bei einer Bestückungsänderung oder einem Wechsel des Gehäusetyps setzt das Programm die Positionen zurück.</li><li>„Kurve merken“ unter „Simulation“ ermöglicht einen Vergleich nach Änderungen. Werte an der Maus ablesen. Der Merker gilt bis zum nächsten Projekt.</li><li>Für einen Zweiwegeentwurf Trennfrequenz und Ordnung wählen. Vor einer Bestellung Schaltung und Baugrößen prüfen. Beide Wege am fertigen Gehäuse messen, Pegel abgleichen und die Polung testen.</li><li>Über „Exportieren“ den Bauplan als PDF oder alle Werkstattunterlagen als ZIP speichern. In CM Nesting die .cmnest-Datei öffnen und Plattenbestand, Fräser und Abstände festlegen.</li></ol>'+
 '<h3>CAD innen</h3>'+note('Mit der Maus drehen und mit dem Mausrad zoomen. Öffne in der Chassisliste „Daten“ und „CAD & 3D“ zum Anzeigen der Quellen oder zum Zuordnen einer eigenen STEP-, STP- oder STL-Datei. Geprüfte Einbaumaße bleiben für alle Baupläne maßgeblich.')+'<h3>Zubehör und Einkauf</h3>'+note('Unter Zubehör eine Fläche wählen und die Teile direkt auf das Holz ziehen. Fang einblenden oder ein Teil gegenüber kopieren. Alt unterdrückt den Fang. Maße und Verdrängung nach dem Originalteil anpassen. Unter Exportieren findest du die Bezugsquellen mit Gesamtmengen für alle Boxen. Händlerseiten öffnen erst nach einem Klick im Browser.')+'<h3>Weitere Bauformen</h3>'+note('Unter Bauformen findest du eigene Entwürfe für Transmissionline, mehrere Hörner, offene Schallwand, Dipole sowie Bandpass. Diese Varianten besitzen einen eigenen Schnittplan, feste Treiberanzahl und ein eigenes Berechnungsmodell. Parameter manuell anpassen und die Erklärung der Kurve beachten. Die Funktion „Mit Hauptchassis“ übernimmt den Haupttreiber in eine neue Vorlage.')+'<h3>Mehrwegesysteme</h3>'+note('Auf der rechten Seite kannst du die lichten Kammerhöhen und den Einbauverlust je Kammer ändern. Die Basskammer erhält die verbleibende Höhe. „Anpassen“ verteilt die Chassis und passt die Außenmaße an. Beim Wechsel der Ordnung wird die Polung zurückgesetzt. Die Automatik liefert Startwerte. Unter Simulation je Weg FRD und ZMA laden, um die Filter mit eigenen Messungen zu prüfen. Das Werkstattpaket enthält die Modellkurve. Messreihen separat exportieren.')+'<h3>Eigene Daten und Projekte</h3>'+note('Strg+S speichert eine .cmls-Datei mit den verwendeten Chassisdaten. Strg+O öffnet ein Projekt. Strg+Z und Strg+Y machen Änderungen rückgängig oder wiederholen sie. Eigene Chassis liegen zusätzlich lokal in der Bibliothek. Über „JSON“ verlustfrei sichern. „CSV“ exportiert die gesamte Bibliothek für Tabellenprogramme und vereinfacht Sonderzeichen. Beim Import sind JSON-Listen oder UTF-8-CSV mit Semikolon und ohne Textqualifizierer möglich.')+
 note('Spalten der CSV · brand, model, role, ohm, fs, qts, vas, sd, xmax, outer, cut, depth, source. Leere Messfelder bleiben leer. Rollen · Bass, Breitband, Mittelton, Hochton oder Subwoofer.')+
 '<h3 style="margin-top:18px">Grenzen der Berechnung</h3>'+note('Thiele/Small-Kleinsignalmodell mit gleicher Anregung aller Tieftöner in einer Kammer. Das Grundmodell der Weiche verwendet konstante Widerstände. Unter „Frequenzweiche“ können vier Messdateien inklusive Phase für eine separate Simulation und CSV-Ausgabe eingelesen werden. Die Messdaten gelten für die Sitzung. Eine Raum- oder Fahrzeugsimulation fehlt. Dämpfung, mechanische Belastung und Dauerleistung separat prüfen.')+'</div>');
}
async function act(a){
 const [op,key]=a.split(':');
 if(op.startsWith('part'))return accessoryAction(op,key);
 if(op.startsWith('supplier'))return supplierAction(op,key);
 if(op.startsWith('cad')&&op!=='cad')return cadAction(op,key);
 if(['inside','accessory','model','front','plans','weiche','pcb','sim'].includes(op))return switchTab(op);
 if(['save','pdf','zip','nest','cad','crossZip','curveCSV'].includes(op))return output(op);
 switch(op){
  case 'close':modal.close();break;
  case 'title':$('title').select();break;
  case 'new':newDialog();break;
  case 'preset':replaceProject(+key===6?tenPreset():+key>=4?multiPreset(+key-1):preset(Box.modes[Number(key)]));break;
  case 'mwEnable':{const q=enableMulti();changed(()=>{p=q;});switchTab('sim');break;}
  case 'mwFit':changed(()=>{delete p.sizing;Chambers.fit(p,Box.baseSolve,r.net>0?r.net:p.target);});break;
  case 'mwOff':changed(()=>{delete p.multi;delete p.sizing;p.pos=null;});break;
  case 'mwSwap':changed(()=>{p.extra.reverse();for(const k of ['heights','losses','gains','offsets']){const a=p.multi[k],i=k==='heights'||k==='losses'?0:1;[a[i],a[i+1]]=[a[i+1],a[i]];}p.multi.freqs=MFilter.suggest(Multi.ordered(p));p.pos=null;});break;
  case 'mwSuggest':changed(()=>{const m=Multi.defaults(p);p.multi.freqs=m.freqs;p.multi.polarities=m.polarities;});notify('Trennfrequenzen und Polung neu berechnet.');break;
  case 'mwPol':changed(()=>{p.multi.polarities[+key]*=-1;});break;
  case 'mwLab':mwImport();break;
  case 'mwClear':measuredSet=null;render();break;
  case 'mwCSV':await saveData(cleanName()+(x.labRows?'-Messung':'-Modell')+'.csv',multiCSV(x.labRows||x.multiRows));break;
  case 'open':$('projectFile').click();break;
  case 'discard':setProject(backup);break;
  case 'saveFirst':if(await saveProject())setProject(backup);break;
  case 'undo':if(historyStack.length){redoStack.push(p);p=historyStack.pop();dirty=true;render();}break;
  case 'redo':if(redoStack.length){historyStack.push(p);p=redoStack.pop();dirty=true;render();}break;
  case 'theme':{const light=document.documentElement.classList.toggle('light');head();try{localStorage.setItem('cmls.theme',light?'light':'dark');}catch{}break;}
  case 'lab':labDialog();break;
  case 'clearLab':clearLab();render();labDialog();break;
  case 'labSolve':Measured.solve(x,lab,p.order===2);labReverse=null;modal.close();render();break;
  case 'reverse':labReverse=key==='1';render();break;
  case 'measCSV':await labExport();break;
  case 'catalog':case 'addChassis':pick(p.form?'lf':null);break;
  case 'shapes':shapeDialog();break;
  case 'shape':case 'reuseShape':replaceProject(shapePreset(key,op==='reuseShape'));break;
  case 'shapeCSV':await saveData(cleanName()+'-Modell.csv',shapeValues());break;
  case 'pickTw':pick(null,false,'Hochton');break;
  case 'swap':pick(key);break;
  case 'backCatalog':pick(slot,true);break;
  case 'resetSearch':pick(slot);break;
  case 'details':dataSheet(Box.groups(p).find(g=>g.key===key).driver,null,key);break;
  case 'remove':manageGroup('remove',key);break;
  case 'inc':case 'dec':manageGroup('count',key,Box.groups(p).find(g=>g.key===key).qty+(op==='inc'?1:-1));break;
  case 'primaryGroup':manageGroup('main',key);break;
  case 'info':dataSheet(all()[+key],+key);break;
  case 'use':useDriver(all()[+key]);break;
  case 'source':{
   if(staged&&stock.some(q=>q.source===staged.source)&&/^https:\/\//.test(staged.source)){
    if(appApi)await appApi.source(staged.source);else window.open(staged.source,'_blank','noopener,noreferrer');
   }break;
  }
  case 'sizeInfo':show('Automatische Gehäusegröße',note('Beim Wechsel der Bestückung prüft die Software den Platz für die Körbe und die Tiefe. Die Stückzahl des Hauptwegs skaliert das Nettovolumen und bei Bassreflex die Rohrfläche. Die Abstimmfrequenz bleibt gleich. Kontrolliere den Rohrdurchmesser und die tatsächliche Verdrängung aller Einbauten.')+note('Die Automatik verwendet die zuletzt manuell eingestellten Außenmaße als Ausgangspunkt. Sie schätzt keine fehlenden Chassismaße. Mit abgeschalteter Automatik bleiben Breite, Höhe, Tiefe und Rohr bei Änderungen der Stückzahl fest. Die Anzahl ganzer Boxen ändert nur den Materialbedarf.')+button('fitBox','target','Jetzt an Bestückung anpassen','primary full btns'));break;
  case 'fitBox':manageGroup('fit');break;
  case 'custom':custom();break;
  case 'copyDriver':custom(staged);break;
  case 'deleteDriver':storeOwn(own.filter((_,i)=>i!==+key));pick();footer();break;
  case 'addDriver':{
   const obj={};for(const k of ['brand','model','source','role',...Object.keys(Box.attributes)])obj[k]=$('custom-'+k).value;
   const d=Box.driver({...obj,kind:'Eigene',publication:'Eigene Eingabe'});Assembly.edit(p,slot?'replace':'add',slot,d);storeOwn([d,...own]);useDriver(d);break;
  }
  case 'exportCSV':await saveData('CM-LautsprecherCAD-Chassis.csv',catalogCSV(all()));break;
  case 'exportDB':await saveData('CM-LautsprecherCAD-Chassis.json',JSON.stringify(all().sort(sortDrivers),null,2));break;
  case 'importDB':$('catalogFile').click();break;
  case 'type':if(p.type!==key)changed(()=>{p.type=key;p.pos=null;delete p.sizing;const a=structuredClone(p);if(p.auto)Assembly.fit(a,p);});break;
  case 'split':tab='model';view.front=false;view.explode=!view.explode;view.zoom=1;render();break;
  case 'dims':view.dims=!view.dims;render();break;
  case 'fit':view={...viewDefault(),front:view.front,explode:view.explode};render();break;
  case 'minus':zoomBy(1/1.15);break;
  case 'plus':zoomBy(1.15);break;
  case 'moveUp':case 'moveDown':moveRow(+key,op==='moveUp'?-1:1);break;
  case 'center':changed(()=>{if(isMW())p.pos=null;else distributeRows(ranked());});break;
  case 'pin':if(r.sim){refSim={sim:r.sim,name:p.type+' · '+num(r.net,1,' l')+(r.br?' · '+p.fb+' Hz':'')};render();}else notify('Keine Kurve zum Vergleichen.');break;
  case 'unpin':refSim=null;render();break;
  case 'target':targetDialog();break;
  case 'ideal':$('targetVol').value=r.ideal.toFixed(2);$('targetVol').oninput();break;
  case 'setDepth':{const v=Number($('targetVol').value);modal.close();changed(()=>{delete p.sizing;p.target=v;p.d=+Box.depthFor(p,v).toFixed(2);});break;}
  case 'tips':tips();break;
  case 'portHelp':show('Reflexrohr',note('Ein gerades Rohr vorn, außen bündig und innen frei. Die Länge umfasst die Frontplatte. Die Rechnung verwendet 343 m/s und eine Endkorrektur von 0,732 × Innendurchmesser. Die freie Länge im Inneren verdrängt inklusive Rohrwand Volumen. Die reale Abstimmung am aufgebauten Gehäuse über den Impedanzverlauf prüfen.'));break;
  case 'export':exportMenu();break;
  case 'help':help();break;
  case 'about':show('CM LautsprecherCAD '+VERSION,topRow('C. Mihalik')+note('Lokale Entwicklungsfassung für den Lautsprecherbau. '+stock.length+' Datensätze, keine vollständige Modellhistorie. Die Gehäuseberechnung verwendet ein Thiele/Small-Kleinsignalmodell.')+'<div class="divider"></div>'+note('Schriftarten DM Sans und DM Mono · SIL Open Font License 1.1')+'<details style="margin-top:12px"><summary>Schriftlizenzen</summary><pre style="white-space:pre-wrap">'+esc(fontInfo)+'</pre></details><details><summary>STEP · Open CASCADE und Lizenzen</summary><pre style="white-space:pre-wrap">'+esc(stepLegal)+'</pre></details>');break;
  case 'updates':{
    if(autoState?.phase==='download')return appApi.updates();
    if(appApi)autoState=await appApi.state();
    show('GitHub-Updates',topRow('Installiert · '+VERSION)+note('Updatekanal · '+esc(repository)+' · stabile Versionen für Windows x64')+
    (appApi?'<label class="row btns"><input type="checkbox" id="automatic" '+(autoState.automatic?'checked':'')+'> Beim Start automatisch prüfen</label><div class="btns">'+button('checkUpdate','rotate','Jetzt prüfen','primary full')+'</div>':note('Die Updatefunktion steht im installierten Windows-Programm bereit.'))+note('Installation nur nach Bestätigung. Solange kein öffentliches Release vorliegt, kann kein Update geladen werden.'));break;
  }
  case 'checkUpdate':modal.close();await appApi.updates();break;
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-do]');if(!b||b.disabled)return;
 act(b.dataset.do).catch(err=>notify(err.message));
});
document.addEventListener('change',e=>{
 const el=e.target,k=el.dataset.key;
 if(el.id==='autoSize'){
  if(el.checked)manageGroup('fit');else changed(()=>{p.auto=false;delete p.sizing;});
  return;
 }
 if(el.id==='automatic'){appApi.auto(el.checked).catch(err=>notify(err.message));return;}
 if(el.id==='title'){changed(()=>p.title=el.value.trim().slice(0,70)||'Lautsprecher');return;}
 if(el.dataset.pos){
  const [i,axis]=el.dataset.pos.split('-'),v=Number(el.value);
  if(!el.value||!Number.isFinite(v)||v<0||v>10000){el.value=r.entries[i][axis];notify('Position zwischen 0 und 10.000 mm eingeben.');return;}
  changed(()=>{if(!p.pos)p.pos=r.entries.map(({x,y})=>({x,y}));p.pos[i][axis]=+v.toFixed(3);});return;
 }
 if(el.dataset.groupwire){
  const key=el.dataset.groupwire;
  changed(()=>{if(key==='ht')p.tweetWire=el.value;else p.extra[+key.slice(1)].wire=el.value;});return;
 }
 if(!k)return;
 let v=el.value;
 if(Box.bounds[k]){
  const [a,b]=Box.bounds[k];v=Number(v);
  if(!el.value||!Number.isFinite(v)||v<a||v>b||(['order','count','boxes'].includes(k)&&!Number.isInteger(v))){
    el.value=p[k];notify('Zulässiger Bereich '+a+' bis '+b+(['count','boxes'].includes(k)?' in ganzen Zahlen.':'.'));return;
  }
 }
 if(k==='count'){try{manageGroup('count','lf',v);}catch(e){el.value=p.count;notify(e.message);}return;}
 changed(()=>{p[k]=v;if(k==='order'&&isMW())p.multi.polarities=Multi.defaults(p).polarities;if(['w','h','d','t','loss','fb','port','wall'].includes(k))delete p.sizing;});
});
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.target.blur();return;}
 if(modal.open)return;
 const key=e.key.toLowerCase(),edit=['INPUT','SELECT'].includes(e.target.tagName);
 const a=e.key==='F1'?'help':e.ctrlKey||e.metaKey?({s:'save',o:'open',z:edit?null:'undo',y:edit?null:'redo',p:'pdf'})[key]:null;
 if(a){e.preventDefault();if(edit)e.target.blur();act(a).catch(err=>notify(err.message));}
});
modal.addEventListener('close',()=>{if(tab==='weiche')render();});
window.addEventListener('beforeunload',event=>{
 if(dirty||drag||partDrag||cadDrag||document.activeElement?.matches('[data-key],#title,[data-pos],[data-partkey],[data-mw]')){event.preventDefault();event.returnValue=true;}
});
window.cmReadyForUpdate=freeze=>{
 if(dirty||drag||partDrag||cadDrag||modal.open||printing||document.activeElement?.matches('[data-key],#title,[data-pos],[data-partkey],[data-mw]'))return false;
 if(freeze)document.body.inert=true;return true;
};
if(appApi){
 appApi.onOpen(openString);appApi.onState(v=>{autoState=v;head();});
}
document.querySelectorAll('i[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i));
render();
