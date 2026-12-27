/* A4-Werkstattmappe für den Druckdialog und das eigenständige HTML. */
globalThis.baseReport=function baseReport(p,r,x){
 'use strict';
 if(p.form)return shapeReport();
 const css=`<style>
@page{size:A4 portrait;margin:0}
.lsc-sheet,.lsc-sheet *{box-sizing:border-box}
.lsc-sheet{--ink:#172e40;--sea:#006b68;--edge:#bfced4;display:block;position:relative;width:210mm;height:296mm;margin:0 auto;padding:12mm 15mm 16mm;background:#fff;color:var(--ink);font:10pt/1.38 Arial,"Segoe UI",sans-serif;font-variant-numeric:tabular-nums;color-scheme:light;break-inside:avoid;break-after:page;print-color-adjust:exact;-webkit-print-color-adjust:exact;text-align:left}
.lsc-sheet:last-child{break-after:auto}
.lsc-sheet .r-meta,.lsc-sheet .r-foot{display:flex;align-items:center;justify-content:space-between;font-size:8.5pt;font-weight:bold;gap:4mm}
.lsc-sheet .r-meta{border-top:1mm solid var(--ink);padding-top:2.4mm}
.lsc-sheet .r-brand{display:flex;align-items:center;gap:2mm}
.lsc-sheet .r-brand svg{width:6.5mm;height:6.5mm}
.lsc-sheet .r-foot{position:absolute;bottom:9mm;left:15mm;right:15mm;border-top:.25mm solid var(--edge);padding-top:2.4mm;color:#46606d;font-size:8pt}
.lsc-sheet .r-trim{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.lsc-sheet .r-tag{color:var(--sea);letter-spacing:.33mm;text-transform:uppercase;font-weight:bold;font-size:8pt;white-space:nowrap}
.lsc-sheet h1,.lsc-sheet h2,.lsc-sheet h3,.lsc-sheet p{color:var(--ink);margin:0;padding:0;line-height:inherit;overflow-wrap:anywhere}
.lsc-sheet h1{font-size:21pt;line-height:1.13;letter-spacing:-.24mm;margin:5mm 0 2mm}
.lsc-sheet h2{font-size:12pt;font-weight:700;line-height:1.2;margin:5.5mm 0 2.4mm}
.lsc-sheet h3{font-size:10pt;margin:0 0 .7mm}
.lsc-sheet .r-sub{font-size:9.5pt;color:#405d6b;margin:1.5mm 0 4mm}
.lsc-sheet .r-small{font-size:8.5pt;color:#425969;margin:2.5mm 0 0}
.lsc-sheet a{color:var(--sea);text-decoration:underline;text-underline-offset:.4mm}
.lsc-sheet .r-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-block:.28mm solid var(--edge);background:#f3f7f8;margin:4mm 0}
.lsc-sheet .r-stats>div{padding:3mm 3.5mm;color:#465c69;font-size:8.5pt}
.lsc-sheet .r-stats>div+div{border-left:.25mm solid var(--edge)}
.lsc-sheet .r-stats b{display:block;color:var(--ink);font-size:13pt;line-height:1.3;margin-top:.7mm}
.lsc-sheet .r-stats>div:first-child b{color:var(--sea)}
.lsc-sheet .r-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7mm}
.lsc-sheet .r-art{display:block;width:100%;margin:1mm 0 0}
.lsc-sheet .r-art>svg{display:block;width:100%;height:100%;max-width:none;max-height:none;pointer-events:none}
.lsc-sheet table{display:table;width:100%;border:0;border-collapse:collapse;table-layout:auto;font:9.4pt/1.22 Arial,sans-serif;color:var(--ink);margin:0;background:#fff}
.lsc-sheet th,.lsc-sheet td{padding:2mm 2.2mm;border:0;border-bottom:.22mm solid #d5dfe3;text-align:right;font-size:inherit;color:var(--ink);white-space:normal;vertical-align:middle;background:transparent}
.lsc-sheet tr:nth-child(even) td{background:#f4f7f8}
.lsc-sheet th{font-weight:bold;font-size:8.5pt;background:#e1ebee;color:#264957}
.lsc-sheet th:first-child,.lsc-sheet td:first-child{text-align:left;font-weight:bold}
.lsc-sheet .r-left td:last-child,.lsc-sheet .r-left th:last-child{text-align:left}
.lsc-sheet .r-tight th,.lsc-sheet .r-tight td{padding:1.4mm 2mm;font-size:9pt}
.lsc-sheet .r-tip{border-left:1mm solid #d0963e;background:#fcf7ed;padding:3mm 4mm;margin:4mm 0 0;font-size:9.5pt;color:#493718;overflow-wrap:anywhere}
.lsc-sheet .r-step{display:grid;grid-template-columns:9mm 1fr;gap:2mm;border-top:.22mm solid var(--edge);padding:3mm 0}
.lsc-sheet .r-step>b{color:var(--sea);font-size:12pt}
.lsc-sheet .r-key{display:flex;gap:6mm;flex-wrap:wrap;font-size:9pt;margin:1.5mm 0 3mm}
.lsc-sheet .r-key b{color:var(--sea)}
.lsc-sheet .r-key span{color:#295da7}
.lsc-sheet .r-url{font-size:8.2pt;overflow-wrap:anywhere;margin-top:1.5mm;color:#3b5c69}
@media screen{.lsc-sheet{box-shadow:0 2px 18px #0002;margin:5mm auto}}
</style>`;
 const mw=!!p.multi,extra=!!p.extra?.length,b=p.bass,t=extra?null:p.tweet,n=p.count,N=p.boxes,sim=r.sim;
 const val=(v,unit='',digits=2)=>Number.isFinite(v)?fmt(v,digits)+(unit?' '+unit:''):'k. A.';
 const dims=(...a)=>a.map(v=>fmt(v,3)).join(' × ')+' mm';
 const art=(svg,height)=>`<div class="r-art" style="height:${height}mm">${svg}</div>`;
 const stats=rows=>'<div class="r-stats">'+rows.map(([k,v])=>'<div>'+esc(k)+'<b>'+esc(v)+'</b></div>').join('')+'</div>';
 const table=(headers,rows,cls='')=>`<table class="${cls}"><thead><tr>${headers.map(c=>'<th>'+esc(c)+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')}</tbody></table>`;
 const tip=s=>'<div class="r-tip">'+esc(s)+'</div>';
 const sub=s=>'<p class="r-sub">'+esc(s)+'</p>';
 const fine=s=>'<p class="r-small">'+esc(s)+'</p>';
 const driverName=a=>a.brand+' '+a.model;
 const pageList=[];
 const add=(category,title,content)=>pageList.push({category,title,content});
 const drawing=(front,W,H,uid)=>{
   const m=enclosure(p,r,{front,zoom:1,angle:31,pitch:16,explode:false,plain:true,dims:true},W,H,'rpt'+uid);
   if(!front)return m.svg;
   // Kurze Indexmarken lassen die Schnittkante sichtbar, auch bei engen Gruppen.
   return m.svg.replace(/>(\d+) · [^<]+<\/text>/g,'>$1</text>');
 };
 const dimTitle=dims(p.w,p.h,p.d);
 const perBox=N===1?'1 Box':N+' Boxen';
 const view=p.title.trim()||'Lautsprecher';
 const area=r.surface;
 const channel=r.br?Ports.geometry(p):null;
 const bore=r.entries.map((e,i)=>{
   const duct=e.kind==='br'&&e.shape;
   const size=d=>duct?fmt(e.w,3)+' × '+fmt(e.h,3):'Ø '+fmt(d,3);
   return [i+1,duct?'Kanal':e.kind==='br'?'Reflexrohr':e.kind==='tw'?'Hochton':e.kind==='extra'?'Zusatz':b.role,fmt(e.x,3),fmt(e.y,3),e.mount?fitLabel(e.mount):size(e.d),e.mount?fmt(e.mount.outerW,3)+' × '+fmt(e.mount.outerH,3):size(e.outer),fmt(e.depth,3)];
 });
 const source=a=>{
   let text=String(a.source||'').trim();
   if(!text)return 'Keine Quellenangabe. Vor dem Bau am Original prüfen.';
   try{
     const u=new URL(text);
     if(u.protocol==='https:'||u.protocol==='http:'){
       return '<a rel="noopener noreferrer" target="_blank" href="'+esc(u.href)+'">'+esc(text.length>154?u.hostname+' · vollständigen Datensatz öffnen':text)+'</a>';
     }
   }catch{}
   return esc(text.length>154?text.slice(0,150)+' …':text);
 };
 const modelNote=r.errors.length?'Maße gesperrt. '+r.errors.join(' '):'Vor dem Zuschnitt am Original messen. Die Zeichnungen dienen der Orientierung. Maßgeblich sind die Tabellen und die CAD-Konturen.';
 add('Übersicht','Gehäuse und Zuschnitt',
   sub(view+' · '+p.mode+' · '+p.type+' · '+perBox)+
   stats([[mw?'Bass netto je Box':'Nettovolumen je Box',val(r.net,'l')],['Plattenstärke',val(p.t,'mm',3)],['Fläche gesamt, brutto',val(area,'m²',3)]])+
   art(drawing(false,565,365,'A'),p.accessories?.length?61:mw?79:91)+
   '<h2>Platten für '+esc(perBox)+'</h2>'+
   table(['Bauteil','Breite mm','Höhe mm','Je Box','Gesamt'],r.panels.map(q=>[q.name,fmt(q.w,3),fmt(q.h,3),q.qty,q.qty*N]))+
   fine(p.material+' · '+dimTitle+' außen (B × H × T). Die Fläche enthält alle Platten je Box vor dem Ausschneiden, ohne Sägefuge oder Verschnitt.')+
   '<h2>Zuschnitt vorbereiten</h2><p>Öffne Projekt.cmnest in CM Nesting und stelle Plattenformat, Drehung und Werkzeugabstand ein. Kontrolliere die '+N*r.panels.reduce((s,q)=>s+q.qty,0)+' Teile. Markiere Innenflächen und Oberkanten, bevor du die Öffnungen herstellst.</p>'+tip(modelNote));
 // Maßskizze im Horizontalschnitt. Die zwei Seiten stehen zwischen den Stirnplatten.
 function plan(){
   const w=p.w,d=p.d,s=p.t,k=Math.min(232/w,242/d),W=k*w,D=k*d,T=k*s,X=(346-W)/2+7,Y=(328-D)/2-5;
   const box=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="#26485c" stroke-width="1.25"/>`;
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 346 348" fill="#26485c" font-family="Arial, sans-serif" font-size="12" text-anchor="middle">
   <g transform="translate(${X} ${Y})">${box(0,0,W,T,'#a4bbc8')}${box(0,D-T,W,T,'#edc28b')}${box(0,T,T,D-2*T,'#daE5eb')}${box(W-T,T,T,D-2*T,'#daE5eb')}
   <path d="M0 -7V-27 M${W} -7V-27 M0 -22H${W} M-4 -18l8 -8 M${W-4} -18l8 -8 M-7 0H-30 M-7 ${D}H-30 M-24 0V${D} M-28 4l8 -8 M-28 ${D+4}l8 -8" fill="none" stroke="#69808d"/>
   <text x="${W/2}" y="-28">${fmt(w,3)} mm</text>
   <text transform="translate(-31 ${D/2}) rotate(-90)">${fmt(d,3)} mm</text>
   <text x="${W/2}" y="${D+21}" fill="#845423" font-weight="bold">Front</text>
   </g></svg>`;
 }
 const long=bore.length>6;
 const edge=r.panels[0].machining?.length?Math.min(...r.panels[0].machining.map(c=>{
  const [x0,x1,y0,y1]=Machining.profile(c).b;
  return Math.min(x0,p.w-x1,y0,p.h-y1)-p.t;
 })):Math.min(...r.entries.map(e=>Math.min(Math.min(e.x,p.w-e.x)-(e.w??e.d)/2,Math.min(e.y,p.h-e.y)-(e.h??e.d)/2)-p.t));
 const free=Math.min(...r.entries.map(e=>p.d-p.t-e.depth));
 const opt=r.tips.filter(q=>!q.startsWith('Bauteile erst')).slice(0,2).join(' ');
 const simpleSources=!extra&&[b,t].filter(Boolean).every(a=>driverName(a).length<74&&String(a.source||'').length<=145);
 add('Werkstatt','Schallwand und Plattenstöße',
   sub('Alle Maße in mm ab der linken oberen Ecke der Front. X nach rechts, Y nach unten. Angegeben ist der Einbaumittelpunkt.')+
   '<div class="r-pair"><div><h3>Frontansicht</h3>'+art(drawing(true,346,348,'B'),bore.length>10?54:long?74:87)+'</div><div><h3>Draufsicht ohne Deckel</h3>'+art(plan(),bore.length>10?54:long?74:87)+'</div></div>'+
   fine(r.panels[0].machining?.length?'Die gestrichelte Linie zeigt den Innenraum. Öffnungsmaße, Konturen und Bohrungen stehen im Fräs- und Bohrplan.':'Grün markiert den Durchbruch, Grau den Außenrand. Die gestrichelte Linie zeigt den Innenraum. Die Draufsicht zeigt die Plattenstöße ohne Ausschnitte.')+
   '<h2>Öffnungen je Box</h2>'+
   table(['Nr.','Einbau','X','Y','Schnitt','Außen','Tiefe¹'],bore,'r-tight')+
   fine('¹ Einbautiefe laut Eingabe. Kanallänge ab Vorderfläche inklusive Front. Die Schallwand ist '+fmt(p.t,3)+' mm stark.')+
   (r.br&&Ports.custom(p)?tip('Kanal innen · '+channel.label+' · '+fmt(channel.area/100,2)+' cm² · Wand '+fmt(p.wall,2)+' mm. Ausschnitt '+channel.holeLabel+'. Länge ca. '+fmt(r.L,2)+' mm. Rest zur Rückwand '+fmt(p.d-p.t-r.L,2)+' mm. Abstimmung durch Messung prüfen.'):r.br?tip('Reflexrohr je Box mit '+fmt(p.port)+' mm Innen-Ø, '+fmt(p.wall)+' mm Wand und '+fmt(r.L)+' mm Länge. Abstand am inneren Ende bis zur Rückwand '+fmt(p.d-p.t-r.L)+' mm. Flansch und Einpassung am tatsächlichen Rohr prüfen.'):tip('Für das geschlossene Gehäuse die Einbauteile umlaufend abdichten. Ein Anschlussterminal mit passendem Ausschnitt an der Rückwand gesondert einplanen.'))+
   (long?'':stats([['Frontdiagonale',val(Math.hypot(p.w,p.h),'mm')],['Kleinster Steg innen',val(edge,'mm')],['Resttiefe min.',val(free,'mm')]])+
     fine('Miss die Diagonalen der Front zur Winkelkontrolle. Der innere Steg reicht von der Schnittkante bis zur nächsten angrenzenden Platte. Die Resttiefe ist der freie Abstand zur Rückwand ohne Kabel.')));
 const sourceRows=[b,...(t?[t]:[])];
 const details=sourceRows.map((a,i)=>'<p class="r-url"><b>'+esc((i?N*(p.tweetCount||1):n*N)+' × '+driverName(a)+(a.kind?' · '+a.kind:''))+'</b><br>'+source(a)+'</p>').join('');
 const curves=sim?[{fn:sim.db,color:'#006b68'},...(r.sealed?[{fn:r.sealed.db,color:'#295da7',dash:true}]:[])]:[];
 const hub=b.sd&&b.xmax?('Theoretisches Verschiebevolumen je Box '+val(n*b.sd*b.xmax/10,'cm³')+' bei '+val(b.xmax,'mm')+' einseitigem Xmax. '):'Sd oder Xmax fehlt. Das Verschiebevolumen bleibt offen. ';
 add('Akustik','Bassverlauf und Chassisdaten',
   sub('Kleinsignalmodell einer Box · relativer Pegel in dB über der Frequenz in Hz')+
   (sim?art(chart(curves,{print:true,W:670,H:226,id:'rptLF'}),60)+'<div class="r-key"><b>'+esc(p.type)+'</b>'+(r.sealed?'<span>Blau gestrichelt · geschlossen bei gleichen Außenmaßen</span>':'')+'<div>Fein gestrichelt · −3 dB</div></div>':tip('Für die Berechnung fehlen Fs, Qts oder Vas. Prüfe Chassisdaten und Nettovolumen.'))+
   stats([['Grenzfrequenz f₃',val(sim?.f3,'Hz')],[r.br?'Abstimmung Fb':'Resonanz Fc',val(r.br?p.fb:sim?.fc,'Hz')],[r.br?'Verlustgüte Ql':'Systemgüte Qtc',val(r.br?p.ql:sim?.qc,'',3)]])+
   '<p>'+(mw?'Basskammer innen ':'Innenmaße ')+dims(r.iw,mw?r.chambers[0].height:r.ih,r.id)+'. Aus '+val(r.gross,'l')+' Bruttovolumen abzüglich '+val(p.loss,'l')+' für Einbauten'+(r.br?' und '+val(r.pv,'l')+' für den Kanal':'')+' ergeben sich '+val(r.net,'l')+' netto.</p>'+
   '<h2>'+(extra?'Hauptweg für ':'Chassis für ')+esc(perBox)+'</h2>'+
   table(['Typ','Stück','Ω','Fs Hz','Qts','Vas l','Sd cm²','Xmax mm'],sourceRows.map((a,i)=>[a.role,i?N*(p.tweetCount||1):n*N,val(a.ohm),val(a.fs),val(a.qts,'',4),val(a.vas,'',3),val(a.sd),val(a.xmax)]),'r-tight')+
   details+fine('k. A. bezeichnet einen fehlenden Wert. Maße und Revision mit dem Datenblatt der vorliegenden Variante abgleichen.')+
   tip(hub+'Die Kurve zeigt weder den Membranhub bei Betriebsleistung noch den maximalen Schalldruck. Raum, Schallwand und Weiche sind darin nicht enthalten.'+(r.br?' Unterhalb von Fb die Auslenkung besonders prüfen.':''))+
   (simpleSources&&opt?'<h2>Am Entwurf prüfen</h2><p>'+esc(opt)+'</p>':simpleSources&&sim?
     '<h2>Einzelwerte im Modell</h2>'+table(['Frequenz',...['20 Hz','31,5 Hz','50 Hz','80 Hz','125 Hz']],[
       ['Pegel in dB',...[20,31.5,50,80,125].map(f=>val(sim.db(f)))],
       ['Gruppenlaufzeit in ms',...[20,31.5,50,80,125].map(f=>val(sim.delay(f)))]
     ],'r-tight'):''));
 const wg=Box.groups(p).some(g=>g.driver.brand==='Purifi'&&g.driver.model==='PTT1.3T04-HAG-01');
 const ways=x?Wiring.ways(p):[],ports=ways.map((g,i)=>Wiring.range(i,g.qty));
 const wire=t?'Jedes Chassis mit eigenem Adernpaar an die Platine löten. Pin 1 an Plus, Pin 2 an Minus. Keine Brücken setzen.':
   p.wire.includes('×')?'Schalte '+p.wire.split(' × ')[0]+' Stränge parallel, mit je '+p.wire.split(' × ')[1]+' Chassis in Reihe.':
   n===1?'Verbinde Plus mit Plus und Minus mit Minus am Tieftonchassis.':
   p.wire==='Reihe'?'Verbinde Ausgang + mit + am ersten Chassis. Führe jeweils − zum + des nächsten Chassis und das letzte − zum Ausgang −.':
   'Verbinde alle Pluspole gemeinsam mit Ausgang + und alle Minuspole gemeinsam mit Ausgang −.';
 const items=[
   ['Maße und Bauteile prüfen', wg?'PURIFI WG104 · Zeichnung separat prüfen. Ø 81 mm Durchbruch, Ø 93 mm Stufe und bündige Frontmontage. Die Stufe vor dem Fräsen gesondert prüfen.':'Miss die Plattenstärke nach. Teste jeden Ausschnitt in Restmaterial. Prüfe Bohrbilder, Kabeldurchführungen und Korbversenkungen an den Originalteilen. Ergänze fehlende Bohrungen vor der Montage.'],
   ['Gehäuse trocken zusammensetzen','Stelle die Seiten über die volle Höhe. Setze Boden und Deckel dazwischen. Die Front und die Rückwand überdecken alle Stirnkanten. Prüfe die Diagonalen und den Freiraum hinter den Chassis.'],
   ['Korpus verleimen','Verleime Seiten, Boden und Deckel rechtwinklig auf der Rückwand. Dichte die inneren Fugen ab. Ziehe das Volumen zusätzlicher Streben und Einbauten vor der endgültigen Abstimmung vom Innenraum ab.'],
   ['Einbauten und Dämpfung','Gewählt ist „'+p.fill+'“. '+r.damping+(t?' Befestige die Weiche isoliert und vibrationsfest mit Abstand zum Magneten.':'')],
   ['Tieftonzweig an '+(t?ports[0]:'den Verstärkerausgang')+' anschließen',wire+' '+n+' Chassis mit je '+fmt(b.ohm)+' Ω ergeben nominal '+fmt(r.low,3)+' Ω.'],
   [t?'Hochtonzweig an '+ports[1]+' und Verstärker an J1':'Anschluss prüfen',t?'Jeden Hochtöner einzeln anschließen. '+(p.order===2?'Pin 1 an Minus, Pin 2 an Plus.':'Pin 1 an Plus, Pin 2 an Minus.')+' J1.1 an Verstärker-Plus, J1.2 an Minus. Beide Polungen der Hochtöner messen.':'Sichere die Leitung gegen Zug. Halte Kabel von der Membran und den Belüftungsöffnungen fern. Kontrolliere die Polung am Anschlussfeld.'],
   ['Front schließen und messen','Prüfe die Anschlüsse auf Kurzschluss. Verleime die Front, lasse den Leim aushärten und montiere die Chassis mit Dichtband. Miss die Impedanz und beginne den Hörtest bei kleinem Pegel.']
 ];
 if(extra){
   items[4]=['Schallkammern aufteilen','Nur die Hauptgruppe wurde im Bassmodell berechnet. Trenne Zusatzwege akustisch und ziehe das jeweilige Kammervolumen bei den Einbauten ab. Die Trennwände sind separat zu konstruieren.'];
   items[5]=['Wege getrennt auslegen','Zusätzliche Wege brauchen eine eigene Planung der Filter und Anschlüsse. Treiber erst nach Prüfung der Impedanz und der zulässigen Frequenzbereiche anschließen.'];
 }
 if(mw){
   items[1]=['Trocken aufbauen','Setze Seiten, Boden und Deckel auf die Rückwand. Probeweise alle Trennböden dazwischen stellen. Die Tabelle auf der Kammerseite nennt die Höhen ab Gehäuseoberkante.'];
   items[2]=['Korpus und Kammern verleimen','Alle Trennböden umlaufend luftdicht mit Seiten, Rückwand und später der Front verleimen. Verkabelung durch abgedichtete Bohrungen führen.'];
   items[4]=['Weiche montieren','Platinen- und Bauteilgrößen im Gehäuse prüfen. Die Weiche vibrationsfest anbringen, Spulenachsen unterschiedlich ausrichten. Verdrängung in der jeweiligen Kammer berücksichtigen.'];
   items[5]=['Wege anschließen','Verstärker an J1 anschließen. Jedes Chassis mit zwei eigenen Adern an sein Lötpaar führen. Die Platine verschaltet die Chassis. Keine Brücken setzen. Polung laut Anschlussplan prüfen.'];
 }
 add('Montage','Aufbau und Verdrahtung',
   sub('Je Box · '+(n>1?p.wire+' · ':'')+(mw?x.labels.length+' Wege':extra?'Zusatzwege separat planen':t?'passive Zweiwegeweiche':'direkter Anschluss')+' · '+val(r.low,'Ω')+' nominal im Tieftonzweig')+
   items.map(([name,txt],i)=>'<div class="r-step"><b>0'+(i+1)+'</b><div><h3>'+esc(name)+'</h3><p>'+esc(txt)+'</p></div></div>').join('')+
   tip('Nur am abgeschalteten Verstärker verdrahten. Vergleiche die gemessene Mindestimpedanz mit den zulässigen Lasten des Verstärkers. Die Nennimpedanz ist dafür nur ein Anhaltspunkt.')+
   '<h2>Messprotokoll nach dem Aufbau</h2>'+
   table(['Box','Messdatum','Impedanzminimum Ω','bei Hz',r.br?'Abstimmung Fb in Hz':'Resonanz Fc in Hz'],Array.from({length:Math.min(N,2)},(_,i)=>[i+1,'','','','']))+
   fine('Trage die Messwerte für jede fertige Box ein. Verwende für Vergleichsmessungen dieselbe Aufstellung und denselben Messabstand.'));
 if(extra){
   const order=Box.groups(p);order.push(order.shift());
   let start=1;
   const rows=order.map(({driver:a,qty,key})=>{
     const range=qty===1?String(start):start+' bis '+(start+qty-1);
     start+=qty;
     return '<h2 style="overflow-wrap:anywhere">'+esc('Nr. '+range+' · '+driverName(a))+'</h2>'+
       '<p>'+esc((key==='lf'?'Hauptweg · ':'')+a.role+' · '+qty+' je Box · '+(qty*N)+' gesamt · '+val(a.ohm,'Ω')+' je Chassis')+'</p>'+
       '<p class="r-url">'+esc([a.kind,a.publication].filter(Boolean).join(' · ').slice(0,85))+'<br>'+source(a)+'</p>';
   });
   for(let i=0;i<rows.length;i+=4)add('Bestückung','Einbauplätze und Stückzahlen',
     sub('Nummern wie auf der Schallwand. Die Mengen gelten für '+perBox+'.')+
     rows.slice(i,i+4).join('')+tip(mw?'Die Basskurve beschreibt die untere Kammer. Die Mehrwegesimulation zeigt alle Filter und die akustische Summe.':'Die Basskurve beschreibt nur den Hauptweg. Keine gemeinsame Weiche oder Verdrahtung für Zusatzwege berechnet.'));
 }
 const partsTable=rows=>table(['Pos.','Wert','Gesamt','Funktion und Anschluss'],rows.map(a=>[a.ref,a.value,N,a.description]),'r-tight r-left');
 function addParts(){
   // Keep all individual output references together on one sheet.
   const split=x.parts.length>14;
   const sections=split?[
     ['Spulen und Kondensatoren',x.parts.filter(v=>v.ref[0]!=='J')],
     ['Anschlüsse auf der Platine',x.parts.filter(v=>v.ref[0]==='J')]
   ]:[['Bauteile und Anschlüsse',x.parts]];
   for(const [title,rows] of sections){
     const connectors=rows.some(v=>v.ref[0]==='J');
     add('Frequenzweiche',title,
       sub('Gesamtmengen für '+perBox+' · jede Position einmal je Platine')+
       partsTable(rows)+
       (connectors?fine('J1 ist der Eingang. Für jedes Chassis gibt es zwei Lötaugen. Die Angaben zu Pin 1 und 2 beziehen sich auf die Pole am jeweiligen Chassis.'+(x.outputs?' Die D-Nummern entsprechen dem Verdrahtungsplan.':'')):
         fine('Spulen und bipolare Kondensatoren haben keine Polung. Das Raster ist der Abstand der Anschlussbohrungen. Abmessungen, Einbauhöhe und Achsrichtung der Spulen vor der Fertigung prüfen.'))+
       (split&&connectors?tip('Keine zusätzlichen Brücken setzen. Bei einer Reihenschaltung darf Pin 2 eines Chassis nicht pauschal mit Verstärker-Minus verbunden werden.'):
         tip('Sollwerte mit den lieferbaren Bauteilen abgleichen. Verlustwiderstände und Belastbarkeit separat prüfen.')));
   }
 }
 if(mw&&x){
   const m=p.multi,labels=x.labels;
   add('Gehäuse','Kammern und Trennböden',
    sub('Seitenschnitt · Höhen in mm ab Gehäuseoberkante · Volumen je Kammer in Litern')+
    art(multiCut(p,r,true),90)+table(['Weg','Ab oben','Innenhöhe','Brutto l','Einbauten l','Netto l'],r.chambers.map((c,i)=>[labels[i],fmt(c.y,2),fmt(c.height,2),fmt(c.gross,2),fmt(c.loss,2),fmt(c.net,2)]),'r-tight')+
    fine('Bei Bassreflex wird zusätzlich die Verdrängung des Kanals abgezogen. Alle Kammern zusammen ergeben '+fmt(r.totalNet,2)+' l netto.')+
    '<h2>Trennböden von oben nach unten</h2>'+table(['Nr.','Breite mm','Tiefe mm','Oberkante mm','Unterkante mm'],r.partitions.map((c,i)=>[i+1,fmt(r.iw,2),fmt(r.id,2),fmt(c.y,2),fmt(c.y+p.t,2)]),'r-tight')+
    tip('Jeden Trennboden vor dem Verleimen einpassen. Durchführungen luftdicht verschließen. Einbauten und Versteifungen der jeweiligen Kammer zuordnen.'));
   add('Akustik','Mehrwegesimulation',
    sub('Relative Modellpegel mit idealem Hochtöner und ohmschen Nennlasten · '+m.freqs.map(f=>fmt(f,1)).join(' / ')+' Hz')+
    (x.multiRows?art(mwPlot(x.multiRows,labels,true),77)+fine('Blau Bass · Grün '+labels[1]+' · Violett '+labels[2]+(labels.length===4?' · Rosa Hochton':'')+' · Ocker Summe. Die unterbrochenen Linien zeigen die Trennfrequenzen.'):'')+
    table(['Weg','Last Ω','Pegel dB','Versatz mm','Polung'],labels.map((v,i)=>[v,fmt(x.ohms[i],2),fmt(m.gains[i],1),fmt(m.offsets[i],1),m.polarities[i]<0?'invertiert':'normal']),'r-tight')+
    '<h2>Last und Modellgrenzen</h2>'+fine('Minimum der elektrischen Nennlast im Rechenraster '+val(x.minimum.ohm,'Ω')+' bei '+val(x.minimum.hz,'Hz')+'. Im Bericht erscheinen Modellkurven. Messungen mit FRD und ZMA in der Anwendung getrennt als CSV speichern.')+
    tip('Die Summe verwendet die Phasen der Kammern und der Weiche. Sie setzt denselben Referenzpegel je Gruppe vor der Pegelkorrektur voraus. Schalldruck und Abstrahlung am Prototyp messen.')+
    fine(x.warnings.join(' ')));
   add('Frequenzweiche','Filter und Anschlussplan',
    sub('Butterworth '+p.order+'. Ordnung je Flanke · J1 vom Verstärker · ein Kanal je Box')+
    art(x.schematic,114)+table(['Lötpaare','Weg','Anzahl','Schaltung','Pin 1','Pin 2'],r.chambers.map((c,i)=>[ports[i],labels[i],c.qty,c.qty===1?'einzeln':ways[i].wire,m.polarities[i]<0?'−':'+',m.polarities[i]<0?'+':'−']),'r-tight')+
    fine('Die Polung gilt für jedes einzelne Chassis des Wegs. J1.1 an Verstärker-Plus und J1.2 an Minus anschließen. Bei gemischter Schaltung steht die Anzahl paralleler Stränge vor der Anzahl der Chassis in Reihe.')+tip(x.notes[0]));
   add('Frequenzweiche','Platine und Bestückung',
    sub('Prototyp · '+x.dim.join(' × ')+' mm · eine Platine je Box · '+N+' insgesamt')+
    art(x.board,163)+tip(x.notes[2])+fine('Gerber und Bohrdaten im CAM-Viewer kontrollieren. Für den Einbau auch Anschlussleitungen und Montageabstände berücksichtigen.'));
   addParts();
 }
 if(t&&x){
   const filters=[0,1].map(i=>({fn:f=>x.response(f)[i],color:i?'#295da7':'#006b68',dash:!!i}));
   add('Frequenzweiche','Schaltplan und Filterverlauf',
     sub('Passives Filter '+p.order+'. Ordnung · '+val(p.freq,'Hz')+' · '+val(r.low,'Ω')+' Tiefton · '+val(Wiring.ways(p).at(-1).ohm,'Ω')+' Hochton')+
     art(x.schematic,86)+
     '<h2>Elektrischer Pegel je Zweig</h2>'+
     art(chart(filters,{print:true,wide:true,W:670,H:203,id:'rptXO'}),55)+
     '<div class="r-key"><b>Tiefpass</b><span>Hochpass · gestrichelt</span><div>dB über Hz · ohmsche Lasten</div></div>'+
     '<p>'+esc(x.notes[1])+'</p>'+
     fine('Kleinster berechneter Impedanzbetrag im Modell von 20 Hz bis 20 kHz bei 601 Stützstellen ungefähr '+val(x.minimum.ohm,'Ω',3)+'. Die tatsächliche Last hängt vom Frequenzgang der Chassisimpedanz ab.')+
     tip(x.notes[0])+
     fine('Der Kurvenverlauf zeigt die beiden elektrischen Filter getrennt. Prüfe am aufgebauten Lautsprecher die akustische Summe auf Achse und seitlich. Teste die Weiche vor der Platinenbestellung mit einem provisorischen Aufbau.'));
   const separate=x.parts.length>7;
   add('Frequenzweiche',separate?'Platinenentwurf und Bestückung':'Platinenentwurf und Stückliste',
     sub('Prototyp · '+x.dim.join(' × ')+' mm · '+N+' Platine'+(N>1?'n':'')+' insgesamt · Bestückungsansicht, keine Bohrschablone')+
     art(x.board,separate?156:104)+
     (separate?fine('J1 vom Verstärker · '+ports[0]+' Tiefton · '+ports[1]+' Hochton'):partsTable(x.parts))+
     fine('J bezeichnet direkte Drahtanschlüsse. Je Platine vier Montagebohrungen mit Ø 3,2 mm. Spulen maximal 40 × 40 mm, Kondensatoren maximal 27 × 21 mm. Zugentlastung und Einbauhöhe prüfen.')+
     fine('Bauteile fixieren.'+(p.order===2?' Die Wickelachsen von L1 und L2 rechtwinklig zueinander ausrichten.':'')+' Layout bei abweichenden Abmessungen anpassen und die Fertigungsdaten neu erzeugen.')+
     tip(x.notes[2]+' Gerber und Bohrdaten vor der Bestellung gemeinsam im CAM-Viewer kontrollieren.'));
   if(separate)addParts();
 }
 add('CAD','Einbauräume und Kammern',sub('Perspektive und rechte Seitenansicht · Maße je Box · schematische Hüllkörper')+
   '<div class="r-pair">'+art(Cad3.render(p,r,{angle:43,pitch:16,skipMesh:true},350,540),135)+art(Cad3.render(p,r,{angle:90,pitch:0,skipMesh:true},350,540),135)+'</div>'+
   fine('Türkis · Chassis   /   Orange · Magnetkontur   /   Blau · Reflexkanal   /   Violett · Zubehör   /   Ocker · Trennböden')+
   fine('Die Zeichnung zeigt den rechnerischen Einbauraum. Maßgeblich sind die Maße des vorhandenen Chassis und die Montagezeichnung. Importierte CAD-Modelle sind in dieser Maßskizze ausgeblendet.')+
   tip('Vor dem Zuschnitt Kabelanschlüsse, Freiraum für die Polkernbohrung und Schrauben prüfen. Die Kontur des Korbs ist vereinfacht. Magnetmaße erscheinen nur, wenn sie separat belegt sind.'));
 if(x&&Box.size(p)>2)add('Frequenzweiche','Verdrahtung der Chassis',
   sub(Box.size(p)+' Chassis je Box. Je Kanal die vollständige Schaltung aufbauen.')+
   art(Wiring.files(p)['Verdrahtung.svg'],178)+tip('Die Öffnungsnummern entsprechen der Schallwandzeichnung. Jedes Lötpaar und die Polung des zugeordneten Chassis vor dem Betrieb prüfen. Keine externen Brücken setzen.'));
 const logo='<svg viewBox="0 0 34 34"><rect width="34" height="34" rx="8" fill="#ffb057"/><circle cx="17" cy="6.4" r="2.7" fill="#172e40"/><circle cx="17" cy="20" r="3.1" fill="#172e40"/><circle cx="17" cy="20" r="8" fill="none" stroke="#172e40" stroke-width="4"/></svg>';
 const num=i=>String(i).padStart(2,'0');
 return css+pageList.map(({category,title,content},i)=>`<article class="lsc-sheet"><div class="r-meta"><div class="r-brand">${logo}CM LautsprecherCAD</div><div class="r-tag">${esc(category)} · ${num(i+1)} / ${num(pageList.length)}</div></div><h1>${esc(title)}</h1>${content}<div class="r-foot"><div class="r-trim">${esc(view)}</div><span style="white-space:nowrap">${esc(dimTitle)} · Entwurf</span></div></article>`).join('');
};

