'use strict';
// Folded quarter-wave line and horizontally flared horns.
// In CAD +X goes right, +Y goes to the rear, +Z goes up, all lengths in mm.
globalThis.LineForms=(()=>{
 const mm=x=>+Number(x).toFixed(5);
 const num=(x,d=1)=>Number.isFinite(x)?(+x.toFixed(d)).toLocaleString('de-DE',{maximumFractionDigits:d}):'–';
 const unit=(x,u='mm',digits=1)=>num(x,digits)+' '+u;
 const pi=Math.PI;
 const panel=(name,w,h,qty=1,holes=[])=>({name,w,h,qty,holes});
 const lossDB=['Leitungsdämpfung','dB/m',.1,20,1.5];
 const common=(p,fields)=>{
  const {w,h,d,t,bass:b,form:z}=p,errors=[],tips=[];
  const iw=w-2*t,ih=h-2*t;
  if(![w,h,d,t].every(v=>Number.isFinite(v)&&v>0)||Math.min(iw,ih,d-2*t)<=0)errors.push('Außenmaße und Plattenstärke prüfen.');
  if(!b?.cut||!b.outer||!b.depth)errors.push('Vollständige Einbaumaße am Chassis ergänzen.');
  if((p.count??1)!==1||p.extra?.length||p.tweet)errors.push('Diese Bauform hat genau ein Chassis ohne weitere Wege.');
  for(const [k,[label,,lo,hi]] of Object.entries(fields)){
   if(!Number.isFinite(z[k])||z[k]<lo||z[k]>hi)errors.push(label+' außerhalb des zulässigen Bereichs.');
  }
  const panels=[panel('Seite',d,h,2),panel('Boden und Deckel',iw,d,2)];
  const cube=(x,y,h,w,d,t)=>'translate(['+[x,y,h].map(mm)+']) cube(['+[w,d,t].map(mm)+']);\n';
  const base='// Ein Gehäuse in mm. X rechts, Y hinten, Z oben. Front bei Y = 0.\n$fn=144;\n'+
    cube(0,0,0,t,d,h)+cube(w-t,0,0,t,d,h)+cube(t,0,0,iw,d,t)+cube(t,0,h-t,iw,d,t);
  const plate=(y,top)=>'difference(){\n'+cube(t,y,t,iw,t,ih)+
    'translate(['+[w/2,y-1,h-top].map(mm)+']) rotate([-90,0,0]) cylinder(h='+mm(t+2)+',d='+mm(b?.cut||0)+');\n}\n';
  const front=(y,label)=>panel(label,iw,ih,1,[{x:iw/2,y,d:b?.cut||0,label:'Chassis'}]);
  return {iw,ih,b,tips,errors,panels,base,cube,plate,front};
 };
 // Propagate backwards from the open mouth, p=0, U=1. Pressure is scaled by
 // the characteristic impedance of the first section. No far-field SPL.
 function lineModel(sections,loss,stub=0){
  const origin=sections[0][1],alpha=loss*Math.LN10/20000;
  const pipes=sections.map(([length,area])=>[length,origin/area,Math.cosh(alpha*length),Math.sinh(alpha*length)]).reverse();
  return f=>{
   const k=2*pi*f/343000;
   let pr=0,pii=0,ur=1,ui=0;
   for(const [length,z,ch,sh] of pipes){
    const c=Math.cos(k*length),s=Math.sin(k*length),a=c*ch,b=s*sh,g=c*sh,j=s*ch;
    // [ cosh(gamma L), Z sinh(gamma L); sinh(gamma L)/Z, cosh(gamma L) ]
    const up=a*ur-b*ui+(g*pr-j*pii)/z;
    const uq=a*ui+b*ur+(j*pr+g*pii)/z;
    const pp=a*pr-b*pii+z*(g*ur-j*ui);
    pii=a*pii+b*pr+z*(j*ur+g*ui);
    pr=pp;ur=up;ui=uq;
   }
   if(stub){
    // Closed stub above the driver contributes shunt admittance tanh(gamma L).
    const v=Math.cosh(2*alpha*stub)+Math.cos(2*k*stub);
    const yr=Math.sinh(2*alpha*stub)/v,yi=Math.sin(2*k*stub)/v;
    ur+=pr*yr-pii*yi;ui+=pr*yi+pii*yr;
   }
   return -20*Math.log10(Math.max(1e-14,Math.hypot(ur,ui)));
  };
 }
 function acoustics(sections,loss,largest,stub=0){
  const curve=lineModel(sections,loss,stub);
  const limit=343000/(2*largest);
  return {curve,curveLabel:'Volumenstrom Mund / Treiber · dB',curveMax:limit,
   info:'Die Kurve zeigt das Verhältnis der Volumenströme bei vorgegebener Membranbewegung. Kein Schalldruck. Oberhalb von etwa '+unit(limit,'Hz',0)+' können Querresonanzen das 1D-Modell unbrauchbar machen.'};
 }
 // Cross-section with a separate legend so dimensions remain readable on paper.
 function graphic(title,a,b,bottom,left,rows,render){
  const k=Math.min(265/Math.max(1,a),304/Math.max(1,b)),x=178-a*k/2,y=195-b*k/2;
  const ink='#203951',wood='#c79662',blue='#087c78';
  let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 400" width="100%" role="img" aria-label="'+title+'" style="background:white;font-family:Arial,sans-serif"><rect width="680" height="400" fill="white"/>';
  const text=(x,y,v,size=14,color=ink,weight=400,anchor='start')=>{s+='<text x="'+mm(x)+'" y="'+mm(y)+'" fill="'+color+'" font-size="'+size+'" text-anchor="'+anchor+'" font-weight="'+weight+'">'+v+'</text>';};
  const line=(x1,y1,x2,y2)=>{s+='<path d="M'+[x1,y1].map(mm).join(' ')+' L'+[x2,y2].map(mm).join(' ')+'" stroke="#8ba0ac"/>';};
  const box=(u,v,w,h,c=wood)=>{s+='<rect x="'+mm(x+u*k)+'" y="'+mm(y+v*k)+'" width="'+mm(Math.max(0,w*k))+'" height="'+mm(Math.max(0,h*k))+'" fill="'+c+'" stroke="'+ink+'" stroke-width=".8"/>';};
  const pts=arr=>arr.map(([u,v])=>mm(x+u*k)+','+mm(y+v*k)).join(' ');
  const shape=(arr,c=wood)=>{s+='<polygon points="'+pts(arr)+'" fill="'+c+'" stroke="'+ink+'" stroke-width=".9"/>';};
  const route=arr=>{s+='<polyline points="'+pts(arr)+'" fill="none" stroke="'+blue+'" stroke-width="2" stroke-dasharray="6 3"/>';};
  const tag=(u,v,n)=>{const a=x+u*k,b=y+v*k;s+='<circle cx="'+mm(a)+'" cy="'+mm(b)+'" r="9" fill="'+blue+'"/>';text(a,b+4,n,12,'white',700,'middle');};
  text(18,23,title,16,ink,700);
  const end=x+k*a,base=y+k*b;
  line(x,base+11,end,base+11);line(x,base+6,x,base+16);line(end,base+6,end,base+16);
  text(178,base+30,bottom,14,ink,600,'middle');
  line(x-11,y,x-11,base);line(x-16,y,x-6,y);line(x-16,base,x-6,base);
  s+='<g transform="translate('+mm(x-18)+' 195) rotate(-90)">';text(0,0,left,14,ink,600,'middle');s+='</g>';
  render({box,shape,route,tag});
  text(350,55,'Schnittmaße',16,ink,700);
  rows.forEach(([label,value],i)=>{const v=90+i*36;text(350,v,label,14);text(658,v,value,14,blue,700,'end');line(350,v+11,658,v+11);});
  text(350,376,'Treiber schematisch · Maße in mm',13,'#52697c');
  return s+'</svg>';
 }
 function invalid(errors,tips){
  return {panels:[],volumes:[],errors,tips,stats:[],steps:[],svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 180" width="100%"><rect width="620" height="180" fill="white"/><text x="310" y="95" font-size="17" text-anchor="middle" fill="#933913">Bitte Maße und Chassis prüfen.</text></svg>',scad:''};
 }
 const grossOnly=(name,kind,gross)=>({name,kind,qty:1,gross,loss:0,port:0,net:null});
 function hornVolumes(rear,air){
  return {
   volumes:[grossOnly('Rückkammer','chamber',rear),grossOnly('Hornweg','path',air)],
   volumeNote:'Die Rückkammer ist brutto angegeben. Treiber und Einbauten sind noch nicht abgezogen. Der Hornweg reicht vom Hals bis zum Mund.'
  };
 }
 const tl={
  name:'Transmissionline',
  fields:{front:['Kanaltiefe vorn','mm',20,1600,132],gap:['Umlenkung unten','mm',20,1500,132],
    slot:['Auslasshöhe hinten','mm',20,1500,132],offset:['Treiber ab Deckel innen','mm',20,3000,155],lossDB:[...lossDB]},
  init(p){Object.assign(p,{w:265,h:1090,d:318,t:18});},
  solve(p){
   const {w,h,d,t,form:z}=p,{front:a,gap:g,slot:s,offset:o}=z;
   const {iw,ih,b,tips,errors,panels,base,cube,plate,front}=common(p,tl.fields);
   const back=d-3*t-a;
   if(back<20)errors.push('Hinter dem Leitbrett mindestens 20 mm für den Rückkanal lassen.');
   if(g+s>=ih||g<1||s<1)errors.push('Umlenkung und Auslass dürfen einander nicht erreichen.');
   if(b&&b.depth+8>a)errors.push('Hinter dem Treiber fehlen mindestens 8 mm Luft bis zum Leitbrett.');
   if(b&&(iw<b.outer+8||o<b.outer/2+4||o+b.outer/2+4>ih-g))errors.push('Der Treiber muss vollständig vor dem ersten Kanal und innerhalb der Front sitzen.');
   if(errors.length)return invalid(errors,tips);
   const y=t+o,bend=h-t-g/2,mouth=t+s/2;
   const segments=[[bend-y,iw*a],[t+(a+back)/2,iw*g],[bend-mouth,iw*back],[t+back/2,iw*s]];
   const length=o+segments.reduce((n,[v])=>n+v,0);
   const f0=343000/(4*length);
   const gross=iw*((a+back)*ih+t*g)/1e6;
   const {curve,curveLabel,curveMax,info}=acoustics(segments,z.lossDB,Math.max(iw,a,back,g,s),o);
   panels.unshift(front(o,'Front'),panel('Rückwand',iw,ih-s),panel('Leitbrett',iw,ih-g));
   const scad=base+plate(0,y)+cube(t,d-t,t,iw,t,ih-s)+cube(t,t+a,t+g,iw,t,ih-g);
   const stats=[['Mittellinie',unit(length/1000,'m',3)],['Viertelwelle',unit(f0,'Hz')],['3. / 5. Harmonische',num(3*f0)+' / '+unit(5*f0,'Hz')],
    ['Querschnitt vorn',unit(iw*a/100,'cm²')],['Rückkanal',unit(iw*back/100,'cm²')],['Auslass',unit(iw*s/100,'cm²')],
    ['Kanalvolumen brutto',unit(gross,'l')],['Quergrenze ca.',unit(curveMax,'Hz',0)]];
   if(b.sd)stats.push(['Eingang / Sd',num(iw*a/(100*b.sd),2)+' ×']);
   tips.push(info,'Die Viertelwelle gilt für eine gleichförmige Leitung ohne Mündungskorrektur. Änderungen von Querschnitt und Bedämpfung verschieben die Resonanzen. Direktschall der Membran und Raumeinfluss fehlen.');
   if(Math.min(a,back)*.8>Math.min(g,s))tips.push('Umlenkung oder Auslass verengen den Kanal deutlich. Strömungsgeräusche am Prototyp prüfen.');
   const steps=['Boden und Deckel zwischen die durchgehenden Seiten setzen. Front und Rückwand sitzen zwischen Boden und Deckel.',
    'Das Leitbrett oben dicht an den Deckel setzen. Der Abstand seiner Vorderseite zur äußeren Front beträgt '+unit(t+a)+'. Unten '+unit(g)+' lichte Höhe frei halten.',
    'Die Rückwand bündig auf den Boden setzen. Über ihr bleibt ein Auslass von '+num(iw)+' × '+unit(s)+'. Den Treibermittelpunkt '+unit(iw/2)+' von links und '+unit(o)+' von der Oberkante der losen Front anzeichnen.',
    'Anfangs am geschlossenen Ende locker dämpfen, die Mündung frei lassen. Durchgang der Umlenkung und Luftweg am Magneten prüfen. Resonanzen vor und nach dem Bedämpfen messen.'];
   const svg=graphic('Transmissionline · Seitenschnitt',d,h,'Tiefe '+unit(d),'Höhe '+unit(h),
    [['1   Treibermitte ab oben',unit(y)],['2   Erster Kanal',unit(a)],['3   Wendehöhe',unit(g)],['4   Zweiter Kanal',unit(back)],['5   Mündung',unit(s)],['Leitbrett',unit(ih-g)],['Innenbreite',unit(iw)],['Plattenstärke',unit(t)]],
    ({box,shape,tag,route})=>{
      box(0,0,d,t);box(0,h-t,d,t);box(0,t,t,ih);box(d-t,t+s,t,ih-s);box(t+a,t,t,ih-g);
      box(0,y-b.cut/2,t,b.cut,'white');
      shape([[0,y-b.cut/2],[b.depth,y-b.cut/5],[b.depth,y+b.cut/5],[0,y+b.cut/2]],'#6b7d8c');
      box(-3,y-b.outer/2,4,b.outer,'#344e64');
      const u=t+a/2,v=d-t-back/2;
      route([[u,t],[u,bend],[v,bend],[v,mouth],[d,mouth]]);
      tag(0,y,1);tag(u,h*.48,2);tag(d/2,bend,3);tag(v,h*.48,4);tag(d,mouth,5);
    });
   return {errors,tips,panels,steps,svg,scad,stats,curve,curveLabel,curveMax,
    volumes:[grossOnly('Leitung','path',gross)],
    volumeNote:'Beide Kanäle und die Umlenkung bilden eine durchgehende Leitung. Treiber und Einbauten sind noch nicht abgezogen.'};
  }
 };
 function hornCabinet(p,fields){
  const c=common(p,fields),{iw,ih,errors,b}=c;
  const {d,t,form:{throat,rear}}=p;
  const length=d-rear-2*t,room=(iw-throat)/2;
  if(length<80)errors.push('Hinter der Mündung fehlen 80 mm freie Hornlänge. Gesamttiefe erhöhen oder Rückkammer verkürzen.');
  if(room<=t+1)errors.push('Außenbreite für den Hals und beide Hornwangen vergrößern.');
  if(b&&(iw<b.outer+8||ih<b.outer+8||throat<b.cut+6))errors.push('Treiber und Ausschnitt passen nicht hinter den Hals. Höhe, Außenbreite oder Halsbreite vergrößern.');
  if(b&&rear<b.depth+8)errors.push('Hinter dem Treiber fehlen mindestens 8 mm Luft bis zur Rückwand.');
  return {...c,length,room};
 }
 const horn={
  name:'Gerades Horn',isHorn:true,
  fields:{throat:['Halsbreite innen','mm',30,2500,165],rear:['Rückkammertiefe innen','mm',30,2000,150],
   lossDB:[...lossDB.slice(0,4),.6]},
  init(p){Object.assign(p,{w:590,h:268,d:840,t:18});},
  solve(p){
   const {w,h,d,t,form:z}=p,{throat,rear}=z;
   const {iw,ih,b,tips,errors,panels,base,cube,plate,front,length,room}=hornCabinet(p,horn.fields);
   if(errors.length)return invalid(errors,tips);
   // A cheek is t thick normal to the radiating surface. The two end cuts
   // are parallel. At a constant depth their projected thickness is t/cos θ.
   let lo=0,hi=room;
   for(let i=0;i<56;i++){
    const run=(lo+hi)/2;
    if(run+t*Math.hypot(1,run/length)>room)hi=run;else lo=run;
   }
   const run=(lo+hi)/2,projected=room-run,mouth=throat+2*run;
   const slant=Math.hypot(length,run),allowance=t*run/length,blank=slant+allowance;
   // A bare cheek would touch the cabinet side along a single line. Add a
   // tapered strip with full-height contact on both faces at the horn mouth.
   const wedgeLength=Math.min(length*.5,t*length/run),wedgeWidth=run*wedgeLength/length;
   const angle=Math.atan2(run,length)*180/pi;
   const segments=Array.from({length:64},(_,i)=>[length/64,ih*(throat+(mouth-throat)*(i+.5)/64)]);
   const {curve,curveLabel,curveMax,info}=acoustics(segments,z.lossDB,Math.max(ih,mouth));
   const u=t+projected,v=(w-throat)/2;
   panels.unshift(front(ih/2,'Treiberplatte'),panel('Rückwand',iw,ih),panel('Hornwange Rohling',blank,ih,2),panel('Keilleiste Rohling',wedgeLength,ih,2));
   const cheek=[[t,0],[u,0],[v,length],[v-projected,length],[t+wedgeWidth,wedgeLength],[t,wedgeLength]];
   const prism=pts=>'translate([0,0,'+mm(t)+']) linear_extrude(height='+mm(ih)+') polygon(points='+JSON.stringify(pts.map(q=>q.map(mm)))+');\n';
   const scad=base+plate(length,h/2)+cube(t,d-t,t,iw,t,ih)+prism(cheek)+prism(cheek.map(([x,y])=>[w-x,y]).reverse());
   const rearL=iw*ih*rear/1e6,hornL=(throat+mouth)*ih*length/2e6;
   const stats=[['Hornlänge',unit(length)],['Halsfläche',unit(throat*ih/100,'cm²')],['Mundfläche',unit(mouth*ih/100,'cm²')],
    ['Flächenverhältnis',num(mouth/throat,2)+' ×'],['Öffnungswinkel',num(2*angle,2)+'°'],
    ['Rückkammer brutto',unit(rearL,'l')],['Luft im Horn',unit(hornL,'l')],['Quergrenze ca.',unit(curveMax,'Hz',0)]];
   if(b.sd)stats.push(['Halsfläche / Sd',num(throat*ih/(100*b.sd),2)+' ×']);
   tips.push(info,'Gerades Horn mit linear wachsender Breite und konstanter Höhe. Die Kurve gilt für 64 Rohrabschnitte bei vorgegebenem Halsvolumenstrom. Der tatsächliche Treiber, die Halskammer vor der Membran und die geschlossene Rückkammer beeinflussen die Anregung und sind in dieser Kurve nicht enthalten.');
   if(angle>30)tips.push('Großer Öffnungswinkel. Die ebene Wellenausbreitung ist hier nur eine grobe Näherung.');
   if(b.sd&&throat*ih/(100*b.sd)>2)tips.push('Halsfläche größer als das Doppelte von Sd. Die Ankopplung des direkt strahlenden Chassis und die resultierende Ladung am Prototyp messen.');
   const steps=['Die Seiten laufen über die volle Gehäusehöhe und Tiefe. Boden und Deckel liegen dazwischen. Die Mündung ist vorn offen.',
    'Die Treiberplatte '+unit(length)+' hinter die Vorderkante setzen. Ausschnitt mittig. Das Chassis von der Rückkammer aus montieren, Membran zum Horn. Rückseitige Befestigung, Ausschnitt und Membranfreiheit vorher am Original prüfen.',
    'Die beiden Hornwangen als Rohlinge mit '+num(blank,2)+' × '+unit(ih)+' zuschneiden. Beide kurzen Enden jeder Wange parallel um '+num(angle,2)+'° aus dem rechten Winkel schrägen. Gegenüberliegende Flächen sind um '+unit(allowance,'mm',2)+' versetzt, ihre fertige Länge beträgt '+unit(slant,'mm',2)+'. Die zweite Wange spiegelbildlich einsetzen.',
    'Zwei Keilleisten an der Mündung verleimen. Die Leisten laufen über die volle Innenhöhe. Die Dicke steigt vom vorderen Ende auf einer Länge von '+unit(wedgeLength,'mm',2)+' von 0 auf '+unit(wedgeWidth,'mm',2)+'. Die Keile verbinden die Außenseiten der Wangen mit den Seitenwänden.',
   'An der Treiberplatte '+unit(throat)+' Halsweite, vorn '+unit(mouth,'mm',2)+' Mundweite einstellen. Außenkanten der Wangen schließen vorn an die Seiten an. Wangen gegen Boden, Deckel und Treiberplatte abdichten. Die beiden seitlichen Hohlräume bleiben geschlossen.',
    'Rückwand mit umlaufender Dichtung abnehmbar montieren. Die lichte Rückkammertiefe beträgt '+unit(rear)+'. Kabel, Anschlussfeld und Dämpfung vor dem Schließen prüfen.'];
   const svg=graphic('Gerades Horn · Draufsicht',d,w,'Tiefe '+unit(d),'Breite '+unit(w),
    [['1   Mündung',unit(mouth,'mm',2)],['2   Hals',unit(throat)],['3   Rückkammer',unit(rear)],['Hornlänge',unit(length)],['Innenhöhe',unit(ih)],['Wange fertig',unit(slant,'mm',2)],['Rohling',unit(blank,'mm',2)],['Schräge je Ende',num(angle,2)+'°']],
    ({box,shape,tag,route})=>{
      box(0,0,d,t);box(0,w-t,d,t);box(d-t,t,t,iw);box(length,t,t,iw);
      shape(cheek.map(([x,y])=>[y,x]));shape(cheek.map(([x,y])=>[y,w-x]));
      box(length,(w-b.cut)/2,t,b.cut,'white');
      const p=length+t;
      shape([[p,w/2-b.cut/2],[p+b.depth,w/2-b.cut/5],[p+b.depth,w/2+b.cut/5],[p,w/2+b.cut/2]],'#6b7d8c');
      box(p,(w-b.outer)/2,4,b.outer,'#344e64');
      route([[length,w/2],[0,w/2]]);tag(0,w/2,1);tag(length,w/2,2);tag(p+rear/2,w*.2,3);
    });
   return {errors,tips,panels,steps,svg,scad,stats,curve,curveLabel,curveMax,cheek,length,...hornVolumes(rearL,hornL)};
  }
 };
 // Axial distance starts at the throat. Width is the full opening, constant
 // height makes each width law an area law. Machine the polygon, then model
 // that same polygon acoustically instead of the ideal underlying curve.
 function hornVariant(id,name){
  const two=id==='horn2';
  const extra=two?{bend:['Knick ab Hals','%',10,90,55],middle:['Breite am Knick','mm',31,5000,270]}:
   {segments:['Segmente je Wange','Stk.',3,8,5]};
  const fields={...horn.fields,...extra};
  return {name,isHorn:true,fields,init:horn.init,solve:p=>{
   const {w,h,d,t,form:z}=p,{throat,rear}=z;
   const {iw,ih,b,tips,errors,panels,base,cube,plate,front,length}=hornCabinet(p,fields);
   const n=two?2:z.segments;
   if(!Number.isInteger(n))errors.push('Eine ganze Zahl für die Segmente angeben.');
   if(two&&(z.middle<=throat||z.middle>=iw-2*t-1))errors.push('Die Knickbreite muss über der Halsbreite liegen und seitlich Platz für beide Wangen lassen.');
   if(errors.length)return invalid(errors,tips);
   const axis=Array.from({length:n+1},(_,i)=>two&&i===1?length*z.bend/100:length*i/n);
   const width=(i,mouth)=>{
    if(!i)return throat;
    if(i===n)return mouth;
    if(two)return z.middle;
    const u=i/n;
    return id==='hornexp'?throat*(mouth/throat)**u:((1-u)*Math.sqrt(throat)+u*Math.sqrt(mouth))**2;
   };
   // Solve for the mouth including the thickness projected across the
   // final sloping panel. The outside edge finishes flush at the sidewall.
   let lo=two?z.middle:throat,hi=iw;
   for(let j=0;j<56;j++){
    const m=(lo+hi)/2,slope=(m-width(n-1,m))/(2*(length-axis[n-1]));
    if(m+2*t*Math.hypot(1,slope)>iw)hi=m;else lo=m;
   }
   const mouth=(lo+hi)/2,open=axis.map((_,i)=>width(i,mouth));
   const angle=axis.slice(1).map((x,i)=>Math.atan2((open[i+1]-open[i])/2,x-axis[i]));
   const deg=a=>a*180/pi;
   // At a joint, intersect the two outer surfaces t away from the inner
   // faces. The cut bisects the change in angle. Ends are square to the axis.
   const joints=axis.map((x,i)=>{
    const a=angle[Math.max(0,i-1)],c=angle[Math.min(i,n-1)];
    const mean=i===0||i===n?0:(a+c)/2;
    const scale=t/Math.cos(a-mean),y=open[i]/2;
    return {mean,inside:[x,y],outside:[x-scale*Math.sin(mean),y+scale*Math.cos(mean)]};
   });
   const parts=angle.map((theta,i)=>{
    const a=joints[i],c=joints[i+1],start=theta-a.mean,end=theta-c.mean;
    const v=t*Math.tan(start),u=t*Math.tan(end);
    const inner=Math.hypot(axis[i+1]-axis[i],(open[i+1]-open[i])/2);
    const outer=inner+u-v,blank=inner+Math.max(0,u)-Math.min(0,v);
    if(c.outside[0]<=a.outside[0]||Math.min(inner,outer)<t||a.outside[1]>=iw/2)
     errors.push('Wange '+(i+1)+' ist zu kurz oder überschneidet die Außenwand. Tiefe erhöhen oder die Teilung ändern.');
    return {start,end,inner,outer,blank,poly:[a.inside,c.inside,c.outside,a.outside]};
   });
   if(errors.length)return invalid(errors,tips);
   const slope=Math.tan(angle.at(-1)),wedgeLength=Math.min((length-joints[n-1].outside[0])/2,t/slope);
   const wedgeWidth=slope*wedgeLength;
   const wedge=[[length,iw/2],[length-wedgeLength,iw/2],[length-wedgeLength,iw/2-wedgeWidth]];
   const blanks=parts.map((v,i)=>panel('Wange W'+(i+1)+' Rohling',v.blank,ih,2));
   // Keep panel indices s1, s4 and s5 stable for accessory placement.
   panels.unshift(front(ih/2,'Treiberplatte'),panel('Rückwand',iw,ih),blanks[0],panel('Keilleiste Rohling',wedgeLength,ih,2));
   panels.push(...blanks.slice(1));
   const polygons=[...parts.map(v=>v.poly),wedge];
   const prism=pts=>'translate([0,0,'+mm(t)+']) linear_extrude(height='+mm(ih)+') polygon(points='+JSON.stringify(pts.map(q=>q.map(mm)))+');\n';
   // Extrude the assembled wall as one contour. Rounding the intersection of
   // a separate wedge and the cheek could otherwise create a hairline gap.
   const assembled=[...joints.map(j=>j.inside),...wedge,...joints.slice(0,-1).reverse().map(j=>j.outside)];
   const scad=base+plate(length,h/2)+cube(t,d-t,t,iw,t,ih)+[-1,1].map(side=>
    prism(assembled.map(([x,y])=>[w/2+side*y,length-x]))).join('');
   const hornTable=[['Wange','Ende ab Hals mm','Breite dort mm','Innen mm','Außen mm','Rohling mm','Schnitt Hals °','Schnitt Mund °'],
    ...parts.map((v,i)=>['W'+(i+1),axis[i+1],open[i+1],v.inner,v.outer,v.blank,deg(v.start),deg(v.end)])];
   const pipes=[];
   let volume=0;
   for(let i=0;i<n;i++){
    const dx=axis[i+1]-axis[i],steps=Math.ceil(128*dx/length);
    volume+=dx*ih*(open[i]+open[i+1])/2;
    for(let j=0;j<steps;j++)pipes.push([dx/steps,ih*(open[i]+(open[i+1]-open[i])*(j+.5)/steps)]);
   }
   const {curve,curveLabel,curveMax,info}=acoustics(pipes,z.lossDB,Math.max(ih,mouth));
   const rearL=iw*ih*rear/1e6,hornL=volume/1e6;
   const stats=[['Hornlänge',unit(length)],['Halsfläche',unit(throat*ih/100,'cm²')],['Mundfläche',unit(mouth*ih/100,'cm²')],
    ['Flächenverhältnis',num(mouth/throat,2)+' ×'],['Winkel je Seite am Mund',num(deg(angle.at(-1)),2)+'°'],
    ['Rückkammer brutto',unit(rearL,'l')],['Luft im Horn',unit(hornL,'l')],['Quergrenze ca.',unit(curveMax,'Hz',0)]];
   if(b.sd)stats.push(['Halsfläche / Sd',num(throat*ih/(100*b.sd),2)+' ×']);
   tips.push(info,'Die Kurve folgt den geraden Brettsegmenten bei konstanter Innenhöhe. Treiber, Rückkammer und Volumen vor der Membran sind im Modell nicht enthalten.');
   if(Math.max(...angle)>pi/6)tips.push('Große Aufweitung. Die ebene Wellenausbreitung ist hier nur eine grobe Näherung.');
   if(b.sd&&throat*ih>200*b.sd)tips.push('Die Halsfläche ist größer als das Doppelte von Sd. Die Ankopplung des Chassis am Prototyp messen.');
   if(two&&Math.abs(angle[0]-angle[1])<pi/360)tips.push('Der Knick ist fast gerade. Für zwei deutlich verschiedene Steigungen die Knickbreite ändern.');
   const steps=['Boden und Deckel zwischen die durchgehenden Seiten setzen. Die Mündung bleibt vorn offen.',
    'Treiberplatte '+unit(length)+' hinter die Vorderkante setzen. Chassis von der Rückkammer aus montieren. Ausschnitt, Membranfreiheit und Befestigung vorher prüfen.',
    'W1 bis W'+n+' pro Seite vom Hals zur Mündung anordnen. Jeweils zwei spiegelbildliche Rohlinge mit '+unit(ih)+' Höhe zuschneiden. Schnittmaße aus Hornwangen.csv übernehmen.',
    'Beide Enden jeder Wange aus dem rechten Winkel schrägen. Bei positivem Winkel liegt der Schnitt außen weiter zum Mund, bei negativem weiter zum Hals. Die Innenfläche zeigt in den Schallkanal.',
    'Halsweite '+unit(throat)+' einstellen. An jeder Station die lichte Breite prüfen. Beide Wangen mit Boden, Deckel und Treiberplatte luftdicht verleimen.',
    'Zwei Keilleisten an der Mündung zwischen Wangen und Seiten setzen. Dicke von vorn nach hinten über '+unit(wedgeLength,'mm',2)+' von 0 auf '+unit(wedgeWidth,'mm',2)+' erhöhen. Rückwand mit umlaufender Dichtung abnehmbar montieren.'];
   const svg=graphic(name+' · Draufsicht',d,w,'Tiefe '+unit(d),'Breite '+unit(w),
    [['1   Mündung',unit(mouth,'mm',2)],['2   Hals',unit(throat)],['3   Rückkammer',unit(rear)],['Hornlänge',unit(length)],['Innenhöhe',unit(ih)],['Segmente je Seite',n],['Erster Stoß ab Hals',unit(axis[1],'mm',2)],['Breite am Stoß',unit(open[1],'mm',2)]],
    ({box,shape,tag,route})=>{
     box(0,0,d,t);box(0,w-t,d,t);box(d-t,t,t,iw);box(length,t,t,iw);
     for(const poly of polygons)for(const side of [-1,1])shape(poly.map(([x,y])=>[length-x,w/2+side*y]));
     box(length,(w-b.cut)/2,t,b.cut,'white');
     const p=length+t;
     shape([[p,w/2-b.cut/2],[p+b.depth,w/2-b.cut/5],[p+b.depth,w/2+b.cut/5],[p,w/2+b.cut/2]],'#6b7d8c');
     box(p,(w-b.outer)/2,4,b.outer,'#344e64');
     route([[length,w/2],[0,w/2]]);tag(0,w/2,1);tag(length,w/2,2);tag(p+rear/2,w*.2,3);
    });
   return {errors,tips,panels,steps,svg,scad,stats,curve,curveLabel,curveMax,hornTable,polygons,length,...hornVolumes(rearL,hornL)};
  }};
 }
 const hornexp=hornVariant('hornexp','Exponentialhorn');
 const horncone=hornVariant('horncone','Konisches Flächenprofil');
 const horn2=hornVariant('horn2','Zweistufiges Horn');
 return Object.freeze({tl,horn,hornexp,horncone,horn2});
})();
