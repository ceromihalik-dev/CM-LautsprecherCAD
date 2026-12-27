'use strict';
// Folded bass horn. All side-section points are [Y depth from front, Z height
// from floor] in millimetres. See forms-fold.md for constraints and sources.
globalThis.FoldForms=(()=>{
 const pi=Math.PI;
 const mm=x=>+x.toFixed(5);
 const num=(x,n=1)=>(+x.toFixed(n)).toLocaleString('de-DE',{maximumFractionDigits:n});
 const len=x=>num(x,2)+' mm';
 const add=([x,y],[a,b],k=1)=>[x+k*a,y+k*b];
 const sub=(a,b)=>add(a,b,-1);
 const dot=([x,y],[a,b])=>x*a+y*b;
 const det=([x,y],[a,b])=>x*b-y*a;
 const distance=(a,b)=>Math.hypot(...sub(a,b));
 const unit=(a,b)=>sub(b,a).map(x=>x/distance(a,b));
 const right=([x,y])=>[y,-x];
 const mid=(a,b)=>add(a,sub(b,a),.5);
 const project=(p,a,b)=>{
  const v=unit(a,b);
  return add(a,v,Math.min(distance(a,b),Math.max(0,dot(v,sub(p,a)))));
 };
 const meet=(a,u,b,v)=>add(a,u,det(sub(b,a),v)/det(u,v));
 const area=P=>Math.abs(P.reduce((s,v,i)=>s+det(P.at(i-1),v),0))*.5;
 const points=P=>P.map(pt=>pt.map(mm));
 const fixed=(name,w,h,qty=1)=>({name,w:mm(w),h:mm(h),qty,holes:[]});
 const fields={
  peak:['Kammerspitze ab Boden','% Höhe',49,65,56],
  start:['F1 ab Vorderkante','% Tiefe',43,56,50],
  shift:['Treiber zum Heck','mm',-140,140,0],
  taken:['Verdrängung hinten','l',0,200,6.5],
  cone:['Konusluft zusätzlich','l',0,150,0],
  attenuation:['Leitungsdämpfung','dB/m',.1,12,.8]
 };
 const bad=msg=>({errors:[msg],tips:[],steps:[],panels:[],volumes:[],stats:[],scad:'',svg:''});
 // Normalized radiation impedance of an equivalent circular piston in a
 // baffle. Integral representation of 1-J1(2ka)/ka + i H1(2ka)/ka.
 const quad=Array.from({length:49},(_,i)=>{
  const angle=i*pi/96,weight=i===0||i===48?1:i%2?4:2;
  return [2*Math.sin(angle),Math.cos(angle)**2*weight/72];
 });
 function radiation(ka){
  let r=0,x=0;
  for(const [a,w] of quad){r+=w*(1-Math.cos(ka*a));x+=w*Math.sin(ka*a);}
  return [r,x];
 }
 // Every station is a cut through the actual Y/Z channel. Merged cross
 // sections include the centre and horizontal mouth braces. Relative output
 // refers to the same free driver at Fs under equal blocked pressure.
 function response(stations,driver,frontL,rearL,loss){
  const c=343,{fs,qts,vas}=driver;
  if(![fs,qts,vas,frontL,rearL].every(x=>Number.isFinite(x)&&x>0))return null;
  const s0=stations[0].area/1e6,s1=stations.at(-1).area/1e6;
  const Z=s0*c,om=2*pi*fs,compliance=Z*1e3/vas;
  const radius=Math.sqrt(s1/pi),res=compliance/(qts*om);
  const pipes=[];
  for(let i=1;i<stations.length;i++){
   const a=stations[i-1],b=stations[i],dl=(b.run-a.run)/1000,steps=Math.ceil(dl/.016);
   const length=dl/steps,damp=length*loss*Math.LN10/20;
   for(let j=0;j<steps;j++){
    const section=a.area+(b.area-a.area)*(j+.5)/steps;
    pipes.push([length,stations[0].area/section,Math.cosh(damp),Math.sinh(damp)]);
   }
  }
  pipes.reverse();
  return f=>{
   const w=2*pi*f,k=w/c;
   const [r,x]=radiation(k*radius);
   let pr=r*s0/s1,px=x*s0/s1,ur=1,ux=0;
   for(const [l,z,ch,sh] of pipes){
    const C=Math.cos(k*l),S=Math.sin(k*l);
    const a=ch*C,b=sh*S,g=sh*C,h=ch*S;
    const P=a*pr-b*px+z*(g*ur-h*ux),Q=a*px+b*pr+z*(g*ux+h*ur);
    const U=a*ur-b*ux+(g*pr-h*px)/z,V=a*ux+b*ur+(g*px+h*pr)/z;
    pr=P;px=Q;ur=U;ux=V;
   }
   const ad=w*frontL/(1e3*Z),react=compliance*(w/(om*om)-1/w)-1e3*Z/(w*rearL);
   const dr=ur-ad*px,dx=ux+ad*pr;
   const source=Math.hypot(pr+dr*res-dx*react,px+dx*res+dr*react);
   return 20*Math.log10(Math.max(1e-14,w/om*res/Math.max(source,1e-14)));
  };
 }
 function solve(p){
  const {w,h,d,t,bass,form:f}=p,iw=w-2*t,ih=h-2*t,back=d-t,top=h-t;
  if(![w,h,d,t].every(v=>Number.isFinite(v)&&v>0)||iw<=t+40||Math.min(d,h)<Math.max(t*18,380)||d/h<.65||d/h>1.45)
   return bad('Außenmaße für die Faltung prüfen. Tiefe zwischen 65 und 145 % der Höhe wählen und genug Platz für die Führungen lassen.');
  if(!bass||![bass.outer,bass.cut,bass.depth].every(v=>Number.isFinite(v)&&v>0)||bass.cut>=bass.outer)
   return bad('Außenmaß, Ausschnitt und gesamte Einbautiefe für rückseitige Montage eingeben.');
  if(p.count!==1||p.extra?.length||p.tweet)return bad('Ein einzelnes Basschassis ist vorgesehen.');
  for(const [k,[label,,min,max]] of Object.entries(fields))
   if(!Number.isFinite(f[k])||f[k]<min||f[k]>max)return bad(label+' außerhalb des Einstellbereichs.');
  // V1/V2 share a mitre. V2 butts into V3, V3 onto V4. The inside of V4
  // terminates on the floor, its upper end is square across the thickness.
  const A=[.03*d,t],B=[.19*d,.21*h],C=[.65*d,h*f.peak/100],D=[.76*d,.29*h];
  const a1=unit(A,B),a2=unit(B,C),xAxis=[1,0],up=[0,1];
  const inner1=add(A,right(a1),t),inner2=add(B,right(a2),t);
  const a=meet(inner1,a1,A,xAxis),b=meet(inner1,a1,inner2,a2);
  const heel=.76-Math.sqrt(.54**2+.018**2-(.29-.018)**2);
  const L=Math.hypot((.76-heel)*d,D[1]-t),theta=Math.asin((D[1]-t)/L)+Math.asin(t/L);
  // Preserve the reference heel location and solve its surface normal, rather
  // than scaling the board thickness when height or depth change.
  const E=[heel*d,t],u=[Math.cos(theta),Math.sin(theta)],n=[-u[1],u[0]];
  const F=add(D,n,t),e=meet(D,u,E,xAxis);
  const a3=unit(C,F),inner3=add(C,right(a3),t);
  const J=meet(inner3,a3,B,a2),K=meet(inner3,a3,b,a2),M=meet(inner3,a3,E,u);
  const V=right(a2),Q=add(b,a2,t),S=meet(b,V,E,u),T=meet(Q,V,E,u);
  const H=[d*f.start/100,t],R=[.84*d,t],I=[back,D[1]],O=[.72*d,top],Z=[back,.68*h];
  const U=meet(R,unit(R,I),[0,.167*h],xAxis);
  const guide=(a,b,base,end,sign=1)=>{
   const v=unit(a,b),off=add(a,right(v),sign*t);
   return [a,b,meet(off,v,b,end),meet(off,v,a,base)];
  };
  const G1=guide(H,U,xAxis,unit(R,I)),G2=guide(R,I,xAxis,up),G3=guide(O,Z,xAxis,up,-1);
  const P=[A[0],.55*h],N=[.36*d,.67*h],a4=unit(P,N);
  const rail=[P,N,add(N,right(a4),-t),meet(add(N,right(a4),-t),a4,P,up)];
  const web=[A,B,[B[0],top],[A[0],top]];
  if(e[0]>=H[0]-t||S[0]<=E[0]||T[0]>=M[0]||C[1]>=Z[1]||Math.abs(det(u,unit(D,F)))<.9)
   return bad('Die Kammer oder eine Führung hat zu wenig Platz. Tiefe, Kammerspitze und Beginn von F1 prüfen.');
  if(iw<bass.outer+8)return bad('Links und rechts des Treibers mindestens 4 mm Platz lassen. Gehäuse verbreitern.');
  const span=distance(T,M),driver=add(mid(T,M),u,f.shift);
  if((span-bass.outer)/2-Math.abs(f.shift)<3)
   return bad('An V3 oder V5 fehlen 3 mm Platz für den Flansch. Treiberversatz verringern oder Gehäusetiefe erhöhen.');
  const rcf=bass.brand?.toUpperCase()==='RCF'&&bass.model?.toUpperCase()==='L18P300'&&bass.outer===460&&bass.depth===202&&!bass.mount;
  const radius=bass.outer/2,mag=rcf?110:radius;
  const at=(du,dn)=>add(add(driver,u,du),n,dn);
  const shell=rcf?[[-230,0],[230,0],[230,15],[206,15],[150,144],[110,174],[110,202],[-110,202],[-110,174],[-150,144],[-206,15],[-230,15]].map(v=>at(...v)):
   [[-radius,0],[radius,0],[radius,bass.depth],[-radius,bass.depth]].map(v=>at(...v));
  const inside=[Q,K,M,T];
  // The driver envelope may touch only its own mounting board.
  const free=(s,e,v)=>-det(unit(s,e),sub(v,s));
  for(const [start,end,label] of [[Q,K,'V2'],[K,M,'V3'],[T,Q,'V5']]){
   const gap=Math.min(...shell.map(v=>free(start,end,v)));
   if(gap<1)return bad('Der Treiber reicht zu nahe an '+label+'. Kammer vergrößern oder Treiber versetzen.');
  }
  const vent=Math.min(...[-mag,mag].map(x=>{
   const p=at(x,0);
   return dot(sub(meet(p,n,Q,a2),p),n)-bass.depth;
  }));
  if(vent<8)return bad('Hinter dem Magneten fehlen 8 mm Luft. Spitze der Rückkammer oder Gehäusehöhe anheben.');
  const opening=at(-bass.cut/2,-t);
  if(opening[1]<t+10)return bad('Der untere Ausschnitt liegt weniger als 10 mm über dem Boden.');
  const volume=area(inside)*iw/1e6,net=volume-f.taken;
  if(net<1)return bad('Verdrängung übersteigt den verfügbaren Platz in der Rückkammer.');
  const panels=[fixed('Rückwand',iw,ih),fixed('Seite links',d,h),fixed('Seite rechts',d,h),fixed('Boden',iw,d),fixed('Deckel',iw,d)];
  const foldTable=[['Teil','Y₁ mm','Z₁ mm','Y₂ mm','Z₂ mm','Rohling mm','Anfang °','Ende °']];
  const foldCorners=[['Teil','Punkt','Y mm','Z mm','X min mm','X max mm']];
  const foldObstacles=[],stats=[],tips=[];
  const solid=(name,P,x0=t,x1=w-t,material=true)=>{
   const rounded=points(P);
   const obj={name,points:rounded,x0:mm(x0),x1:mm(x1)};
   foldObstacles.push(obj);
   if(material)rounded.forEach(([y,z],i)=>foldCorners.push([name,i+1,y,z,obj.x0,obj.x1]));
   return obj;
  };
  let hole,fail;
  function slat(id,name,poly,half=false){
   const [a,b,c,d]=poly,v=unit(a,b);
   const start=dot(sub(d,a),v),end=dot(sub(c,b),v);
   const length=distance(a,b),blank=length+Math.max(0,end)-Math.min(0,start);
   const angle=z=>mm(Math.atan2(z,t)*180/pi);
   if(![...poly.flat(),blank].every(Number.isFinite)||length+end-start<=t||poly.some(([y,z])=>y<-.001||y>back+.001||z<t-.001||z>top+.001))
    fail='Brett '+id+' liegt außerhalb oder wird zu kurz. Außenmaße korrigieren.';
   const panel=fixed(id+' '+name,half?(iw-t)/2:iw,blank,half?2:1);
   panels.push(panel);
   foldTable.push([id,...a.map(mm),...b.map(mm),mm(blank),angle(start),angle(end)]);
   if(id==='V4'){
    const y=mm(length+Math.max(0,end)-dot(sub(driver,a),v));
    hole={x:mm(iw/2),y,d:bass.cut,label:'Chassis innen'};
    panel.holes.push(hole);
   }
   if(half){
    solid(id+' links',poly,t,(w-t)/2);
    solid(id+' rechts',poly,(w+t)/2,w-t);
   }else solid(id,poly);
  }
  slat('V1','Frontschräge',[A,B,b,a]);
  slat('V2','Kammer oben',[B,J,K,b]);
  slat('V3','Kammer hinten',[C,F,M,J]);
  slat('V4','Treiberplatte',[E,F,D,e]);
  slat('V5','Kammer vorn',[b,S,T,Q]);
  slat('F1','Führung unten',G1);slat('F2','Führung hinten',G2);slat('F3','Führung oben',G3);
  slat('M2','Quersteg',rail,true);
  const upright=fixed('M1 Mittelsteg',B[0]-A[0],ih);
  upright.outline=[[0,0],[upright.w,0],[upright.w,mm(top-B[1])],[0,upright.h]];
  panels.push(upright);
  solid('M1',web,(w-t)/2,(w+t)/2);
  solid('Chassis',shell,w/2-radius,w/2+radius,false);
  if(fail)return bad(fail);
  // Reference section via four throat and bend cuts and five mouth cuts.
  const throat=project(H,e,D),bottom=project(D,H,U),rear=project(D,R,I),bend=project(C,O,Z);
  const air=area([e,H,throat])*iw/1e6+Math.PI*bass.cut*bass.cut*t/4e6+f.cone;
  const stations=[];
  function cut(a,b,bridge=0,stile=0){
   const prev=stations.at(-1),center=mid(a,b);
   const run=prev?prev.run+distance(center,prev.center):0;
   stations.push({a,b,center,run,area:(distance(a,b)-bridge)*(iw-stile)});
  }
  cut(throat,H);cut(D,bottom);cut(D,rear);cut(C,[back,C[1]]);cut(C,bend);cut(C,[C[0],top]);
  const railHeight=t/a4[0];
  cut(meet(B,a2,N,up),[N[0],top],railHeight);
  cut(B,[B[0],top],railHeight,t);cut(A,[A[0],top],railHeight,t);
  if(stations.some((q,i)=>q.area<iw*15||i&&q.run<=stations[i-1].run+.001))return bad('Faltung verengt den Schallweg zu stark. Innenmaße prüfen.');
  const length=stations.at(-1).run,first=stations[0].area,last=stations.at(-1).area;
  // Follow the inside faces from the throat to the mouth plane at M1.
  // M2 consists of two rails stopping at M1, so their widths sum to iw-t.
  const passage=[throat,H,U,I,Z,O,[A[0],top],A,B,C,F,D];
  const hornL=(area(passage)*iw-area(web)*t-area(rail)*(iw-t))/1e6;
  const volumes=[
   {name:'Rückkammer',kind:'chamber',qty:1,gross:volume,loss:f.taken,port:0,net},
   {name:'Vorkammer ca.',kind:'chamber',qty:1,gross:air,loss:0,port:0,net:null},
   {name:'Hornweg',kind:'path',qty:1,gross:hornL,loss:0,port:0,net:null}
  ];
  const volumeNote='Die Vorkammer umfasst den Raum bis zum Hals, den Ausschnitt und die angegebene Konusluft. Der Hornweg endet am Mittelsteg. Beide Stegtypen sind abgezogen.';
  const curve=response(stations,bass,air,net,f.attenuation);
  const curveMax=343000/(2*Math.max(iw,ih));
  const curveLabel='Mundpegel relativ zum freien Treiber bei Fs · dB';
  stats.push(['Innenbreite',len(iw)],['Hornweg ca.',num(length/1000,3)+' m'],['Hals / Mund',num(first/100)+' / '+num(last/100)+' cm²'],
   ['Rückkammer brutto / netto',num(volume,2)+' / '+num(net,2)+' l'],['Vorkammer ca.',num(air,2)+' l'],['Spalt hinter Magnet',len(vent)],
   ['V4 · X / Y ab links oben',num(hole.x,2)+' / '+len(hole.y)],['Quergrenze ca.',num(curveMax,0)+' Hz']);
  const steps=[
   'Seite links flach auslegen. Y ab Vorderkante, Z ab Boden außen. Eckpunkte der Innenbretter aus der Tabelle auf beide Seiten übertragen und die zweite Seite spiegeln.',
   'Rohlinge auf Endwinkel bringen. V1 und V2 am Knick verbinden. V3 steht auf V4. V5 dicht zwischen V2 und V4 setzen. Die Kammer vor dem Verleimen trocken prüfen.',
   'V4 mit der Kammerseite nach oben und dem Heckende oben auslegen. Mittelpunkt X '+len(hole.x)+', Y '+len(hole.y)+'. Treiber von der Kammer aus befestigen, Membran zum Bodenkanal. Kabeldurchführung abdichten.',
   'F1 auf F2 stoßen lassen. F2 und F3 schließen die hinteren Ecken. Boden, Deckel und Rückwand zwischen die Seiten setzen.',
   'M1 mittig auf V1 stellen. Beide M2 zwischen M1 und Seitenwänden einsetzen. Kammerverschluss und abnehmbare Serviceseite dicht ausführen.'
  ];
  tips.push('Eigener Entwurf nach Achenbach. F1 ist dort mit 443 und 444 mm angegeben. Die Rohlinge folgen hier den errechneten Schnittpunkten. Gehrungen und Korb am Muster prüfen.');
  if(curve)tips.push('1D-Näherung mit Treiber, Kammern und flächengleichem Kolben am Mund. Faltungen, Raum und Gruppenaufstellung am Prototyp messen.');
  else tips.push('Für die Treibersimulation Fs, Qts und Vas ergänzen.');
  if(!rcf)tips.push('Gesamte Bautiefe und Ausschnitt für rückseitige Befestigung prüfen. Für andere Chassis gilt eine zylindrische Hülle.');
  const svg=draw(p,foldObstacles,shell,inside,stations,driver,u,n);
  // Merge adjoining sections before extrusion. Rounding independent
  // intersections at the mitres can otherwise leave non-manifold seams.
  const combined=[
   {name:'V1–V5',points:points([A,B,C,F,D,e,E,S,b,a]),hole:points(inside.slice().reverse()),x0:t,x1:w-t},
   {name:'F1–F2',points:points([H,U,I,G2[2],G2[3],R,G1[2],G1[3]]),x0:t,x1:w-t},
   ...foldObstacles.filter(a=>a.name==='F3'||a.name.startsWith('M'))
  ];
  const scad=assembly(p,combined,driver,n);
  return {panels,stats,tips,errors:[],steps,svg,scad,curve,curveMax,curveLabel,volumes,volumeNote,
   foldTable,foldCorners,foldObstacles,foldStations:stations,
   fold:{volume,net,front:air,vent,length,span,driver,axis:u}};
 }
 function assembly({w,h,d,t,bass},obstacles,driver,n){
  const cube=(v,dims)=>'translate('+JSON.stringify(v.map(mm))+') cube('+JSON.stringify(dims.map(mm))+');\n';
  let s='// Gefaltetes Basshorn in mm. X rechts, Y hinten, Z oben. Front bei Y=0.\n$fn=144;\n';
  s+=cube([0,0,0],[t,d,h])+cube([w-t,0,0],[t,d,h])+cube([t,0,0],[w-2*t,d,t])+cube([t,0,h-t],[w-2*t,d,t])+cube([t,d-t,t],[w-2*t,t,h-2*t]);
  for(const a of obstacles){
   const bore=!!a.hole;
   const body=bore?[...a.points,...a.hole]:a.points;
   const paths=bore?',paths=[[0,1,2,3,4,5,6,7,8,9],[10,11,12,13]]':'';
   s+='// '+a.name+'\n'+(bore?'difference(){\n':'');
   s+='translate(['+a.x0+',0,0]) multmatrix([[0,0,1,0],[1,0,0,0],[0,1,0,0],[0,0,0,1]]) linear_extrude(height='+mm(a.x1-a.x0)+',convexity=12) polygon(points='+JSON.stringify(body)+paths+');\n';
   if(bore){
    const from=add(driver,n,-t-1);
    s+='translate('+JSON.stringify([w/2,...from].map(mm))+') rotate(['+mm(Math.atan2(-n[0],n[1])*180/pi)+',0,0]) cylinder(d='+mm(bass.cut)+',h='+mm(t+2)+');\n}\n';
   }
  }
  return s;
 }
 function draw({w,h,d,t,bass},obs,shell,inside,stations,driver,u,n){
  const ink='#1c3749',sea='#087673',tan='#d9ad7d',line='#75909c',steel='#415e72',amber='#bd5b22';
  const k=Math.min(395/d,358/h),x=230-d*k/2,y=227+h*k/2;
  const xy=([u,v])=>[mm(x+k*u),mm(y-k*v)],pts=p=>p.map(a=>xy(a).join(',')).join(' ');
  let s='<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 760 456" role="img" aria-label="Gefaltetes Basshorn im Seitenschnitt und von vorn" style="background:white;font-family:Arial,sans-serif"><rect width="760" height="456" fill="white"/>';
  const text=(x,y,v,z=14,c=ink,weight=400,anchor='start')=>{s+='<text x="'+mm(x)+'" y="'+mm(y)+'" fill="'+c+'" font-size="'+z+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+v+'</text>';};
  const rect=(x,y,w,h,fill=tan,stroke=ink)=>{s+='<rect x="'+mm(x)+'" y="'+mm(y)+'" width="'+mm(w)+'" height="'+mm(h)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width=".8"/>';};
  const poly=(P,fill=tan,stroke=ink)=>{s+='<polygon points="'+pts(P)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width=".8"/>';};
  const path=(P,color,lineWidth=1,dash='')=>{s+='<polyline points="'+pts(P)+'" fill="none" stroke="'+color+'" stroke-width="'+lineWidth+'" stroke-dasharray="'+dash+'"/>';};
  text(18,25,'Seitenschnitt · Front links',17,ink,700);
  text(487,25,'Hornmund',17,ink,700);
  const channel=stations.map(a=>a.a).concat(stations.map(a=>a.b).reverse());
  poly(channel,'#e1f3f1','none');poly(inside,'#e9edf3','none');
  rect(x,y-k*h,k*d,k*t);rect(x,y-k*t,k*d,k*t);rect(x+k*(d-t),y-k*(h-t),t*k,k*(h-2*t));
  for(const a of stations)path([a.a,a.b],'#8bbebb',.9,'3 4');
  const route=stations.map(a=>a.center);
  path(route,sea,2.2,'6 4');
  const arrow=(P,Q)=>{
   const a=mid(P,Q),v=unit(P,Q),r=right(v),b=add(a,v,-10/k);
   poly([a,add(b,r,4/k),add(b,r,-4/k)],sea,sea);
  };
  arrow(route[1],route[2]);arrow(route[3],route[4]);arrow(route[6],route[7]);
  const plot=(du,dn)=>add(add(driver,u,du),n,dn);
  for(const a of obs){
   if(['Chassis','M1','M2 rechts'].includes(a.name))continue;
   poly(a.points);
  }
  const cr=bass.cut/2;
  poly([plot(-cr,0),plot(-cr,-t),plot(cr,-t),plot(cr,0)],'#fff','none');
  poly(shell,steel,ink);
  poly([plot(-cr,0),plot(0,bass.depth*.53),plot(cr,0)],'#c4d2da',ink);
  path([plot(0,0),plot(0,-t-20/k)],amber,2);
  const tail=plot(0,-t-20/k);poly([tail,plot(3/k,-t-13/k),plot(-3/k,-t-13/k)],amber,amber);
  for(const [id,delta] of [['V1',[-25,-8]],['V2',[-10,-21]],['V3',[18,4]],['V4',[18,17]],['V5',[-27,-5]],['F1',[-3,12]],['F2',[-19,-15]],['F3',[16,-18]],['M2 links',[2,-18]]]){
   const [q,r]=obs.find(a=>a.name===id).points;
   const [tx,ty]=xy(mid(q,r)),[dx,dy]=delta;
   s+='<path d="M'+tx+' '+ty+'l'+dx+' '+dy+'" stroke="'+ink+'"/>';
   s+='<g stroke="white" stroke-width="3.8" stroke-linejoin="round" paint-order="stroke">';
   text(tx+dx,ty+dy+4,id.slice(0,2),12,ink,700,'middle');s+='</g>';
  }
  text(230,432,'Tiefe '+len(d),14,ink,600,'middle');
  s+='<g transform="translate('+mm(x-14)+' 227) rotate(-90)">';text(0,0,'Höhe '+len(h),13,ink,600,'middle');s+='</g>';
  const k2=Math.min(198/w,198/h),X=609-w*k2/2,Y=145-h*k2/2,T=t*k2;
  rect(X,Y,w*k2,h*k2);rect(X+T,Y+T,(w-2*t)*k2,(h-2*t)*k2,'#e1f3f1');
  const br=obs.find(a=>a.name==='M2 links').points;
  const low=Math.min(...br.map(p=>p[1])),high=Math.max(...br.map(p=>p[1]));
  rect(X+T,Y+k2*(h-high),(w-2*t)*k2,k2*(high-low),'#eed5b5');
  rect(X+T,Y+k2*(h-low)-T,k2*(w-2*t),T);
  rect(X+T,Y+.79*h*k2,k2*(w-2*t),.21*h*k2-T,'#e2bc92');
  rect(609-T/2,Y+T,T,k2*(h-2*t));
  text(609,266,'Breite '+len(w),14,ink,600,'middle');
  const labels=[['V1 – V5','Rückkammer'],['V4','Treiberplatte'],['F1 – F3','Umlenkungen'],['M1','Mittelsteg'],['M2','Querstege'],['· · ·','Mittlerer Schallweg']];
  labels.forEach(([code,desc],i)=>{
   const y=299+i*24;text(495,y,code,14,i===5?sea:ink,700);text(568,y,desc,14,i===5?sea:line);
  });
  return s+'</svg>';
 }
 return Object.freeze({fold18:{name:'Gefaltetes 18″-Basshorn',fields,init(p){
  Object.assign(p,{w:536,h:1000,d:1000,t:18,material:'Birke Multiplex',mode:'PA',boxes:1});
 },solve}});
})();
