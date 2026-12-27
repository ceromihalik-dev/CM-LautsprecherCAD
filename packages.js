'use strict';
// ZIP32, gespeicherte Dateien in UTF-8. Keine externe Bibliothek oder Netzwerkverbindung.
const utf8=new TextEncoder(), crcTable=Uint32Array.from({length:256},(_,c)=>{for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);return c>>>0;});
function zipFiles(files){
 const locals=[],index=[];let offset=0,idxLen=0;
 const wr=(n,bytes=4)=>{const a=new Uint8Array(bytes);for(let i=0;i<bytes;i++)a[i]=(n>>>(8*i))&255;return a;};
 const h=n=>wr(n,2),z=h(0),today=new Date(),date=h((today.getFullYear()-1980)*512+32*(today.getMonth()+1)+today.getDate()),time=h(today.getHours()*2048+today.getMinutes()*32+Math.floor(today.getSeconds()/2));
 for(const [name,text] of Object.entries(files)){
  const file=utf8.encode(name),data=utf8.encode(text);let crc=-1;
  for(const n of data)crc=(crc>>>8)^crcTable[(crc^n)&255];
  const base=[h(20),h(0x800),z,time,date,wr(~crc),wr(data.length),wr(data.length),h(file.length),z];
  locals.push(wr(0x04034b50),...base,file,data);index.push(wr(0x02014b50),h(20),...base,z,z,z,wr(0),wr(offset),file);
  offset+=30+file.length+data.length;idxLen+=46+file.length;
 }
 const count=h(Object.keys(files).length),end=[wr(0x06054b50),z,z,count,count,wr(idxLen),wr(offset),z];
 const result=new Uint8Array(offset+idxLen+22);let cursor=0;
 for(const chunk of [...locals,...index,...end]){result.set(chunk,cursor);cursor+=chunk.length;}
 return result;
}
const cleanName=()=>p.title.replace(/[^\p{L}\p{N}._-]+/gu,'-').replace(/^[.-]+|[.-]+$/g,'').slice(0,68)||'Lautsprecher';
const projectDoc=()=>JSON.stringify({
 format:(globalThis.Forms?.drivers?.[p.form?.id]||p.portShape&&p.portShape!=='circle'||Box.groups(p).some(g=>g.driver.mount)||p.accessories?.some(a=>a.mount))?'CM-LautsprecherCAD-4':(p.multi||p.form||p.accessories||p.tweetCount||p.extra?.some(q=>q.wire)||(!['Parallel','Reihe','2 × 2'].includes(p.wire))||p.count>8||p.extra?.some(g=>g.qty>8))?'CM-LautsprecherCAD-3':'CM-LautsprecherCAD-2',version:VERSION,project:p},null,2);
