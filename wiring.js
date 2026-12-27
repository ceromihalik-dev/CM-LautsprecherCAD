'use strict';
// Each path between the two buses has exactly the same number of drivers.
// "a × b" means a parallel paths of b drivers in series, wired on the PCB.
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

 // Index ways from bass upwards. Within a way, finish one series string
 // before starting the next. Keep existing labels for single-driver ways.
 function ref(i,qty,k){
  checkQty(qty);
  if(!Number.isInteger(i)||i<0||i>3||!Number.isInteger(k)||k<0||k>=qty)
   throw RangeError('Ungültiger Chassisanschluss.');
  return 'J'+(i+2)+(qty===1?'':String.fromCharCode(65+k));
 }
 function range(i,qty){
  return ref(i,qty,0)+(qty===1?'':' … '+ref(i,qty,qty-1));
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
  for(const ch of title.replace(/\s+/g,' ')){
   used+=/[mMwW]/.test(ch)?1:/[a-z0-9]/.test(ch)?0.69:/[A-Z]/.test(ch)?0.8:/[ .-]/.test(ch)?0.35:1.04;
   if(used>31)return label+'…';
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
  if(groups.some(g=>g.qty>10)||groups.reduce((q,g)=>q+g.qty,0)>12)
   throw Error('Höchstens zehn Chassis je Weg und zwölf je Box.');
  const names=n===2?['Bass','Hochton']:n===3?['Bass','Mittelton','Hochton']:['Bass','Grundton','Mittelton','Hochton'];
  const pol=n===2?[1,p.order===2?-1:1]:p.multi?.polarities;
  if(!Array.isArray(pol)||pol.length!==n||groups.some((g,i)=>Math.abs(pol[i])!==1||typeof pol[i]!=='number'))
   throw Error('Polung der Mehrwegeweiche überprüfen.');
  // Match the opening numbers in the baffle drawing, even when chambers
  // are moved vertically. Their stored order is HT, extras, LF, port.
  const firstHole={};
  let nextHole=1;
  for(const g of [groups.at(-1),...groups.slice(1,-1),groups[0]]){
   firstHole[g.key]=nextHole;
   nextHole+=g.qty;
  }
  const csv=[['Weg','Ausgang','Schaltung auf Platine','Stränge parallel','Je Strang in Reihe','Strang','Position','Chassis','Hersteller','Modell','Chassis (Ω)','Weg nominal (Ω)','Plus an','Minus an','Öffnung Nr.']];
  let y=70,seq=0;
  let svg=text(22,29,'Verdrahtung je Box',24,ink,700)
   +text(978,28,n+' Wege  /  J1.1 an Verstärker +  /  J1.2 an Verstärker −',17,muted,500,'end')
   +text(22,55,'Je Chassis ein eigenes Adernpaar. Die Platine verbindet die Chassis in Reihe oder parallel. Keine Brücken setzen.',17,muted);
  groups.forEach(({key,driver,qty,wire,ohm},i)=>{
   const {branches,series}=shape(qty,wire);
   const s=pol[i];
   const title=range(i,qty)+'   ·   '+names[i]+'   ·   '+driver.brand+' '+driver.model;
   const circuit=qty===1?'Einzelchassis':series===1?qty+' Chassis parallel':branches===1?qty+' Chassis in Reihe':
    branches+' parallele Stränge mit je '+series+' Chassis in Reihe';
   svg+='<rect x="10" y="'+y+'" width="980" height="65" rx="6" fill="#ecf2f6"/>'
    +text(23,y+25,shortTitle(title),19,ink,700)
    +text(975,y+25,qty+' × '+number(driver.ohm)+' Ω   /   Weg '+number(ohm)+' Ω',19,ink,700,'end')
    +text(23,y+50,circuit,17,muted)
    +text(975,y+50,'Pin 1 an '+sign(s)+'      /      Pin 2 an '+sign(-s),17,muted,600,'end');
   y+=65;
   for(let k=0;k<qty;k++){
    const branch=Math.floor(k/series)+1,pos=k%series+1;
    const pin=ref(i,qty,k),id='D'+(++seq),hole=firstHole[key]+k,cy=y+28;
    const plus=pin+(s>0?'.1':'.2'),minus=pin+(s>0?'.2':'.1');
    csv.push([names[i],pin,qty===1?'Einzeln':wire,branches,series,branch,pos,id,driver.brand,driver.model,number(driver.ohm),number(ohm),plus,minus,hole]);
    svg+='<g data-output="'+pin+'">';
    if(k%2)svg+='<rect x="10" y="'+y+'" width="980" height="56" fill="#f7fafb"/>';
    svg+='<rect x="24" y="'+(cy-23)+'" width="100" height="46" rx="5" fill="#fff" stroke="#a9bdca"/>'
     +dot(410,cy,22,'white',ink)+text(410,cy+6,id,17,ink,700,'middle')
     +text(468,cy+6,'Öffnung '+hole,18,ink,600)
     +text(975,cy+6,'Strang '+branch+'   /   Position '+pos,17,muted,400,'end');
    for(let t=0;t<2;t++){
     const polarity=t?-s:s,c=color(polarity),ay=cy+(t?11:-11);
     svg+=text(74,ay+6,pin+'.'+(t+1),17,c,700,'middle')
      +line(124,ay,355,ay,c)+dot(124,ay,3.8,c)
      +text(369,ay+7,sign(polarity),21,c,700,'middle')
      +line(382,ay,391,ay,c)+dot(391,ay,3,c);
    }
    svg+='</g>';
    y+=56;
   }
   y+=6;
  });
  svg+=text(22,y+17,'Bei Doppelspulen die Nennimpedanz je Chassis laut Datenblatt herstellen. Gesamtimpedanz mit Weiche messen.',16,muted);
  const doc='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 '+(y+30)+'" width="100%" role="img" aria-label="Verdrahtung der Chassis je Box" font-family="Arial, sans-serif"><rect width="100%" height="100%" fill="white"/>'+svg+'</svg>';
  return {'Verdrahtung.svg':doc,'Verdrahtung.csv':'\uFEFF'+csv.map(row=>row.map(cell).join(';')).join('\r\n')+'\r\n'};
 }
 return {options,shape,ohms,ways,ref,range,files};
})();
