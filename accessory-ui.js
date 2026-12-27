'use strict';
let faceId='back',partSel=-1,partDrag=null;
function panelsToEdit(){return Accessories.faces(p,r);}
function faceToEdit(){
 const panels=panelsToEdit();
 return panels.find(q=>q.id===faceId)||panels[0];
}
function choosePart(i){
 partSel=i;
 if(i>=0&&p.accessories?.[i])faceId=p.accessories[i].face;
 render();
}
function addPart(i,pos){
 const face=faceToEdit(),item=Accessories.catalog[i];
 if(!face||!item||p.accessories?.length>=40)return notify('Maximal 40 Zubehörpositionen je Projekt.');
 const at=pos||{x:Math.round(face.w/2),y:Math.round(face.h/2)};
 const items=Accessories.read([...(p.accessories||[]),{...item,...at,face:face.id}]);
 partSel=items.length-1;faceId=face.id;
 changed(()=>{p.accessories=items;});
}
function changePart(mod){
 const values=structuredClone(p.accessories||[]),a=values[partSel];if(!a)return;
 Object.assign(a,mod);
 if(a.shape==='circle'){a.h=a.w;a.outerH=a.outerW;}
 if(mod.w)a.outerW=Math.max(a.w,a.outerW);
 if(mod.h)a.outerH=Math.max(a.h,a.outerH);
 if(a.shape==='circle')a.outerH=a.outerW;
 const clean=Accessories.read(values);
 faceId=clean[partSel].face;
 changed(()=>p.accessories=clean);
}
function accessoryPalette(){
 const f=faceToEdit();
 return '<section>'+topRow('Zubehör','<span class="muted">Ziehen oder klicken</span>')+
 '<div class="partShelf">'+Accessories.catalog.map((a,i)=>{
  const w=a.outerW+8,h=a.outerH+8;
  return '<button draggable="true" data-part="'+i+'" data-do="partAdd:'+i+'" title="'+esc(a.label)+'"><svg viewBox="0 0 '+w+' '+h+'">'+fittingArt({...a,x:w/2,y:h/2})+'</svg><span>'+esc(a.label)+'<small>'+(a.shape==='circle'?'Ø '+a.w:a.w+' × '+a.h)+' mm</small></span></button>';
 }).join('')+'</div>'+note('Beispielmaße. Vor dem Fräsen die Schablone des gekauften Artikels übernehmen.')+'</section>'+
 '<section>'+topRow('Eingesetzt',String(p.accessories?.length||0))+(p.accessories||[]).map((a,i)=>button('partPick:'+i,'',a.label+' · '+(panelsToEdit().find(g=>g.id===a.face)?.name||a.face),i===partSel?'normal full on':'link full')).join('')+
 (!p.accessories?.length?note('Zubehör auf die gewünschte Platte ziehen.'):'')+'</section>';
}
function partSettings(){
 const a=p.accessories?.[partSel],circle=a?.shape==='circle';
 const field=(k,l)=>fld('',l,'mm',a[k],'data-partkey="'+k+'"');
 return (a?'<section>'+topRow('Einbauteil',button('partRemove','trash','Entfernen','link danger'))+
 '<label>Bezeichnung<input data-partkey="label" maxlength="70" value="'+esc(a.label)+'"></label>'+
 '<label>Montagefläche<select id="changeFace">'+panelsToEdit().map(q=>'<option value="'+esc(q.id)+'" '+(q.id===a.face?'selected':'')+'>'+esc(q.name)+'</option>').join('')+'</select></label>'+
 fields(field('x','Mitte X'),field('y','Mitte Y'))+
 (circle?field('w','Ausschnitt Ø'):fields(field('w','Ausschnitt B'),field('h','Ausschnitt H'))) +
 (circle?field('outerW','Außen-Ø'):fields(field('outerW','Außen B'),field('outerH','Außen H'))) +
 field('depth','Tiefe ab Außenfläche')+
 '<div class="row btns">'+button('partCenter','target','Zentrieren','normal small')+(!circle?button('partTurn','rotate','90°','normal small'):'')+'</div>'+button('supplierPart','external','Bezugsquellen','link btns')+'</section>':
 '<section>'+topRow('Einbaumaße')+note('Ein Bauteil auswählen oder aus der linken Leiste auf die Platte ziehen. Die Maße lassen sich anschließend ändern.')+'</section>')+
 '<section>'+topRow('Einbau prüfen')+(r.errors.length?r.errors.slice(0,5).map(v=>callout(esc(v),true)).join(''):note('Konturen rechnerisch plausibel. Stecker, Kabelraum, Befestigungslöcher, Eckenradien und Schwenkbereich im Original prüfen.'))+note('Rechteckige Durchbrüche haben scharfe Ecken im CAD. Die Verdrängung in der betroffenen Kammer unter Einbauten ergänzen.')+'</section>';
}
function partPanelSVG(f,plain=false){
 const w=f.w,h=f.h;
 if(!(w>0&&h>0))return '';
 const unit=Math.max(w,h)/420;
 return '<svg id="'+(plain?'partPrint':'partCanvas')+'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" style="touch-action:none"><rect width="'+w+'" height="'+h+'" fill="'+(plain?'white':'#c89768')+'" stroke="#925f38" stroke-width="'+unit+'"/>'+
 (!p.form&&['front','back','left','right'].includes(f.id)?(r.partitions||[]).map(v=>'<rect width="'+w+'" height="'+p.t+'" y="'+v.y+'" fill="#694420" opacity=".38"/>').join(''):'')+
 (f.holes||[]).map(v=>'<circle cx="'+v.x+'" cy="'+v.y+'" r="'+v.d/2+'" stroke="#825634" fill="'+(plain?'#e4edf0':'#242b32')+'" stroke-width="'+unit+'"/>').join('')+
 (p.accessories||[]).map((a,i)=>a.face===f.id?'<g data-placed="'+i+'">'+fittingArt(a,i===partSel&&!plain,plain)+'<rect x="'+(a.x-a.outerW/2)+'" y="'+(a.y-a.outerH/2)+'" width="'+a.outerW+'" height="'+a.outerH+'" fill="transparent"/></g>':'').join('')+'</svg>';
}
function accessoryCenter(){
 const f=faceToEdit();if(!f)return '<div class="page">'+note('Bitte zuerst die Außenmaße korrigieren.')+'</div>';
 const orient=p.form?'Maße ab linker oberer Ecke der einzelnen Platte. Bei gleicher Stückliste werden alle Exemplare der Platte gleich bearbeitet.':
 ({left:'Außenansicht · Front rechts',right:'Außenansicht · Front links',top:'Von oben · Frontkante bei Y = 0',bottom:'Von innen · Frontkante bei Y = 0',back:'Außenansicht von hinten',front:'Außenansicht von vorn'}[f.id]||'');
 return '<div class="page fittingPage"><div class="bigtitle"><h2>'+esc(f.name)+' · '+fmt(f.w,2)+' × '+fmt(f.h,2)+' mm</h2>'+button('export','download','Ausgabe','normal small')+'</div>'+
 '<div class="faceTabs">'+panelsToEdit().map(g=>button('partFace:'+g.id,'',g.name+(g.qty>1?' ×'+g.qty:''),'normal small '+(f.id===g.id?'on':''))).join('')+'</div>'+
 '<div id="dropZone">'+partPanelSVG(f)+'</div><div class="mwread" id="partPos">'+esc(orient)+'</div>'+note('X und Y in Millimetern ab der linken oberen Ecke der dargestellten Platte. Zum Verschieben das Bauteil greifen. Die umgebende Holzfläche bestimmt die Position.')+'</div>';
}
function platePoint(e){
 const svg=$('partCanvas');if(!svg||!svg.getScreenCTM())return null;
 const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
 return {x:Math.round(pt.x),y:Math.round(pt.y)};
}
function trackPart(q){
 if(q&&$('partPos'))$('partPos').textContent='Mittelpunkt · X '+fmt(q.x,1)+' mm / Y '+fmt(q.y,1)+' mm';
}
document.addEventListener('dragstart',e=>{
 const item=e.target.closest('[data-part]');if(!item)return;
 e.dataTransfer.setData('application/x-cm-fitting',item.dataset.part);e.dataTransfer.effectAllowed='copy';
});
document.addEventListener('dragover',e=>{
 if(!e.target.closest('#dropZone')||!e.dataTransfer.types.includes('application/x-cm-fitting'))return;
 e.preventDefault();e.dataTransfer.dropEffect='copy';trackPart(platePoint(e));
});
document.addEventListener('drop',e=>{
 if(!e.target.closest('#dropZone'))return;
 e.preventDefault();const ix=e.dataTransfer.getData('application/x-cm-fitting'),q=platePoint(e),f=faceToEdit();
 if(!ix||!q||!f)return;
 if(q.x<0||q.y<0||q.x>f.w||q.y>f.h)return notify('Bitte direkt auf der Holzfläche ablegen.');
 try{addPart(+ix,q);}catch(error){notify(error.message);}
});
document.addEventListener('pointerdown',e=>{
 const target=e.target.closest('#partCanvas [data-placed]');if(!target||e.button!==0)return;
 const i=+target.dataset.placed,pos=platePoint(e);
 partDrag={target,i,pos,point:p.accessories[i],pointer:e.pointerId};
 target.setPointerCapture(e.pointerId);e.preventDefault();
});
document.addEventListener('pointermove',e=>{
 if(!partDrag||partDrag.pointer!==e.pointerId)return;
 const q=platePoint(e);if(!q)return;
 const {pos,point,target}=partDrag;
 const dx=q.x-pos.x,dy=q.y-pos.y;
 target.setAttribute('transform','translate('+dx+' '+dy+')');
 const at={x:point.x+dx,y:point.y+dy};trackPart(at);partDrag.at=at;
});
document.addEventListener('pointerup',e=>{
 if(!partDrag||partDrag.pointer!==e.pointerId)return;
 const {i,at}=partDrag;partDrag=null;partSel=i;
 try{if(at)changePart(at);else choosePart(i);}catch(error){render();notify(error.message);}
});
document.addEventListener('pointercancel',()=>{if(partDrag){partDrag=null;render();}});
document.addEventListener('change',e=>{
 const el=e.target,k=el.dataset.partkey;
 if(!k&&el.id!=='changeFace')return;
 try{
  if(!el.value.trim())throw Error('Eingabe fehlt.');
  if(k)changePart({[k]:k==='label'?el.value:+el.value});else changePart({face:el.value});
 }catch(error){render();notify(error.message);}
});
function accessoryAction(op,key){
 const a=p.accessories?.[partSel],f=faceToEdit();
 if(op==='partFace'){faceId=key;partSel=-1;render();}
 if(op==='partAdd')addPart(+key);
 if(op==='partPick')choosePart(+key);
 if(!a)return;
 if(op==='partRemove')changed(()=>{p.accessories.splice(partSel,1);partSel=-1;});
 if(op==='partCenter')changePart({x:f.w/2,y:f.h/2});
 if(op==='partTurn')changePart({w:a.h,h:a.w,outerW:a.outerH,outerH:a.outerW});
}
function accessorySheets(){
 const faces=panelsToEdit().filter(f=>(p.accessories||[]).some(a=>a.face===f.id));
 if(!faces.length)return '';
 let html='<style>.accPg{box-sizing:border-box;margin:0 auto;width:210mm;height:295mm;padding:14mm;background:white;color:#1a3346;break-before:page;font:10pt Arial}.accPg table{width:100%;margin:4mm 0;border-collapse:collapse}.accPg td,.accPg th{font:9pt Arial;background:white;color:#1a3346;padding:2mm;text-align:left;border-bottom:.2mm solid #bbb}.accPg svg{display:block;width:100%;height:100mm}</style>';
 for(const f of faces){
  const aa=p.accessories.filter(q=>q.face===f.id);
  for(let i=0;i<aa.length;i+=8){
   html+='<article class="accPg"><strong>CM LautsprecherCAD · '+esc(p.title)+'</strong><h1>Zubehör · '+esc(f.name)+'</h1><p>'+esc(shapeOrientation(f))+'</p>'+partPanelSVG(f,true)+table(['Bauteil','X','Y','Durchbruch','Tiefe','Gesamt'],aa.slice(i,i+8).map(a=>[esc(a.label),fmt(a.x,2),fmt(a.y,2),a.shape==='circle'?'Ø '+fmt(a.w,2):fmt(a.w,2)+' × '+fmt(a.h,2),fmt(a.depth,2),f.qty*p.boxes]))+
   '<p>Beispielmaße in mm. Ausschnitte am Original prüfen. Radien und Befestigungslöcher separat planen. Einbauraum und Kabelreserve kontrollieren.</p></article>';
  }
 }
 return html;
}
function shapeOrientation(f){
 return fmt(f.w,2)+' × '+fmt(f.h,2)+' mm. X und Y ab links oben. '+(p.form?'Plattenansicht laut Einzelzeichnung.':'Bei Seiten links liegt die Front rechts, bei Seiten rechts links. Bei Boden und Deckel ist Y = 0 vorn. Front und Rückwand von außen.');
}
