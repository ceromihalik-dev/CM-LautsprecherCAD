'use strict';
if(!globalThis.Ports&&typeof require==='function')require('./ports.js');
globalThis.Box=(()=>{
 const pi=Math.PI,sq=x=>x*x, area=d=>pi*sq(d/2), f=x=>Number(x.toFixed(2)).toLocaleString('de-DE');
 const roles=['Bass','Subwoofer','Breitband','Mittelton','Hochton'];
 const modes=['HiFi','Kfz','PA','Subwoofer'];
 const attributes={ohm:'Impedanz · Ω',fs:'Fs · Hz',qts:'Qts',vas:'Vas · l',sd:'Sd · cm²',xmax:'Xmax · mm',outer:'Außen-Ø · mm',cut:'Ausschnitt · mm',depth:'Einbautiefe · mm'};
 const bounds={w:[60,3000],h:[60,3500],d:[60,2500],t:[5,60],count:[1,10],boxes:[1,100],loss:[0,500],port:[10,400],wall:[0,20],fb:[10,200],ql:[2,50],freq:[20,20000],order:[1,2],target:[0.1,10000]};
 function driver(x){
  if(!x||!roles.includes(x.role))throw Error('Chassistyp fehlt oder ist unbekannt.');
  const d={role:x.role};
  for(const key of ['brand','model','source']){
   if((key!=='source'&&!String(x[key]||'').trim())||typeof (x[key]??'')!=='string')throw Error('Hersteller und Modell angeben.');
   d[key]=String(x[key]||'').trim().slice(0,key==='source'?1000:90);
  }
  for(const key of ['kind','publication','note']){
   if(x[key]==null)continue;
   if(typeof x[key]!=='string')throw Error('Ungültige Quellenangabe.');
   d[key]=x[key].trim().slice(0,key==='note'?800:180);
  }
  for(const key in attributes){
   const value=x[key]==null||x[key]===''?null:Number(x[key]);
   if(value!==null&&(!(value>0)||!Number.isFinite(value)||value>100000||value<0.0001))throw Error(attributes[key]+' prüfen.');
   d[key]=value;
  }
  if(!d.ohm||d.ohm>100)throw Error('Nennimpedanz prüfen.');
  if(d.outer&&d.cut&&d.cut>=d.outer)throw Error('Der Ausschnitt muss kleiner als der Außen-Ø sein.');
  if(x.mount!=null){
   const m=d.mount=Machining.read(x.mount);
   if(d.outer!==Math.max(m.outerW,m.outerH)||d.depth!==m.depth||d.cut!==Math.max(m.cut.w,m.cut.h))throw Error('Chassis und STEP-Maße weichen voneinander ab.');
  }
  return d;
 }
 function parse(doc){
  if(!doc||!['CM-LautsprecherCAD-1','CM-LautsprecherCAD-2','CM-LautsprecherCAD-3','CM-LautsprecherCAD-4'].includes(doc.format)||!doc.project)throw Error('Kein unterstütztes .cmls-Projekt.');
  const p=doc.project,res={},modern=['CM-LautsprecherCAD-3','CM-LautsprecherCAD-4'].includes(doc.format);
  if(typeof p.title!=='string'||p.title.length>90)throw Error('Projektname ungültig.');
  res.title=p.title;
  for(const [k,values] of Object.entries({mode:modes,type:['Geschlossen','Bassreflex'],material:['MDF','Birke Multiplex','Spanplatte','Sperrholz'],wire:['Parallel','Reihe','2 × 2','2 × 3','3 × 2','2 × 4','4 × 2','3 × 3','2 × 5','5 × 2'],fill:['Ohne','Wandauflage','Locker gefüllt']})){
   if(!values.includes(p[k]))throw Error('Unbekannter Wert für '+k);
   res[k]=p[k];
  }
  for(const [k,[a,b]] of Object.entries(bounds)){
   if(k==='count'&&p.bass===null&&p.count===0&&doc.format!=='CM-LautsprecherCAD-1'){res.count=0;continue;}
   if(!Number.isFinite(p[k])||p[k]<a||p[k]>b||(['count','boxes','order'].includes(k)&&!Number.isInteger(p[k])))throw Error('Ungültiger Wert für '+k);
   res[k]=p[k];
  }
  Object.assign(res,Ports.read(p));
  if(res.wire.includes('×')&&res.wire.split(' × ').reduce((a,b)=>a*Number(b),1)!==res.count)throw Error('Verschaltung passt nicht zur Chassisanzahl.');
  res.auto=p.auto!==false;
  res.extra=[];
  if(p.extra!==undefined){
   if(!Array.isArray(p.extra)||p.extra.length>12)throw Error('Ungültige Zusatzbestückung.');
   for(const g of p.extra){
    if(!g||!Number.isInteger(g.qty)||g.qty<1||g.qty>10)throw Error('Ungültige Stückzahl.');
    const entry={driver:driver(g.driver),qty:g.qty};
    if(g.wire!=null){
     if(!Wiring.options(g.qty).includes(g.wire))throw Error('Verschaltung der Zusatzgruppe prüfen.');
     entry.wire=g.wire;
    }
    res.extra.push(entry);
   }
  }
  if(p.sizing!=null){
   const o=p.sizing,safe={};
   for(const k of ['w','h','d','port','count']){
    const v=o[k];
    if(!Number.isFinite(v)||v<bounds[k][0]||v>bounds[k][1])throw Error('Basis für die Größenautomatik prüfen.');
    safe[k]=v;
   }
   if(!Number.isInteger(o.count)||!Number.isFinite(o.net)||o.net<=0||o.net>30000)throw Error('Basisvolumen prüfen.');
   if((o.portShape??'circle')!==(p.portShape??'circle'))throw Error('Kanalform der Größenautomatik prüfen.');
   res.sizing={...safe,net:o.net,...Ports.read(o)};
  }
  res.bass=res.count?driver(p.bass):null;res.tweet=p.tweet?driver(p.tweet):null;
  if(res.bass?.role==='Hochton'||(res.tweet&&res.tweet.role!=='Hochton'))throw Error('Chassiszuordnung prüfen.');
  if(p.tweetCount!=null||p.tweetWire!=null){
   if(!res.tweet||!Number.isInteger(p.tweetCount)||p.tweetCount<1||p.tweetCount>10||!Wiring.options(p.tweetCount).includes(p.tweetWire||'Parallel'))throw Error('Hochtonverschaltung prüfen.');
   res.tweetCount=p.tweetCount;res.tweetWire=p.tweetWire||'Parallel';
  }
  if(size(res)>12)throw Error('Maximal zwölf Chassis je Box.');
  res.pos=null;
  if(p.pos!=null){
   if(!Array.isArray(p.pos)||p.pos.length!==size(res)+Number(res.type==='Bassreflex')||!p.pos.every(o=>o&&['x','y'].every(k=>Number.isFinite(o[k])&&Math.abs(o[k])<=10000)))throw Error('Positionen ungültig.');
   res.pos=p.pos.map(({x,y})=>({x,y}));
  }
  if(p.multi!=null){
   if(!modern||!globalThis.Multi)throw Error('Das Mehrwegeprojekt benötigt Version 0.2.1.');
   res.multi=Multi.read(res,p.multi);
  }
  if(p.form!=null){
   if(!modern||!globalThis.Forms)throw Error('Bauform wird nicht unterstützt.');
   res.form=Forms.read(res,p.form);res.auto=false;
  }
  if(p.accessories!=null){
   if(!modern||!globalThis.Accessories)throw Error('Für Zubehör ist mindestens Version 0.2.1 erforderlich.');
   res.accessories=Accessories.read(p.accessories);
  }
  return res;
 }
 function portSpec(p){
  if(Ports.custom(p)){
   const g=Ports.geometry(p);
   return {k:g.outerArea/1e6,C:g.area*sq(343000/(2*pi*p.fb))/1e6,end:.732*g.equiv};
  }
  const k=area(p.port+2*p.wall)/1e6,C=area(p.port)*sq(343000/(2*pi*p.fb))/1e6,end=.732*p.port;
  return {k,C,end};
 }
 function depthFor(p,v){
  const {k,C,end}=portSpec(p),port=p.type==='Bassreflex'?Math.max(0,C/v-end-p.t)*k:0;
  return 2*p.t+1e6*(v+p.loss+port)/((p.w-2*p.t)*(p.h-2*p.t));
 }
 function transfer(d,n,vol,fb=0,ql=7){
  const a=d.vas*n/vol, h=fb/d.fs, q=d.qts;
  const fc=d.fs*Math.sqrt(1+a),qc=q*Math.sqrt(1+a);
  function polar(freq){
   const x=freq/d.fs,y=x*x;
   const re=fb?y*y-y*(1+a+h*h+h/(q*ql))+h*h:1+a-y;
   const im=fb?x*(h*h/q+h/ql-y*(1/q+h/ql)):x/q;
   return [20*Math.log10((fb?y*y:y)/Math.hypot(re,im)),Math.atan2(im,re)];
  }
  const db=freq=>polar(freq)[0];
  const delay=freq=>{const delta=freq*.0001,dp=polar(freq+delta)[1]-polar(freq-delta)[1];return 1000*Math.atan2(Math.sin(dp),Math.cos(dp))/(4*pi*delta);};
  let f3=null,peak=-Infinity,peakAt=0,last=0;
  for(let i=0;i<=540;i++){
   const fr=Math.pow(2000,i/540),v=db(fr);
   if(v>peak){peak=v;peakAt=fr;}
   if(last&&db(last)<-3&&v>=-3){
    let lo=last,hi=fr;
    for(let j=0;j<20;j++){const m=(lo+hi)/2;if(db(m)<-3)lo=m;else hi=m;}
    f3=(lo+hi)/2;
   }
   last=fr;
  }
  return {db,delay,f3,peak,peakAt,fc,qc,polar:freq=>{
   // Numerator is -x² for a sealed enclosure and x⁴ for a vented enclosure.
   const [amp,denPhase]=polar(freq),phase=(fb?0:pi)-denPhase;
   return [amp,Math.atan2(Math.sin(phase),Math.cos(phase))];
  }};
 }
 function groups(p){
  const list=[];
  if(p.bass)list.push({key:'lf',driver:p.bass,qty:p.count});
  if(p.tweet)list.push({key:'ht',driver:p.tweet,qty:p.tweetCount||1});
  (p.extra||[]).forEach((g,i)=>list.push({...g,key:'e'+i}));
  return list;
 }
 function size(p){return groups(p).reduce((n,g)=>n+g.qty,0);}
 function solve(p){
  const {w,h,d,t,count:n,bass:b,tweet:tw}=p,br=p.type==='Bassreflex';
  const iw=w-2*t,ih=h-2*t,id=d-2*t;
  const errors=[],tips=[],gross=iw*ih*id/1e6,raw=gross-p.loss;
  if(Math.min(iw,ih,id)<=0)errors.push('Außenmaße vergrößern. Die Platten lassen keinen Innenraum.');
  if(raw<=0)errors.push('Die Einbauten belegen das gesamte Innenvolumen.');
  let net=raw,L=0,pv=0;
  if(br){
   const g=Ports.geometry(p),custom=Ports.custom(p);
   if(custom){
    tips.push('Reflexkanal · Endkorrektur näherungsweise mit flächengleichem Kreis (Ø '+f(g.equiv)+' mm). Abstimmung am Gehäuse messen.');
    if(Math.max(g.innerW,g.innerH)>4*Math.min(g.innerW,g.innerH))tips.push('Schmaler Kanal · Endkorrektur und Strömungsverluste können stärker abweichen. Mehr freie Höhe oder Breite prüfen.');
   }
   const {k,C,end}=portSpec(p),B=raw+k*(end+t),disc=B*B-4*k*C;
   if(disc<=0||raw<=0){net=0;errors.push(custom?'Für diesen Reflexkanal gibt es keine passende Länge. Gehäuse vergrößern oder Kanalfläche reduzieren.':'Für dieses Rohr gibt es keine passende Länge. Gehäuse vergrößern oder Durchmesser reduzieren.');}
   else{
    net=(B+Math.sqrt(disc))/2;
    L=C/net-end;pv=raw-net;
    if(L<t){net=raw;pv=0;errors.push(custom?'Kanal kürzer als die Front. Größere freie Fläche oder tiefere Abstimmung wählen.':'Rohr kürzer als die Front. Größeren Innendurchmesser oder tiefere Abstimmung wählen.');}
    if(L>=d-t)errors.push(custom?'Der Reflexkanal trifft auf die Rückwand. Gehäuse vertiefen oder Kanalmaße ändern.':'Das Reflexrohr trifft auf die Rückwand. Gehäuse vertiefen oder Rohrdurchmesser ändern.');
    else if(d-t-L<g.equiv)tips.push(custom?'Hinter dem Reflexkanal bleiben nur '+f(d-t-L)+' mm. Als Startwert mindestens '+f(g.equiv)+' mm frei lassen.':'Hinter dem Reflexrohr bleiben nur '+f(d-t-L)+' mm. Als Startwert mindestens einen Rohrdurchmesser frei lassen.');
   }
  }
  const entries=[];
  function add(x,k,label){
   if(!(x.cut&&x.outer&&x.depth))errors.push(label+' benötigt '+[!x.outer&&'Außen-Ø',!x.cut&&'Ausschnitt',!x.depth&&'Einbautiefe'].filter(Boolean).join(', ')+'. Über Daten → Als Kopie ändern ergänzen.');
   if(x.depth>id)errors.push(label+' ist tiefer als der freie Innenraum.');
   entries.push({kind:k,label,d:x.cut||0,outer:x.outer||x.cut||40,depth:x.depth||0,...(x.mount?{mount:x.mount}:{})});
  }
  if(!b)errors.push('Hauptchassis fehlt. In der Bibliothek einen Haupttreiber hinzufügen.');
  if(tw)for(let i=0;i<(p.tweetCount||1);i++)add(tw,'tw',tw.model+(p.tweetCount>1?' '+(i+1):''));
  for(const g of p.extra||[]){
   const q=g.driver;
   for(let j=0;j<g.qty;j++)add(q,q.role==='Hochton'?'tw':'extra',q.model+(g.qty>1?' '+(j+1):''));
  }
  if(p.extra?.length)tips.push('Zusatzchassis sind im Gehäuse und im Zuschnitt enthalten. Für die Basskurve wird ein akustisch getrennter Hauptweg angenommen. Zusatzkammern und Verdrängung bei den Einbauten berücksichtigen. Keine automatische Mehrwegeweiche.');
  for(let i=0;i<n;i++)add(b,'lf',b.model+(n>1?' '+(i+1):''));
  if(br)entries.push(Ports.makeEntry(p,L));
  const gap=(h-entries.reduce((a,e)=>a+Ports.height(e),0))/(entries.length+1);
  let y=gap;
  for(const [i,e] of entries.entries()){
   e.x=p.pos?.[i]?.x??+(w/2).toFixed(3);
   e.y=p.pos?.[i]?.y??+(y+Ports.height(e)/2).toFixed(3);y+=Ports.height(e)+gap;
   Ports.position(p,e);
   if(e.mount)continue;
   const dist=Math.min(e.x,w-e.x,e.y,h-e.y);
   const edge=e.shape?Math.min(e.x-e.w/2,w-e.x-e.w/2,e.y-e.h/2,h-e.y-e.h/2):dist-e.d/2;
   if((!e.shape&&dist<e.outer/2)||edge<t+.1)errors.push(e.label+' liegt zu nah am Rand. Position oder Gehäusemaße ändern.');
   for(let j=0;j<i;j++){
    const a=entries[j];
    if(Ports.overlap(a,e))errors.push(a.label+' und '+e.label+' überschneiden sich oder haben weniger als 1 mm Abstand.');
   }
  }
  const panels=[{name:'Front',w,h,qty:1,holes:entries.map(Ports.hole)},
   {name:'Rückwand',w,h,qty:1,holes:[]},{name:'Seite',w:id,h,qty:2,holes:[]},{name:'Boden / Deckel',w:iw,h:id,qty:2,holes:[]}];
  const low=!b?null:globalThis.Wiring?Wiring.ohms(b.ohm,n,p.wire):p.wire==='Reihe'?b.ohm*n:p.wire==='2 × 2'?b.ohm:b.ohm/n;
  if(p.wire==='2 × 2'&&n!==4)errors.push('Für 2 × 2 werden vier Chassis benötigt.');
  if(low!=null&&low<4)tips.push('Der Tieftonzweig hat nominal '+f(low)+' Ω. Mindestimpedanz am fertigen System messen und Verstärkerfreigabe prüfen.');
  const valid=b?.fs&&b.qts&&b.vas&&net>0&&iw>0&&ih>0&&id>0&&(!br||L>=t&&L<d-t);
  const sim=valid?transfer(b,n,net,br?p.fb:0,p.ql):null;
  if(p.auto&&p.sizing&&b&&net>0){
   const goal=p.sizing.net*n/p.sizing.count;
   if(Math.abs(net-goal)>.02)tips.push('Ziel '+f(goal)+' l netto, tatsächlich '+f(net)+' l. Der Platzbedarf oder die Maßgrenzen verhindern die genaue Anpassung. Abstimmung prüfen.');
  }
  const sealed=valid&&br?transfer(b,n,raw):null;
  const ideal=valid&&b.qts<Math.SQRT1_2?b.vas*n/(.5/sq(b.qts)-1):null;
  if(b&&(!b.fs||!b.qts||!b.vas||net<=0))tips.push('Basssimulation benötigt Fs, Qts, Vas und positives Nettovolumen.');
  if(sim?.peak>1.5)tips.push('Überhöhung von '+f(sim.peak)+' dB bei '+f(sim.peakAt)+' Hz. '+(br?'Tiefere Abstimmung vergleichen.':'Größeres Volumen vergleichen.'));
  if(!br&&ideal&&Math.abs(net-ideal)/ideal>.08)tips.push('Für Qtc ≈ 0,707 wären '+f(ideal)+' l netto ein Vergleichswert.');
  if(tw?.fs&&!p.extra?.length&&p.freq<tw.fs*2.5)tips.push('Trennung nahe der Hochtönerresonanz. Empfohlene Mindestfrequenz und Flankensteilheit des Herstellers prüfen.');
  if(tw&&!p.extra?.length&&b)tips.push('Bauteile erst nach Messung von Frequenzgang und Impedanz am Gehäuse festlegen. Pegel und Polung prüfen.');
  if(Math.max(iw,ih,id)>450)tips.push('Große freie Flächen verstreben. Volumen der Streben bei den Einbauten abziehen.');
  if(p.mode==='Kfz')tips.push('Einbauöffnung und Kofferraum vor dem Zuschnitt messen. Der Druckkammereffekt des Fahrzeugs fehlt im Modell.');
  if(p.mode==='PA'||p.mode==='Subwoofer')tips.push('Hub und Belastbarkeit bei Zielpegel separat prüfen. Für hohe Pegel den Hochpass und Limiter auslegen.');
  const damping=br?(p.fill==='Locker gefüllt'?'Lose Füllung kann den Port blockieren. Auf Wandauflage wechseln und ':'Rückwand und Seiten versuchsweise auskleiden. ' )+ (Ports.custom(p)?'Beide Kanalenden und den Luftweg frei halten.':'Beide Rohrenden und den Luftweg frei halten.'):p.fill==='Locker gefüllt'?'Füllung locker verteilen, von Membran und Belüftung fernhalten. Resonanz vor und nach dem Befüllen messen.':'Eine lockere Füllung mit Polyesterfasern testen. Vor und nach dem Einlegen die Impedanz messen.';
  const surface=panels.reduce((s,x)=>s+x.w*x.h*x.qty,0)*p.boxes/1e6;
  return {errors:[...new Set(errors)],tips,damping,entries,panels,low,gross,net,L,pv,sim,sealed,ideal,surface,iw,ih,id,br};
 }
 return {driver,parse,baseSolve:solve,baseDepthFor:depthFor,
  solve:p=>{const r=p.form?Forms.solve(p):p.multi&&globalThis.Chambers?.active(p)?Chambers.solve(p,solve):solve(p);if(p.accessories?.length)Accessories.apply(p,r);globalThis.Machining?.apply(p,r);return r;},
  depthFor:(p,v)=>p.multi&&globalThis.Chambers?.active(p)?Chambers.depthFor(p,v):depthFor(p,v),transfer,bounds:{...bounds,...Ports.bounds},roles,modes,attributes,groups,size,portSpec};
})();