// Use the very same plate-local operations as the DXF and CM Nesting exports.
// This includes inner baffles on horns and bandpasses, not just exterior faces.
function machiningSheets(p,r){
 const panels=(r.panels||[]).filter(q=>q.machining?.length);
 if(!panels.length)return '';
 let html=`<style>
.machinePg{box-sizing:border-box;width:210mm;height:295mm;margin:0 auto;padding:13mm 15mm;color:#18384b;background:#fff;break-before:page;break-inside:avoid;font:10pt/1.35 Arial,sans-serif;font-variant-numeric:tabular-nums;print-color-adjust:exact}
.machinePg header{border-top:1mm solid #18384b;padding-top:2mm;display:flex;justify-content:space-between;font-size:9pt;font-weight:bold}
.machinePg h1,.machinePg p{color:#18384b;padding:0;margin:3mm 0;line-height:1.35}
.machinePg h1{font-size:17pt}.machinePg p{font-size:9.5pt}
.machinePg strong{color:#9a4d11}.machinePg .machineView{display:block;width:100%;height:66mm;margin:3mm auto}
.machinePg table{width:100%;border-collapse:collapse;font:9pt/1.22 Arial,sans-serif}
.machinePg th,.machinePg td{color:#18384b;background:#fff;white-space:nowrap;padding:1.5mm 1.6mm;text-align:right;border-bottom:.2mm solid #c3d4d7}
.machinePg th{font-weight:bold;background:#e1ebee}
.machinePg th:nth-child(-n+2),.machinePg td:nth-child(-n+2){text-align:left}
.machinePg .machineBolt td:first-child{color:#994311;font-weight:bold}
.machinePg .machineNote{border-left:.8mm solid #007871;padding-left:3mm}
</style>`;
 const nn=n=>fmt(n,3),max=15;
 const short=(s,n)=>esc(s.length>n?s.slice(0,n-1)+'…':s);
 function view(q,start){
  const outer=q.outline||[[0,0],[q.w,0],[q.w,q.h],[0,q.h]];
  const pad=Math.max(q.w,q.h)*.025;
  const edge=(tag,fill,color,sw)=>'<'+tag+' fill="'+fill+'" stroke="'+color+'" stroke-width="'+sw+'" vector-effect="non-scaling-stroke"/>';
  const svg='<svg class="machineView" xmlns="http://www.w3.org/2000/svg" viewBox="'+[-pad,-pad,q.w+pad*2,q.h+pad*2].join(' ')+'" aria-label="Plattenansicht mit Ausschnitten und Bohrungen">'+
   edge('polygon points="'+outer.join(' ')+'"','#f6f9fa','#18384b',1.2);
  return svg+q.machining.map((c,i)=>{
   const bolt=c.kind==='bolt',active=i>=start&&i<start+max;
   const tag=c.shape==='circle'?'circle cx="'+c.x+'" cy="'+c.y+'" r="'+c.d/2+'"':
     'polygon points="'+Ports.outline(c).join(' ')+'"';
   return edge(tag,bolt?(active?'#e78737':'#f8e3cc'):'#fff',active?(bolt?'#984311':'#006e66'):'#9caeb3',active?1.45:.85);
  }).join('')+'</svg>';
 }
 for(const q of panels){
  const {w,h,machining:cuts}=q;
  const count=cuts.filter(c=>c.kind==='bolt').length;
  const side=p.form?'Plattenansicht wie im Einzelteil.':({
   left:'Seite links von außen, Front rechts.',right:'Seite rechts von außen, Front links.',
   bottom:'Boden von innen, Front oben.',top:'Deckel von außen, Front oben.'
  }[q.id]||'Ansicht von außen.');
  const serial=new Map(),names=new Map();
  const data=cuts.map(c=>{
   const bolt=c.kind==='bolt';
   const index=bolt?(serial.get(c.owner)||0)+1:0;
   if(bolt)serial.set(c.owner,index);else names.set(c.owner,c.label);
   const id=esc(c.owner)+(bolt?'.'+index:'');
   const label=short(String(names.get(c.owner)||c.label||'Bauteil'),26);
   const size=c.shape==='circle'?'Ø '+nn(c.d):nn(c.w)+' × '+nn(c.h);
   const operation=bolt?'Bohrung':c.shape==='poly'?'Kontur':c.shape==='rect'?'Rechteck':'Kreis';
   return '<tr'+(bolt?' class="machineBolt"':'')+'><td>'+id+'</td><td>'+label+'</td><td>'+operation+'</td><td>'+nn(c.x)+'</td><td>'+nn(c.y)+'</td><td>'+size+'</td></tr>';
  });
  for(let i=0;i<cuts.length;i+=max){
   html+='<article class="machinePg"><header><span>CM LautsprecherCAD · '+short(p.title,42)+'</span><span>Platte '+(r.panels.indexOf(q)+1)+' · Blatt '+(i/max+1)+' / '+Math.ceil(cuts.length/max)+'</span></header>'+
    '<h1>Fräs- und Bohrplan · '+esc(q.name)+'</h1>'+
    '<p>'+nn(w)+' × '+nn(h)+' × '+nn(p.t)+' mm · '+q.qty*p.boxes+' Stück gesamt · '+count+' Befestigungsbohrungen je Platte</p>'+
    '<p class="machineNote">'+side+' Alle Maße in mm ab der linken oberen Ecke der Platte. X nach rechts, Y nach unten. Bei schrägen Kanten gilt das umschließende Rechteck.</p>'+
    view(q,i)+
    '<table><thead><tr><th>Pos.</th><th>Bauteil</th><th>Bearbeitung</th><th>X</th><th>Y</th><th>Ø oder B × H</th></tr></thead><tbody>'+data.slice(i,i+max).join('')+'</tbody></table>'+
    '<p>Grün markiert Durchbrüche, Orange Befestigungsbohrungen. Die Skizze dient zur Orientierung. Für freie Konturen gelten die DXF-Daten. B × H gibt die maximalen Abmessungen an.</p>'+
    (count?'<p>Bohrungen sind als Durchgangsbohrungen vorgesehen. Durchmesser am Original und am Befestigungsmittel prüfen. Senkungen und Gewinde separat planen.</p>':'')+
    (r.errors?.length?'<p><strong>Entwurf gesperrt. Vor der Fertigung die Geometriefehler im Projekt beheben.</strong></p>':'')+'</article>';
  }
 }
 return html;
}

globalThis.paperReport=(p,r,x)=>baseReport(p,r,x)+(p.accessories?.length?accessorySheets():'')+(p.form?'':machiningSheets(p,r));
