'use strict';
// Run with Electron from a disposable copy of resources/app. CM_CAD_FIXTURES
// holds the manufacturer's original files named by SHA-256, never committed.
const {app,dialog}=require('electron'),fs=require('node:fs/promises'),path=require('node:path');
const assert=require('node:assert/strict');
const db=require('./model-index.json');
const seen=new Set(),sleep=t=>new Promise(r=>setTimeout(r,t));
global.fetch=async url=>{
 const q=db.find(q=>q.url===url);if(!q)throw Error('offline');
 assert(!seen.has(q.sha256));seen.add(q.sha256);
 return new Response(await fs.readFile(path.join(process.env.CM_CAD_FIXTURES,q.sha256)));
};
dialog.showErrorBox=(m,n)=>{console.error(m,n);app.exit(2);};
app.on('browser-window-created',(_,win)=>{
 const c=win.webContents;
 c.once('did-finish-load',async()=>{
  try{
   const ev=s=>c.executeJavaScript(s);
   await assert.rejects(ev("desktopAPI.model('https://example.org/a.stp')"));
   let last='';
   for(let i=0;i<1200;i++){
    const progress=await ev('ModelManager.progress()');
    if(progress!==last){console.log(progress);last=progress;}
    if(progress.startsWith(db.length+' / '+db.length+' '))break;
    if(i>10&&!progress.includes(' · ')&&!(await ev("modelData.some(q=>ModelManager.state(q)==='Wartet')"))){
     console.log(await ev("modelData.map(q=>[q.id,ModelManager.state(q)]).filter(a=>!a[1].includes('lokal'))"));
     throw Error('Model queue halted early');
    }
    await sleep(900);
   }
   assert.equal(seen.size,new Set(db.map(q=>q.sha256)).size);
   assert(await ev('modelData.every(q=>CadMesh.get(ModelManager.target(q))?.sha256===q.sha256)'));
   await ev("act('accessory');act('partAdd:8');act('inside')");
   assert.equal(await ev("document.querySelectorAll('#cadViewport [data-cad-model]').length"),1);
   console.log('PASS',seen.size,'downloads for',db.length,'articles with real manufacturer files');
   app.exit(0);
  }catch(e){console.error(e);app.exit(1);}
 });
});
require('./main.cjs');
