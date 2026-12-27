'use strict';
// Each path between the two buses has exactly the same number of drivers.
// "a × b" means a parallel paths of b drivers in series, at one crossover output.
globalThis.Wiring=(()=>{
 function checkQty(qty){
  if(!Number.isInteger(qty)||qty<1||qty>12)throw RangeError('1 bis 12 Chassis je Gruppe angeben.');
 }
 function options(qty){
  checkQty(qty);
  const a=['Parallel'];
  if(qty>1)a.push('Reihe');
  for(let branches=2;branches<qty;branches++){
   if(qty%branches===0)a.push(branches+' × '+qty/branches);
  }
  return a;
 }
 function shape(qty,wire){
  checkQty(qty);
  if(qty===1||wire==null)wire='Parallel';
  if(!options(qty).includes(wire))throw RangeError('Verschaltung passt nicht zur Chassisanzahl.');
  const branches=wire==='Parallel'?qty:wire==='Reihe'?1:Number(wire.split(' × ')[0]);
  return {wire,branches,series:qty/branches};
 }
 function ohms(ohm,qty,wire){
  if(!Number.isFinite(ohm)||ohm<=0)throw RangeError('Nennimpedanz des Chassis prüfen.');
  const s=shape(qty,wire);
  return ohm*s.series/s.branches;
 }
 function ways(p){
  const paths=[];
  function append(key,driver,qty,w){
   const {wire}=shape(qty,w);
   paths.push({key,driver,qty,wire,ohm:ohms(driver.ohm,qty,wire)});
  }
  if(p.bass)append('lf',p.bass,p.count,p.wire);
  (p.extra||[]).forEach((g,i)=>append('e'+i,g.driver,g.qty,g.wire));
  if(p.tweet)append('ht',p.tweet,p.tweetCount||1,p.tweetWire);
  return paths;
 }

 const ink='#172e42',muted='#3e5466',positive='#b13525',negative='#1567a4';
 const clean=s=>String(s).replace(/[\x00-\x1f\x7f]/g,' ');
 const xml=s=>clean(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const cell=s=>{
  const v=clean(s);
  return '"'+(/^\s*[=+@-]/.test(v)?"'":'')+v.replaceAll('"','""')+'"';
 };
 const number=n=>String(+n.toPrecision(6)).replace('.',',');
 const text=(x,y,s,size=17,fill=ink,weight=400,anchor='start')=>
  '<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+xml(s)+'</text>';
 const line=(x,y,x2,y2,c)=>'<path d="M'+x+' '+y+' L'+x2+' '+y2+'" stroke="'+c+'" stroke-width="2.6" fill="none"/>';
 const dot=(x,y,r,fill,stroke=fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2"/>';
 // Approximate glyph widths in em without a canvas. Keep space for two loads.
 function shortTitle(title){
  let used=0,label='';
  for(const ch of title){
   used+=/[mMwW]/.test(ch)?1:/[a-z0-9]/.test(ch)?0.69:/[A-Z]/.test(ch)?0.8:/[ .-]/.test(ch)?0.35:1.04;
   if(used>29)return label+'…';
   label+=ch;
  }
  return label;
 }
 const sign=s=>s>0?'+':'−';
 const color=s=>s>0?positive:negative;

 function files(p){
  const groups=ways(p),n=groups.length;
  if(!p.bass||!p.tweet||n>4||groups.some(g=>g.driver.role==='Hochton'&&g.key!=='ht'))
   throw Error('Für die Verdrahtung 2 bis 4 Frequenzwege angeben.');
  if(groups.reduce((q,g)=>q+g.qty,0)>12)throw Error('Höchstens zwölf Chassis je Box.');
  const names=n===2?['Bass','Hochton']:n===3?['Bass','Mittelton','Hochton']:['Bass','Grundton','Mittelton','Hochton'];
  const pol=n===2?[1,p.order===2?-1:1]:p.multi?.polarities;
  if(!Array.isArray(pol)||pol.length!==n||groups.some((g,i)=>Math.abs(pol[i])!==1||typeof pol[i]!=='number'))
   throw Error('Polung der Mehrwegeweiche überprüfen.');
  const csv=[['Weg','Ausgang','Schaltung','Stränge parallel','Je Strang in Reihe','Strang','Position','Chassis','Hersteller','Modell','Chassis (Ω)','Weg nominal (Ω)','Plus an','Minus an']];
  let y=68,seq=0;
  let svg=text(22,29,'Verdrahtung je Box',24,ink,700)
   +text(978,28,n+' Wege  /  J1.1 an Verstärker +  /  J1.2 an Verstärker −',17,muted,500,'end')
   +text(22,54,'Kreise zeigen einzelne Chassis. Jede Zeile bildet einen Strang. Alle Stränge eines Wegs liegen parallel.',17,muted);
  groups.forEach(({driver,qty,wire,ohm},i)=>{
   const {branches,series}=shape(qty,wire);
   const pin='J'+(i+2),s=pol[i],left=color(s),right=color(-s);
   const title=pin+'   '+names[i]+'   ·   '+driver.brand+' '+driver.model;
   svg+='<rect x="10" y="'+y+'" width="980" height="65" rx="6" fill="#ecf2f6"/>'
    +text(23,y+25,shortTitle(title),19,ink,700)
    +text(975,y+25,qty+' × '+number(driver.ohm)+' Ω   /   Weg '+number(ohm)+' Ω',19,ink,700,'end')
    +text(23,y+50,branches+(branches===1?' Strang':' Stränge')+' mit '+series+' Chassis'+(series>1?' in Reihe':''),17,muted)
    +text(975,y+50,pin+'.1 an '+sign(s)+'     /     '+pin+'.2 an '+sign(-s),17,muted,600,'end');
   const top=y+100,bottom=top+(branches-1)*60,center=(top+bottom)/2;
   const x1=87,x2=913,pitch=(x2-x1)/series;
   svg+=line(x1,top,x1,bottom,left)+line(x2,top,x2,bottom,right)
    +line(65,center,x1,center,left)+line(x2,center,935,center,right)
    +text(59,center+6,pin+'.1',18,left,700,'end')+text(941,center+6,pin+'.2',18,right,700);
   if(branches>1)svg+=dot(x1,center,2.7,left)+dot(x2,center,2.7,right);
   for(let b=0;b<branches;b++){
    const cy=top+b*60;
    let last=x1;
    for(let k=0;k<series;k++){
     const x=+(x1+(k+0.5)*pitch).toFixed(2),id='D'+(++seq);
     const prev=k===0?pin+'.1':'D'+(seq-1)+' '+sign(-s);
     const next=k===series-1?pin+'.2':'D'+(seq+1)+' '+sign(s);
     csv.push([names[i],pin,qty===1?'Einzeln':wire,branches,series,b+1,k+1,id,driver.brand,driver.model,number(driver.ohm),number(ohm),s>0?prev:next,s>0?next:prev]);
     svg+=line(last,cy,x-22,cy,k===0?left:muted)+dot(x,cy,22,'white',ink)
      +text(x,cy+6,id,17,ink,700,'middle')
      +text(x-26,cy-8,sign(s),18,left,700,'middle')
      +text(x+26,cy-8,sign(-s),18,right,700,'middle');
     last=x+22;
    }
    svg+=line(last,cy,x2,cy,right)+dot(x1,cy,3,left)+dot(x2,cy,3,right);
   }
   y+=80+60*branches;
  });
  svg+=text(22,y+17,'Bei Doppelspulen die Nennimpedanz je Chassis laut Datenblatt herstellen. Gesamtimpedanz mit Weiche messen.',16,muted);
  const doc='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 '+(y+30)+'" width="100%" role="img" aria-label="Verdrahtung der Chassis je Box" font-family="Arial, sans-serif"><rect width="100%" height="100%" fill="white"/>'+svg+'</svg>';
  return {'Verdrahtung.svg':doc,'Verdrahtung.csv':'\uFEFF'+csv.map(row=>row.map(cell).join(';')).join('\r\n')+'\r\n'};
 }
 return {options,ohms,ways,files};
})();
