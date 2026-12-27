/* CM LautsprecherCAD · komplexe Überlagerung von Messungen zweier unbeschalteter Wege */
(() => {
  'use strict';
  const limit=15000,steps=600,degree=Math.PI/180;
  const number=/^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:[eE][+-]?\d+)?$/;
  function check(row,prev,kind,line) {
    const tag=kind.toUpperCase()+' · Zeile '+line+' · ';
    if(!Array.isArray(row)||row.length!==3||!row.every(Number.isFinite))
      throw Error(tag+'Drei Zahlen erwartet. Frequenz, Betrag und Phase in Grad sind erforderlich.');
    const [f,m,a]=row;
    if(f<1e-4||f>1e8) throw Error(tag+'Frequenz muss zwischen 0,0001 Hz und 100 MHz liegen.');
    if(f<=prev) throw Error(tag+'Frequenzen müssen ohne Dopplungen aufsteigen.');
    if(kind==='zma'?(m<1e-6||m>1e8):(m< -400||m>400))
      throw Error(tag+(kind==='zma'?'Positiven Impedanzbetrag in Ohm prüfen.':'Pegel in dB prüfen.'));
    if(Math.abs(a)>1e8) throw Error(tag+'Phase in Grad prüfen.');
  }
  function parse(text,kind) {
    if(!['frd','zma'].includes(kind)) throw Error('Dateityp FRD oder ZMA angeben.');
    if(typeof text!=='string'||text.length>4*1024*1024) throw Error('Messdatei fehlt oder ist zu groß.');
    const data=[];
    let i=0,prev=0;
    for(const raw of text.split(/\r\n?|\n/)){
      i++;
      const line=raw.split(/#|\*|\/\//,1)[0].trim();
      if(!line||line.startsWith(';')||line.startsWith('!')) continue;
      if(data.length===limit) throw Error('Höchstens 15.000 Messpunkte pro Datei.');
      // Semicolon-separated tables, whitespace with dot/comma decimals, or CSV with decimal dots.
      let cols=line.split(/\s+/);
      if(line.includes(';')) cols=line.split(';').map(c=>c.trim());
      else if((cols.length!==3||!cols.every(s=>number.test(s)))&&line.split(',').length===3)
        cols=line.split(',').map(c=>c.trim());
      const row=cols.map(s=>number.test(s)?Number(s.replace(',','.')):NaN);
      check(row,prev,kind,i);
      data.push(row);
      prev=row[0];
    }
    if(data.length<2) throw Error('Mindestens zwei Messpunkte je Kurve erforderlich.');
    return data;
  }

  function interpolator(data,kind,key){
    if(!Array.isArray(data)||data.length<2||data.length>limit)
      throw Error('Für '+key+' werden 2 bis 15.000 Messpunkte benötigt.');
    let last=0,i=0;
    for(const row of data){check(row,last,kind,++i);last=row[0];}
    // Follow the shorter arc for wrapped phase data. Preserve explicitly unwrapped phase.
    const wrapped=data.every(r=>Math.abs(r[2])<=180)||data.every(r=>r[2]>=0&&r[2]<=360);
    let pos=0;
    return f=>{
      while(pos<data.length-2&&data[pos+1][0]<f) pos++;
      const a=data[pos],b=data[pos+1];
      const t=Math.log(f/a[0])/Math.log(b[0]/a[0]);
      const magnitude=a[1]+(b[1]-a[1])*t;
      let dp=b[2]-a[2];
      if(wrapped&&Math.abs(dp)>180) dp-=Math.sign(dp)*360;
      const phase=(a[2]+t*dp)*degree;
      const r=kind==='frd'?10**(magnitude/20):magnitude;
      return [r*Math.cos(phase),r*Math.sin(phase)];
    };
  }
  const times=([a,b],[c,d])=>[a*c-b*d,a*d+b*c];
  const abs=([a,b])=>Math.hypot(a,b);
  function inverse([a,b]){
    const n=a*a+b*b;
    if(!(n>0)||!Number.isFinite(n)) throw Error('Singularität im Filter. Messwerte und Filterbauteile prüfen.');
    return [a/n,-b/n];
  }
  function branch(sound,impedance,seriesX,shuntB){
    const Y=inverse(impedance);
    Y[1]+=shuntB;
    // Divider H = 1/(1 + jX · Y), amplifier load admittance = H · Y.
    const H=inverse([1-seriesX*Y[1],seriesX*Y[0]]);
    return {p:times(sound,H),y:times(Y,H)};
  }
  function solve(x,measurements,reverse=false){
    const raw=x?.raw;
    if(!raw||(raw.C1==null)!==(raw.L2==null)||
      ![raw.L1,raw.C2,...(raw.C1==null?[]:[raw.C1,raw.L2])].every(v=>Number.isFinite(v)&&v>0))
      throw Error('Ungültige Weichenwerte.');
    if(typeof reverse!=='boolean') throw Error('Polung prüfen.');
    let lo=0,hi=Infinity;
    const fn={};
    for(const [key,kind,name] of [['lf','frd','Tiefton FRD'],['lt','zma','Tiefton ZMA'],['hf','frd','Hochton FRD'],['ht','zma','Hochton ZMA']]){
      const data=measurements?.[key];
      fn[key]=interpolator(data,kind,name);
      lo=Math.max(lo,data[0][0]);
      hi=Math.min(hi,data[data.length-1][0]);
    }
    if(!(hi>lo)) throw Error('Die vier Messungen haben keinen gemeinsamen Frequenzbereich.');
    const sign=reverse?-1:1, result=[];
    const dB=n=>20*Math.log10(Math.max(1e-15,n));
    for(let i=0;i<=steps;i++){
      const hz=i===steps?hi:lo*(hi/lo)**(i/steps), w=2*Math.PI*hz;
      const a=branch(fn.lf(hz),fn.lt(hz),w*raw.L1,raw.C1?w*raw.C1:0);
      const b=branch(fn.hf(hz),fn.ht(hz),-1/(w*raw.C2),raw.L2?-1/(w*raw.L2):0);
      const pl=abs(a.p),ph=abs(b.p), ps=Math.hypot(a.p[0]+sign*b.p[0],a.p[1]+sign*b.p[1]);
      const ohm=1/Math.hypot(a.y[0]+b.y[0],a.y[1]+b.y[1]);
      const point={hz,low:dB(pl),high:dB(ph),sum:ps<1e-14*Math.max(pl,ph)?-300:dB(ps),ohm};
      if(!Object.values(point).every(Number.isFinite)||!(ohm>0))
        throw Error('Messwerte ergeben keine endliche Lösung bei '+hz.toFixed(2)+' Hz.');
      result.push(point);
    }
    return result;
  }
  globalThis.Measured=Object.freeze({parse,solve,interpolator});
})();
