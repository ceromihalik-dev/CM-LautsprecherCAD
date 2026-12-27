'use strict';
const {shell,app, BrowserWindow, ipcMain, dialog, Menu, session}=require('electron');
const {randomUUID}=require('node:crypto'),fs=require('node:fs/promises'),path=require('node:path');
const page=path.join(__dirname,'cm-lautsprechercad.html');
const pageURL=require('node:url').pathToFileURL(page).href;
const windows=new Set(), allowed=new Set(['zip','cmls','cmnest','json','csv','svg','pdf','html']);
app.setName('CM LautsprecherCAD');
app.setAppUserModelId('CM.LautsprecherCAD.Desktop');
const updates=require('./updates-ui.cjs')({app,windows,dialog:{
  showMessageBox(w,{message,detail,buttons,cancelId,kind}){
    return dialog.showMessageBox(w,{type:kind==='error'?'error':buttons.length>1?'question':'info',
      title:'CM LautsprecherCAD',message,detail:detail||'',buttons,cancelId:cancelId??0,noLink:true});
  }
}});
function handle(key,handler){
  ipcMain.handle(key,(e,...args)=>{
    const w=BrowserWindow.fromWebContents(e.sender);
    if(!windows.has(w)||e.senderFrame!==e.sender.mainFrame||e.senderFrame.url!==pageURL)throw Error('Ungültige Quelle');
    return handler(w,...args);
  });
}
async function save(w,name,bytes){
  if(typeof name!=='string'||path.basename(name)!==name||/[<>:"|?*]/.test(name)||!(bytes instanceof Uint8Array)||bytes.length>128*1024*1024)throw Error('Datei ungültig');
  const ext=path.extname(name).slice(1).toLowerCase();
  if(!allowed.has(ext))throw Error('Unbekannter Dateityp');
  const result=await dialog.showSaveDialog(w,{defaultPath:name,filters:[{name:ext.toUpperCase(),extensions:[ext]}]});
  if(result.canceled||!result.filePath)return false;
  const target=result.filePath;
  if(path.extname(target).toLowerCase()!=='.'+ext)throw Error('Dateiendung muss .'+ext+' sein');
  const temp=path.join(path.dirname(target),'.cmls-'+randomUUID()+'.tmp');
  try{await fs.writeFile(temp,bytes,{flag:'wx',flush:true});await fs.rename(temp,target);return true;}
  finally{await fs.unlink(temp).catch(()=>{});}
}
handle('save',save);
handle('model',(_,id)=>require('./models.cjs').load(id));
const sources=new Set(require('./sources.json'));
function shopQuery(url){
 if(typeof url!=='string'||url.length>3000||!url.startsWith('https://www.google.com/search?q='))return false;
 const s=new URL(url);
 return !s.hash&&s.searchParams.size===1&&/^site:(conrad[.]de|reichelt[.]de|pollin[.]de|tme[.]eu|lautsprechershop[.]de|soundimports[.]eu|thomann[.]de|ebay[.]de) [^\r\n]+$/.test(s.searchParams.get('q'));
}
handle('source',async(w,url)=>{if(!(sources.has(url)||shopQuery(url))||new URL(url).protocol!=='https:')throw Error('Keine freigegebene Quelle.');await shell.openExternal(url);});
handle('pdf',async(w,name)=>save(w,name,await w.webContents.printToPDF({printBackground:true,preferCSSPageSize:true,pageSize:'A4'})));
handle('updates',w=>updates.check(w,true));
handle('state',()=>updates.state());
handle('auto',async(w,value)=>{await updates.setAuto(value===true);return updates.state();});
function openWindow(file){
  if(updates.blockNew())return;
  const w=new BrowserWindow({width:1550,height:990,minWidth:970,minHeight:660,backgroundColor:'#181b20',show:false,
    icon:path.join(__dirname,'speaker.ico'),webPreferences:{preload:path.join(__dirname,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false,webviewTag:false}});
  windows.add(w);
  const c=w.webContents;
  c.on('will-navigate',e=>e.preventDefault());
  c.setWindowOpenHandler(()=>({action:'deny'}));
  c.on('will-prevent-unload',e=>{
    if(dialog.showMessageBoxSync(w,{type:'warning',message:'Ungespeicherten Entwurf verwerfen?',buttons:['Zurück','Verwerfen'],defaultId:0,cancelId:0})===1)e.preventDefault();
  });
  w.on('closed',()=>windows.delete(w));
  w.once('ready-to-show',()=>w.show());
  w.loadFile(page).then(async()=>{
    if(file)try{
      const meta=await fs.stat(file);
      if(!meta.isFile()||meta.size>1024*1024*4)throw Error('Ungültige Größe');
      c.send('document',await fs.readFile(file,'utf8'));
    }catch{dialog.showErrorBox('Projekt öffnen','Datei nicht lesbar oder größer als 4 MB.');}
    if(windows.size===1)updates.startup(w);
  }).catch(err=>dialog.showErrorBox('Programmstart',String(err)));
}
const arg=argv=>argv.slice(1).find(p=>path.isAbsolute(p)&&path.extname(p).toLowerCase()==='.cmls');
if(process.platform==='win32'&&!app.requestSingleInstanceLock()){app.quit();}else{
 app.on('second-instance',(_,argv)=>{const f=arg(argv);if(f&&app.isReady())openWindow(f);else [...windows][0]?.focus();});
 app.whenReady().then(async()=>{
   Menu.setApplicationMenu(null);
   session.defaultSession.setPermissionRequestHandler((wc,p,cb)=>cb(false));
   session.defaultSession.setPermissionCheckHandler(()=>false);
   await updates.init();openWindow(arg(process.argv));
 });
 app.on('window-all-closed',()=>app.quit());
}
