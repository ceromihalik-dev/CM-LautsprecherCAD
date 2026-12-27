'use strict';
// All inputs and results refer to ONE cabinet. Dimensions in mm, air volumes
// in litres. Proposals are independent snapshots. No editing or UI side effects.
globalThis.VolumeTarget=(()=>{
 const positive=v=>Number.isFinite(v)&&v>0;
 const valid=(v,[lo,hi])=>Number.isFinite(v)&&lo<=v&&v<=hi;
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
 const round=v=>+v.toFixed(3);
 const number=v=>v.toLocaleString('de-DE',{maximumFractionDigits:3});
 const sum=xs=>xs.reduce((a,b)=>a+b,0);
 const matches=(a,b)=>Math.abs(a-b)<Math.max(.0005,.0001*b);
 const ts=d=>positive(d.fs)&&positive(d.qts)&&positive(d.vas);
 const closedLitres=(d,qty,qtc)=>qty*d.vas/((qtc/d.qts)**2-1);

 // Sample logarithmically, then refine around the best alignment. Units in
 // this merit function are relative weights, NOT predicted sound pressure:
 // one octave extension earns 12 points, volume doubling costs 5 points.
 // Penalize peak > 0 dB and mean square passband error (1.5–6 x F3).
 // Box.transfer defines both the reference level and the last -3 dB crossing.
 function quality(sim,b,vol,vas){
  let err=0;
  for(let i=0;i<9;i++)err+=sim.db(sim.f3*1.5*2**(i/4))**2;
  return 12*Math.log2(sim.f3/b.fs)+5*Math.log2(vol/vas)+9*Math.max(0,sim.peak)**2+4*err/9;
 }
 // A fixed port area and length imply Fb² * V = constant. The same
 // relationship applies to multiple parallel pipes and the floor slot.
 function fixedPort(p,cell){
  if(!ts(p.bass)||!positive(cell.net)||!positive(cell.fb))return [];
  const vas=p.bass.vas*p.count,choices=[];
  for(let i=0;i<=80;i++){
   const vol=vas/16*2**(i/16);
   const fb=cell.fb*Math.sqrt(cell.net/vol);
   if(!valid(fb,Box.bounds.fb)||!valid(vol,Box.bounds.target))continue;
   const sim=Box.transfer(p.bass,p.count,vol,fb,p.form.ql);
   if(!positive(sim.f3))continue;
   const score=quality(sim,p.bass,vol,vas);
   if(Number.isFinite(score))choices.push({vol,fb,score,f3:sim.f3,peak:sim.peak});
  }
  return choices.sort((a,b)=>a.score-b.score);
 }
 function reflex(b,count,ql,p=null,target=null,tune=true){
  const vas=b.vas*count,seen=new Set(),list=[];
  const from=Math.max(Box.bounds.target[0],vas/16),to=Math.min(Box.bounds.target[1],vas*2);
  const low=Math.max(Box.bounds.fb[0],b.fs/2),high=Math.min(Box.bounds.fb[1],2*b.fs);
  const free=tune&&ts(b);
  function trial(vol,fb){
   const key=vol+'/'+fb;
   if(seen.has(key)||!valid(vol,Box.bounds.target)||!valid(fb,Box.bounds.fb))return;
   seen.add(key);
   let score=0,length=0,pv=0;
   if(p){
    const {C,k,end}=Box.portSpec({...p,fb});
    length=C/vol-end;
    // Box.solve uses the larger of the two possible roots for Vnet.
    if(length<p.t||length>=Box.bounds.d[1]-p.t||vol*vol<=C*k)return;
    pv=(length-p.t)*k;
   }
   if(ts(b)){
    const sim=Box.transfer(b,count,vol,fb,ql);
    if(!positive(sim.f3))return;
    score=quality(sim,b,vol,vas);
    if(!Number.isFinite(score))return;
   }
   const edge=(!target&&(vol<=from*1.001||vol>=to*.999))||
     (free&&(fb<=low*1.001||fb>=high*.999));
   list.push({vol,fb,length,pv,score,edge});
  }
  if((!target&&to<from)||(free&&high<low))return [];
  const dv=target?1:(to/from)**(1/24),df=free?(high/low)**(1/16):1;
  for(let i=0;i<=(target?0:24);i++){
   const v=target??round(from*dv**i);
   if(p&&(!free||valid(p.fb,[low,high])))trial(v,p.fb);
   if(free)for(let j=0;j<=16;j++)trial(v,round(low*df**j));
  }
  const compare=(a,b)=>a.score-b.score;
  const best=list.sort(compare)[0];
  if(best){
   for(let i=target?0:-3;i<=(target?0:3);i++)for(let j=free?-3:0;j<=(free?3:0);j++){
    const v=target??round(best.vol*dv**(i/4)),hz=free?round(best.fb*df**(j/4)):p.fb;
    if((target||valid(v,[from,to]))&&(!free||valid(hz,[low,high])))trial(v,hz);
   }
  }
  return list.sort(compare);
 }

 // Comparison for a data sheet, independent of the currently open project.
 function driver(d,qty=1,qtc=Math.SQRT1_2){
  const warnings=[],out={closed:null,reflex:null,fb:null,warnings};
  if(!Number.isInteger(qty)||!valid(qty,Box.bounds.count)||!valid(qtc,[.4,1.5])){
   warnings.push('1 bis 10 Chassis und Qtc zwischen 0,4 und 1,5 wählen.');
   return out;
  }
  if(d?.role==='Hochton'){
   warnings.push('Bei Hochtönern Rückkapsel und Einbauvorgaben des Herstellers prüfen.');
   return out;
  }
  if(!positive(d?.qts)||!positive(d.vas)){
   warnings.push('Für den T/S-Vergleich fehlen Qts oder Vas.');
   return out;
  }
  const closed=closedLitres(d,qty,qtc);
  if(qtc<=d.qts)warnings.push('Geschlossen erfordert ein Qtc größer als Qts ('+number(d.qts)+').');
  else if(valid(closed,Box.bounds.target))out.closed=closed;
  else warnings.push('Geschlossen liegt das Ziel außerhalb von 0,1 bis 10.000 l.');
  if(!positive(d.fs)){
   warnings.push('Für Bassreflex fehlt die Freiluftresonanz Fs.');
   return out;
  }
  const best=reflex(d,qty,7)[0];
  if(!best)warnings.push('Keine Abstimmung zwischen 0,5 und 2 × Fs im Bereich 10 bis 200 Hz gefunden.');
  else{
   out.reflex=best.vol;
   out.fb=best.fb;
   const sim=Box.transfer(d,qty,best.vol,best.fb,7);
   if(sim.peak>1.5)warnings.push('Bassreflex ergibt hier eine Überhöhung von '+number(+sim.peak.toFixed(1))+' dB.');
   if(best.edge)warnings.push('Bassreflex liegt am Rand des Suchbereichs. Herstellerempfehlung vergleichen.');
   warnings.push('Bassreflex mit Ql = 7, ohne vorgegebenen Kanalquerschnitt.');
  }
  return out;
 }

 // Keep the baffle width whenever it fits. With width fixed and inner depth x,
 // each chamber height is max(mechanical minimum, required area / x).
 // Consequently total height decreases monotonically. This includes the
 // partitions, individual displacements and only the in-box part of the duct.
 function geometry(p,current,rows,targets){
  const t=p.t,br=current.br,vent=br?Ports.geometry(p):null;
  const cells=current.chambers?.slice(1)??[],all=Box.groups(p);
  const diameter=d=>d.outer||d.cut||40;
  const width=(d,n=1)=>Math.max(diameter(d),2*t+(d.cut||0))+10+(n-1)*(diameter(d)+8);
  const w=Math.max(p.w,Math.ceil(Math.max(...all.map(g=>width(g.driver)),br?vent.w+2*t+10:0)));
  const iw=w-2*t,scale=1e6/iw;
  const minDepth=Math.max(Box.bounds.d[0]-2*t,...all.map(g=>(g.driver.depth||0)+8));
  function required(c){
   let cols=c.qty;
   while(cols>1&&width(c.driver,cols)>w)cols--;
   return Math.ceil(Math.ceil(c.qty/cols)*(diameter(c.driver)+6)+6+(c.key==='lf'&&br?vent.h+6:0));
  }
  const area=cells.map((c,i)=>rows[i+1].target==null?null:scale*(rows[i+1].target+c.loss));
  const min=cells.map((c,i)=>Math.max(required(c),area[i]==null?c.height:0));
  const oldH=current.chambers?.[0].height??(p.h-2*t);
  let minLF;
  if(cells.length)minLF=required(current.chambers[0]);
  else if(p.pos)minLF=Math.max(...current.entries.map(e=>e.y+Ports.height(e)/2+t+1))-2*t;
  else{
   const entries=current.entries;
   const gap=Math.max(5,...[entries[0],entries.at(-1)].map(e=>t+1-((e.outer||0)-e.d)/2));
   minLF=sum(entries.map(Ports.height))+gap*(entries.length+1)-2*t;
  }
  const fixed=2*t+cells.length*t;
  minLF=Math.max(1,minLF,Box.bounds.h[0]-fixed-sum(min));
  const heights=x=>min.map((h,i)=>Math.max(h,area[i]/x));
  return function* candidates({vol,fb,length,pv}){
   if(!valid(w,Box.bounds.w))return;
   const S=(vol+p.loss+pv)*scale;
   let lo=Math.max(minDepth,br?length-t+.5:0);
   let hi=Math.min(Box.bounds.d[1]-2*t,S/minLF);
   // Requested chamber volumes are constraints. Automatic Qtc targets are
   // preferred but may be missed when the baffle sets the minimum height.
   for(const [i,c] of cells.entries())if(Object.hasOwn(targets,c.key))hi=Math.min(hi,area[i]/min[i]);
   const total=x=>fixed+S/x+sum(heights(x));
   if(lo>hi||total(hi)>Box.bounds.h[1])return;
   if(total(lo)>Box.bounds.h[1]){
    let a=lo,b=hi;
    for(let i=0;i<32;i++){const m=(a+b)/2;if(total(m)>Box.bounds.h[1])a=m;else b=m;}
    lo=b;
   }
   const safe=br?clamp(length-t+vent.equiv,lo,hi):lo;
   const ideal=Math.min(hi,...area.map((a,i)=>a==null?Infinity:a/min[i]));
   const keepH=S/Math.max(1,oldH);
   const balanced=Math.sqrt(keepH*Math.max(minDepth,p.d-2*t));
   // Prefer existing baffle dimensions for small changes and fixed holes.
   // Otherwise maintain the aspect ratio to avoid extreme dimensions.
   const preferred=p.pos||Math.abs(keepH/(p.d-2*t)-1)<.15?keepH:balanced;
   const first=clamp(preferred,safe,ideal>=safe&&ideal>=.8*balanced?ideal:hi);
   const options=[first,keepH,p.d-2*t,balanced,safe,hi,lo];
   for(const x of new Set(options.map(x=>round(clamp(x,lo,hi))))){
    const hs=heights(x).map(round);
    const q={...p,w,d:round(x+2*t),h:round(fixed+sum(hs)+S/x),target:vol};
    if(!valid(q.d,Box.bounds.d)||!valid(q.h,Box.bounds.h))continue;
    if(cells.length)q.multi={...p.multi,heights:hs};
    if(br)q.fb=fb;
    delete q.sizing;
    yield q;
   }
  };
 }

 function solve(project,{qtc=Math.SQRT1_2,tune=true,targets={}}={}){
  const rows=[],warnings=[],errors=[];
  const result={rows,proposal:null,errors,warnings,fb:null,f3:null,peak:null,method:''};
  try{
   if(project.form)throw Error('Diese Berechnung gilt für geschlossene Gehäuse und Bassreflex.');
   if(!project.bass||!positive(project.count))throw Error('Zuerst ein Hauptchassis auswählen.');
   if(!valid(qtc,[.4,1.5]))throw Error('Qtc muss zwischen 0,4 und 1,5 liegen.');
   const p=structuredClone(project),r=Box.solve(p),br=r.br;
   const chambers=r.chambers??[{key:'lf',driver:p.bass,qty:p.count,net:r.net}];
   const qText='Qtc '+number(qtc);
   result.method=br?'Bassreflex · '+(tune&&ts(p.bass)?'Abstimmung von 0,5 bis 2 × Fs (10 bis 200 Hz)':'feste Abstimmung')+
      (Object.hasOwn(targets,'lf')?' bei vorgegebenem Volumen.':' und Volumen von 1/16 bis 2 × Gesamt-Vas.')+
      ' Bewertet werden die untere Grenzfrequenz, Pegelabweichungen und Baugröße.':
      'Geschlossen · V = Anzahl × Vas / ((Qtc / Qts)² − 1) bei '+qText+'.';
   if(br&&r.chambers)result.method+=' Geschlossene Mitteltonkammern mit '+qText+'.';
   for(const [key,value] of Object.entries(targets)){
    if(!chambers.some(c=>c.key===key)||!valid(value,Box.bounds.target))throw Error('Für jede gewählte Kammer 0,1 bis 10.000 l eingeben.');
   }
   for(const {key,driver:d,qty,net} of chambers){
    const lf=key==='lf',ht=key==='ht',reflexLF=lf&&br;
    const name=lf?'Hauptkammer':ht?'Hochton':chambers.length===3?'Mittelton':key==='e0'?'Tiefmittelton':'Mittelton';
    let target=targets[key]??null,note='';
    if(target!=null){
     note='Manuell vorgegeben.';
     if(!ht&&!ts(d))warnings.push(name+' · T/S-Werte fehlen. Nur die Geometrie lässt sich prüfen.');
    }else if(ht)note='Höhe beibehalten, Rückkapsel des Hochtöners prüfen.';
    else if(!positive(d.vas)||!positive(d.qts)||(reflexLF&&!positive(d.fs)))note='Fehlende T/S-Werte ergänzen oder Nettovolumen eingeben.';
    else if(reflexLF)note=tune?'Bassreflex mit variabler Abstimmung.':'Bassreflex mit fester Abstimmung.';
    else if(qtc<=d.qts)note='Qtc muss größer als Qts ('+number(d.qts)+') sein. Anderes Qtc oder Volumen wählen.';
    else{
     const v=closedLitres(d,qty,qtc);
     if(valid(v,Box.bounds.target)){
      target=v;note='Geschlossen · '+qText+'.';
      if(!positive(d.fs))warnings.push(name+' · Fs fehlt für den Frequenzgang.');
     }else note='Rechnerisches Volumen außerhalb von 0,1 bis 10.000 l.';
    }
    if(!ht&&target==null&&!(reflexLF&&ts(d))){
     if(lf)errors.push(name+' · '+note);
     else warnings.push(name+' · '+note+' Kammerhöhe bleibt möglichst erhalten.');
    }
    rows.push({key,name,driver:d,qty,current:net,target,actual:null,note});
   }
   if(!r.chambers&&p.extra?.length)warnings.push('Ohne Trennböden zählt nur der Hauptweg. Separate Kapseln bei den Einbauten abziehen.');
   if(errors.length)return result;
   const lf=rows[0];
   const options=br?reflex(p.bass,p.count,p.ql,p,lf.target,tune):[{vol:lf.target,fb:null,length:0,pv:0}];
   if(!options.length)throw Error('Keine passende Reflexabstimmung gefunden. Kanalquerschnitt, Fs und Abstimmung prüfen.');
   const candidates=geometry(p,r,rows,targets);
   let issue=null,checks=0;
   for(const option of options){
    for(const q of candidates(option)){
     const check=Box.solve(q);
     checks++;
     if(check.errors.length){issue??=check.errors;continue;}
     const actual=check.chambers?.map(c=>c.net)??[check.net];
     if(!matches(actual[0],option.vol)||rows.some((row,i)=>Object.hasOwn(targets,row.key)&&!matches(actual[i],row.target)))continue;
     lf.target=option.vol;
     rows.forEach((row,i)=>{
      row.actual=actual[i];
      if(row.target!=null&&!matches(row.actual,row.target))warnings.push(row.name+' · Bei der vorgeschlagenen Tiefe braucht das Chassis mehr Platz als berechnet. Kleinere Innenkapsel prüfen.');
     });
     result.proposal=q;
     result.fb=option.fb;
     result.f3=check.sim?.f3??null;
     result.peak=check.sim?.peak??null;
     if(result.peak>1.5)warnings.push('Der berechnete Basspegel überhöht sich um '+number(+result.peak.toFixed(1))+' dB. Frequenzgang prüfen.');
     if(br){
      if(option.edge)warnings.push('Der Vorschlag liegt am Rand des Suchbereichs. Herstellerempfehlung vergleichen.');
      if(option.score>options[0].score+1)warnings.push('Platzbedarf und Kanal begrenzen die Abstimmung. Andere Kanalabmessungen prüfen.');
      warnings.push('Reflexkanal und Einbauten sind abgezogen. Abstimmung, Hub und Strömung am Prototyp prüfen.');
      if(q.d-q.t-check.L<Ports.geometry(q).equiv-.01)warnings.push('Hinter der Reflexöffnung bleibt weniger als ein äquivalenter Durchmesser frei.');
     }
     return result;
    }
    // Bound the cost of STEP/collision checks on incompatible fixed layouts.
    if(checks>=48)break;
   }
   if(br)lf.target??=options[0].vol;
   errors.push(...(issue??['Kein passender Einbau im geprüften Bereich. Breite, Tiefe, Kammerhöhen'+(br?', Kanalfläche':'')+' und Zielvolumen prüfen.']));
   if(p.pos)warnings.push('Manuelle Positionen bleiben fest. Bei Platzproblemen die Bestückung neu anordnen.');
  }catch(e){errors.push(e.message);result.proposal=null;}
  return result;
 }
 return Object.freeze({solve,driver,fixedPort});
})();
