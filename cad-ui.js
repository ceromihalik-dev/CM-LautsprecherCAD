'use strict';
globalThis.CadIndex=(()=>{
 const match=(d,c)=>c.brand===d.brand&&c.model===d.model&&d.ohm===c.ohm;
 function all(d){
  const q=ModelManager.spec(d),list=cadData.filter(c=>match(d,c)&&c.url!==q?.url);
  return q?[...list,{format:q.format,url:q.url},{format:'Hersteller',url:q.source}]:list;
 }
 return {get:d=>all(d)[0],all};
})();
let cadDrag=null,cadFrame=0,cadChosen=null;
const insideView={angle:48,pitch:16,zoom:1,hideShell:false,route:true};
function cadReset(){
 cadDrag=null;Object.assign(insideView,{angle:48,pitch:16,zoom:1,hideShell:false,route:true});
}
function cabinetFiles(){
 const files=Plans.files(p,r.panels);
 if(!p.form||PaCad.supported(p)){
  Object.assign(files,Cad3.files(p,r));
  files['Einbauraum.svg']=Cad3.render(p,r,{angle:48,pitch:16,skipMesh:true},970,990).replace('width="100%" height="100%"','width="970" height="990"');
 }
 const links=Box.groups(p).map(({driver:d})=>[d.brand+' '+d.model+' · '+d.ohm+' Ω',...(d.note?[d.note]:[]),...CadIndex.all(d).map(q=>q.format+' · '+q.url)].join('\r\n'));
 for(const a of p.accessories||[]){
  const q=ModelManager.byId(a.modelId);
  if(q?.product)links.push([q.product,q.source,q.url].join('\r\n'));
 }
 files['CAD-Quellen.txt']='Einbauzeichnungen und ergänzende Modelle je Chassis. Weitere Quellen siehe Chassis.csv.\r\n\r\n'+links.join('\r\n\r\n');
 return files;
}
function cadInfo(d){
 const a=CadIndex.get(d);
 const m=CadMesh.get(d);
 if(m)return m.sha256?'STEP vom Hersteller':/[.]stl$/i.test(m.name)?'Lokales STL-Modell':'Lokales STEP-Modell';
 if(d.accessory)return 'Einbauraum laut Projekt';
 if(Forms.hornDriver(d))return 'Kompressionstreiber · 1 Zoll';
 if(!d.cut||!d.depth)return 'Einbaumaße fehlen';
 if(!d.outer)return 'Einbauraum · Außen-Ø fehlt';
 if(a?.magnet)return a.magnetDepth?'Profil aus Zeichnung':'Hülle mit Magnetkontur';
 return 'Hüllkörper aus Maßen';
}
function cadPaint(){
 const host=$('cadViewport');if(!host||tab!=='inside')return;
 if(p.form&&!PaCad.supported(p))return;
 if(p.form&&!r.panels?.length){
  host.innerHTML=callout(esc(r.errors?.[0]||'Gehäusemaße prüfen.'),true);
  if($('cadAngles'))$('cadAngles').textContent='';
  return;
 }
 host.innerHTML=Cad3.render(p,r,insideView,Math.max(160,host.clientWidth),Math.max(150,host.clientHeight));
 if($('cadAngles'))$('cadAngles').textContent=fmt((insideView.angle%360+360)%360,0)+'° / '+fmt(insideView.pitch,0)+'° · '+fmt(100*insideView.zoom,0)+' %';
}
function insidePage(){
 const wood=p.form?.id==='open'?['#7192ab','Schallwand']:['#bb8b42',p.form?'Innenbretter':'Trennboden'];
 const legend=[['#18aea1','Chassis'],['#e0872c','Magnet'],['#337dc7','Rohr'],['#9966c7','Zubehör'],wood];
 if(PaCad.hasRoute(p))legend.push(['#1590ca','Schallweg']);
 return '<div id="scene"><div class="band"><div class="mode">'+button('cadHome','box','Iso')+button('cadSide','','Seite')+button('cadBack','','Hinten')+'</div><div class="tools">'+ib('cadLess','minus','Verkleinern')+ib('cadMore','add','Vergrößern')+'</div></div>'+
 '<div id="cadViewport"></div><div class="scene-foot"><span>'+icon('mouse')+'Ziehen zum Drehen · Mausrad zum Zoomen</span><span id="cadAngles"></span></div></div>'+
 '<div class="cadLegend">'+legend.map(([c,label])=>'<span><b style="color:'+c+'">●</b> '+label+'</span>').join('')+'</div>';
}
function cadFormNote(id){
 if(r.top)return note('TD-194 · Ausschnitt 177 × 177 mm. Der Kompressionstreiber sitzt 145 mm hinter der Schallwand.');
 if(r.fold)return note('V4 trägt das Chassis auf der Kammerseite. Unter „Seite“ siehst du die Lage zur Faltung.');
 if(r.paLayout)return note('Die Membranen zeigen zur Kammer A. „Oben“ zeigt die Lage zwischen den Rohren.');
 if(id==='tl')return note('„Seite“ zeigt die Umlenkung unter dem Leitbrett und den hinteren Auslass.');
 if(id.startsWith('horn'))return note('„Oben“ zeigt die Wangen und die Gehrungen. Das Chassis sitzt auf der Rückseite der Treiberplatte.');
 if(id==='wdipole')return note('Die Membranen zeigen zum Mittelkanal. „Oben“ zeigt die beiden äußeren Kanäle.');
 if(id==='bp4'||id==='bp6')return note('Das Chassis sitzt auf dem Trennboden. Die Membran zeigt nach oben.');
 return '';
}
function paCabinetControls(){
 if(!p.form)return '';
 const toggle=(id,on,text)=>'<div class="adapt"><label><input id="'+id+'" type="checkbox" '+(on?'checked':'')+'> '+text+'</label></div>';
 return '<div class="row">'+button('cadFront',null,'Vorne','normal full')+button('cadTop',null,'Oben','normal full')+'</div>'+
  toggle('cadShell',!insideView.hideShell,p.form.id==='open'?'Schallwand anzeigen':'Außenwände anzeigen')+
  (PaCad.hasRoute(p)?toggle('cadRoute',insideView.route,'Schallweg anzeigen'):'')+cadFormNote(p.form.id);
}
function insideSettings(){
 return '<section>'+topRow('CAD innen')+paCabinetControls()+note('Transparente Ansicht für die Montage. Außenringe, Öffnungen und Tiefen folgen den Eingabemaßen. Korbübergänge sind vereinfacht.')+
 (isMW()?Wiring.ways(p):Box.groups(p)).map(g=>'<div class="mwrow">'+button('cadGroup:'+g.key,'box',g.qty+' × '+g.driver.model,'link')+note(cadInfo(g.driver)+(r.top&&g.key==='ht'?' · am Hochtonhorn':' · Loch '+num(g.driver.cut,2,' mm'))+' · Tiefe '+num(g.driver.depth,2,' mm'))+'</div>').join('')+
 (p.accessories||[]).map((a,i)=>button('cadPart:'+i,'box',a.label,'link full')).join('')+
 button('fitAll','ruler','STEP im Projekt prüfen','normal full btns')+button('cadManage','download','3D-Modellverwaltung','normal full btns')+'<div class="note" id="modelCount">'+esc(ModelManager.progress())+'</div>'+
 note('Ein Bauteil öffnet die STEP- und STL-Zuordnung. Übernommene STEP-Konturen und Bohrungen gelten im Projekt für Kollisionen und Zuschnitt.')+
 button('cad','download','CAD-Paket','normal full','Gehäuse und Einbauten',!!r.errors.length)+'</section><section>'+topRow('Einbauhinweise')+(r.errors.length?r.errors.slice(0,5).map(a=>callout(esc(a),true)).join(''):note('Kabel, Belüftung und Schrauben am Original prüfen. Magnetdicke und Flansch nur bei vorliegenden Angaben dargestellt.'))+'</section>';
}
function cadDialog(d){
 cadChosen=d;
 const m=CadMesh.get(d),sources=CadIndex.all(d),profile=sources[0];
 const size=d.outer||d.cut||Math.max(...(m?.size||[100]));
 const a={w:size*1.3,h:size*1.3,d:Math.max(d.depth||size*.45,30)*1.25,t:0,bass:d,count:1,extra:[]};
 const horn=Forms.hornDriver(d);
 const q={entries:[{x:a.w/2,y:a.h/2,d:horn?d.outer:d.cut,depth:d.depth,outer:d.outer,kind:'lf',label:d.model}]};
 const auto=ModelManager.spec(d);
 if(d.accessory){a.bass=null;a.accessories=[{...d.accessory,face:'front',x:a.w/2,y:a.h/2}];q.entries=[];}
 const art=Cad3.render(a,q,{angle:60,pitch:20,zoom:.95},390,232);
 show(d.brand+' '+d.model+' · CAD und 3D','<div class="cadDetails"><div><div class="cadPic">'+art+'</div>'+fitSummary(d,m)+'<h3>'+esc(cadInfo(d))+'</h3>'+
 (d.accessory?summary([['Außen B × H',fmt(d.accessory.outerW,2)+' × '+fmt(d.accessory.outerH,2)+' mm'],['Tiefe',num(d.depth,2,' mm')]]):summary([['Außen-Ø',num(d.outer,2,' mm')],['Ausschnitt',num(d.cut,2,' mm')],['Einbautiefe',num(d.depth,2,' mm')],['Magnet-Ø',num(profile?.magnet,2,' mm')],['Magnetdicke',num(profile?.magnetDepth,2,' mm')],['Flansch',num(profile?.flange,2,' mm')]]))+
 (d.accessory?note('Zuordnung für dieses Zubehörprofil. Maße und Befestigungslöcher separat prüfen.'):horn?note('Der Treiber sitzt hinter dem Horn. Beim PA-Topteil bestimmt das TD-194 die Öffnung in der Front mit 177 × 177 mm.'):!cadReady(d)?callout('Maße vor dem Zuschnitt am Original ergänzen.'):note('Die Hülle dient zur Platzkontrolle. Anbauteile, Schrauben und die Form des Korbs können abweichen.'))+'</div><div><h3>Unterlagen</h3>'+
 (sources.length?sources.map((a,i)=>button('cadOpen:'+i,'external',a.format+' · '+new URL(a.url).hostname.replace(/^www[.]/,''),'normal buyOpen')).join(''):note('Keine weitere CAD-Datei für diese Modellvariante hinterlegt.'))+
 (stock.some(c=>c.source===d.source)?button('cadDoc','external','Chassisquelle','link btns'):'')+
 (d.brand==='Purifi'&&d.model==='PTT1.3T04-HAG-01'?callout('WG104 · 93 / 81 mm. Durchbruch und Einfräsung nach Zeichnung prüfen. Nur die Durchgangsöffnung wird exportiert.',true):'')+
 (auto?'<p class="note" id="cadStatus">'+esc(ModelManager.state(auto))+'</p>'+(appApi?.model&&!m?button('cadFetch','download','Jetzt laden','normal btns'):''):'')+
 button('cadManage','box','Modellverwaltung','link btns')+
 '<div class="divider"></div><h3>Eigene 3D-Geometrie</h3>'+note('STEP oder STP bis 64 MB, auch einzeln im ZIP. STL in mm bis 24 MB. Die Vorschau zentriert das Modell am Ausschnitt. Wähle die Vorderseite. Der Überstand reicht von der vordersten Fläche bis zur Montageplatte.')+
 '<input type="file" id="cadFile" accept=".stp,.step,.stl,.zip" hidden>'+button('cadLoad','import',m?'Modell ersetzen':'STEP / STL öffnen','normal btns')+
 (m?button('cadForget','trash','Lösen','link danger')+note(esc(m.name)+' · '+m.size.map(n=>fmt(n,2)).join(' × ')+' mm · '+m.src.length/9+' Dreiecke')+
 fields('<label>Vorderseite<select id="cadAxis">'+['+X','+Y','+Z','−X','−Y','−Z'].map((s,i)=>'<option value="'+i+'" '+(m.axis===i?'selected':'')+'>'+s+'</option>').join('')+'</select></label>',fld('','Überstand','mm',m.offset,'id="cadOffset"'))+
 ((d.outer&&Math.abs(Math.max(m.size[0],m.size[1])-d.outer)>2)||(d.depth&&Math.abs(m.size[2]-m.offset-d.depth)>2)?callout('Maße weichen um mehr als 2 mm ab. Einheit und Ausrichtung prüfen.',true):''):'')+
 note('Das 3D-Modell bleibt lokal. Übernommene STEP-Konturen und Bohrungen speichert das Projekt. STL dient der Ansicht.')+'</div></div>'+
 button('close','','Fertig','normal btns'),true);
}
async function cadPersist(d,entry){
 CadMesh.attach(d,entry);if(!entry)ModelManager.ignore(d);
 if(modal.open&&cadChosen===d&&$('cadFile'))cadDialog(d);
 if(tab==='inside')render();
 try{await CadMesh.save(d);}catch{notify('Lokaler Speicher gesperrt. Änderung gilt für diese Sitzung.');}
}
async function cadAction(op,key){
 if(op==='cadManage')return ModelManager.dashboard();
 if(op==='cadRetry')return ModelManager.enqueue();
 if(op==='cadFetch')return ModelManager.enqueue(ModelManager.spec(cadChosen).id);
 if(op==='cadItem')return cadDialog(ModelManager.target(ModelManager.byId(key)));
 if(op==='cadPart')return cadDialog(ModelManager.fitting(p.accessories[key==null?partSel:+key]));
 if(op==='cadDetail')return cadDialog(staged);
 if(op==='cadGroup')return cadDialog(Box.groups(p).find(g=>g.key===key).driver);
 if(op==='cadLoad')return $('cadFile').click();
 if(op==='cadForget')return cadPersist(cadChosen,null);
 if(op==='cadOpen'||op==='cadDoc'){
  const url=op==='cadDoc'?stock.find(c=>c.source===cadChosen.source)?.source:CadIndex.all(cadChosen)[+key]?.url;
  if(!url?.startsWith('https://'))return;
  if(appApi)await appApi.source(url);else window.open(url,'_blank','noopener,noreferrer');
  return;
 }
 if(op==='cadHome'){
  cadReset();
  if($('cadShell'))$('cadShell').checked=true;
  if($('cadRoute'))$('cadRoute').checked=true;
 }
 if(op==='cadFront'||op==='cadTop')Object.assign(insideView,{angle:0,pitch:op==='cadFront'?0:90,zoom:1});
 if(op==='cadSide'||op==='cadBack')Object.assign(insideView,{angle:op==='cadSide'?90:180,pitch:0,zoom:1});
 if(op==='cadLess'||op==='cadMore')insideView.zoom=Math.max(.35,Math.min(4,insideView.zoom*(op==='cadLess'?.85:1.18)));
 cadPaint();
}
document.addEventListener('change',async e=>{
 const el=e.target,d=cadChosen;
 try{
  if(el.id==='cadShell'||el.id==='cadRoute'){
   if(el.id==='cadShell')insideView.hideShell=!el.checked;else insideView.route=el.checked;
   return cadPaint();
  }
  if(el.id==='modelAuto')return ModelManager.toggle(el.checked);
  if(el.id==='cadFile'&&el.files.length){
   const f=el.files[0];el.value='';
   if(f.size>ModelImport.max)throw Error('CAD-Datei über 64 MB.');
   const model=ModelManager.spec(d);
   notify('3D-Modell wird eingelesen …');el.disabled=true;
   try{
    const entry=await ModelImport.parse(f.name,await f.arrayBuffer());
    const proposal=/[.]ste?p$/i.test(entry.name)?StepFit.suggest(entry.src,d):null;
    await cadPersist(d,{...entry,axis:proposal?.axis??model?.axis??2,offset:proposal?.offset??model?.offset??CadIndex.get(d)?.flange??0});
    if(modal.open&&cadChosen===d&&$('cadFile')&&$('fitFound')&&fitTarget(d))fitAction('fitEdit');
   }finally{el.disabled=false;}
  }else if(['cadAxis','cadOffset'].includes(el.id)){
   const a=$('cadOffset');
   if(!a.value.trim())throw Error('Überstand angeben.');
   await cadPersist(d,{...CadMesh.get(d),axis:+$('cadAxis').value,offset:+a.value});
  }
 }catch(err){notify(err.message);}
});
document.addEventListener('wheel',e=>{
 if(e.target.closest('#cadViewport')){e.preventDefault();cadAction(e.deltaY<0?'cadMore':'cadLess');}
},{passive:false});
document.addEventListener('pointerdown',e=>{
 const v=e.target.closest('#cadViewport');if(!v||e.button!==0)return;
 cadDrag={id:e.pointerId,x:e.clientX,y:e.clientY,...insideView};v.setPointerCapture(e.pointerId);e.preventDefault();
});
document.addEventListener('pointermove',e=>{
 if(!cadDrag||cadDrag.id!==e.pointerId)return;
 insideView.angle=cadDrag.angle+(e.clientX-cadDrag.x)*.55;
 insideView.pitch=Math.max(-85,Math.min(85,cadDrag.pitch-(e.clientY-cadDrag.y)*.45));
 if(!cadFrame)cadFrame=requestAnimationFrame(()=>{cadFrame=0;cadPaint();});
});
for(const k of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(k,e=>{if(e.pointerId===cadDrag?.id)cadDrag=null;});
setTimeout(()=>ModelManager.start(),0);
