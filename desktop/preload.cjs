const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('desktopAPI',{
 model:id=>ipcRenderer.invoke('model',id),
 source:url=>ipcRenderer.invoke('source',url),
 save:(name,data)=>ipcRenderer.invoke('save',name,data),
 pdf:name=>ipcRenderer.invoke('pdf',name),
 updates:()=>ipcRenderer.invoke('updates'),state:()=>ipcRenderer.invoke('state'),
 auto:v=>ipcRenderer.invoke('auto',v),
 onPrompt:fn=>ipcRenderer.on('prompt',(_,v)=>fn(v)),
 answer:(token,index)=>ipcRenderer.invoke('answer',token,index),
 onState:fn=>ipcRenderer.on('update-state',(_,v)=>fn(v)),
 onOpen:fn=>ipcRenderer.on('document',(_,v)=>fn(v))
});
