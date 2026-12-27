'use strict';
let closingDoc=null;
function appPrompt(o){
 const close=o.kind==='exit',offer=o.kind==='offer',bad=o.kind==='error';
 const dlg=document.createElement('dialog');
 dlg.className='cmPrompt';dlg.setAttribute('aria-label',o.message);
 const title=close?'Projekt schließen':'GitHub-Updates';
 const chip=offer?esc(o.from)+' &nbsp; → &nbsp; '+esc(o.to)+' &nbsp; · &nbsp; '+esc(o.mb)+' MB':'CM LautsprecherCAD &nbsp; · &nbsp; '+esc(VERSION);
 const safe=o.cancelId??0;
 dlg.innerHTML='<div class="dialog-top"><h2>'+title+'</h2><button class="icon" aria-label="Abbrechen" data-index="'+safe+'">'+icon('x')+'</button></div>'+
  '<div class="cmFocus"><div class="cmTile">'+icon(close?'folder':bad?'help':offer?'download':'rotate')+'</div><div><small>'+chip+'</small><h3>'+esc(o.message)+'</h3>'+
  (o.detail?'<p>'+esc(o.detail)+'</p>':'')+'</div></div>'+
  '<div class="cmActions">'+o.buttons.map((b,i)=>'<button data-index="'+i+'" class="'+(close&&i===1?'link danger':i===(close?2:0)?'primary':'normal')+'">'+
  (close&&i===2?icon('save'):offer&&i===0?icon('download'):'')+esc(b)+'</button>').join('')+'</div>';
 document.body.appendChild(dlg);
 return new Promise(resolve=>{
  let done=false;
  function end(i){if(done)return;done=true;dlg.close();dlg.remove();resolve(i);}
  dlg.addEventListener('cancel',e=>{e.preventDefault();end(safe);});
  dlg.addEventListener('click',e=>{const b=e.target.closest('button[data-index]');if(b)end(+b.dataset.index);});
  dlg.showModal();dlg.querySelector('.cmActions [data-index="'+safe+'"]').focus();
 });
}
window.cmRequestClose=async()=>{
 if(!appApi)return false;
 document.activeElement?.blur();
 if(drag||partDrag||cadDrag||printing){notify('Laufende Bearbeitung zuerst beenden.');return false;}
 if(!dirty){closingDoc=projectDoc();return true;}
 const before=projectDoc();
 const answer=await appPrompt({kind:'exit',message:'Änderungen speichern?',detail:'„'+p.title+'“ enthält ungespeicherte Änderungen. Beim Verwerfen gehen sie verloren.',buttons:['Abbrechen','Verwerfen','Speichern und schließen'],cancelId:0});
 if(!answer||before!==projectDoc())return false;
 if(answer===2){
  try{if(!await saveProject()||dirty)return false;}
  catch(e){await appPrompt({kind:'exit',message:'Speichern fehlgeschlagen',detail:e.message,buttons:['Zurück zum Projekt']});return false;}
 }
 if(before!==projectDoc())return false;
 closingDoc=before;return true;
};
function infoOpen(key){
 if(!Object.hasOwn(infoLinks,key))return;
 const url=infoLinks[key];if(appApi)return appApi.source(url);
 window.open(url,'_blank','noopener,noreferrer');
}
function infoButtons(){
 return '<div class="cmLinks">'+button('web:author','external','C. Mihalik','normal')+button('web:project','external','GitHub-Projekt','normal')+button('web:donate','heart','Mit PayPal spenden','primary')+'</div>';
}
function showInfo(){
 show('Über CM LautsprecherCAD','<div class="cmFocus inset"><div class="cmTile">'+icon('speaker')+'</div><div><small>Version '+VERSION+'</small><h3>CM LautsprecherCAD</h3><p>Entwickelt von C. Mihalik für den Selbstbau von HiFi-, PA- und Fahrzeuglautsprechern. Die Bibliothek umfasst '+stock.length+' Chassisprofile.</p></div></div>'+
 infoButtons()+note('Mit einer freiwilligen Spende unterstützt du die Weiterentwicklung.')+
 '<div class="divider"></div>'+rowItem('help','help','Hilfe durchsuchen','Anleitungen, Beispiele und Tastenkürzel · F1')+
 rowItem('manual','print','Benutzerhandbuch als PDF','Für Bildschirm und Werkstatt')+
 '<div class="divider"></div>'+[['Schriften · DM Sans und DM Mono',fontInfo],['STEP · Open CASCADE und Lizenzen',stepLegal]].map(([key,v])=>'<details class="cmLicense"><summary>'+key+'</summary><pre>'+esc(v)+'</pre></details>').join(''));
}
async function showUpdate(){
 if(appApi)autoState=await appApi.state();
 show('GitHub-Updates','<div class="cmFocus inset"><div class="cmTile">'+icon('rotate')+'</div><div><small>Windows x64 · stabil</small><h3>Installiert · '+VERSION+'</h3><p>Aktualisierungen über '+esc(repository)+'. Die Installation startet nach deiner Bestätigung.</p></div></div>'+
  (appApi?'<label class="row btns"><input type="checkbox" id="automatic" '+(autoState.automatic?'checked':'')+'> Beim Start automatisch prüfen</label>'+updateMeter()+button('checkUpdate','rotate',autoState.phase==='download'?'Download abbrechen':'Jetzt prüfen','primary full btns'):
  note('In der Offline-Datei kannst du die aktuelle Version direkt bei GitHub herunterladen.'))+
  button('web:release','external','Versionshinweise auf GitHub','link btns'));
 updateProgress(autoState);
}
const updateMeter=()=>'<div id="cmMeter" hidden><div class="heading"><b id="cmPhase"></b><span id="cmPC"></span></div><progress max="100"></progress></div>';
function updateProgress(v){
 if(v?.phase!=='check')document.querySelector('.syncNote')?.remove();
 const el=$('cmMeter');if(!el||!v)return;
 const title={check:'Prüfe Version …',offer:'Update verfügbar',download:'Lade Setup …',install:'Installation startet …'}[v.phase];
 el.hidden=!title;
 if(!title){const b=el.parentElement.querySelector('[data-do=checkUpdate]');if(b){b.disabled=false;b.querySelector('span').textContent='Jetzt prüfen';}return;}
 $('cmPhase').textContent=title;
 $('cmPC').textContent=v.phase==='download'?v.progress+' %':'';
 const bar=el.querySelector('progress');if(v.phase==='download')bar.value=v.progress;else bar.removeAttribute('value');
 const b=el.parentElement.querySelector('[data-do="checkUpdate"]');
 if(b){b.querySelector('span').textContent=v.phase==='download'?'Download abbrechen':'Jetzt prüfen';b.disabled=!['idle','download'].includes(v.phase);}
}
async function monitorUpdate(){
 if(!appApi)return;
 if(autoState?.phase==='download')return appApi.updates();
 const toast=document.createElement('div');toast.className='syncNote';
 toast.innerHTML=icon('rotate')+'GitHub wird geprüft …';document.body.appendChild(toast);
 try{await appApi.updates();}finally{toast.remove();}
}