async function saveData(name,data){
 const bytes=typeof data==='string'?utf8.encode(data):data;
 if(appApi)return appApi.save(name,bytes);
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}));
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);return true;
}
async function saveProject(){
 const data=projectDoc(),ok=await saveData(cleanName()+'.cmls',data);
 if(ok&&projectDoc()===data){dirty=false;head();footer();notify(appApi?'Projekt gespeichert.':'Projektdatei zum Download übergeben.');}
 return ok;
}
function curveCSV(){
 const s=series('bass'),g=series('delay');
 const csv=['Hz;'+s.map((_,i)=>'Variante '+(i+1)+' dB;Variante '+(i+1)+' ms').join(';')];
 for(let i=0;i<=300;i++){const f=10*50**(i/300);csv.push([f,...s.flatMap((l,j)=>[l.fn(f),g[j].fn(f)])].map(v=>v.toFixed(5).replace('.',',')).join(';'));}
 return '\ufeff'+csv.join('\r\n')+'\r\n';
}
function reportHTML(){
 return '<!doctype html><html lang="de"><head><meta charset="utf-8"><title>'+esc(p.title)+'</title><style>body{margin:0;height:auto;overflow:visible;background:#e6eced}@media screen{article{margin-block:12px!important}}</style></head><body>'+paperReport(p,r,x)+'</body></html>';
}
function inventory(){
 const cell=v=>{const s=String(v??'').replace(/[\r\n\t]/g,' ').trim();return '"'+(/^[=+@-]/.test(s)?"'":'')+s.replace(/"/g,'""')+'"';};
 return '\ufeff'+[['Hersteller','Modell','Typ','Gruppe','Je Box','Gesamt','Ohm','Quelle','Publikation','URL','Hinweise'],...Box.groups(p).map(({key,driver:d,qty})=>[d.brand,d.model,d.role,key==='lf'?'Hauptweg':key==='ht'?'Hochtöner':'Zusatz',qty,qty*p.boxes,d.ohm,d.kind,d.publication,d.source,d.note])].map(a=>a.map(cell).join(';')).join('\r\n')+'\r\n';
}
function pack(){
 if(r.errors.length)throw Error(r.errors[0]);
 const entries={...buyFiles(), 'Volumen.csv':volumeCSV(),'Chassis.csv':inventory(),'Entwurf.cmls':projectDoc(),'Bauanleitung.html':reportHTML()};
 if(p.form&&r.curve){entries['Simulation.csv']=shapeValues();entries['Kurven.txt']=r.curveLabel;}
 if(r.sim){entries['Simulation.csv']=curveCSV();entries['Kurven.txt']=series('bass').map((l,i)=>'Variante '+(i+1)+' · '+l.name).join('\r\n');}
 for(const [k,v] of Object.entries(cabinetFiles()))entries['Gehaeuse/'+k]=v;
 if(p.multi&&x){
  entries['Kammern.csv']=multiChamberCSV();
  if(x.multiRows)entries['Mehrwege-Simulation.csv']=multiCSV(x.multiRows);
  entries['Mehrwege-Hinweise.txt']=multiNotes();
 }
 if(x)for(const [k,v] of Object.entries({...x.files,...Wiring.files(p)}))entries['Weiche/'+k]=v;
 return zipFiles(entries);
}
function exportMenu(){
 const bad=!!r.errors.length;
 show('Exportieren',(bad?callout(esc(r.errors[0]),true):'')+
 rowItem('zip','layers','Werkstattpaket · ZIP','Bauanleitung, Projekt, CM Nesting, DXF, SVG, '+(p.form?'':'STL, ')+'OpenSCAD, CSV'+(x?', Weiche und Fertigungsdaten':''),bad)+
 rowItem('pdf','print','Bauplan und Anleitung · PDF',appApi?'Mehrseitige Werkstattmappe im Format DIN A4':'Über den Druckdialog als PDF speichern',bad)+
 rowItem('nest','nest','An CM Nesting übergeben','Projektdatei mit Platten, Ausschnitten und Stückzahlen',bad)+
 rowItem('cad','box','Gehäuse · ZIP','CAD-Daten und Zuschnittliste für '+p.boxes+' Box'+(p.boxes>1?'en':''),bad)+
 (x?rowItem('crossZip','chip','Frequenzweiche · ZIP','Schaltplan, KiCad, SPICE, Gerber, Bohrdaten und Stückliste je Box'):'')+
 rowItem('supplierList','external','Bezugsquellen und Einkauf','Chassis, Gehäusezubehör und Weichenbauteile für alle Boxen')+
 rowItem('save','save','Projekt speichern · .cmls','Alle Werte und gewählten Chassis zum Weiterbearbeiten')+
 '<div class="btns">'+note('Die Durchbrüche haben Nennmaße. Übernommene STEP-Bohrungen werden mit exportiert. Bohrdurchmesser, Radien und Spiel am Original prüfen. Bei Sonderbauformen mit Zubehör zeigt Plattensatz.scad die Platten einzeln.')+'</div>');
}
let printing=false;
async function output(kind){
 if(['nest','zip','pdf','cad'].includes(kind)&&r.errors.length)return tips();
 const file=cleanName();modal.close();
 if(kind==='pdf'){
  if(printing)return;printing=true;
  try{
   $('paper').innerHTML=paperReport(p,r,x);await document.fonts.ready;
   if(appApi)await appApi.pdf(file+'-Bauplan.pdf');else window.print();
  }finally{printing=false;}
  return;
 }
 if(kind==='save')return saveProject();
 let payload,ext;
 if(kind==='zip'){payload=pack();ext='-Werkstatt.zip';}
 if(kind==='cad'){payload=zipFiles(cabinetFiles());ext='-CAD.zip';}
 if(kind==='nest'){payload=Plans.files(p,r.panels)['Projekt.cmnest'];ext='.cmnest';}
 if(kind==='crossZip'&&x){payload=zipFiles({...x.files,...Wiring.files(p),...buyFiles(true)});ext='-Weiche.zip';}
 if(kind==='curveCSV'&&r.sim){payload=curveCSV();ext='-Simulation.csv';}
 if(!payload)return notify('Für diese Ausgabe fehlen Daten.');
 if(await saveData(file+ext,payload))notify(kind==='nest'?'Die .cmnest-Datei in CM Nesting öffnen.':'Export erstellt.');
}
