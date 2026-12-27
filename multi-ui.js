'use strict';
const mcColors=['#53a7ed','#47c6af','#b29aef','#e78196','#ffb055'];
let measuredSet=null;
function multiPreset(n){
 const four=n===4;
 const q={...preset(),title:four?'Standbox 30 · Vier Wege':'Standbox 22 · Drei Wege',w:four?370:295,h:four?1280:950,d:four?440:360,t:19,fb:four?30:37,port:four?95:72,loss:four?4.5:2.1,
  bass:lookup(four?'SPH-300KE':'SPH-220HQ'),tweet:lookup('DT-107'),extra:(four?['SPH-170','MSH-115HQ']:['MSH-115HQ']).map(model=>({driver:lookup(model),qty:1}))};
 q.multi=Multi.defaults(q);
 Chambers.fit(q,Box.baseSolve);
 q.target=+Box.solve(q).net.toFixed(2);
 return q;
}
function enableMulti(){
 const q=structuredClone(p);
 const goal=r.net>0?r.net:q.target;
 q.multi=Multi.defaults(q);q.pos=null;delete q.sizing;
 if(q.auto)Chambers.fit(q,Box.baseSolve,goal);
 q.target=Math.min(10000,Math.max(.1,+Box.solve(q).net.toFixed(2)));
 return q;
}
const isMW=()=>!!p.multi&&Chambers.active(p);
const mwKey=()=>JSON.stringify([p.bass,p.tweet,p.extra,p.multi?.heights,p.multi?.stack,p.multi?.losses,p.w,p.h,p.d,p.t,p.type,p.fb,p.ql,p.port,p.portShape,p.portW,p.portH,p.portR,p.wall,p.pos,p.fill,p.count,p.loss,p.wire,p.tweetCount,p.tweetWire,p.accessories]);
function multiCalculate(){
 const v=Multi.design(p,r);
 if(measuredSet&&measuredSet.key===mwKey())try{v.labRows=Multi.sweep(p,r,v,measuredSet.data);}catch(e){v.warnings.push(e.message);}
 r.tips.push(...v.warnings);return v;
}
function multiInput(key,i,label,unit){
 const val=p.multi[key][i];
 return '<label>'+esc(label)+'<span class="num"><input type="number" step="any" class="unit-input" data-mw="'+key+'" data-idx="'+i+'" value="'+val+'" aria-label="'+esc(label)+'"><i>'+unit+'</i></span></label>';
}
function multiControls(){
 const m=p.multi;
 return '<section>'+topRow('Trennfrequenzen',button('mwSuggest','auto','Automatik','link'))+
 fields(...m.freqs.map((_,i)=>multiInput('freqs',i,'f'+(i+1),'Hz')))+
 '<label style="margin-top:12px">Butterworth je Flanke<select data-key="order">'+[1,2].map(n=>'<option value="'+n+'" '+(n===p.order?'selected':'')+'>'+n+'. Ordnung · '+6*n+' dB/Okt.</option>').join('')+'</select></label>'+
 note('Automatik setzt Frequenzen und Polung neu. Einsatzbereiche der Chassis prüfen.')+'</section>';
}
function mwSettings(){
 const n=x.labels.length;
 return '<section>'+topRow('Wege & Kammern',button('mwFit','target','Anpassen','link'))+
 r.chambers.map((c,i)=>'<div class="mwrow">'+topRow(x.labels[i],'<span class="muted">'+num(c.net,2,' l')+'</span>')+
 (i?fields(multiInput('heights',i-1,'Innenhöhe','mm'),multiInput('losses',i-1,'Einbauten','l')):note('Resthöhe '+fmt(c.height,1)+' mm. Volumen über die Außenmaße oder das Zielvolumen einstellen.'))+'</div>').join('')+
 (n===4?button('mwSwap','swap','Mittlere Wege tauschen','normal full btns'):'')+button('mwOff','x','Kammern aufheben','link btns')+'</section>';
}
function multiCut(p,r,print=false){
 const colors=print?['#21609a','#148470','#8160ae','#b2526a']:mcColors;
 const W=510,H=290,k=Math.min(180/p.d,254/p.h),w=p.d*k,h=p.h*k,t=p.t*k,l=108-w/2,top=(H-h)/2;
 const text=print?'#1f384a':'var(--title)',panel=print?'#c29860':'#bc9169';
 const box=(x,y,b,d,f,opacity=1)=>'<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,b)+'" height="'+Math.max(0,d)+'" fill="'+f+'" opacity="'+opacity+'"/>';
 let s='<svg viewBox="0 0 510 290" width="100%" role="img" aria-label="Kammern im Seitenschnitt" font-family="Arial,sans-serif">'+box(l,top,w,t,panel)+box(l,top+h-t,w,t,panel)+box(l,top,t,h,panel)+box(l+w-t,top,t,h,panel);
 const labels=Multi.names(r.chambers.length);
 r.partitions.forEach(c=>s+=box(l+t,top+c.y*k,w-t*2,t,panel));
 for(let j=0;j<r.chambers.length;j++){
  const c=[...r.chambers].sort((a,b)=>a.y-b.y)[j],i=r.chambers.indexOf(c),y=top+c.y*k,b=c.height*k,yy=H*(j+.5)/labels.length;
  const col=colors[i],cx=l+w-t;
  s+=box(l+t,y,w-2*t,b,col,.19)+'<path d="M'+cx+' '+(y+b/2)+' L207 '+yy+' H228" stroke="'+col+'" fill="none"/>';
  s+='<circle cx="228" cy="'+yy+'" r="3" fill="'+col+'"/><text x="241" y="'+(yy-2)+'" font-size="15" font-weight="bold" fill="'+text+'">'+labels[i]+' · '+num(c.net,2,' l')+'</text><text x="241" y="'+(yy+16)+'" fill="'+text+'" font-size="12">'+fmt(c.height,1)+' mm innen · '+(i===0?p.type:'Geschlossen')+'</text>';
 }
 if(r.br&&r.L>0)s+=box(l,top+(r.entries.at(-1).y-Ports.geometry(p).h/2)*k,r.L*k,Ports.geometry(p).h*k,print?'#526472':'#82909f');
 return s+'</svg>';
}
function multiChamberPanel(){
 return '<div class="sheet">'+topRow('Kammern im Seitenschnitt',button('front','ruler','Schallwand','link'))+'<div class="cutaway">'+multiCut(p,r)+'</div>'+
 table(['Trennboden','Oberkante ab oben','Unterkante'],r.partitions.map((s,i)=>[i+1,fmt(s.y,2)+' mm',fmt(s.y+p.t,2)+' mm']))+
 note('Von der oberen Außenkante messen. Alle Trennböden dicht verleimen. Die oberen Kammern sind geschlossen. Nur die Basskammer kann einen Reflexkanal enthalten.')+'</div>';
}
function multiChamberCSV(){
 return '\ufeffWeg;Oberkante innen mm;Höhe mm;Brutto l;Einbauten l;Reflexkanal l;Netto l\r\n'+r.chambers.map((c,i)=>x.labels[i]+';'+[c.y,c.height,c.gross,c.loss,i?0:r.pv,c.net].map(n=>n.toFixed(4).replace('.',',')).join(';')).join('\r\n')+'\r\n';
}
function multiCSV(rows){
 return '\ufeffHz;'+x.labels.map(v=>v+' dB').join(';')+';Summe dB;Phase Grad;Z Ohm\r\n'+rows.map(v=>[v.f,...v.ways,v.sum,v.phase,v.z].map(n=>n.toFixed(6).replace('.',',')).join(';')).join('\r\n')+'\r\n';
}
function multiNotes(){
 return [p.title,p.multi.freqs.join(' / ')+' Hz · Butterworth '+p.order+'. Ordnung',
 ...r.chambers.map((c,i)=>x.labels[i]+' · '+Wiring.range(i,c.qty)+' · '+c.qty+' × '+c.driver.brand+' '+c.driver.model+' · '+(c.qty===1?'einzeln':Wiring.ways(p)[i].wire)+' · '+x.ohms[i]+' Ω · '+(p.multi.polarities[i]<0?'invertiert':'normal')),
 'Kurven in Mehrwege-Simulation.csv sind relative Modellwerte, einschließlich T/S der unteren Kammern und idealem Hochtöner. Die Messdatenüberlagerung bei Bedarf in der Simulation separat speichern.',
 ...x.notes,...x.warnings].join('\r\n');
}
function mwPlot(rows,names,print=false,mode='acoustic'){
 if(!rows)return '';
 const W=680,H=269,X=46,Y=18,B=231,R=658,lo=rows[0].f,hi=rows.at(-1).f;
 const colors=print?['#21609a','#168070','#8160ae','#bf5270','#9e5708']:mcColors;
 const vals=rows.map(v=>mode==='z'?[v.z]:mode==='electric'?v.ways:[...v.ways,v.sum]);
 const peak=Math.max(...vals.map(v=>Math.max(...v)));
 const top=mode==='z'?Math.max(4,Math.ceil(peak/4)*4):Math.max(6,Math.ceil(peak/5)*5+3),bottom=mode==='z'?0:top-50;
 const ink=print?'#3d5567':'var(--muted)',grid=print?'#d8dee5':'var(--line2)';
 const xf=f=>X+(R-X)*Math.log(f/lo)/Math.log(hi/lo),yf=v=>Y+(B-Y)*(top-Math.max(bottom,Math.min(top,v)))/(top-bottom);
 let svg='<svg class="mwgraph" data-graph="'+mode+'" viewBox="0 0 680 269" width="100%" fill="'+ink+'" font-family="Mono,monospace" font-size="11">';
 for(let i=0;i<6;i++){
  const v=top-(top-bottom)*i/5,y=yf(v);
  svg+='<path d="M'+X+' '+y+'H'+R+'" stroke="'+grid+'"/><text text-anchor="end" x="39" y="'+(y+4)+'">'+fmt(v,1)+'</text>';
 }
 for(const v of [10,20,50,100,200,500,1000,2000,5000,10000,20000])if(v>=lo&&v<=hi){
  const a=xf(v);svg+='<path d="M'+a+' '+Y+'V'+B+'" stroke="'+grid+'"/><text x="'+a+'" y="251" text-anchor="middle">'+(v>=1000?v/1000+'k':v)+'</text>';
 }
 for(const v of p.multi?.freqs||[])svg+='<path d="M'+xf(v)+' '+Y+'V'+B+'" stroke="'+ink+'" stroke-dasharray="4 4"/>';
 for(let i=0;i<vals[0].length;i++){
  const sum=i===names.length||mode==='z';
  svg+='<polyline stroke="'+colors[sum?4:i]+'" stroke-width="'+(sum?2.7:1.55)+'" points="'+vals.map((a,j)=>(X+(R-X)*j/(vals.length-1)).toFixed(2)+','+yf(a[i]).toFixed(2)).join(' ')+'" fill="none"/>';
 }
 return svg+'<text x="5" y="12">'+(mode==='z'?'Ω':'dB')+'</text><text x="643" y="265">Hz</text></svg>';
}
function mwLegend(sum=true){
 return '<div class="legend">'+[...x.labels,...(sum?['Summe']:[])].map((s,i)=>'<span><i style="background:'+mcColors[s==='Summe'?4:i]+'"></i>'+s+'</span>').join('')+'</div>';
}
function multiSimulation(){
 const rows=x.labRows||x.multiRows;
 const min=rows?.reduce((a,b)=>a.z<b.z?a:b);
 return '<div class="sheet">'+topRow(x.labRows?'Messdaten mit Weiche':'Akustische Summe · Modell',button('mwCSV','download','CSV','normal small','Kurven als CSV',!rows))+
 (rows?mwPlot(rows,x.labels)+mwLegend()+'<div class="mwread" id="mwRead">Mit der Maus Werte ablesen · gestrichelt sind die Trennfrequenzen.</div>':'')+
 note(x.labRows?'Komplexe Summe der gemessenen Zweige im Gehäuse mit der berechneten Weiche. Die Pegel folgen der Messreferenz.':'Pegel relativ zum Durchlassbereich. Die Kammern wirken über Fs, Qts und Vas. Hochtöner idealisiert. Gleicher Referenzpegel je kompletter Gruppe, keine Schallwandbeugung oder Richtwirkung.')+
 '<div class="row btns">'+button('mwLab','import','FRD / ZMA je Weg','normal small')+(measuredSet?button('mwClear','trash','Messungen entfernen','link'):'')+'</div>'+
 (measuredSet&&!x.labRows?callout('Messungen nach Änderung von Bestückung, Gehäuse oder Frequenzbereich inaktiv. Neu messen oder Ausgangszustand wiederherstellen.'):'')+'</div>'+
 '<div class="sheet">'+topRow('Pegel, Versatz und Polung')+
 '<div class="mwvariants">'+x.labels.map((name,i)=>'<div class="mwvariant"><b>'+name+'</b>'+multiInput('gains',i,'Pegel','dB')+multiInput('offsets',i,'Versatz','mm')+button('mwPol:'+i,'',p.multi.polarities[i]<0?'− invertiert':'+ normal','normal small')+'</div>').join('')+'</div>'+
 note('Positiver Versatz bedeutet einen längeren Schallweg. Bei zeitlich referenzierten Messungen den Versatz auf null lassen. Die Polung wird in die Anschlussliste übernommen.')+'</div>'+
 (rows?'<div class="sheet">'+topRow('Verstärkerlast',num(min.z,2,' Ω')+' bei '+num(min.f,1,' Hz'))+mwPlot(rows,x.labels,false,'z')+note('Betrag der Eingangsimpedanz im berechneten Frequenzraster. Die Mindestlast des Verstärkers beachten.')+'</div>':'');
}
function multiPage(){
 const n=x.labels.length,board=tab==='pcb',sim=tab==='sim';
 const caption=sim?'Simulation':board?'Leiterplatte':'Frequenzweiche';
 return '<div class="page"><div class="bigtitle"><h2>'+caption+' · '+n+' Wege</h2>'+button('crossZip','download','Weichenpaket','normal small')+'</div>'+
 (r.errors.length?callout(esc(r.errors[0]),true):'')+
 (sim?multiSimulation():'<div class="sheet">'+topRow(board?'Bestückung · '+x.dim.join(' × ')+' mm':'Schaltplan · '+p.multi.freqs.map(f=>fmt(f,1)).join(' / ')+' Hz')+'<div class="white">'+(board?x.board:x.schematic)+'</div></div>'+
 (!board?'<div class="sheet">'+topRow('Elektrische Übertragung · dB')+mwPlot(Array.from({length:421},(_,i)=>{const f=10*2000**(i/420);return {f,ways:x.response(f)};}),x.labels,false,'electric')+mwLegend(false)+note('Lastminimum im Nennmodell '+num(x.minimum.ohm,2,' Ω')+' bei '+num(x.minimum.hz,1,' Hz')+'.')+'</div>':'')+
 '<div class="sheet">'+topRow('Bauteile je Box')+crossTable()+x.notes.map(s=>note(esc(s))).join('')+'</div>')+
 x.warnings.map(s=>callout(esc(s))).join('')+(sim?multiChamberPanel()+'<div class="sheet">'+topRow('Basskammer ohne Weiche',button('curveCSV','download','CSV','normal small','Basskurve exportieren',!r.sim))+graph()+graph('delay')+'</div>':'')+'</div>';
}
function mwImport(){
 const data=x.labels.map(()=>({}));
 show('Messdaten · '+data.length+' Wege',note('Jeden Zweig komplett verdrahtet und ohne passive Weiche im fertigen Gehäuse messen. Gleiche Spannung, Mikrofonposition und Zeitreferenz verwenden. FRD und ZMA benötigen Frequenz, Betrag und Phase in Grad.')+
 x.labels.map((s,i)=>'<div class="divider"></div><h3>'+s+' · '+esc(r.chambers[i].driver.model)+'</h3>'+fields(...['frd','zma'].map(k=>'<label>'+k.toUpperCase()+' <span id="mwcount'+i+k+'"></span><input type="file" accept=".'+k+',.txt" data-fileway="'+i+'" data-kind="'+k+'"></label>'))).join('')+
 note('Messungen bleiben nur in dieser Sitzung. Ergebnis als CSV sichern.')+button('mwApply','wave','Messdaten berechnen','primary full btns'),true);
 modal.querySelectorAll('input[data-fileway]').forEach(el=>el.onchange=async()=>{
  const i=+el.dataset.fileway,k=el.dataset.kind,file=el.files[0];if(!file)return;
  delete data[i][k];$('mwcount'+i+k).textContent='';
  try{
   if(file.size>4194304)throw Error('Messdatei größer als 4 MB.');
   const v=Measured.parse(await file.text(),k);
   if(!el.isConnected||file!==el.files[0])return;
   data[i][k]=v;$('mwcount'+i+k).textContent=v.length+' Werte';$('notice').hidden=true;
  }catch(e){notify(e.message);}
 });
 modal.querySelector('[data-do=mwApply]').onclick=e=>{
  e.stopPropagation();
  try{Multi.sweep(p,r,x,data);measuredSet={key:mwKey(),data};modal.close();render();}catch(err){notify(err.message);}
 };
}
document.addEventListener('change',e=>{
 const el=e.target,k=el.dataset.mw;if(!k||!isMW())return;
 try{
  if(!el.value)throw Error('Wert angeben.');
  const m=structuredClone(p.multi);m[k][+el.dataset.idx]=Number(el.value);
  const validated=Multi.read(p,m);
  changed(()=>{p.multi=validated;if(k==='heights'){p.pos=null;delete p.sizing;}});
 }catch(err){el.value=p.multi[k][+el.dataset.idx];notify(err.message);}
});
document.addEventListener('pointermove',ev=>{
 const el=ev.target.closest?.('[data-graph=acoustic]');if(!el||!$('mwRead')||!isMW())return;
 const b=el.getBoundingClientRect(),data=x.labRows||x.multiRows;
 const n=Math.max(0,Math.min(data.length-1,Math.round(((ev.clientX-b.left)/b.width*680-46)/612*(data.length-1))));
 const j=data[n];$('mwRead').textContent=fmt(j.f,1)+' Hz · '+num(j.sum,2,' dB')+' · '+num(j.z,2,' Ω')+' · Phase '+num(j.phase,1,'°');
});
function tenPreset(){
 const q=multiPreset(4);
 Object.assign(q,{title:'Vier Wege · Doppelreihe',w:690,h:1500,d:440,t:21,loss:12,port:140,fb:33,
  count:4,wire:'2 × 2',tweetCount:2,tweetWire:'Reihe',pos:null});
 for(const g of q.extra){g.qty=2;g.wire='Reihe';}
 q.multi.heights=[246,160,130];q.multi.losses=[2,1,.5];
 q.accessories=[{...Accessories.catalog[1],face:'back',x:345,y:1230},
  ...['left','right'].map(face=>({...Accessories.catalog[0],x:(q.d-2*q.t)/2,y:845,face}))];
 q.target=+Box.solve(q).net.toFixed(2);
 return q;
}
