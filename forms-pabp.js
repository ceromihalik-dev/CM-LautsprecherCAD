'use strict';
// PA bandpasses. All cabinet coordinates are mm, X right, Y down, Z towards rear.
// A is the common plenum. Each driver also sees one independent chamber B.
// The mounted driver faces A and the magnet protrudes into B.
globalThis.PABPForms=(()=>{
 const pi=Math.PI;
 const fmt=(n,d=2)=>Number.isFinite(n)?Number(n.toFixed(d)).toLocaleString('de-DE',{maximumFractionDigits:d}):'–';
 const mm=x=>fmt(x,3)+' mm',lit=x=>fmt(x)+' l',hz=x=>fmt(x,1)+' Hz';
 const area=d=>pi*d*d/4;
 const box=(name,x,y,z,W,H,D)=>({name,x,y,z,W,H,D});
 function chamber(width,H,D,t,wall,loss,n,d,L){
  const gross=width*H*D/1e6;
  if(!d)return {width,gross,loss,n:0,d:0,L:0,outer:0,area:0,displaced:0,net:gross-loss,fb:null};
  const outer=d+2*wall;
  const displaced=n*area(outer)*Math.max(0,L-t)/1e6;
  const net=gross-loss-displaced,s=n*area(d);
  const fb=net>0?343000/(2*pi)*Math.sqrt(s/((L+.732*d)*net*1e6)):null;
  return {width,gross,loss,n,d,L,outer,area:s,displaced,net,fb};
 }
 // Pressure from both sets of ports is summed coherently, including polarity.
 // For N identical cones in phase, the front compliance per cone is V_A / N.
 // Rear branches see the motion of one cone each. The equivalent N multiplier
 // of all radiators is constant and thus disappears after normalization.
 function simulate(driver,n,A,B,ql){
  const {fs,qts,vas}=driver;
  function level(f){
   if(!(f>0&&Number.isFinite(f)))throw RangeError('Frequenz muss positiv sein.');
   const x=f/fs,x2=x*x;
   let dr=1-x2,di=x/qts,pr=0,pi=0;
   for(const [chamber,multiplicity,sign] of [[A,n,1],[B,1,-1]]){
    const stiff=multiplicity*vas/chamber.net;
    if(!chamber.fb){dr+=stiff;continue;}
    const h=chamber.fb/fs,u=h*h-x2,v=x*h/ql,den=u*u+v*v;
    dr-=stiff*x2*u/den;di+=stiff*x2*v/den;
    pr+=sign*h*h*u/den;pi-=sign*h*h*v/den;
   }
   return 20*Math.log10(Math.max(1e-14,x2*Math.hypot(pr,pi)/Math.hypot(dr,di)));
  }
  const freq=Array.from({length:1201},(_,i)=>10*50**(i/1200)),levels=freq.map(level);
  const max=Math.max(...levels),peak=freq[levels.indexOf(max)],intervals=[];
  for(let i=0;i<levels.length;i++){
   if(levels[i]<max-3)continue;
   if(!i||levels[i-1]<max-3)intervals.push([freq[i]]);
   if(i===levels.length-1||levels[i+1]<max-3)intervals.at(-1).push(freq[i]);
  }
  return {peak,curve:f=>level(f)-max,intervals};
 }
 function make({name,driver,n,dimensions,a,b,frontW}){
  const fields={
   frontW:['Kammer A · lichte Breite','mm',60,1800,frontW],
   frontD:['A · '+a[0]+' Rohre · Innen-Ø','mm',20,500,a[1]],
   frontL:['A · Rohrlänge','mm',5,2450,a[2]],
   rearD:['B · Innen-Ø · 0 = zu','mm',0,500,b[1]],
   rearL:['B · Rohrlänge','mm',5,2450,b[2]],
   wall:['Rohrwand','mm',.2,25,3],
   frontLoss:['Einbauten A ohne Rohre','l',0,500,a[3]],
   rearLoss:['Einbauten je B ohne Rohre','l',0,500,b[3]],
   ql:['Verlustgüte Ql','',2,100,7]
  };
  function init(p){
   const [w,h,d]=dimensions;
   Object.assign(p,{w,h,d,t:18,mode:'PA',count:n,wire:'Parallel'});
  }
  function solve(p){
   const {w,h,d,t,form:f,bass:c}=p;
   const errors=[],tips=[],stats=[],steps=[],ports=[],paObstacles=[];
   const r={panels:[],volumes:[],errors,tips,stats,steps,ports,paObstacles,curve:null,curveLabel:'Bandpass · relativer Summenpegel, auf 10 bis 500 Hz normiert',svg:'',scad:''};
   if(!c||!['Bass','Subwoofer','Breitband'].includes(c.role)||p.count!==n||p.tweet||p.extra?.length){
    errors.push(n===2?'Zwei identische Tieftöner verwenden.':'Genau einen Tieftöner verwenden.');return r;
   }
   if(!f||![w,h,d,t].every(v=>Number.isFinite(v)&&v>0)||Object.entries(fields).some(([k,[,,lo,hi]])=>!Number.isFinite(f[k])||f[k]<lo||f[k]>hi)){
    errors.push('Gehäusemaße und Bandpassparameter prüfen.');return r;
   }
   const W=w-2*t,H=h-2*t,D=d-2*t,F=f.frontW,R=(W-n*t-F)/n;
   if(Math.min(W,H,D,R)<=0){
    errors.push('Zu wenig Innenraum. Breite A, Plattenstärke und Außenmaße prüfen.');return r;
   }
   const A=chamber(F,H,D,t,f.wall,f.frontLoss,a[0],f.frontD,f.frontL);
   const B=chamber(R,H,D,t,f.wall,f.rearLoss,b[0],f.rearD,f.rearL);
   const left=n===2?t+R+t:t,right=left+F;
   // Plane is the face on which the driver flange rests. Sign points towards B.
   const walls=[...(n===2?[{x:left-t,plane:left,sign:-1}]:[]),{x:right,plane:right,sign:1}];
   Object.assign(r,{front:A,rear:B,paLayout:{left,right,walls}});
   if(A.net>0&&B.net>0)r.volumes=[A,B].map(({gross,loss,net,displaced,fb},i)=>({
    name:i?'B · Magnetseite':'A · Membranseite',kind:'chamber',qty:i?n:1,gross,loss,port:displaced,net,...(fb?{fb}:{})
   }));
   if(n===2)r.volumeNote='Beide Treiber nutzen gemeinsam Kammer A. Die Werte für B gelten je Außenkammer.';
   const dims=[c.outer,c.depth,c.cut].every(v=>Number.isFinite(v)&&v>0);
   const travel=Math.max(32,(c.mount?.offset||16)+(c.xmax||0)+5);
   if(!dims)errors.push('Außenmaß, Ausschnitt und Tiefe des Chassis ergänzen.');
   if(dims&&(c.cut>=c.outer||Math.min(H,D)<c.outer+24))errors.push('Der Korb braucht an der Treiberwand 12 mm Rand je Seite.');
   if(dims&&R+t<c.depth+20)errors.push('Die Kammer B ist für Magnet und Belüftung zu schmal.');
   if(F<n*travel+12)errors.push('Zu wenig Platz vor den Membranen. Kammer A verbreitern.');
   if(B.d&&B.d<20)errors.push('Für die Kammer B mindestens 20 mm Innen-Ø oder 0 für geschlossen wählen.');
   for(const wall of walls){
    paObstacles.push(box('Treiberwand',wall.x-2,0,0,t+4,h,d));
    if(dims)paObstacles.push(box('Chassis innen',wall.plane-(wall.sign>0?travel:c.depth),(h-c.outer)/2,(d-c.outer)/2,c.depth+travel,c.outer,c.outer));
   }
   for(const [zone,q] of [['A',A],['B',B]]){
    if(!(q.net>0))errors.push('Kammer '+zone+' hat kein nutzbares Volumen. Einbauten und Rohre prüfen.');
    if(!q.n)continue;
    if(q.L<t||q.L+10>d-t)errors.push('Rohr '+zone+' muss die Front durchqueren und vor der Rückwand enden.');
    else if(d-t-q.L<q.d)tips.push('Innenende '+zone+' liegt weniger als einen Rohrdurchmesser vor der Rückwand.');
    if(q.n*(q.outer+12)>H||q.outer+16>q.width)errors.push('Für die Rohrgruppe '+zone+' fehlt Platz. Öffnungen oder Kammermaße ändern.');
   }
   if(B.fb&&A.fb){
    if(Math.abs(A.fb-B.fb)<1e-5*Math.max(A.fb,B.fb))errors.push('Gleiche Abstimmungen löschen das Signal im Modell aus. Rohrlängen ändern.');
    else if(A.fb<1.3*B.fb)tips.push('Für ein breites Nutzband A deutlich oberhalb von B abstimmen.');
   }
   function column(zone,q,x){
    for(let i=0;i<q.n;i++){
     const y=t+H*(i+.5)/q.n;
     const label='Reflexrohr '+zone+' · '+(1+ports.filter(v=>v.zone===zone).length);
     ports.push({label,zone,x,y,d:q.d,outer:q.outer,L:q.L});
     paObstacles.push(box(label,x-q.outer/2,y-q.outer/2,0,q.outer,q.outer,q.L));
    }
   }
   // Single: put A vents towards the outer wall. Twin: centre the column.
   const frontEdge=n===2?(F-A.outer)/2:Math.min(14,(F-A.outer)/2);
   if(dims&&A.L+8>(d-c.outer)/2&&F-frontEdge-A.outer<travel+4)
    errors.push('Rohre A liegen im Bewegungsraum der Membran. Kammer A verbreitern oder Rohre verkleinern.');
   column('A',A,left+frontEdge+A.outer/2);
   if(B.n){
    const gap=Math.min(18,(R-B.outer)/2);
    if(dims&&B.L+8>(d-c.outer)/2&&R+t-gap-B.outer<c.depth+10)
     errors.push('Rohre B reichen in den Einbauraum für Korb und Magnet. Außenbreite erhöhen oder Rohr-Ø verkleinern.');
    if(n===2)column('B',B,t+gap+B.outer/2);
    column('B',B,w-t-gap-B.outer/2);
   }
   r.panels=[
    {name:'Front',w,h,qty:1,holes:ports.map(q=>({x:q.x,y:q.y,d:q.outer,label:q.label}))},
    {name:'Rückwand',w,h,qty:1,holes:[]},
    {name:'Seite',w:D,h,qty:2,holes:[]},
    {name:'Boden / Deckel',w:W,h:D,qty:2,holes:[]},
    {name:'Treiberwand',w:D,h:H,qty:n,holes:dims?[{x:D/2,y:H/2,d:c.cut,label:'Chassis innen'}]:[]}
   ];
   stats.push(['Netto A · '+A.n+' Rohre',lit(A.net)+' · '+hz(A.fb)],
    ['Je B · '+(B.n?B.n+(B.n===1?' Rohr':' Rohre'):'geschlossen'),lit(B.net)+(B.n?' · '+hz(B.fb):'')],
    ['Lichte Breite je B',mm(R)],['Treiberwand ab links',walls.map(v=>fmt(v.x,3)).join(' / ')+' mm'],
    ['Luftfläche A'+(B.n?' / je B':''),fmt(A.area/100,1)+(B.n?' / '+fmt(B.area/100,1):'')+' cm²']);
   if(![c.fs,c.vas,c.qts].every(x=>Number.isFinite(x)&&x>0))tips.push('Für die Kurve Fs, Vas und Qts ergänzen.');
   else if(!errors.length){
    Object.assign(r,simulate(c,n,A,B,f.ql));
    stats.push(['Maximum',hz(r.peak)],['−3 dB im Raster',r.intervals.map(([lo,hi])=>fmt(lo,1)+' bis '+hz(hi)).join(' / ')]);
    if(r.intervals.length>1)tips.push('Getrennte Pegelbänder. Abstimmungen am Muster überprüfen.');
   }
   tips.push('Verdrängung von Magnet, Streben und Zubehör nachmessen. Dämpfung an Wänden befestigen. Rohrenden und Polkern frei lassen.',
    'Das Kleinsignalmodell ignoriert Strömungsverluste bei hohem Pegel, Portkopplung und Gehäuseresonanzen. Hub und Luftgeschwindigkeit vor dem PA-Einsatz prüfen.');
   const pipes=q=>q.n+' × Ø '+fmt(q.d,3)+' × '+mm(q.L);
   steps.push('Front und Rückwand überdecken den Korpus. Boden zwischen die Seiten setzen. Deckel und Front für Wartung lösbar mit umlaufender Dichtung vorbereiten.',
    'Chassis mittig auf der Treiberwand montieren. Die Membran zeigt nach A. Die Treiberwand samt Chassis von oben einschieben. Linke Plattenkante ab Außenkante links bei '+walls.map(v=>mm(v.x)).join(' und ')+'. Alle Fugen und Kabeldurchgänge abdichten.',
    (n===2?'Beide Chassis gleichpolig parallel anschließen. ':'')+'Kammer B enthält den Magneten. Für den Zugang zuerst Front mit Rohren und Deckel abnehmen. Die Treiberwand lösbar befestigen.',
    'Rohre außen bündig in die Front setzen. Innen-Ø und Gesamtlänge für A '+pipes(A)+(B.n?', je B '+pipes(B):'. B bleibt geschlossen')+'. Ausschnitt nach Außen-Ø fertigen.',
    'Front und Deckel auch an den Treiberwänden abdichten. Impedanz und Nahfeldpegel an jeder Rohrgruppe prüfen. Erst danach die Rohrlänge anpassen.');
   if(!errors.length){
    const layout={w,h,d,t,F,R,A,B,left,right,walls,n,ports,c};
    r.svg=section(layout);r.scad=model(layout);
   }
   return r;
  }
  return {name,fields,init,solve,driver,count:n};
 }
 // Scaled front and horizontal section. In plan the tube bodies are projections
 // of the vertical stacks. The plan view looks downwards from the removable lid.
 function section({w,h,d,t,F,R,A,B,left,right,walls,n,ports,c}){
  const ink='#20374d',muted='#546c7e',green='#006860',blue='#235e9c',wood='#edcea2';
  const text=(x,y,s,size=14,color=ink,weight=500,anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+s+'</text>';
  const rect=(x,y,u,v,fill,stroke=ink)=>'<rect x="'+x+'" y="'+y+'" width="'+u+'" height="'+v+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1"/>';
  const circle=(x,y,r,fill,stroke)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'"/>';
  const line=(x,y,u,v,color=ink)=>'<path d="M'+x+' '+y+' L'+u+' '+v+'" stroke="'+color+'" stroke-width="1.1" fill="none"/>';
  const group=(x,y,content)=>'<g transform="translate('+x+' '+y+')">'+content+'</g>';
  const k=Math.min(416/w,275/h,275/d),W=w*k,H=h*k,D=d*k,T=t*k;
  let front=rect(0,0,W,H,'#f8f3e8');
  let top=rect(0,0,W,D,wood)+rect(T,T,W-2*T,D-2*T,'#e7f1fc')+rect(left*k,T,F*k,D-2*T,'#ddf5f0',green);
  for(const wall of walls){
   const x=wall.x*k,x0=wall.plane*k,mid=D/2,diam=c.cut*k;
   front+='<path d="M'+x+' '+T+'V'+(H-T)+'M'+(x+T)+' '+T+'V'+(H-T)+'" stroke="#8594a0" stroke-dasharray="4 3"/>';
   top+=rect(x,T,T,mid-T-diam/2,wood)+rect(x,mid+diam/2,T,mid-T-diam/2,wood);
   const q=wall.sign*c.depth*k;
   top+='<path d="M'+x0+' '+(mid-diam*.47)+'l'+q*.64+' '+diam*.21+'v'+diam*.52+'l'+(-q*.64)+' '+diam*.21+'z" fill="#728599" stroke="'+ink+'"/>';
   top+=rect(x0+Math.min(q*.61,q),mid-diam*.26,Math.abs(q*.39),diam*.52,ink);
   top+=line(x0,mid-c.outer*k/2,x0,mid+c.outer*k/2,ink);
  }
  for(const v of ports){
   const x=v.x*k,y=v.y*k,r=v.outer*k/2,color=v.zone==='A'?green:blue;
   front+=circle(x,y,r,color,color)+circle(x,y,v.d*k/2,'#fff',color);
   if(r>10)front+=text(x,y+4,v.zone,Math.min(16,r*.8),color,700);
   if(v.y!==t+(h-2*t)*.5/(v.zone==='A'?A.n:B.n))continue;
   top+=rect(x-r,0,2*r,v.L*k,'#ffffff',color);
   top+=line(x,-5,x,v.L*k+5,color);
  }
  let dims='';
  for(const [start,len] of [[left,F],[right+t,R],...(n===2?[[t,R]]:[])]){
   const x=start*k,X=x+len*k,Y=D+13;
   dims+=line(x,Y,X,Y,muted)+line(x,Y-5,x,Y+5,muted)+line(X,Y-5,X,Y+5,muted);
  }
  const entry=(i,key,value,color)=>group(28+445*i,402,
   rect(0,0,423,71,i?'#eaf3fc':'#e3f7f3','none')+text(16,26,key,15,color,700,'start')+text(16,51,value,14,ink,500,'start'));
  const info=q=>q.n+' × innen Ø '+fmt(q.d,3)+' × '+mm(q.L)+' · '+hz(q.fb);
  return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="PA-Bandpass, Front und horizontaler Schnitt" viewBox="0 0 920 490" font-family="Segoe UI,Arial,sans-serif">'+
   rect(0,0,920,490,'white','none')+
   text(236,31,'Front · Rohrausschnitte',18,ink,700)+text(684,31,'Draufsicht · Front oben',18,ink,700)+
   group(236-W/2,195-H/2,front)+group(684-W/2,195-D/2,top+dims)+
   text(236,383,'B × H  '+mm(w)+' × '+mm(h),15,muted)+
   text(684,383,'Lichte Breiten  '+(n===2?fmt(R,3)+' / ':'')+fmt(F,3)+' / '+mm(R),15,muted)+
   entry(0,'A · Membranseite · '+lit(A.net),info(A),green)+
   entry(1,'B · je Magnetseite · '+lit(B.net),B.n?info(B):'Geschlossene Kammer ohne Rohr',blue)+'</svg>';
 }
 function model({w,h,d,t,walls,ports,c}){
  const list=a=>JSON.stringify(a.map(v=>v.map(x=>+x.toFixed(7))));
  return `// PA-Bandpass in mm. X rechts, Y nach hinten, Z nach oben.
B=${w}; H=${h}; T=${d}; S=${t};
waende=${list(walls.map(v=>[v.x,v.plane,v.sign]))}; // X links, Montagefläche, Magnetrichtung
rohre=${list(ports.map(v=>[v.x,h-v.y,v.outer,v.d,v.L]))}; // X, Z, außen, innen, Länge
loch=${c.cut}; korb=${c.outer}; tiefe=${c.depth};
einbauten=true; // Nur Vorschau (F5). F6 rendert ausschließlich Holz.
$fn=96;
module rohr(r,offset,len,dia){
 translate([r[0],offset,r[1]]) rotate([-90,0,0]) cylinder(h=len,d=dia);
}
module wand(x){
 difference(){
  translate([x,S,S]) cube([S,T-2*S,H-2*S]);
  translate([x-1,T/2,H/2]) rotate([0,90,0]) cylinder(h=S+2,d=loch);
 }
}
color("#D5AD7B") union(){
 difference(){
  cube([B,S,H]);
  for(r=rohre) rohr(r,-1,S+2,r[2]);
 }
 translate([0,T-S,0]) cube([B,S,H]);
 for(x=[0,B-S]) translate([x,S,0]) cube([S,T-2*S,H]);
 for(z=[0,H-S]) translate([S,S,z]) cube([B-2*S,T-2*S,S]);
 for(w=waende) wand(w[0]);
}
if(einbauten){
 for(r=rohre) %color("#126E72") difference(){
  rohr(r,0,r[4],r[2]);
  rohr(r,-1,r[4]+2,r[3]);
 }
 // Form und Überstand des Platzhalters dienen nur der Orientierung.
 for(w=waende) %translate([w[1],T/2,H/2]) rotate([0,w[2]*90,0]){
  color("#293E53") translate([0,0,-6]) cylinder(h=6,d=korb);
  color("#61768B") cylinder(h=tiefe*.64,d1=loch*.94,d2=loch*.47);
  color("#293E53") translate([0,0,tiefe*.63]) cylinder(h=tiefe*.37,d=loch*.54);
 }
}
`;
 }
 return {
  pa12:make({name:'PA-Bandpass · 1 × 12″',driver:'12LW1400',n:1,dimensions:[536,398,448],frontW:164,a:[2,105,283,.8],b:[1,107,285,3]}),
  pa21:make({name:'PA-Bandpass · 1 × 21″',driver:'21LW1400',n:1,dimensions:[800,650,732],frontW:208,a:[3,149,233,1.8],b:[2,151,355,10]}),
  pa218:make({name:'PA-Bandpass · 2 × 18″',driver:'18NLW9601',n:2,dimensions:[1120,560,680],frontW:240,a:[3,141,220,3.8],b:[2,127,392,9]}),
  pa221:make({name:'PA-Bandpass · 2 × 21″',driver:'21NLW9601',n:2,dimensions:[1260,660,745],frontW:260,a:[3,162,210,4],b:[2,149,385,11]})
 };
})();
