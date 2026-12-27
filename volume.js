'use strict';
// Physical spaces per cabinet. qty multiplies identical spaces, never drivers.
// An open path and the gross space behind a horn are not usable net litres.
globalThis.Volume=(()=>{
 const mm=x=>+x.toFixed(3);
 const litres=v=>v.net??v.gross;
 function balance(p,r=Box.solve(p)){
  if(p.form)return r.volumes||[];
  const cells=r.chambers||[{key:'lf',driver:p.bass,qty:p.count,gross:r.gross,loss:p.loss,net:r.net}];
  return cells.map(c=>{
   const br=c.key==='lf'&&r.br;
   const name=c.key==='lf'?'Hauptkammer':c.key==='ht'?'Hochton':cells.length===4&&c.key==='e0'?'Tiefmittelton':'Mittelton';
   return {name,key:c.key,qty:1,kind:'chamber',driver:c.driver,count:c.qty,gross:c.gross,net:c.net,loss:c.loss,port:br?r.pv:0,fb:br?p.fb:null};
  });
 }
 function total(rows){
  const cells=rows.filter(v=>v.kind==='chamber');
  if(!cells.length||cells.some(v=>!Number.isFinite(v.net)||v.net<=0))return null;
  return cells.reduce((sum,v)=>sum+v.net*v.qty,0);
 }
 function adjustable(p,rows){
  if(!p.form||!rows.length)return [];
  if(rows[0].kind==='open')return rows;
  return rows.slice(0,/^(pa|bp)/.test(p.form.id)?2:1);
 }
 function recommendation(p,r,targets={}){
  const id=p.form.id,profiles=Forms.defs[id].isHorn,band=/^(pa|bp)/.test(id),fold=id==='fold18',line=id==='tl';
  const cells=adjustable(p,balance(p,r));
  const open=cells[0]?.kind==='open',paReflex=!!(r.floor||r.top);
  const result={errors:[],warnings:[],proposal:null,rows:cells.map((v,i)=>({
    key:'c'+i,name:v.name+(v.qty>1?' je Raum':''),current:litres(v),target:targets['c'+i]??litres(v),actual:null,note:v.net==null?'Brutto':'Netto'
  }))};
  if(!cells.length)return result;
  result.method=open?'Die beiden offenen Querschnitte werden geometrisch ausgelegt. Bei mehreren Außenkanälen gilt der Wert für einen Kanal.':
    band?'Die Tiefe und die Trennwandposition ergeben sich aus beiden Nettozielen. Rohrmaße bleiben fest.':
    profiles?'Die Tiefe der Rückkammer und die Außentiefe ändern sich gemeinsam. Das Hornprofil bleibt erhalten.':
    fold?'Die Breite bestimmt die Rückkammer und ändert auch den Hornquerschnitt.':
    line?'Die Breite bestimmt das Bruttovolumen der Leitung und ihren Querschnitt.':
    'Die Tiefe bestimmt das Nettovolumen. Die Kanalmaße bleiben erhalten.';
  if(!Object.keys(targets).length){
   if(paReflex){
    const choices=VolumeTarget.fixedPort(p,cells[0]);
    for(const choice of choices){
     const attempt=recommendation(p,r,{c0:choice.vol});
     if(!attempt.proposal)continue;
     const check=Box.solve(attempt.proposal);
     if(choice.f3>(check.curveMax||500))continue;
     attempt.method+=' Automatische Suche mit festem Port nach Tiefgang, Pegelverlauf und Baugröße.';
     attempt.f3=choice.f3;
     if(choice.peak>1.5)attempt.warnings.push('Erhöhte Pegelspitze im Bass. Abstimmung im Modell und am Prototyp prüfen.');
     return attempt;
    }
    result.warnings.push(choices.length?'Kein passender Einbau im Suchbereich. Wunschvolumen eingeben.':'Für den automatischen Vorschlag Fs, Qts, Vas und Abstimmung prüfen.');
   }
   return result;
  }
  const fail=txt=>{result.errors.push(txt);return result;};
  if(result.rows.some(c=>!(Number.isFinite(c.target)&&c.target>0)))return fail('Gib ein positives Volumen je Kammer ein.');
  const q=structuredClone(p),{t,w,h,d}=p;
  const gross=result.rows.map((v,i)=>v.target+cells[i].gross-v.current);
  if(open){
   const H=h-2*t;
   if(id==='dipole'){
    q.form.front=mm(gross[0]*1e6/((w-2*t)*H));
    q.d=mm(t+(gross[0]+gross[1])*1e6/((w-2*t)*H));
   }else{
    q.form.gap=mm(gross[0]*1e6/((d-t)*H));
    q.w=mm(4*t+q.form.gap+2*gross[1]*1e6/((d-t)*H));
   }
  }else if(band){
   // A and n copies of B share the same clear depth. Keep ports and losses.
   const pa=id.startsWith('pa'),n=cells[1].qty,lit=gross[0]+n*gross[1];
   const span=pa?w-(2+n)*t:h-3*t;
   q.d=mm(2*t+lit*1e6/(span*(pa?h-2*t:w-2*t)));
   q.form[pa?'frontW':'frontH']=mm(span*gross[0]/lit);
  }else if(profiles){
   q.form.rear=mm(gross[0]*1e6/((w-2*t)*(h-2*t)));
   q.d=mm(d+q.form.rear-p.form.rear);
  }else if(fold||line){
   q.w=mm(2*t+(w-2*t)*gross[0]/cells[0].gross);
  }else if(r.top){
   // The side wall projection t/cos(angle) depends on the new depth.
   let lo=2*t,hi=Box.bounds.d[1];
   const span=(w+q.form.rearW)/2;
   for(let i=0;i<45;i++){
    const depth=(lo+hi)/2,wall=t*Math.hypot(1,(w-q.form.rearW)/(2*depth));
    const volume=(depth-2*t)*(h-2*t)*(span-2*wall)/1e6;
    if(volume<gross[0])lo=depth;else hi=depth;
   }
   q.d=mm(hi);
  }else{
   // The clear area behind the fixed baffle and shelf is constant.
   q.d=mm(d+1e6*(gross[0]-cells[0].gross)/((w-2*t)*(h-2*t)));
  }
  for(const k of ['w','h','d']){
   const [lo,hi]=Box.bounds[k];
   if(!Number.isFinite(q[k])||q[k]<lo||q[k]>hi)return fail('Das Ziel liegt außerhalb der zulässigen Außenmaße.');
  }
  try{
   q.form=Forms.read(q,q.form);
   const fit=Box.solve(q);
   if(fit.errors.length)return fail(fit.errors.join(' '));
   const next=balance(q,fit);
   result.rows.forEach((v,i)=>v.actual=next[i]?litres(next[i]):null);
   if(result.rows.some(v=>!Number.isFinite(v.actual)||Math.abs(v.actual-v.target)>.015))return fail('Ziel mit diesen Abmessungen nicht erreichbar.');
   result.proposal=q;
   return result;
  }catch(e){return fail(e.message);}
 }
 return Object.freeze({balance,total,adjustable,recommendation,litres});
})();
