// Run from a test copy of the bundled resources/app folder as electron desktop.cjs.
const {app,dialog,shell}=require('electron');
let opened;
shell.openExternal=async url=>{opened=url;};
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const file=require('node:path').join(app.getPath('temp'),'cm-lsc-check-'+process.pid);
dialog.showSaveDialog=async(w,o)=>({canceled:false,filePath:file+require('node:path').extname(o.defaultPath)});
dialog.showErrorBox=(m,n)=>{console.error(m,n);app.exit(2);};
app.on('browser-window-created',(_,win)=>{
 const c=win.webContents;
 c.on('did-fail-load',(_,code,msg)=>{console.error(code,msg);app.exit(2);});
 c.on('did-finish-load',async()=>{
  try{
   assert(await c.executeJavaScript("!!window.desktopAPI && window.cmReadyForUpdate(false) && r.panels.length===4 && !!document.querySelector('#model svg')"));
   const result=await c.executeJavaScript("window.desktopAPI.state()");
   assert.equal(typeof result.automatic,'boolean');
   await c.executeJavaScript("window.desktopAPI.source(stock[0].source)");
   assert.equal(opened,await c.executeJavaScript("stock[0].source"));
   await assert.rejects(c.executeJavaScript("window.desktopAPI.source('https://example.org/')"));
   await c.executeJavaScript("window.desktopAPI.source(Purchase.driver(p.bass).links[1].url)");
   assert(opened.includes('reichelt.de'));
   await c.executeJavaScript("window.desktopAPI.source(Purchase.driver(p.bass).direct[0].url)");
   assert.equal(opened,await c.executeJavaScript("Purchase.driver(p.bass).direct[0].url"));
   await assert.rejects(c.executeJavaScript("window.desktopAPI.source('https://www.google.com/search?q=site%3Aexample.org%20test')"));
   console.log('PASS Electron preload + IPC + render + source allowlist');
   for(const [op,ext] of [['save','.cmls'],['nest','.cmnest'],['zip','.zip'],['pdf','.pdf']]){
    await c.executeJavaScript('output('+JSON.stringify(op)+')');
    const data=await fs.readFile(file+ext);
    console.log(op,data.length);assert(data.length>900);
    if(op==='pdf')assert(data.toString('ascii',0,4)==='%PDF');
    await fs.unlink(file+ext);
   }
   await c.executeJavaScript('showHandbook();printHandbook()');
   const manual=await fs.readFile(file+'.pdf');
   assert(manual.toString('ascii',0,4)==='%PDF'&&manual.length>45000);
   assert.equal(await c.executeJavaScript('document.querySelectorAll(".manualPage").length'),25);
   await fs.unlink(file+'.pdf');
   console.log('PASS Electron file writes and printToPDF');app.exit(0);
  }catch(e){console.error(e);app.exit(1);}
 });
});
require('./main.cjs');
