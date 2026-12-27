'use strict';
// Acoustic order is fixed: LF, e0 [, e1], HT. Gains refer to a complete branch.
globalThis.Multi=(()=>{
 const eligible=p=>!!(p.bass&&p.tweet&&[1,2].includes(p.extra?.length)&&p.extra.every(q=>q.driver.role!=='Hochton'));
 const ordered=p=>[p.bass,...p.extra.map(g=>g.driver),p.tweet];
 const names=n=>n===3?['Bass','Mittelton','Hochton']:['Bass','Grundton','Mittelton','Hochton'];
 function defaults(p){
  if(!eligible(p))throw Error('Hauptweg, ein bis zwei weitere Wege und ein Hochtöner erforderlich.');
  const ds=ordered(p),n=ds.length;
  return {freqs:MFilter.suggest(ds),heights:ds.slice(1).map((d,i)=>Math.ceil(((d.outer||d.cut||100)+14)*(p.extra[i]?.qty||p.tweetCount||1)+12)),
   losses:ds.slice(1).map((d,i)=>i===n-2?.12:.35),gains:ds.map(()=>0),offsets:ds.map(()=>0),
   polarities:ds.map((_,i)=>p.order===2&&i%2?-1:1)};
 }
 function read(p,m){
  if(!eligible(p)||typeof m!=='object')throw Error('Chassiszuordnung des Mehrwegesystems prüfen.');
  const n=p.extra.length+2;
  const safe={};
  for(const [k,len,lo,hi] of [['freqs',n-1,20,20000],['heights',n-1,1,3500],['losses',n-1,0,500],['gains',n,-40,40],['offsets',n,-2000,2000],['polarities',n,-1,1]]){
   const a=m[k];
   if(!Array.isArray(a)||a.length!==len||a.some(v=>!Number.isFinite(v)||v<lo||v>hi||k==='polarities'&&Math.abs(v)!==1))throw Error('Mehrwegeparameter außerhalb des zulässigen Bereichs.');
   safe[k]=[...a];
  }
  if(safe.freqs.some((v,i,a)=>i&&v<a[i-1]*1.05))throw Error('Trennfrequenzen aufsteigend mit mindestens 5 % Abstand eingeben.');
  if(m.stack!=null){
   const keys=['lf',...p.extra.map((g,i)=>'e'+i),'ht'];
   if(!Array.isArray(m.stack)||m.stack.length!==n||new Set(m.stack).size!==n||m.stack.some(k=>!keys.includes(k)))throw Error('Kammerreihenfolge prüfen.');
   safe.stack=[...m.stack];
  }
  return safe;
 }
 const times=([a,b],[c,d])=>[a*c-b*d,a*d+b*c];
 const db=z=>20*Math.log10(Math.max(1e-8,Math.hypot(...z)));
 const complex=(v,phi)=>[v*Math.cos(phi),v*Math.sin(phi)];
 function sweep(p,r,x,measure=null){
  const n=r.chambers.length,m=p.multi,rows=[];
  let lo=10,hi=20000;
  const curves=[];
  if(measure){
   for(let i=0;i<n;i++){
    const pair={};
    for(const k of ['frd','zma']){
     const data=measure[i]?.[k];
     pair[k]=Measured.interpolator(data,k,'Weg '+(i+1)+' · '+k.toUpperCase());
     lo=Math.max(lo,data[0][0]);hi=Math.min(hi,data.at(-1)[0]);
    }
    curves.push(pair);
   }
   if(lo>=hi||lo>m.freqs[0]||hi<m.freqs.at(-1))throw Error('Messdateien müssen alle Trennfrequenzen gemeinsam abdecken.');
  }else if(!r.chambers.slice(0,-1).every(c=>c.sim))return null;
  for(let step=0;step<=720;step++){
   const f=step===720?hi:lo*(hi/lo)**(step/720);
   const v=x.point(f,measure?curves.map(pair=>pair.zma(f)):undefined);
   const total=[0,0];
   const ways=v.branches.map((h,i)=>{
    const sim=r.chambers[i].sim;
    let sound;
    if(measure)sound=curves[i].frd(f);
    else if(i===n-1)sound=[1,0]; // ideal sealed HF driver in its passband
    else{const [amp,phase]=sim.polar(f);sound=complex(10**(amp/20),phase);}
    const offset=-2*Math.PI*f*m.offsets[i]/343000;
    const value=times(times(h,sound),complex(m.polarities[i]*10**(m.gains[i]/20),offset));
    total[0]+=value[0];total[1]+=value[1];return db(value);
   });
   const row={f,ways,sum:db(total),phase:Math.atan2(total[1],total[0])*180/Math.PI,z:Math.hypot(...v.input)};
   if(![...ways,row.sum,row.phase,row.z].every(Number.isFinite))throw Error('Simulation nicht lösbar. Last und Eingaben prüfen.');
   rows.push(row);
  }
  return rows;
 }
 function design(p,r){
  const m=read(p,p.multi),n=r.chambers.length;
  const ohms=globalThis.Wiring?Wiring.ways(p).map(v=>v.ohm):[r.low,...p.extra.map(g=>g.driver.ohm/g.qty),p.tweet.ohm];
  const x=MFilter.design({...m,order:p.order,ohms,boxes:p.boxes,ways:globalThis.Wiring?.ways(p)});
  x.ohms=ohms;x.labels=names(n);
  x.multiRows=sweep(p,r,x);
  x.warnings=[];
  if(!x.multiRows)x.warnings.push('Für die Modellkurve müssen alle Wege außer Hochton gültige Kammern und Fs, Qts, Vas besitzen. Alternativ alle Zweige im Gehäuse messen.');
  const ds=ordered(p);
  m.freqs.forEach((f,i)=>{
   const d=ds[i+1];
   if(d.fs&&f<2.5*d.fs)x.warnings.push('Weg '+(i+2)+' beginnt nahe der Resonanz des Treibers. Untere Einsatzgrenze im Datenblatt prüfen.');
  });
  if(x.minimum?.ohm<4)x.warnings.push('Impedanzminimum unter 4 Ω. Verstärkerfreigabe und reale Impedanz prüfen.');
  if(m.gains.some(g=>g!==0)||m.offsets.some(g=>g!==0))x.warnings.push('Pegel und Versatz sind akustische Modellwerte. Die Platine enthält dafür keine Pegelsteller oder Verzögerung.');
  return x;
 }
 return {eligible,ordered,names,defaults,read,design,sweep};
})();
