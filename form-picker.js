'use strict';
// The same cabinet names, aliases and search apply to both entry points.
// Presets are starting projects, never extra values for p.type or p.form.
const baseForms={
 sealed:{name:'Geschlossen',info:'Dichtes Gehäuse ohne Reflexöffnung.',alias:'geschlossen sealed CB geschlossenes Gehäuse'},
 reflex:{name:'Bassreflex',info:'Mit rundem, ovalem oder eckigem Kanal.',alias:'Bassreflex Reflexrohr BR Port Schlitz vented'}
};
const basicForm=id=>Object.hasOwn(baseForms,id);
const activeForm=()=>p.form?.id||(p.type==='Bassreflex'?'reflex':'sealed');
const cabinetGroups=[['Grundformen',['sealed','reflex']],...formGroups];
const formName=id=>basicForm(id)?baseForms[id].name:Forms.defs[id].name;
function cabinetPreset(id,reuse=false){
 if(!basicForm(id))return shapePreset(id,reuse);
 const q=Object.assign(preset(),{type:baseForms[id].name,title:formName(id)+' · 17 cm',tweet:null,boxes:1,loss:1.2});
 if(reuse&&p.bass){
  Object.assign(q,{title:formName(id)+' · '+p.bass.model.slice(0,49),material:p.material,boxes:p.boxes,mode:p.mode});
  return Assembly.edit(q,'replace','lf',p.bass);
 }
 return q;
}
function starter(i){
 return i===6?tenPreset():i>=4?multiPreset(i-1):preset(Box.modes[i]);
}
function formEntry(id){
 const def=Forms.defs[id],base=basicForm(id),q=cabinetPreset(id);
 const alias=base?baseForms[id].alias+' Standard Grundform':id==='fold18'?'Achenbach Falthorn Subhorn 18':
  id==='floor15'||id==='slant15'?'Jobst JM-Sub15K v2 Bassreflex':def.top?'CD-11Fe CD-11Nd CD10Nd TD-194 PA Trapez Horn 2 Wege Zweiwege':
  id==='floor215'?'Bassreflex Doppelbass':id==='tl'?'TML Transmission Line':id==='bp4'?'BP4':id==='bp6'?'BP6':'';
 return {id,name:formName(id),info:base?baseForms[id].info:formInfo[id],alias,q};
}
function exampleEntry(i){
 const q=starter(i),id='example'+i;
 const name=[...Box.modes,'3 Wege','4 Wege','10 Chassis'][i];
 return {id,name:name+' · '+q.title,info:q.type+' · '+q.w+' × '+q.h+' × '+q.d+' mm',
  alias:'Beispiel Projektvorlage '+(i>=4?'Mehrwege ':'')+(i===1?'Auto Car HiFi':i===0?'2 Wege Zweiwege':''),
  q,action:'preset:'+i};
}
function shapeWords(s){
 return s.toLocaleLowerCase('de-DE').replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/×/g,'x')
  .replace(/(\d+)\s*(zoll|″|")/g,'$1').split(/\s+/).map(normal).filter(Boolean);
}
function formIndex(group,e){
 const drivers=Box.groups(e.q).map(g=>g.driver.brand+' '+g.driver.model).join(' ');
 return shapeWords([e.name,e.alias,group,e.info,drivers].join(' ')).join('');
}
const matchesForm=(node,words)=>words.every(k=>node.dataset.index.includes(k));
function listedForm(id){
 const def=Forms.defs[id];
 if(id===activeForm())return dismissFormList(true);
 if(basicForm(id)&&!p.form)return switchBase(id);
 if(p.form&&Forms.defs[p.form.id].isHorn&&def?.isHorn){
  dismissFormList(true);
  return changeHornProfile(id);
 }
 dismissFormList(true);
 const q=cabinetPreset(id);
 const action=basicForm(id)?'start:':'shape:';
 const label=d=>d.brand+' '+d.model+' · '+d.ohm+' Ω';
 let carry='';
 if(p.bass){
  const next=cabinetPreset(id,true);
  const warning=Box.solve(next).errors[0];
  carry=rowItem((basicForm(id)?'reuseBase:':'reuseShape:')+id,'swap','Mit Hauptchassis',next.count+' × '+label(p.bass))+
   (warning?callout('Mit deinem Chassis · '+esc(warning),true):'');
 }
 show('Bauform wechseln','<div class="chosenForm">'+shapeIcon(id)+'<div><h3>'+esc(formName(id))+'</h3>'+
 note(esc(basicForm(id)?baseForms[id].info:formInfo[id]))+'</div></div>'+
 note('Diese Bauform braucht einen neuen Aufbau. Maße, Zubehör und weitere Chassis kommen aus der Vorlage.'+(p.bass?' Mit deinem Hauptchassis bleiben auch Material und Boxenanzahl erhalten.':''))+
 rowItem(action+id,'box','Mit Beispielchassis',q.count+' × '+label(q.bass))+carry+
 button('close',null,'Abbrechen','normal full btns'));
}
// Standard cabinet changes remain a single undoable edit. Preserve manual driver
// centres and append just the computed vent centre when switching to reflex.
function switchBase(id){
 dismissFormList(true);
 if(modal.open)modal.close();
 if(p.form)return listedForm(id);
 if(id===activeForm())return;
 const q=structuredClone(p);
 q.type=formName(id);q.pos=null;delete q.sizing;
 if(q.auto)Assembly.fit(structuredClone(q),q);
 if(p.pos){
  const positions=structuredClone(p.pos.slice(0,Box.size(p)));
  if(id==='reflex'){
   const port=Box.solve(q).entries.find(e=>e.kind==='br');
   if(port)positions.push({x:port.x,y:port.y});
  }
  if(positions.length===Box.size(p)+Number(id==='reflex'))q.pos=positions;
 }
 changed(()=>{p=q;});
 if(r.errors.length)notify(r.errors[0]);
}
function formControl(){
 const id=activeForm();
 const more=p.form||tab==='inside'||tab==='accessory'?button('shapes','layers','Übersicht','link'):button('target','target','Tiefe aus Litern','link');
 return '<section class="formControl">'+topRow('Gehäuse',more)+
 '<button type="button" class="formCurrent" data-do="chooseForm" aria-expanded="false" aria-controls="formOptions" title="Bauform wechseln">'+shapeIcon(id)+
 '<span><small>Bauform</small><b>'+esc(formName(id))+'</b></span>'+icon('chevron')+'</button><div id="formOptions" hidden></div>'+button('volume','target','Volumen berechnen','full calcVolume')+'</section>';
}
function dismissFormList(focus=false){
 const el=$('formOptions');if(!el||el.hidden)return;
 el.hidden=true;el.replaceChildren();
 const trigger=el.previousElementSibling;
 trigger.setAttribute('aria-expanded','false');
 if(focus)trigger.focus({preventScroll:true});
}
function toggleFormList(){
 const host=$('formOptions');
 if(!host.hidden)return dismissFormList(true);
 const current=activeForm();
 const rows=cabinetGroups.map(([group,ids])=>'<div class="formFamily"><h3>'+group+'</h3>'+ids.map(id=>{
  const e=formEntry(id),on=id===current;
  const action=basicForm(id)&&!p.form?'type:'+formName(id):'chooseCabinet:'+id;
  return '<button data-do="'+action+'" data-form="'+id+'" data-index="'+esc(formIndex(group,e))+'"'+(on?' aria-current="true"':'')+'>'+
   shapeIcon(id)+'<span>'+esc(e.name)+'</span>'+(on?icon('check'):'')+'</button>';
 }).join('')+'</div>').join('');
 host.innerHTML='<div class="formFinder">'+icon('search')+'<input type="search" autocomplete="off" id="formQuery" aria-label="Bauformen durchsuchen" placeholder="Bauform suchen …"></div>'+
  '<div id="formList">'+rows+'<p class="note" hidden>Keine passende Bauform.</p></div>'+
  button('shapes','layers','Alle mit Vorschau','link full');
 host.hidden=false;host.previousElementSibling.setAttribute('aria-expanded','true');
 const input=$('formQuery'),list=$('formList');
 input.oninput=()=>{
  const keys=shapeWords(input.value);
  for(const node of list.querySelectorAll('button'))node.hidden=!matchesForm(node,keys);
  for(const group of list.querySelectorAll('.formFamily'))group.hidden=!group.querySelector('button:not([hidden])');
  list.querySelector('.note').hidden=!!list.querySelector('button:not([hidden])');
  list.scrollTop=0;
 };
 host.onkeydown=ev=>{
  if(ev.isComposing)return;
  const choices=[...list.querySelectorAll('button:not([hidden])')],i=choices.indexOf(ev.target);
  if(ev.key==='Escape'){ev.preventDefault();ev.stopPropagation();dismissFormList(true);return;}
  if(ev.key==='Enter'&&ev.target===input){
   ev.preventDefault();ev.stopPropagation();if(choices.length===1)choices[0].click();else choices[0]?.focus();return;
  }
  if(ev.key!=='ArrowDown'&&ev.key!=='ArrowUp')return;
  ev.preventDefault();ev.stopPropagation();
  if(i===0&&ev.key==='ArrowUp')input.focus();
  else choices[ev.key==='ArrowDown'?Math.min(i+1,choices.length-1):i<0?choices.length-1:i-1]?.focus();
 };
 input.focus({preventScroll:true});$('right').scrollTop=0;
 if(window.innerWidth<=710)host.scrollIntoView({block:'nearest'});
 else if(window.innerWidth<=950)$('right').scrollTop=Math.max(0,host.getBoundingClientRect().top-$('right').getBoundingClientRect().top-2);
}
document.addEventListener('click',ev=>{
 if(!ev.target.closest('.formControl'))dismissFormList();
},true);
document.addEventListener('focusin',ev=>{
 if(!ev.target.closest('.formControl')&&!ev.target.closest('#cmGuide'))dismissFormList();
});
function shapeDialog(fresh=false){
 dismissFormList();
 const groups=cabinetGroups.map(([label,ids])=>[label,ids.map(formEntry)]);
 groups.splice(1,0,['Projektvorlagen',Array.from({length:7},(_,i)=>exampleEntry(i))]);
 const tiles=groups.map(([group,entries],i)=>'<div class="formSet" data-family="'+i+'"><h3>'+group+'</h3><div class="shapeGrid">'+entries.map(e=>{
  const {id,q}=e,base=basicForm(id);
  const act=e.action||(base?(fresh?'start:':'chooseCabinet:'):'shape:')+id;
  const reuse=!fresh&&!base&&!e.action&&p.bass;
  const art=e.action&&Box.size(q)===1?(q.type==='Bassreflex'?'reflex':'sealed'):id;
  const driver=q.bass;
  const line=driver.brand+' '+driver.model+' · '+driver.ohm+' Ω';
  return '<div class="shapeTile" data-index="'+esc(formIndex(group,e))+'"><button data-do="'+act+'">'+shapeIcon(art)+
    '<span><b>'+esc(e.name)+'</b><small>'+esc(e.info)+'</small><em>'+esc(!fresh&&base&&!p.form?(id===activeForm()?'Aktive Bauform':'Im aktuellen Projekt wechseln'):line)+'</em></span></button>'+
    (reuse?button('reuseShape:'+id,'speaker','Mit Hauptchassis','link small'):'')+'</div>';
 }).join('')+'</div></div>').join('');
 show(fresh?'Neues Projekt':'Bauformen','<div class="shapeFilters"><div class="shapeTools"><div class="formFinder">'+icon('search')+
 '<input id="shapeSearch" type="search" autocomplete="off" placeholder="Bauform, Projekt oder Chassis suchen …" aria-label="Bauform oder Chassis suchen"></div><span id="shapeMatches" aria-live="polite"></span></div>'+
 '<div class="shapeTabs">'+['Alle',...groups.map(v=>v[0])].map((s,i)=>'<button data-family-filter="'+(i-1)+'" aria-pressed="'+(!i)+'" class="'+(i?'':'on')+'">'+s+'</button>').join('')+'</div></div>'+
 note(fresh?'Jede Auswahl startet ein neues Projekt mit Beispielchassis. Maße und Bestückung kannst du anschließend bearbeiten.':'Grundformen wechseln direkt im Standardprojekt. Alle Vorlagen starten einen neuen Entwurf. „Mit Hauptchassis“ übernimmt deinen Tieftöner, Material und Boxenanzahl.')+
 tiles+'<p class="note" hidden id="noShape">Kein Treffer. Wähle „Alle“ oder kürze den Suchbegriff.</p>',true);
 modal.classList.add('formBrowser');
 let sel=-1;
 const filter=()=>{
  const keys=shapeWords($('shapeSearch').value);let hits=0;
  for(const group of modal.querySelectorAll('.formSet')){
   let n=0;
   for(const tile of group.querySelectorAll('.shapeTile')){
    tile.hidden=!matchesForm(tile,keys);if(!tile.hidden)n++;
   }
   group.hidden=!n||sel!==-1&&+group.dataset.family!==sel;
   if(!group.hidden)hits+=n;
  }
  $('noShape').hidden=hits>0;$('shapeMatches').textContent=hits+' Treffer';modal.scrollTop=0;
 };
 $('shapeSearch').oninput=filter;
 $('shapeSearch').onkeydown=ev=>{
  if(ev.key!=='Enter'&&ev.key!=='ArrowDown'||ev.isComposing)return;
  ev.preventDefault();ev.stopPropagation();
  const items=modal.querySelectorAll('.formSet:not([hidden]) .shapeTile:not([hidden])>button:first-child');
  if(items.length===1&&ev.key==='Enter')items[0].click();else items[0]?.focus();
 };
 for(const b of modal.querySelectorAll('[data-family-filter]'))b.onclick=()=>{
  sel=+b.dataset.familyFilter;modal.querySelectorAll('[data-family-filter]').forEach(v=>{v.classList.toggle('on',v===b);v.setAttribute('aria-pressed',String(v===b));});filter();
 };
 filter();$('shapeSearch').focus();
}
