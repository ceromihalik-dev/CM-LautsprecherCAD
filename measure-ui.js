'use strict';
const seriesTypes=[['lf','Tiefton','frd'],['lt','Tiefton','zma'],['hf','Hochton','frd'],['ht','Hochton','zma']];
let lab={},labFingerprint='',labRows=[],labReverse=null;
const measureKey=()=>JSON.stringify([p.form,p.extra,p.bass,p.tweet,p.type,p.w,p.h,p.d,p.t,p.loss,p.port,p.portShape,p.portW,p.portH,p.portR,p.wall,p.fb,p.count,p.wire,p.tweetCount,p.tweetWire,p.accessories,p.pos,p.fill]);
function clearLab(){lab={};labFingerprint='';labRows=[];labReverse=null;}
function labPanel(){
 if(!x)return '';
 const ready=seriesTypes.every(([k])=>lab[k]);
 const old=labFingerprint!==measureKey();
 let content='<div class="sheet">'+topRow('Eigene Messdaten',button('lab','import',ready?'Ändern':'FRD / ZMA','normal small'));
 if(!ready||old)return content+note(old&&labFingerprint?'Der Entwurf hat sich geändert. Für einen Vergleich die Messwerte für diese Konfiguration neu laden.':'Je Weg den unbeschalteten Frequenzgang und die Impedanz inklusive Phase laden. Die Weiche wird anschließend mit diesen Messungen berechnet.')+'</div>';
 try{labRows=Measured.solve(x,lab,labReverse??(p.order===2));}catch(e){return content+callout(esc(e.message),true)+'</div>';}
 const min=labRows.reduce((a,b)=>a.ohm<b.ohm?a:b);
 const rev=labReverse??(p.order===2);
 return content+'<div class="mode">'+button('reverse:0','','Gleichpolig',!rev?'on':'')+button('reverse:1','','HT verpolt',rev?'on':'')+'</div>'+
 '<div id="labPlot">'+labGraph()+'</div><div class="legend"><span class="accent">Summe</span><span class="blue">Tiefton</span><span class="status-ok">Hochton</span></div><div style="height:14px"></div>'+
 summary([['Minimum der berechneten Last',num(min.ohm,2,' Ω')+' · '+num(min.hz,1,' Hz')]])+
 note('Pegel in dB gemäß Messreferenz. Verwendet werden die idealen Bauteile aus dem Schaltplan. '+(rev!==(p.order===2)?'Die gewählte Polung dient nur dem Vergleich. Der Verdrahtungsplan behält seine Standardpolung bei. ':'')+'Die Messdaten bleiben in dieser Sitzung. Die Projektdatei enthält den Entwurf ohne Messreihen.')+
 button('measCSV','download','Ergebnisse als CSV','normal small btns')+'</div>';
}
function labGraph(){
 const pts=labRows,W=630,H=280,x0=48,y0=20,x1=W-28,y1=H-35,top=Math.ceil(Math.max(...pts.flatMap(r=>[r.sum,r.low,r.high]))/5)*5+5,bot=top-50;
 const start=pts[0].hz,end=pts.at(-1).hz;
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 '+W+' '+H+'" fill="var(--muted)" font-family="Mono,monospace" font-size="12">';
 for(let i=0;i<6;i++){
  const y=y0+(y1-y0)*i/5,x=x0+(x1-x0)*i/5;
  svg+='<path stroke="var(--line2)" d="M'+x0+' '+y+'H'+x1+' M'+x+' '+y0+'V'+y1+'"/><text text-anchor="end" x="41" y="'+(y+4)+'">'+fmt(top-i*10)+'</text><text x="'+x+'" y="'+(y1+20)+'" text-anchor="middle">'+num(start*(end/start)**(i/5),1)+'</text>';
 }
 for(const [key,c] of [['low','--blue'],['high','--green'],['sum','--accent']]){
  const coords=pts.map((q,i)=>[(x0+i/(pts.length-1)*(x1-x0)).toFixed(2),(y0+(top-q[key])/(top-bot)*(y1-y0)).toFixed(2)].join(',')).join(' ');
  svg+='<svg x="0" y="0" width="'+W+'" height="'+y1+'" overflow="hidden"><polyline points="'+coords+'" stroke="var('+c+')" stroke-width="'+(key==='sum'?2.7:1.55)+'" fill="none"/></svg>';
 }
 return svg+'<text x="7" y="15">dB</text><text x="620" y="276">Hz</text></svg>';
}
function labDialog(){
 if(labFingerprint&&labFingerprint!==measureKey())clearLab();
 show('Messdaten für beide Wege',note('Beide Wege einzeln in der fertigen Box ohne Weiche messen. Gleiche Spannung, Mikrofonposition und Zeitreferenz verwenden. Bei mehreren Tieftönern den gesamten verschalteten Zweig erfassen.')+
 '<div class="divider"></div>'+seriesTypes.map(([k,t,kind])=>'<label>'+t+' · '+kind.toUpperCase()+' <span id="label-'+k+'" class="status-ok">'+(lab[k]?lab[k].length+' Werte':'')+'</span><input type="file" data-measure="'+k+'" accept=".'+kind+',.txt,.csv"></label>').join('')+
 '<div class="divider"></div>'+note('Pro Zeile Hz, dB bzw. Ω und Phase in Grad, z. B. „1000 86.2 -24“. Zwei bis 15.000 Zeilen je Datei. Ohne Phase keine Berechnung. Import nur für diese Sitzung.')+
 '<div class="row btns">'+button('clearLab','trash','Leeren','normal')+button('labSolve','wave','Berechnen','primary full')+'</div>');
 modal.querySelectorAll('input[data-measure]').forEach(el=>el.onchange=async()=>{
  const key=el.dataset.measure,file=el.files[0];if(!file)return;
  delete lab[key];$('label-'+key).textContent='';$('notice').hidden=true;
  const fingerprint=measureKey(),ticket=lab;
  try{
   if(file.size>4194304)throw Error('Datei ist größer als 4 MB.');
   const rows=Measured.parse(await file.text(),key[1]==='f'?'frd':'zma');
   if(fingerprint!==measureKey()||ticket!==lab)return;
   lab[key]=rows;labFingerprint=fingerprint;
   if($('label-'+key))$('label-'+key).textContent=rows.length+' Werte';
  }catch(e){el.value='';notify(e.message);}
 });
}
async function labExport(){
 const rev=labReverse??(p.order===2);
 const header='Hz;TT dB;HT dB;Summe dB;Impedanz Ohm;HT '+(rev?'verpolt':'gleichpolig')+'\r\n';
 const rows=labRows.map(q=>[q.hz,q.low,q.high,q.sum,q.ohm].map(v=>v.toFixed(5).replace('.',',')).join(';')+';'+(rev?'verpolt':'gleichpolig'));
 await saveData(cleanName()+'-Messvergleich.csv','\ufeff'+header+rows.join('\r\n'));
}
