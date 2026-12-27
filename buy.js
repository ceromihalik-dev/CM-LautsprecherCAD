'use strict';
// URLs for user-imported projects always come from the packaged index or a fixed search form.
globalThis.Purchase=(()=>{
 const db=typeof supplierData==='undefined'?require('./suppliers.json'):supplierData;
 const dealers={'Conrad':'conrad.de','Reichelt':'reichelt.de','Pollin':'pollin.de','TME':'tme.eu','Lautsprechershop':'lautsprechershop.de','SoundImports':'soundimports.eu','Thomann':'thomann.de','Gebraucht / eBay':'ebay.de'};
 const warning='Artikel und Händler sind Beispiele. Bestand, Versand, Impedanzvariante, Einbaumaße und Belastbarkeit vor der Bestellung prüfen. Die Händlersuche öffnet eine auf den Shop begrenzte Google-Suche. Für Archivmodelle kommen Gebrauchtteile infrage.';
 const caveat='Die Werte der Simulation bleiben unverändert. Normwerte und Artikel können abweichen. Vor der Bestellung mit den tatsächlich gewählten Werten nachrechnen. Spannungsfestigkeit, Spulenwiderstand, Strom, Raster und Platz auf der Platine prüfen.';
 const format=n=>Number(n.toPrecision(6)).toString().replace('.',',');
 const delta=(v,n)=>{const a=(v/n-1)*100;return (a>0?'+':'')+format(+a.toFixed(2))+' %';};
 const search=(s,k)=>'https://www.google.com/search?q='+encodeURIComponent('site:'+dealers[k]+' '+s.replace(/[\u0000-\u001f]/g,' ').slice(0,240));
 function row(type,label,qty,query,direct=[],info='',standard=''){
  return {type,label,qty,query,direct,info,standard,links:Object.keys(dealers).map(shop=>({shop,url:search(query,shop)}))};
 }
 function driver(d,qty=1){
  const name=d.brand+' '+d.model;
  const direct=db.filter(a=>a.brand===d.brand&&a.model===d.model&&d.ohm===a.ohm);
  return row('Chassis',name+' · '+d.ohm+' Ω',qty,name,direct,d.role+' · '+(d.kind||'Projekt')+(d.publication?' · '+d.publication:''));
 }
 function part(a,qty=1){
  const size=a.shape==='circle'?'Ø '+a.w:a.w+' × '+a.h;
  const model=globalThis.ModelManager?.byId(a.modelId);
  if(model?.product)return row('Zubehör',a.label,qty,model.product,[{title:model.product,url:model.source,shop:'Hersteller'}],'Ausschnitt '+size+' mm. Montagezeichnung und Bohrungen prüfen.');
  const free=Accessories.catalog.slice(6).some(c=>c.label===a.label);
  return row(free?'Freie Kontur':'Zubehör',a.label,qty,'Lautsprecher '+a.label,db.filter(d=>d.label===a.label),
   'Ausschnitt '+size+' mm. '+(free?'Eigener Ausschnitt ohne Kaufteil.':'Beispielartikel. Schablone, Form und Einbautiefe am Original prüfen.'));
 }
 function electronic(a,qty=1){
  if(a.ref.startsWith('J'))return row('Anschluss',a.ref+' · '+a.value,qty,'Lautsprecherkabel 2x1,5 mm² OFC',db.filter(d=>d.material==='Kabel'),'Lötaugen, keine separate Klemme. Anzahl der Anschlüsse. Kabellänge, Querschnitt und Strom individuell festlegen.');
  const coil=a.ref[0]==='L',unit=coil?'mH':'µF',v=parseFloat(a.value.replace(',','.'));
  const scale=10**Math.floor(Math.log10(v));
  const nearest=[1,1.2,1.5,1.8,2.2,2.7,3.3,3.9,4.7,5.6,6.8,8.2,10].map(n=>n*scale).sort((a,b)=>Math.abs(a-v)-Math.abs(b-v))[0];
  const direct=db.filter(d=>d.value?.endsWith(unit)&&Math.abs(parseFloat(d.value)/v-1)<=.120001)
   .sort((a,b)=>Math.abs(parseFloat(a.value)-v)-Math.abs(parseFloat(b.value)-v)).slice(0,4)
   .map(d=>({...d,title:d.title+' · '+delta(parseFloat(d.value),v)+' zum Sollwert'}));
  const value=format(nearest)+' '+unit;
  return row('Frequenzweiche',a.ref+' · '+a.value,qty,(coil?'Frequenzweiche Spule ':'Kondensator bipolar ')+value,direct,a.description,'E12 '+value+' ('+delta(nearest,v)+')');
 }
 function material(key,label,qty,query,info){return row('Material',label,qty,query,db.filter(d=>d.material===key),info);}
 function plan(p,r,x,crossOnly=false){
  const list=[];
  if(!crossOnly){
   for(const g of Box.groups(p))list.push(driver(g.driver,g.qty*p.boxes));
   if(p.accessories?.length){
    const panels=Accessories.faces(p,r);
    for(const a of p.accessories){
     const f=panels.find(q=>q.id===a.face),q=part(a,(f?.qty||1)*p.boxes);
     q.info=(f?.name||a.face)+' · '+q.info;list.push(q);
    }
   }
   if(p.form&&r.top)list.push(material('Horn','Beyma TD-194',p.boxes,'Beyma TD-194','1-Zoll-Horn für den '+p.tweet.model+' · Durchbruch 177 × 177 mm.'));
   if(p.form&&r.ports)for(const tube of r.ports)list.push(material('Rohr',tube.label,p.boxes,'Bassreflexrohr '+tube.d+' mm','Innen-Ø '+format(tube.d)+' mm · Außen-Ø '+format(tube.outer)+' mm · Länge '+format(tube.L)+' mm.'));
   if(r.br&&r.L>0&&Ports.custom(p)){
    const g=Ports.geometry(p);
    list.push(material('Reflexkanal','Reflexkanal · '+g.shapeLabel,p.boxes,'Bassreflex Kanal '+g.label,
     'Innen '+g.label+' · Länge '+format(r.L)+' mm · Wand '+format(p.wall)+' mm. Einsatz nach Maß. Außenkontur und Abstimmung prüfen.'));
   }else if(r.br&&r.L>0)list.push(material('Rohr','Bassreflexrohr',p.boxes,'Bassreflexrohr '+p.port+' mm','Innen-Ø '+p.port+' mm · Länge '+format(r.L)+' mm. Maße und Endkorrektur des Artikels abgleichen.'));
   if(!p.form&&p.fill!=='Ohne')list.push(material('Dämmung','Lautsprecherdämmung','nach Bedarf','Lautsprecher Dämmwolle',p.fill+' · Menge durch Messung bestimmen.'));
   if(!x)list.push(material('Kabel','Lautsprecherkabel','nach Bedarf','Lautsprecherkabel OFC','Querschnitt und Länge nach Anwendung wählen.'));
  }
  if(x)for(const a of x.parts)list.push(electronic(a,p.boxes));
  return list;
 }
 function catalog(ds){
  return [...ds.map(d=>driver(d)),...(globalThis.ModelManager?.templates()||Accessories.catalog).map(a=>part(a)),...db.filter(a=>a.value||a.material).map(d=>row(d.value?'Weichenartikel':'Material',d.title,1,d.title,[d],'Artikelbeispiel. Maße und Belastbarkeit prüfen.'))];
 }
 function title(a){return (a.shop||new URL(a.url).hostname.replace(/^www\./,''))+' · '+(a.title||a.brand+' '+a.model);}
 function csv(items){
  const safe=v=>{const s=String(v??'').replace(/[\r\n\t]/g,' ').trim();return '"'+(/^[=+@-]/.test(s)?"'":'')+s.replace(/"/g,'""')+'"';};
  const max=Math.max(1,...items.map(a=>a.direct.length));
  return '\ufeff'+[['Bereich','Artikel / Sollwert','Gesamt','Hinweise','Normwert zur Suche','Suchbegriff',...Array.from({length:max},(_,i)=>['Beispiel '+(i+1),'Artikel-URL '+(i+1)]).flat(),...Object.keys(dealers).map(s=>'Suche · '+s)],...items.map(a=>[a.type,a.label,a.qty,a.info,a.standard,a.query,...Array.from({length:max},(_,i)=>a.direct[i]?[title(a.direct[i]),a.direct[i].url]:['','']).flat(),...a.links.map(q=>q.url)])].map(row=>row.map(safe).join(';')).join('\r\n')+'\r\n';
 }
 return {driver,part,electronic,plan,catalog,title,csv,warning,caveat};
})();
function buyFiles(crossOnly=false){
 const rows=Purchase.plan(p,r,x,crossOnly);
 const link=(a,title)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(a.url)+'">'+esc(title)+'</a>';
 const html='<!doctype html><html lang="de"><meta charset="utf-8"><meta name="referrer" content="no-referrer"><title>Einkauf</title><style>body{font:15px/1.5 system-ui;color:#183346;max-width:980px;margin:3rem auto;padding:0 2rem}section{break-inside:avoid;border-top:1px solid #c1ccd3;padding:10px 0}a{display:inline-block;margin:3px 12px 3px 0;color:#035489}small{color:#34606b}</style><h1>Einkauf · '+esc(p.title)+'</h1><p>'+p.boxes+' Gehäuse · Gesamtmengen</p><p>'+esc(Purchase.warning)+'</p><p>'+esc(Purchase.caveat)+'</p>'+
 rows.map(a=>'<section><small>'+esc(a.type)+'</small><h2>'+esc(a.qty)+' × '+esc(a.label)+'</h2><p>'+esc(a.info)+' '+esc(a.standard)+'</p>'+(a.direct.length?'<b>Artikelbeispiele</b><br>'+a.direct.map(d=>link(d,Purchase.title(d))).join('<br>')+'<br>':'')+'<b>Händlersuche</b><br>'+a.links.map(q=>link(q,q.shop)).join('')+'</section>').join('')+'</html>';
 return {'Bezugsquellen.csv':Purchase.csv(rows),'Einkauf.html':html};
}
let purchaseLinks=[];
function buyDetails(a,back=false){
 if(!a)return;
 purchaseLinks=[];
 const b=(d,label)=>button('supplierOpen:'+(purchaseLinks.push(d.url)-1),'external',label,'normal buyOpen');
 show(a.label,'<h3>'+esc(a.type)+'</h3>'+note(esc(a.info))+(a.standard?callout(esc(a.standard)+' · '+Purchase.caveat):'')+
 (a.direct.length?'<h3>Artikelbeispiele</h3>'+a.direct.map(d=>b(d,Purchase.title(d))).join(''):note('Für diese Ausführung liegt kein bestätigter Artikellink vor.'))+
 '<h3>Händlersuche · '+esc(a.query)+'</h3>'+a.links.map(q=>b(q,q.shop)).join('')+note(Purchase.warning)+
 (back?button('supplierList','layers','Zur Einkaufsliste','link btns'):''));
}
async function supplierAction(op,key){
 const rows=()=>Purchase.plan(p,r,x);
 if(op==='supplierOpen'){
  const url=purchaseLinks[+key];if(!url)return;
  if(appApi)await appApi.source(url);else window.open(url,'_blank','noopener,noreferrer');
 }else if(op==='supplierDriver')buyDetails(Purchase.driver(staged));
 else if(op==='supplierPart')buyDetails(Purchase.part(p.accessories[partSel]));
 else if(op==='supplierCross')buyDetails(Purchase.electronic(x.parts[+key]));
 else if(op==='supplierIndex')buyDetails(rows()[+key],true);
 else if(op==='supplierCatalog')await saveData('CM-LautsprecherCAD-'+VERSION+'-Bezugsquellen.csv',Purchase.csv(Purchase.catalog(all().sort(sortDrivers))));
 else if(op==='supplierSave')await saveData(cleanName()+'-Bezugsquellen.csv',Purchase.csv(rows()));
 else if(op==='supplierHtml')await saveData(cleanName()+'-Einkauf.html',buyFiles()['Einkauf.html']);
 else if(op==='supplierList')show('Einkauf · '+p.boxes+' Gehäuse',button('supplierSave','download','Liste als CSV','normal')+button('supplierHtml','download','Liste mit Links','normal')+note(Purchase.warning)+
 table(['Gesamt','Position / Sollwert','Suchwert','Bezugsquellen'],rows().map((a,i)=>[esc(a.qty),esc(a.label),esc(a.standard||a.type),button('supplierIndex:'+i,'external',a.direct.length?'Artikel & Suche':'Händlersuche','link')]))+note(Purchase.caveat),true);
}
