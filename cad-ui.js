'use strict';
globalThis.CadIndex=(()=>{
 const match=(d,c)=>c.brand===d.brand&&c.model===d.model&&d.ohm===c.ohm;
 return {get:d=>cadData.find(c=>match(d,c)),all:d=>cadData.filter(c=>match(d,c))};
})();
let cadDrag=null,cadFrame=0,cadChosen=null;
const insideView={angle:48,pitch:16,zoom:1};
function cadReset(){
 cadDrag=null;Object.assign(insideView,{angle:48,pitch:16,zoom:1});
}
function cabinetFiles(){
 const files=Plans.files(p,r.panels);
 if(!p.form){
  Object.assign(files,Cad3.files(p,r));
  files['Einbauraum.svg']=Cad3.render(p,r,{angle:48,pitch:16,skipMesh:true},970,990).replace('width="100%" height="100%"','width="970" height="990"');
 }
 const links=Box.groups(p).map(({driver:d})=>[d.brand+' '+d.model+' · '+d.ohm+' Ω',...CadIndex.all(d).map(q=>q.format+' · '+q.url)].join('\r\n'));
 files['CAD-Quellen.txt']='Einbauzeichnungen und ergänzende Modelle je Chassis. Weitere Quellen siehe Chassis.csv.\r\n\r\n'+links.join('\r\n\r\n');
 return files;
}
function cadInfo(d){
 const a=CadIndex.get(d);
 if(CadMesh.has(d))return 'Lokales STL-Modell';
 if(!d.cut||!d.depth)return 'Einbaumaße fehlen';
 if(!d.outer)return 'Einbauraum · Außen-Ø fehlt';
 if(a?.magnet)return a.magnetDepth?'Profil aus Zeichnung':'Hülle mit Magnetkontur';
 return 'Hüllkörper aus Maßen';
}
function cadPaint(){
 const host=$('cadViewport');if(!host||p.form||tab!=='inside')return;
 host.innerHTML=Cad3.render(p,r,insideView,Math.max(160,host.clientWidth),Math.max(150,host.clientHeight));
 if($('cadAngles'))$('cadAngles').textContent=fmt((insideView.angle%360+360)%360,0)+'° / '+fmt(insideView.pitch,0)+'° · '+fmt(100*insideView.zoom,0)+' %';
}
function insidePage(){
 return '<div id="scene"><div class="band"><div class="mode">'+button('cadHome','box','Iso')+button('cadSide','','Seite')+button('cadBack','','Hinten')+'</div><div class="tools">'+ib('cadLess','minus','Verkleinern')+ib('cadMore','add','Vergrößern')+'</div></div>'+
 '<div id="cadViewport"></div><div class="scene-foot"><span>'+icon('mouse')+'Ziehen zum Drehen · Mausrad zum Zoomen</span><span id="cadAngles"></span></div></div>'+
 '<div class="cadLegend">'+[['#18aea1','Chassis'],['#e0872c','Magnet'],['#337dc7','Rohr'],['#9966c7','Zubehör'],['#bb8b42','Trennboden']].map(([c,label])=>'<span><b style="color:'+c+'">●</b> '+label+'</span>').join('')+'</div>';
}
function insideSettings(){
 return '<section>'+topRow('CAD innen')+note('Transparente Ansicht für die Montage. Außenringe, Öffnungen und Tiefen folgen den Eingabemaßen. Korbübergänge sind vereinfacht.')+
 (isMW()?Wiring.ways(p):Box.groups(p)).map(g=>'<div class="mwrow">'+button('cadGroup:'+g.key,'box',g.qty+' × '+g.driver.model,'link')+note(cadInfo(g.driver)+' · Loch '+num(g.driver.cut,2,' mm')+' · Tiefe '+num(g.driver.depth,2,' mm'))+'</div>').join('')+
 note('Modell anklicken, um die Quelle zu öffnen oder eine eigene STL zuzuordnen. Selbst importierte Modelle ändern weder Kollisionsprüfung noch Fräsmaße.')+
 button('cad','download','CAD-Paket','normal full','Gehäuse und Einbauten',!!r.errors.length)+'</section><section>'+topRow('Einbauhinweise')+(r.errors.length?r.errors.slice(0,5).map(a=>callout(esc(a),true)).join(''):note('Kabel, Belüftung und Schrauben am Original prüfen. Magnetdicke und Flansch nur bei vorliegenden Angaben dargestellt.'))+'</section>';
}
function cadDialog(d){
 cadChosen=d;
 const m=CadMesh.get(d),sources=CadIndex.all(d),profile=sources[0];
 const size=d.outer||d.cut||Math.max(...(m?.size||[100]));
 const a={w:size*1.3,h:size*1.3,d:Math.max(d.depth||size*.45,30)*1.25,t:0,bass:d,count:1,extra:[]};
 const q={entries:[{x:a.w/2,y:a.h/2,d:d.cut,depth:d.depth,outer:d.outer,kind:'lf',label:d.model}]};
 const art=Cad3.render(a,q,{angle:60,pitch:20,zoom:.95},390,232);
 show(d.brand+' '+d.model+' · CAD und 3D','<div class="cadDetails"><div><div class="cadPic">'+art+'</div><h3>'+esc(cadInfo(d))+'</h3>'+
 summary([['Außen-Ø',num(d.outer,2,' mm')],['Ausschnitt',num(d.cut,2,' mm')],['Einbautiefe',num(d.depth,2,' mm')],['Magnet-Ø',num(profile?.magnet,2,' mm')],['Magnetdicke',num(profile?.magnetDepth,2,' mm')],['Flansch',num(profile?.flange,2,' mm')]])+
 (!cadReady(d)?callout('Maße vor dem Zuschnitt am Original ergänzen.'):note('Die Hülle dient zur Platzkontrolle. Anbauteile, Schrauben und die Form des Korbs können abweichen.'))+'</div><div><h3>Unterlagen</h3>'+
 (sources.length?sources.map((a,i)=>button('cadOpen:'+i,'external',a.format+' · '+new URL(a.url).hostname.replace(/^www[.]/,''),'normal buyOpen')).join(''):note('Keine weitere CAD-Datei für diese Modellvariante hinterlegt.'))+
 (stock.some(c=>c.source===d.source)?button('cadDoc','external','Chassisquelle','link btns'):'')+
 '<div class="divider"></div><h3>Eigene 3D-Geometrie</h3>'+note('STL in mm, binär oder ASCII. Höchstens 24 MB und 100.000 Dreiecke. STEP vorher als STL exportieren. Die Vorschau zentriert das Modell am Ausschnitt. Wähle die Richtung zur Membran. Der Überstand ist der Abstand von der vordersten Modellfläche bis zur Schallwand.')+
 '<input type="file" id="cadFile" accept=".stl" hidden>'+button('cadLoad','import',m?'STL ersetzen':'STL zuordnen','normal btns')+
 (m?button('cadForget','trash','Lösen','link danger')+note(esc(m.name)+' · '+m.size.map(n=>fmt(n,2)).join(' × ')+' mm · '+m.src.length/9+' Dreiecke')+
 fields('<label>Vorderseite<select id="cadAxis">'+['+X','+Y','+Z','−X','−Y','−Z'].map((s,i)=>'<option value="'+i+'" '+(m.axis===i?'selected':'')+'>'+s+'</option>').join('')+'</select></label>',fld('','Überstand','mm',m.offset,'id="cadOffset"'))+
 ((d.outer&&Math.abs(Math.max(m.size[0],m.size[1])-d.outer)>2)||(d.depth&&Math.abs(m.size[2]-m.offset-d.depth)>2)?callout('Maße weichen um mehr als 2 mm ab. Einheit und Ausrichtung prüfen.',true):''):'')+
 note('Nur lokale 3D-Ansicht. Das Modell wird pro Marke, Typ und Impedanz auf diesem Gerät gespeichert. Es bleibt außerhalb der Projektdatei und der Werkstattpakete. Die CAD-Ausgabe nutzt die Maßdaten.')+'</div></div>'+
 button('close','','Fertig','normal btns'),true);
}
async function cadPersist(d,entry){
 CadMesh.attach(d,entry);if(modal.open)cadDialog(d);
 if(tab==='inside')render();
 try{await CadMesh.save(d);}catch{notify('Lokaler Speicher gesperrt. Änderung gilt für diese Sitzung.');}
}
async function cadAction(op,key){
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
 if(op==='cadHome')cadReset();
 if(op==='cadSide'||op==='cadBack')Object.assign(insideView,{angle:op==='cadSide'?90:180,pitch:0,zoom:1});
 if(op==='cadLess'||op==='cadMore')insideView.zoom=Math.max(.35,Math.min(4,insideView.zoom*(op==='cadLess'?.85:1.18)));
 cadPaint();
}
document.addEventListener('change',async e=>{
 const el=e.target,d=cadChosen;
 try{
  if(el.id==='cadFile'&&el.files.length){
   const f=el.files[0];el.value='';
   if(f.size>24*1024*1024)throw Error('STL-Datei über 24 MB.');
   const src=CadMesh.parse(await f.arrayBuffer());
   await cadPersist(d,{src,name:f.name,axis:2,offset:CadIndex.get(d)?.flange||0});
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
CadMesh.load().then(()=>{if(tab==='inside')render();}).catch(()=>{});
