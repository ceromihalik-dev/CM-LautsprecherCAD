'use strict';
// Horizontal, internal baffle. Coordinates of cutouts refer to the outside of
// the front and to the top of the baffle (front edge first), in millimetres.
globalThis.BPForms=(()=>{
 const pi=Math.PI;
 const fmt=(n,d=2)=>Number.isFinite(n)?Number(n.toFixed(d)).toLocaleString('de-DE',{maximumFractionDigits:d}):'–';
 const mm=n=>fmt(n,3)+' mm',lit=n=>fmt(n)+' l',hz=n=>fmt(n,1)+' Hz';
 const sum=([a,b],[c,d])=>[a+c,b+d];
 const inv=([a,b])=>[a/(a*a+b*b),-b/(a*a+b*b)];
 const times=(v,[a,b])=>[a*v,b*v];
 // Normalized s = j f/Fs, port transfer P, acoustic loading A. The two
 // membrane faces have opposite volume velocity but add mechanical load.
 function response(driver,front,rear,ql){
   const {fs,qts,vas}=driver;
   return f=>{
     if(!Number.isFinite(f)||f<=0)throw RangeError('Frequenz muss positiv sein.');
     const x=f/fs,xx=x*x;
     let den=[1-xx,x/qts],radiation=[0,0];
     for(const [chamber,pol] of [[front,1],[rear,-1]]){
       const alpha=vas/chamber.net;
       if(chamber.fb){
         const h=chamber.fb/fs;
         const invP=inv([h*h-xx,x*h/ql]);
         den=sum(den,times(-alpha*xx,invP));
         radiation=sum(radiation,times(pol*h*h,invP));
       }else den[0]+=alpha;
     }
     return 20*Math.log10(Math.max(1e-14,xx*Math.hypot(...radiation)/Math.hypot(...den)));
   };
 }
 function range(fn){
   const xs=Array.from({length:901},(_,i)=>10*50**(i/900)),ys=xs.map(fn);
   const max=Math.max(...ys),at=ys.indexOf(max),start=[],end=[];
   for(let i=0;i<ys.length;i++){
     if(ys[i]<max-3)continue;
     if(!i||ys[i-1]<max-3)start.push(xs[i]);
     if(i===ys.length-1||ys[i+1]<max-3)end.push(xs[i]);
   }
   return {max,peak:xs[at],intervals:start.map((lo,i)=>[lo,end[i]])};
 }
 function port(d,L,wall,y,t,gross,loss){
   const outer=d+2*wall;
   const displaced=pi*(outer/2)**2*Math.max(0,L-t)/1e6;
   const net=gross-loss-displaced;
   const fb=net>0?343000/(2*pi)*Math.sqrt(pi*(d/2)**2/((L+.732*d)*net*1e6)):null;
   return {gross,loss,net,fb,d,L,y,outer,displaced};
 }
 function make(six){
   const fields={
     frontH:['Kammer oben · lichte Höhe','mm',45,3300,178],
     frontD:['Rohr oben · Innen-Ø','mm',10,400,64],
     frontL:['Rohr oben · Gesamtlänge','mm',5,2450,six?90:125],
     ...(six?{rearD:['Rohr unten · Innen-Ø','mm',10,400,48],rearL:['Rohr unten · Gesamtlänge','mm',5,2450,175]}:{}),
     wall:['Rohrwand','mm',.1,20,2],
     frontLoss:['Einbauten oben ohne Rohr','l',0,500,.2],
     rearLoss:['Einbauten unten ohne Rohr','l',0,500,1.15],
     ql:['Verlustgüte Ql','',2,100,7]
   };
   const name='Bandpass '+(six?6:4)+'. Ordnung';
   function init(p){Object.assign(p,{w:310,h:580,d:345,t:18});}
   function solve(p){
     const {w,h,d,t,form:a,bass:b}=p;
     const errors=[],tips=[],stats=[],steps=[];
     const r={panels:[],volumes:[],errors,tips,stats,steps,curve:null,curveLabel:'Bandpass · relativ zum Maximum von 10 bis 500 Hz',svg:'',scad:''};
     if(!b||b.role==='Hochton'||(p.count!=null&&p.count!==1)||p.tweet||p.extra?.length)
       errors.push('Für den Bandpass genau einen Tief- oder Breitbandtreiber verwenden.');
     if(!a||![w,h,d,t].every(v=>Number.isFinite(v)&&v>0)||Object.entries(fields).some(([k,[,,lo,hi]])=>!Number.isFinite(a[k])||a[k]<lo||a[k]>hi)){
       errors.push('Maße und Bandpassparameter auf gültige Werte prüfen.');return r;
     }
     const W=w-2*t,D=d-2*t,F=a.frontH,R=h-3*t-F,split=t+F;
     if(W<=0||D<=0||R<=0){
       errors.push('Für beide Kammern, Boden, Deckel und Trennboden muss Platz bleiben. Obere Kammer verkleinern oder Außenmaße erhöhen.');return r;
     }
     const gf=W*D*F/1e6,gr=W*D*R/1e6;
     const front=port(a.frontD,a.frontL,a.wall,t+F/2,t,gf,a.frontLoss);
     const rear=six?port(a.rearD,a.rearL,a.wall,h-t-R*.32,t,gr,a.rearLoss):{gross:gr,loss:a.rearLoss,net:gr-a.rearLoss,fb:null,displaced:0};
     const ports=six?[front,rear]:[front];
     r.front=front;r.rear=rear;r.split=split;
     if(front.net>0&&rear.net>0)r.volumes=[front,rear].map(({gross,loss,net,displaced,fb},i)=>({
       name:i?'B · Kammer unten':'A · Kammer oben',kind:'chamber',qty:1,gross,loss,port:displaced,net,...(fb?{fb}:{})
     }));
     const dated=!!(b?.outer&&b.cut&&b.depth),onlyMissingDims=!dated&&errors.length===0;
     if(!dated)errors.push('Für den Trennboden Außenmaß, Ausschnitt und Einbautiefe ergänzen.');
     if(dated){
       if(b.cut>=b.outer||b.outer+12>Math.min(W,D))errors.push('Chassis passt mit 6 mm Rand je Seite nicht mittig auf den Trennboden.');
       if(b.depth+8>R+t)errors.push('Zu wenig Platz unter dem Chassis. Hintere Kammer vergrößern.');
     }
     for(const [i,c] of [front,rear].entries()){
       const tag=i?'Unten':'Oben';
       if(!(c.net>0))errors.push(tag+' verbleibt kein Nettovolumen. Einbauten und Abmessungen prüfen.');
       if(!c.d)continue;
       if(c.L<t||c.L+6>d-t)errors.push(tag+' muss das Rohr durch die Front reichen und vor der Rückwand enden.');
       else if(d-t-c.L<c.d)tips.push(tag+' bleibt hinter dem Rohr weniger als ein Innendurchmesser frei. Luftweg und Abstimmung prüfen.');
       const clearance=i?Math.min(h-t-c.y,c.y-split-t):Math.min(c.y-t,split-c.y);
       if(2*clearance<c.outer+8||W<c.outer+8)errors.push(tag+' fehlt Platz für den Rohrausschnitt mit 4 mm Rand.');
       if(i&&b?.depth&&c.y-c.outer/2<split+b.depth+6)errors.push('Unteres Rohr liegt im reservierten Einbauraum für Korb und Magnet.');
       if(!i&&split-c.y-c.outer/2<Math.max(20,(b?.xmax||0)+10))errors.push('Zwischen oberem Rohr und Schallwand bleibt zu wenig Freiraum für den Treiber.');
     }
     if(six&&front.fb&&rear.fb){
       if(Math.abs(front.fb-rear.fb)<1e-5*Math.max(front.fb,rear.fb))errors.push('Gleiche Resonanzen löschen im Modell beide Rohrsignale aus. Unterschiedlich abstimmen.');
       else if(front.fb<rear.fb*1.25)tips.push('Üblicherweise liegt die obere Rohrabstimmung deutlich höher als die untere. Auslöschung und Restpegel am Prototyp prüfen.');
     }
     r.panels=[
       {name:'Front',w,h,qty:1,holes:ports.map((c,i)=>({x:w/2,y:c.y,d:c.outer,label:i?'Reflexrohr unten':'Reflexrohr oben'}))},
       {name:'Rückwand',w,h,qty:1,holes:[]},
       {name:'Seite',w:D,h,qty:2,holes:[]},
       {name:'Boden / Deckel',w:W,h:D,qty:2,holes:[]},
       {name:'Trennboden',w:W,h:D,qty:1,holes:b?.cut?[{x:W/2,y:D/2,d:b.cut,label:'Chassis innen'}]:[]}
     ];
     stats.push(['Netto oben',lit(front.net)],['Netto unten',lit(rear.net)],
       ['Abstimmung oben',hz(front.fb)],['Kammer unten',six?hz(rear.fb):'geschlossen'],
       ['Trennboden ab oben',mm(split)],['Lichte Höhe unten',mm(R)]);
     for(const [i,c] of ports.entries()){
       stats.push(['Rohr '+(i?'unten':'oben')+' · innen × Länge','Ø '+fmt(c.d,3)+' × '+mm(c.L)]);
     }
     if(!b?.fs||!b.qts||!b.vas)tips.push('Für die Bandpasskurve Fs, Qts und Vas ergänzen.');
     else if(!errors.length||(onlyMissingDims&&errors.length===1)){
       const fn=response(b,front,rear,a.ql),result=range(fn);
       r.curve=f=>fn(f)-result.max;
       r.peak=result.peak;
       stats.push(['Pegelmaximum',hz(result.peak)],['−3 dB im Raster',result.intervals.map(([lo,hi])=>fmt(lo,1)+' bis '+hz(hi)).join(' / ')]);
       if(result.intervals.length>1)tips.push('Der Verlauf fällt zwischen den Maxima um mehr als 3 dB ab. Die angegebenen Teilbereiche bilden kein durchgehendes Nutzband.');
       if(result.max < -12)tips.push('Der absolute Modellpegel ist stark abgesenkt. Die normierte Kurve blendet den Wirkungsgrad aus.');
     }
     tips.push('Korb und Magnet ragen nach unten. Die eingegebenen Verdrängungen sind Startwerte. Rohrvolumen wird zusätzlich abgezogen. Korb, Hub, Polkernlüftung, Leitungen und Freiraum am realen Chassis prüfen.',
       'Kleinsignalmodell mit gleicher Verlustgüte aller belüfteten Kammern. Die Kurve zeigt weder die Belastbarkeit noch Rohrgeräusche oder höhere Resonanzen. Tiefpass, Hubschutz und reale Abstimmung am Muster prüfen.');
     steps.push('Platten stumpf fügen. Front und Rückwand überdecken den Korpus, Boden und Deckel liegen zwischen den durchlaufenden Seiten. Eine Wand mit Dichtung für Wartung und Zugang verschraubbar ausführen.',
       'Trennboden mittig für das Chassis ausschneiden. Seine Oberkante liegt '+mm(split)+' unter der äußeren Deckelfläche. Den vollflächigen Trennboden an allen vier Kanten luftdicht anschließen.',
       'Treiber von oben auf dem Trennboden befestigen. Membran nach oben, Magnet nach unten. Die Anschlussleitung und das Terminal der unteren Kammer separat planen und abdichten.',
       ...ports.map((c,i)=>'Rohr '+(i?'unten':'oben')+' waagerecht von vorn einbauen. Mitte '+mm(w/2)+' von links und '+mm(c.y)+' ab oben. Innen-Ø '+mm(c.d)+', Außen-Ø '+mm(c.outer)+', Länge ab Außenfläche '+mm(c.L)+'. Außen bündig abschließen.'),
       'Wände bei Bedarf dünn auskleiden. Beide Rohrenden, Luftweg und Membran freihalten. Vor dem endgültigen Verschließen Dichtigkeit, Impedanz und Nahfeldpegel an jeder Öffnung messen.');
     if(dated&&!errors.length){
       r.svg=section({w,h,d,t,b,front,rear,ports,split});
       r.scad=model({w,h,d,t,b,ports,split});
     }
     return r;
   }
   return {name,fields,init,solve};
 }
 function section({w,h,d,t,b,front,rear,ports,split}){
   const k=Math.min(338/d,363/h),W=d*k,H=h*k,S=t*k,Y=split*k;
   const X0=246-W/2,Y0=239-H/2,ink='#22374a',teal='#007369',blue='#2160ac',wood='#eac28e';
   const rect=(x,y,w,h,fill,c=ink,weight=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+weight+'"/>';
   const line=(x,y,u,v,c=ink,stroke=1.15)=>'<path d="M'+x+' '+y+' L'+u+' '+v+'" stroke="'+c+'" stroke-width="'+stroke+'"/>';
   const label=(x,y,txt,size=14,c=ink,anchor='middle',weight=500)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" text-anchor="'+anchor+'" font-weight="'+weight+'">'+txt+'</text>';
   const dim=(x,y,len,s)=>line(x,y,x+len,y)+line(x,y-5,x,y+5)+line(x+len,y-5,x+len,y+5)+label(x+len/2,y-7,s,14,ink,'middle',700);
   let g=rect(S,S,W-2*S,Y-S,'#e1f4ef','none')+rect(S,Y+S,W-2*S,H-Y-2*S,'#edf4ff','none');
   for(const x of [0,W-S])g+=rect(x,0,S,H,wood);
   for(const y of [0,H-S])g+=rect(S,y,W-2*S,S,wood);
   const cx=W/2,dx=b.cut*k/2,q=b.outer*k/2,z=b.depth*k;
   g+=rect(S,Y,cx-dx-S,S,wood)+rect(cx+dx,Y,cx-dx-S,S,wood);
   for(const side of [-1,1]){
     g+=line(cx+side*q,Y-.9,cx+side*dx,Y-.9,ink,3);
     g+=line(cx+side*.96*dx,Y,cx+side*.42*dx,Y+z*.66,ink,2.1);
     g+=line(cx+side*.94*dx,Y-1,cx+side*.22*dx,Y+z*.4,teal,2.4);
   }
   g+='<path d="M'+(cx-.22*dx)+' '+(Y+.4*z)+' q'+(.22*dx)+' '+(-.47*z)+' '+(.44*dx)+' 0" fill="#507585" stroke="'+ink+'"/>';
   g+=rect(cx-.49*dx,Y+.63*z,.98*dx,.37*z,'#3f536b');
   for(const [i,c] of ports.entries()){
     const cy=c.y*k,R=c.outer*k/2,r=c.d*k/2,L=c.L*k;
     g+=rect(-1,cy-R,L+1,2*R,'#fff','none');
     for(const oy of [cy-R,cy+r])g+=rect(0,oy,L,R-r,i?blue:teal,i?blue:teal,.7);
     g+='<path d="M-20 '+cy+' H'+(L+7)+'" stroke="'+(i?blue:teal)+'" stroke-dasharray="5 3" fill="none"/>';
     g+=label(-25,cy+4,i?'B':'A',14,i?blue:teal,'end',700);
   }
   g+=dim(0,-12,W,mm(d));
   g+='<g transform="translate(-47 '+H+') rotate(-90)">'+dim(0,0,H,mm(h))+'</g>';
   g+=line(W+2,Y,W+26,Y)+line(W+16,Y,W+16,0)+line(W+10,0,W+22,0);
   g+='<g transform="translate('+(W+35)+' '+(Y/2)+') rotate(-90)">'+label(0,0,mm(split))+'</g>';
   g+=label(W/2,H+23,'Front links · Seitenschnitt',13,'#576a7a');
   const legend=[
     ['A · Vordere Kammer',lit(front.net)+' netto · '+hz(front.fb),teal],
     ['Rohr A · Innen-Ø × Länge',mm(front.d)+' × '+mm(front.L),teal],
     ['Treiber im Trennboden','Ø '+mm(b.cut)+' · Membran oben',ink],
     [ports.length===2?'B · Hintere Kammer':'Hintere Kammer',lit(rear.net)+' netto · '+(rear.fb?hz(rear.fb):'geschlossen'),blue],
     ports.length===2?['Rohr B · Innen-Ø × Länge',mm(rear.d)+' × '+mm(rear.L),blue]:['Zugang','Rückwand lösbar abdichten',blue],
     ['Breite · Plattenstärke',mm(w)+' · '+mm(t),ink]
   ];
   let legendSvg=rect(488,35,304,432,'#f5f8fb','#d9e3ea');
   legend.forEach(([a,b,c],i)=>{
     const y=66+i*70;
     legendSvg+=label(510,y,a,15,c,'start',700)+label(510,y+23,b,14,ink,'start');
     if(i<5)legendSvg+=line(510,y+39,770,y+39,'#d7e2eb');
   });
   return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Seitenschnitt Bandpass" font-family="Segoe UI, Arial, sans-serif" viewBox="0 0 810 490">'+rect(0,0,810,490,'#ffffff','none')+'<g transform="translate('+X0+' '+Y0+')">'+g+'</g>'+legendSvg+'</svg>';
 }

 function model({w,h,d,t,b,ports,split}){
   const tubes=ports.map(c=>[c.y,c.outer,c.d,c.L].map(v=>+v.toFixed(7)));
   return `// Bandpass · Front bei Y=0, X nach rechts, Z nach oben, Maße in mm
B=${w}; H=${h}; T=${d}; S=${t}; oben=${+split.toFixed(7)};
loch=${b.cut}; korb=${b.outer}; tiefe=${b.depth};
rohre=${JSON.stringify(tubes)}; // [von oben, außen, innen, Länge]
einbauten=true; // false für das reine Holzmodell
$fn=128;
module durchbruch(x,z,y0,laenge,dia){
 translate([x,y0,z]) rotate([-90,0,0]) cylinder(h=laenge,d=dia);
}
module wand(hoehe){
 translate([S,S,hoehe]) cube([B-2*S,T-2*S,S]);
}
color("#C59964") union(){
 difference(){
  cube([B,S,H]);
  for(r=rohre) durchbruch(B/2,H-r[0],-1,S+2,r[1]);
 }
 translate([0,T-S,0]) cube([B,S,H]);
 for(x=[0,B-S]) translate([x,S,0]) cube([S,T-2*S,H]);
 wand(0); wand(H-S);
 difference(){
  wand(H-oben-S);
  translate([B/2,T/2,H-oben-S-1]) cylinder(h=S+2,d=loch);
 }
}
if(einbauten){
 for(r=rohre) color("#166F76") difference(){
  durchbruch(B/2,H-r[0],0,r[3],r[1]);
  durchbruch(B/2,H-r[0],-1,r[3]+2,r[2]);
 }
 // Vereinfachter Treiber zur Orientierung, keine Fräskontur.
 translate([B/2,T/2,H-oben]){
  color("#34475C") cylinder(h=3,d=korb);
  color("#516779") translate([0,0,-0.7*tiefe]) cylinder(h=0.7*tiefe,d1=loch*0.44,d2=loch*0.94);
  color("#253849") translate([0,0,-tiefe]) cylinder(h=tiefe*0.36,d=loch*0.5);
 }
}
`;
 }
 return {bp4:make(false),bp6:make(true)};
})();
