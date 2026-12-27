'use strict';
// F1 is a separate modal layer. An open editor retains its values and focus.
const guideNumber=i=>String(i+1).padStart(2,'0');
const guideNorm=s=>s.toLocaleLowerCase('de').replace(/ä/g,'a').replace(/ü/g,'u').replace(/ö/g,'o').replace(/ß/g,'ss').replace(/([aou])e/g,'$1').replace(/[-‐‑]/g,' ');
const guideText=GuideData.map(q=>guideNorm([q.title,q.keywords,q.group,q.html.replace(/<[^>]*>/g,' ')].join(' ')));
const guideTips=[
 'Eine Box planen, zwei bauen. Die Stückliste zählt jedes Brett für beide Gehäuse.',
 'Beispiel für die Suche · „JBL“ als Hersteller wählen, dann „GT2“ eingeben. Prüfe Modellzusatz und Impedanz auf dem Typenschild.',
 'Zwei gleiche 8-Ω-Chassis ergeben parallel 4 Ω und in Reihe 16 Ω Nennimpedanz.',
 'Beispiel · 260 × 460 × 310 mm außen und 18 mm Wandstärke ergeben innen 224 × 424 × 274 mm. Vor Abzügen sind das rund 26,02 Liter.',
 'Bei gleicher Fläche unterscheiden sich die Umfänge. Prüfe Abstimmung und Strömungsgeräusch am fertigen Kanal.',
 'Die Form bestimmt die Platten. Kontrolliere die Schnittansicht und skizziere die Reihenfolge der Montage.',
 'Halte die Kammergrenze frei. Versetze vor dem Bohren auch den Treiber, wenn dessen Magnet auf dem Trennboden aufliegt.',
 'Bei gegenüberliegenden Griffen zählt der Abstand zur gleichen Gehäusekante. Die zweite Platte wird von der anderen Seite betrachtet.',
 'Prüfe die Achse im Seitenbild. Die Auflagefläche des Flansches sollte bündig auf dem Brett liegen.',
 'Beispiel · Bei einem Mittelpunkt von X 100 und Y 80 mm wird aus dem Versatz −9,5 und −12 mm eine Bohrung bei X 90,5 und Y 68 mm.',
 'Etwas Platz für Kabel und Stecker einplanen. Ihre Biegeradien hängen von den verwendeten Teilen ab.',
 'Für einen fairen Vergleich jeweils nur eine Größe ändern und die Ausgangskurve vorher merken.',
 'Ordne jedem Chassis einen Ausgang zu. Beschrifte vor der Montage Plus, Minus und den zugehörigen Zweig.',
 'Speichere die Rohmessungen mit Projektname, Chassis, Achse, Abstand und Datum.',
 'Drucke die Platine probeweise mit 100 % aus und stelle die echten Bauteile darauf. Prüfe Anschlussabstände und Bauhöhen.',
 'Am ersten Brett Außenmaß, Bohrdurchmesser und Abstand der Lochmitten nachmessen. So fällt ein falscher Maßstab sofort auf.',
 'Montiere Chassis und Zubehör probeweise in Restholz derselben Stärke. Das spart Nacharbeit an der fertigen Schallwand.',
 'Abbrechen lässt den Entwurf geöffnet. Bei „Speichern und schließen“ bleibt er auch dann geöffnet, wenn du den Dateidialog abbrichst.',
 'Miss an der fertigen Box die Impedanz. Das Minimum zwischen den beiden Bassspitzen gibt dir einen Anhaltspunkt für die Abstimmung.',
 'Markiere beide Seiten jedes Rohlings. Probiere den Einbau des Treibers und den Weg zum späteren Ausbau vor dem Verleimen aus.',
 'Beide Membranen sollen die mittlere Kammer gleichzeitig verdichten. Prüfe die Bewegungsrichtung jedes Treibers einzeln.',
 'Drucke die Schallwandschablone in Originalgröße. Prüfe am Horn die Bohrungen, die Eckenradien und den Platz für den Flansch.',
 'Die Ansicht verwendet Einbauhüllen, wenn kein 3D-Modell zugeordnet ist. Prüfe Flansch und Tiefe vor dem Fräsen am Originalteil.',
 'Auch im Chassisdatenblatt kannst du Volumen berechnen. Dort vergleichst du bis zu zehn gleiche Treiber ohne Vorgaben für die Gehäusemaße.'
];
function guideArt(i){
 if(i===23){
  const q=shapePreset('pa218'),rows=Volume.balance(q);
  const max=Math.max(...rows.map(v=>v.gross)),x=n=>325*n/max;
  const bars=rows.map((v,j)=>'<g transform="translate(0 '+(69+62*j)+')">'+
   '<text x="20" y="16">'+volLabel(v)+'</text><rect x="216" width="'+x(v.net)+'" height="22" fill="#14877b"/>'+
   '<rect x="'+(216+x(v.net))+'" width="'+x(v.loss)+'" height="22" fill="#db8739"/>'+
   '<rect x="'+(216+x(v.net+v.loss))+'" width="'+x(v.port)+'" height="22" fill="#276db0"/>'+
   '<text x="685" y="16" text-anchor="end">'+volText(v.net)+' netto</text></g>').join('');
  return '<div class="guideFigure"><svg viewBox="0 0 710 236" fill="#18384b" font-size="16"><text x="20" y="33" font-weight="bold" font-size="19">PA-Bandpass · 2 × 18″</text><text x="685" y="33" text-anchor="end">Netto je Box · '+volText(Volume.total(rows))+'</text>'+bars+
   '<text x="20" y="205">Je Kammer</text><text x="216" y="205" fill="#14877b">■ Luft</text><text x="330" y="205" fill="#a45710">■ Einbauten</text><text x="481" y="205" fill="#276db0">■ Reflexrohre</text></svg></div>';
 }
 if(i===22){
  const q=shapePreset('fold18');
  return '<div class="guideFigure">'+Cad3.render(q,Box.solve(q),{angle:52,pitch:14,route:true,skipMesh:true},670,410)+'</div>';
 }
 if(i>=18){
  const rep=Box.solve(shapePreset(['slant15','fold18','pa218','top12'][i-18]));
  return '<div class="guideFigure">'+rep.svg+'</div>';
 }
 const circle=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
 const rect=(x,y,w,h,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"/>';
 const text=(x,y,t)=>'<text fill="currentColor" stroke="none" text-anchor="middle" x="'+x+'" y="'+y+'" font-size="15">'+t+'</text>';
 let art='';
 if([0,3,6,7,10,16].includes(i)){
  art=rect(42,10,94,152,3)+circle(89,43,20)+circle(89,100,32)+circle(89,100,14)+rect(56,142,66,8,4)+
  rect(242,10,135,152,2)+'<path d="M248 10V162M371 10V162M248 69H371M248 74H371M248 26l22 10h16v13h-16l-22 8M248 79l36 12h25v21h-25l-36 14M248 139h71v12h-71"/>'+
  text(89,184,'Front')+text(309,184,'Seitenschnitt')+text(481,46,'Hochton')+text(481,107,'Tieftöner')+text(481,152,'Kanal')+'<path stroke-dasharray="4 4" d="M286 43H438M309 102H438M319 146H438"/>';
 }else if(i===4){
  art=circle(61,62,38)+circle(61,62,33)+rect(149,42,110,40)+rect(154,47,100,30)+'<ellipse cx="350" cy="62" rx="54" ry="28"/><ellipse cx="350" cy="62" rx="49" ry="23"/>'+rect(441,40,114,44,19)+rect(446,45,104,34,14)+text(61,128,'Rund')+text(204,128,'Schlitz')+text(350,128,'Oval')+text(498,128,'Abgerundet');
 }else if([8,9,15].includes(i)){
  art=rect(62,11,124,152,11)+circle(124,87,52)+circle(82,30,7)+circle(166,144,7)+'<path d="M124 78v18M115 87h18M89 30h143M176 144h56M176 87h56" stroke-dasharray="4 3"/>'+text(378,35,'Bohrung · Versatz links / oben')+text(378,92,'Durchbruch · Mittelpunkt')+text(378,149,'Bohrung · Versatz rechts / unten');
 }else if([2,12,14].includes(i)){
  art=rect(32,59,107,48,5)+rect(214,17,139,49,5)+rect(214,99,139,49,5)+text(85,89,'Eingang')+text(283,47,'Hochpass')+text(283,129,'Tiefpass')+'<path d="M139 83h38V41h37M177 83v40h37M353 41h62M353 123h62"/>'+text(477,47,'Hochton')+text(477,129,'Tiefton');
 }
 return art?'<svg class="guideArt" viewBox="0 0 580 '+(i===4?152:i===2||i===12||i===14?165:195)+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">'+art+'</svg>':'';
}
function guideContent(i){
 return '<div class="guideTag">'+guideNumber(i)+' &nbsp; / &nbsp; '+GuideData[i].group+'</div><h2>'+esc(GuideData[i].title)+'</h2>'+GuideData[i].html+
 guideArt(i)+'<div class="guideTip">'+guideTips[i]+'</div>';
}
let helpItems=[],helpTerms=[];
function guideAction(k){
 const host=$('cmGuide');if(!host?.open)return;
 if(k==='exit'){host.close();return;}
 if(k==='clear'){$('guideQ').value='';$('guideQ').oninput();$('guideQ').focus();return;}
 const index=Number(k),j=helpItems.indexOf(index);
 const view=$('guideView');
 host.querySelectorAll('#guideNav button').forEach(b=>b.setAttribute('aria-current',String(b.dataset.do==='guide:'+index)));
 if(j<0){view.innerHTML='<h2>Kein passendes Kapitel</h2><p>Versuche einen kürzeren Begriff wie „Horn“, „STEP“ oder „Weiche“.</p>'+button('guide:clear','undo','Alle Themen','normal');return;}
 view.innerHTML=guideContent(index)+'<div class="guideTurn">'+(j?button('guide:'+helpItems[j-1],'','Zurück','normal'):'')+'<span>'+ (j+1)+' / '+helpItems.length+'</span>'+(j<helpItems.length-1?button('guide:'+helpItems[j+1],'','Weiter','normal'):'')+'</div><div class="guideSupport">'+infoButtons()+'</div>';
 if(helpTerms.length){
  const tree=document.createTreeWalker(view,NodeFilter.SHOW_TEXT),nodes=[];
  while(tree.nextNode())if(!tree.currentNode.parentElement.closest('button,svg,.guideTurn'))nodes.push(tree.currentNode);
  for(const node of nodes){
   const parts=node.nodeValue.split(/([\p{L}\p{M}\d.+]+)/u);
   if(parts.some((w,i)=>i%2&&helpTerms.some(t=>guideNorm(w).includes(t)))){
    const frag=document.createDocumentFragment();
    parts.forEach((w,i)=>{
     if(i%2&&helpTerms.some(t=>guideNorm(w).includes(t))){const m=document.createElement('mark');m.textContent=w;frag.append(m);}
     else frag.append(w);
    });node.replaceWith(frag);
   }
  }
 }
 view.scrollTop=0;
 host.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'});
}
function showHandbook(){
 if($('cmGuide')?.open){$('guideQ').focus();return;}
 const dlg=document.createElement('dialog');dlg.id='cmGuide';dlg.className='wide';dlg.setAttribute('aria-label','Hilfe und Handbuch');
 dlg.innerHTML='<div class="dialog-top"><h2>Hilfe und Handbuch</h2>'+button('manual','print','Handbuch als PDF','normal')+ib('guide:exit','x','Schließen')+'</div><div class="guideSplit"><aside><div class="guideSearch">'+icon('search')+'<input autocomplete="off" type="text" role="searchbox" id="guideQ" placeholder="Hilfe durchsuchen …" aria-label="Hilfe durchsuchen" maxlength="160"></div><small id="guideCount" aria-live="polite"></small><div id="guideNav"></div></aside><article id="guideView" class="guideText"></article></div>';
 document.body.appendChild(dlg);dlg.addEventListener('close',()=>dlg.remove());dlg.showModal();
 const query=$('guideQ');
 query.oninput=()=>{
  helpTerms=guideNorm(query.value.trim()).split(/\s+/).filter(Boolean);
  helpItems=GuideData.map((q,i)=>i).filter(i=>helpTerms.every(t=>guideText[i].includes(t)||guideNorm(guideTips[i]).includes(t)));
  $('guideCount').textContent=helpItems.length+' von '+GuideData.length+' Kapiteln';
  let last='';
  $('guideNav').innerHTML=helpItems.map(i=>{
   const a=GuideData[i],name=last===a.group?'':'<strong>'+a.group+'</strong>';last=a.group;
   return name+'<button data-do="guide:'+i+'"><span>'+guideNumber(i)+'</span>'+esc(a.title)+'</button>';
  }).join('');
  guideAction(helpItems[0]);
 };
 query.oninput();query.focus();
}
function handbookPages(){
 const footer=n=>'<div class="manualFoot"><span>CM LautsprecherCAD &nbsp; / &nbsp; '+VERSION+'</span><span>'+String(n).padStart(2,'0')+' &nbsp; / &nbsp; '+(GuideData.length+2)+'</span></div>';
 return '<article class="manualPage manualCover"><div class="manualBand">CM &nbsp; / &nbsp; LAUTSPRECHERCAD &nbsp; &nbsp; &nbsp; V'+VERSION+'</div><h1>Vom Entwurf<br>zur Schallwand</h1><p>Benutzerhandbuch für CM LautsprecherCAD</p>'+guideArt(0)+'<div class="coverBottom">Gehäuse &nbsp; · &nbsp; Simulation &nbsp; · &nbsp; Frequenzweiche &nbsp; · &nbsp; Fertigung</div>'+footer(1)+'</article>'+
 '<article class="manualPage"><div class="guideTag">CM LautsprecherCAD &nbsp; / &nbsp; Handbuch</div><h1>Inhalt</h1>'+GuideData.map((q,i)=>'<a class="manualLink" href="#chapter'+i+'"><small>'+guideNumber(i)+'</small><b>'+esc(q.title)+'</b><span>'+q.group+'</span><b>'+String(i+3).padStart(2,'0')+'</b></a>').join('')+
 '<div class="manualLinks"><a href="'+infoLinks.author+'">C. Mihalik</a><a href="'+infoLinks.project+'">GitHub-Projekt</a><a href="'+infoLinks.donate+'">Freiwillig spenden</a></div>'+footer(2)+'</article>'+
 GuideData.map((q,i)=>'<article class="manualPage guideText" id="chapter'+i+'">'+guideContent(i)+footer(i+3)+'</article>').join('');
}
async function printHandbook(){
 if(printing)return;printing=true;
 const prev=document.title;document.title="CM LautsprecherCAD "+VERSION+" | Benutzerhandbuch";
 try{
  $('paper').innerHTML=handbookPages();
  await document.fonts.ready;
  if(appApi)await appApi.pdf('CM-LautsprecherCAD-'+VERSION+'-Handbuch.pdf');else window.print();
 }finally{document.title=prev;printing=false;}
}
