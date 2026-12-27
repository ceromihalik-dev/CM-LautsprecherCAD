'use strict';
// Mapping is explicit by catalogue identity, including impedance. Generic parts
// share user meshes only for exactly equal name, aperture, flange and depth.
globalThis.ModelManager=(()=>{
 const registry=[...modelData].sort((a,b)=>(a.product||a.brand+' '+a.model).localeCompare(b.product||b.brand+' '+b.model,'de',{numeric:true}));
 const byId=id=>registry.find(v=>v.id===id);
 const spec=d=>d?.accessory?byId(d.accessory.modelId):registry.find(q=>q.brand&&q.brand===d?.brand&&q.model===d.model&&q.ohm===d.ohm);
 const template=q=>({label:q.product,modelId:q.id,shape:q.shape,w:q.w,h:q.h,outerW:q.outerW,outerH:q.outerH,depth:q.depth});
 const templates=()=>Accessories.catalog.concat(modelData.filter(q=>q.product).map(template));
 const fitting=a=>{
  const product=byId(a.modelId)?.product;
  return {accessory:a,brand:'Zubehör',model:product||a.label,ohm:product?0:a.mount?.meshKey||[a.shape,a.w,a.h,a.outerW,a.outerH,a.depth].join('/'),cut:a.w,outer:Math.max(a.outerW,a.outerH),depth:a.depth};
 };
 const target=q=>q.product?fitting(template(q)):stock.find(d=>d.brand===q.brand&&d.model===q.model&&d.ohm===q.ohm);
 const ready=q=>CadMesh.get(target(q));
 const get=(k,f)=>{try{return JSON.parse(localStorage.getItem('cm-model-'+k)??'null')??f;}catch{return f;}};
 const put=(k,v)=>{try{localStorage.setItem('cm-model-'+k,JSON.stringify(v));}catch{}};
 const enabled=()=>!!globalThis.desktopAPI?.model&&get('auto',true);
 const dropped=new Set([].concat(get('drop',[])));
 const messages=new Map(),pending=new Map();
 let active=null,loaded=false;
 function ignore(d,value=true){
  const q=spec(d);if(!q)return;
  if(value){dropped.add(q.id);pending.delete(q.id);messages.delete(q.id);}else dropped.delete(q.id);
  put('drop',[...dropped]);
 }
 function state(q){
  const m=ready(q);
  if(m?.unsaved)return 'Nur für diese Sitzung';
  if(m)return m.sha256?'Hersteller · lokal':'Eigene Datei';
  return messages.get(q.id)||(dropped.has(q.id)?'Gelöst':active===q?'In Arbeit …':pending.has(q.id)?'Wartet':'Verfügbar');
 }
 function refresh(){
  if($('modelList')){
   for(const e of $('modelList').querySelectorAll('[data-status]'))e.textContent=state(byId(e.dataset.status));
   $('modelProgress').textContent=progress();
  }
  if($('cadStatus')&&spec(cadChosen))$('cadStatus').textContent=state(spec(cadChosen));
  if($('modelCount'))$('modelCount').textContent=progress();
 }
 function progress(){return registry.filter(ready).length+' / '+registry.length+' zugeordnet'+(active?' · '+(active.product||active.model):'');}
 async function pump(){
  if(active||!loaded)return;
  while(pending.size){
   const [id,forced]=pending.entries().next().value;
   pending.delete(id);const q=byId(id);
   if(!q||dropped.has(id)||ready(q)||!forced&&!enabled())continue;
   active=q;messages.set(id,'Lade Herstellerdatei …');refresh();
   try{
    const twin=registry.find(v=>v.sha256===q.sha256&&ready(v)?.sha256===q.sha256);
    let src;
    if(twin)src=ready(twin).src;
    else{
     const bytes=await appApi.model(id);
     messages.set(id,'Berechne 3D-Modell …');refresh();
     const raw=bytes instanceof ArrayBuffer?bytes:bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
     src=(await ModelImport.parse(id+'.'+q.format,raw)).src;
    }
    const d=target(q);
    if(!ready(q)&&!dropped.has(id)){
     const m=CadMesh.attach(d,{src,name:id+'.step',axis:q.axis,offset:q.offset,sha256:q.sha256});
     try{await CadMesh.save(d);}catch{m.unsaved=true;notify('Speicher voll. Modell nur für diese Sitzung verfügbar.');}
     if($('cadStatus')&&spec(cadChosen)===q&&modal.open)cadDialog(cadChosen);
     if(tab==='inside'&&(p.accessories?.some(a=>a.modelId===id)||Box.groups(p).some(g=>spec(g.driver)===q)))render();
    }
    messages.delete(id);
   }catch(e){messages.set(id,String(e.message||'Fehler beim Abruf').replace(/^.*?Error: /,'').slice(0,170));}
   finally{active=null;refresh();}
   if(pending.size){setTimeout(pump,320);return;}
  }
  refresh();
 }
 function enqueue(id){
  if(!globalThis.desktopAPI?.model)return;
  const list=id?[byId(id)]:registry.slice().sort((a,b)=>a.bytes-b.bytes);
  for(const q of list)if(q&&q!==active&&!ready(q)){
   if(id)ignore(target(q),false);
   if(dropped.has(q.id))continue;
   messages.delete(q.id);
   pending.set(q.id,!!id||pending.get(q.id)||false);
  }
  if(id&&pending.has(id)){
   const tail=[...pending];pending.clear();pending.set(id,true);for(const [k,v] of tail)pending.set(k,v);
  }
  refresh();pump();
 }
 function toggle(on){
  put('auto',on);if(on)enqueue();else{pending.clear();refresh();}
 }
 function dashboard(){
  const auto=!!appApi?.model;
  const rows=registry.map(q=>'<tr><td>'+button('cadItem:'+q.id,'box',q.product||q.brand+' '+q.model+' · '+q.ohm+' Ω','link')+'</td><td>'+q.format+' · '+fmt(q.bytes/1e6,1)+' MB</td><td data-status="'+q.id+'">'+esc(state(q))+'</td></tr>');
  show('3D-Modelle der Hersteller','<div id="modelList"><h3 id="modelProgress">'+esc(progress())+'</h3>'+
   (auto?'<label class="row btns"><input id="modelAuto" type="checkbox" '+(enabled()?'checked':'')+'> Fehlende Modelle beim Start automatisch laden</label>'+
   note('Rund 206 MB bei der ersten vollständigen Einrichtung. Die Windows-App fragt nur die hinterlegten Herstelleradressen ab. Beim Abschalten endet der Abruf nach dem laufenden Modell. Eigene Dateien und gelöste Zuordnungen bleiben erhalten.')+
   button('cadRetry','rotate','Fehlende Modelle laden','normal btns'):note('Automatischer Abruf in der Windows-App. Hier kannst du die Herstellerseite aufrufen und STEP oder STL lokal laden.'))+
   '<table class="modelGrid"><thead><tr><th>Chassis oder Einbauteil</th><th>Datei</th><th>Status</th></tr></thead><tbody>'+rows.join('')+'</tbody></table></div>',true);
 }
 async function start(){
  try{await CadMesh.load();}catch{if(enabled())notify('Lokaler Modellspeicher nicht verfügbar.');}
  loaded=true;if(tab==='inside')render();
  if(enabled())enqueue();
 }
 return {byId,spec,templates,fitting,target,progress,ignore,start,dashboard,enqueue,toggle,state,refresh};
})();
