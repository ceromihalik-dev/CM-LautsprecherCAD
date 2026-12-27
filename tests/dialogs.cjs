'use strict';
// Run in an isolated copy of the bundled resources/app folder with a temporary
// --user-data-dir. Exercise real Electron windows, preload IPC, prompts and disk
// writes. No downloads, installer, external browser or native save picker.
const {app,dialog,shell}=require('electron');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {once}=require('node:events');
const {setTimeout:pause}=require('node:timers/promises');
const output=path.join(app.getPath('userData'),'dialog-check.cmls');
const external=[];
let saveMode='cancel',saves=0,updateMode='current',downloads=0,finished=false;
function fail(e){console.error('FAIL',e);app.exit(1);}
dialog.showErrorBox=(title,body)=>fail(title+' '+body);
dialog.showMessageBox=async()=>fail('Unerwarteter nativer Dialog');
shell.openExternal=async url=>{external.push(url);};
dialog.showSaveDialog=async(win,options)=>{
 assert(options.defaultPath.endsWith('.cmls'));saves++;
 if(saveMode==='cancel')return {canceled:true};
 if(saveMode==='edit'){
  await win.webContents.executeJavaScript('changed(()=>{p.title="Neue Änderung"})',true);
  return {canceled:false,filePath:output};
 }
 const filePath=saveMode==='error'?path.join(output,'missing.cmls'):output;
 return {canceled:false,filePath};
};
// Leave the automatic model queue suspended for the life of this test.
require('./models.cjs').load=()=>new Promise(()=>{});
// Keep the real update controller and app prompts, mock GitHub and the
// packaged Windows environment so the same flow is testable on Linux.
const realController=require('./updates-ui.cjs');
const backend={
 current:require('./package.json').version,cleanup:async()=>{},
 latest:async()=>{
  if(updateMode==='error')throw Error('Offline');
  return updateMode==='current'?null:{version:'99.0.0',size:12000000};
 },
 download:async(_,opts)=>{
  downloads++;opts.progress(42);
  return new Promise((resolve,reject)=>opts.signal.addEventListener('abort',()=>reject(opts.signal.reason),{once:true}));
 },
 launch:async()=>fail('Unerwarteter Installationsversuch')
};
require.cache[require.resolve('./updates-ui.cjs')].exports=options=>{
 const controller=realController({...options,backend,platform:'win32',
  app:{isPackaged:true,getPath:key=>app.getPath(key),quit:()=>fail('Unerwarteter Neustart')}});
 return {...controller,startup:()=>{}};
};
async function waitFor(test,description){
 const deadline=Date.now()+4500;
 while(Date.now()<deadline){
  if(await test())return;
  await pause(25);
 }
 throw Error('Zeitüberschreitung bei '+description);
}
function ui(win){
 const c=win.webContents;
 const run=js=>c.executeJavaScript(js,true);
 const wait=js=>waitFor(()=>run(js),js);
 const click=selector=>run('document.querySelector('+JSON.stringify(selector)+').click()');
 const action=op=>click('button[data-do="'+op+'"]');
 const promptText='document.querySelector(".cmPrompt[open] h3")?.textContent';
 const prompt=title=>wait('('+promptText+'||"").includes('+JSON.stringify(title)+')');
 const answer=i=>click('.cmPrompt[open] .cmActions button[data-index="'+i+'"]');
 const noPrompt=()=>wait('!document.querySelector(".cmPrompt[open]")');
 const escape=async()=>{
  win.show();win.focus();c.focus();
  c.sendInputEvent({type:'keyDown',keyCode:'Escape'});
  c.sendInputEvent({type:'keyUp',keyCode:'Escape'});
  await noPrompt();
 };
 async function edit(title){
  await run('document.getElementById("title").value='+JSON.stringify(title)+';document.getElementById("title").dispatchEvent(new Event("change",{bubbles:true}))');
  assert(await run('dirty && p.title==='+JSON.stringify(title)));
 }
 async function request(){
  win.close();await prompt('Änderungen speichern');
  assert.equal(await run('document.querySelectorAll(".cmPrompt[open]").length'),1);
  assert.equal(await run('document.activeElement.dataset.index'),'0');
 }
 return {run,wait,click,action,prompt,answer,noPrompt,escape,edit,request};
}
async function test(win){
 const a=ui(win);
 await a.wait('!!window.desktopAPI && !!window.cmRequestClose && !!document.querySelector("#model svg")');
 assert(await a.run('window.cmReadyForUpdate(false)'));
 await a.action('about');
 for(const [key,expected] of [
  ['author','https://github.com/ceromihalik-dev'],
  ['project','https://github.com/ceromihalik-dev/CM-LautsprecherCAD'],
  ['donate','https://www.paypal.com/donate/?hosted_button_id=Y39Q96VMSJWG2']
 ]){
  await a.action('web:'+key);await waitFor(()=>external.includes(expected),'Link '+key);
 }
 await a.action('close');
 console.log('PASS Profil, Projekt und Spendenlink per IPC');
 async function updates(){
  await a.action('updates');await a.wait('modal.open && !!document.getElementById("automatic")');
 }
 async function idle(){await a.wait('autoState?.phase==="idle" && !document.querySelector(".syncNote,.cmPrompt[open]")');}
 async function check(mode){
  updateMode=mode;await updates();await a.action('checkUpdate');
 }
 await updates();
 for(const enabled of [false,true]){
  await a.click('#automatic');
  await a.wait('autoState.automatic==='+enabled);
  assert.equal((await a.run('desktopAPI.state()')).automatic,enabled);
 }
 await a.action('web:release');
 await waitFor(()=>external.some(x=>x.startsWith('https://github.com/ceromihalik-dev/CM-LautsprecherCAD/releases')),'Versionshinweise');
 await a.action('checkUpdate');await a.prompt('ist aktuell');await a.answer(0);await idle();
 await check('error');await a.prompt(require('./native.json').de.labels.failed);await a.answer(0);await idle();
 await check('offer');await a.prompt('99.0.0');
 assert.equal(await a.run('document.activeElement.dataset.index'),'1');
 await a.escape();await idle();assert.equal(downloads,0);
 await check('offer');await a.prompt('99.0.0');await a.answer(0);
 await a.wait('autoState.phase==="download" && autoState.progress===42');await updates();
 assert.equal(await a.run('document.querySelector("#cmPC").textContent'),'42 %');
 await a.action('checkUpdate');await a.prompt('Download abbrechen');await a.escape();
 assert.equal((await a.run('desktopAPI.state()')).phase,'download');
 await updates();await a.action('checkUpdate');await a.prompt('Download abbrechen');await a.answer(1);
 await a.prompt('abgebrochen');await a.answer(0);await idle();assert.equal(downloads,1);
 await a.edit('Ungespeichertes Projekt');
 await check('offer');await a.prompt('99.0.0');await a.answer(0);
 await a.prompt('Bitte zuerst');await a.answer(0);await idle();
 assert.equal(downloads,1);assert(await a.run('dirty'));
 console.log('PASS Update, Fehler, Ablehnen, Fortschritt, Abbrechen und Schutz ungespeicherter Projekte');
 await a.request();win.close();await pause(100);
 assert.equal(await a.run('document.querySelectorAll(".cmPrompt[open]").length'),1);
 await a.escape();assert(await a.run('dirty'));
 await a.request();await a.answer(0);await a.noPrompt();assert(await a.run('dirty'));
 assert.equal(saves,0);
 await a.request();await a.answer(2);await waitFor(()=>saves===1,'Speichern unter');
 await a.noPrompt();assert(await a.run('dirty'));
 await assert.rejects(fs.stat(output),{code:'ENOENT'});
 saveMode='error';await a.request();await a.answer(2);await a.prompt('Speichern fehlgeschlagen');
 await a.answer(0);await a.noPrompt();assert(await a.run('dirty'));assert.equal(saves,2);
 console.log('PASS Escape, Abbrechen, abgebrochene Dateiauswahl und Schreibfehler');
 saveMode='edit';await a.request();await a.answer(2);
 await waitFor(()=>fs.access(output).then(()=>true,()=>false),'erste Projektversion');
 assert.equal(JSON.parse(await fs.readFile(output,'utf8')).project.title,'Ungespeichertes Projekt');
 assert(await a.run('dirty && p.title==="Neue Änderung"'));
 console.log('PASS Änderungen während des Speicherns bleiben offen');
 // Keep a second real document open to check both close choices in one run.
 const seed=path.join(app.getPath('userData'),'seed.cmls');
 await fs.writeFile(seed,await a.run('projectDoc()'));
 const created=once(app,'browser-window-created');
 app.emit('second-instance',{},[process.execPath,seed]);
 const [,second]=await created,b=ui(second);
 await once(second.webContents,'did-finish-load');
 await b.wait('p.title==="Neue Änderung" && !dirty');
 saveMode='save';await a.request();
 const saved=once(win,'closed');await a.answer(2);await saved;assert.equal(saves,4);
 assert.equal(JSON.parse(await fs.readFile(output,'utf8')).project.title,'Neue Änderung');
 console.log('PASS Speichern und schließen mit echter Projektdatei');
 await b.edit('Wird verworfen');await b.request();
 const discarded=once(second,'closed');await b.answer(1);await discarded;
 assert.equal(saves,4);
 assert.equal(JSON.parse(await fs.readFile(seed,'utf8')).project.title,'Neue Änderung');
 await Promise.all([fs.unlink(output),fs.unlink(seed)]);
 console.log('PASS Verwerfen ohne Speichern');
 finished=true;app.exit(0);
}
app.on('before-quit',e=>{if(!finished)e.preventDefault();});
app.once('browser-window-created',(_,win)=>{
 win.webContents.once('did-fail-load',(_,code,msg)=>fail(code+' '+msg));
 win.webContents.once('did-finish-load',()=>test(win).catch(fail));
});
setTimeout(()=>fail('Testlauf unvollständig'),30000).unref();
require('./main.cjs');
