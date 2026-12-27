'use strict';
// Trapezoidal PA top. X right, Y back, Z up. Both full caps sit
// outside the four walls. The bevel runs across the thickness of each wall.
globalThis.TopForms=(()=>{
 const mm=x=>+x.toFixed(5),fmt=(x,n=1)=>x.toLocaleString('de-DE',{maximumFractionDigits:n});
 const mesh=(pts)=>JSON.stringify(pts.map(p=>p.map(mm)));
 function make(size,w0,h0,d0,rear0,diam,len,loss){
  const fields={
   rearW:['Breite hinten','mm',120,2900,rear0],
   hornY:['Hornmitte ab Plattenrand','mm',102,1600,115],
   airD:['Rohr innen','mm',20,180,diam],
   tubeL:['Rohrlänge gesamt','mm',5,2000,len],
   wall:['Rohrwand','mm',.5,12,2],
   loss:['Einbauten ohne Rohre','l',0,200,loss],
   ql:['Verlustgüte QL','',2,50,7]
  };
  return {
   name:'Trapez-Topteil · '+size+'″ + 1″',top:true,fields,
   init(p){
    Object.assign(p,{mode:'PA',type:'Bassreflex',title:'PA '+size+'″ · Trapez-Topteil',w:w0,h:h0,d:d0,t:15,boxes:2,material:'Birke Multiplex',order:2,freq:2000});
   },solve
  };
 }
 function solve(p){
  const {w,h,d,t,bass:b,tweet:tw}=p,f=p.form;
  const {rearW:R,hornY:hy,airD:D,tubeL:L,wall,loss,ql}=f;
  const errors=[],tips=[
   'Das TD-194 sitzt waagerecht mit 90° horizontaler Abstrahlung. Der quadratische Durchbruch ist 177 × 177 mm groß. Befestigungsbild und Eckenradius am Horn prüfen.',
   'Diese Vorlage trennt den Hochton ab 1.500 Hz mit 12 dB/Okt. Die elektrische Weiche liefert Startwerte. Pegelabgleich, Impedanz und akustische Flanken an der fertigen Box messen.',
   'Das Modell schätzt ausschließlich den Bass. Rohrabstände, Verluste und stehende Wellen können die reale Abstimmung verändern.'
  ];
  const bad=()=>({errors,tips,steps:[],panels:[],volumes:[],stats:[],scad:'',svg:'',curve:null});
  if(!(b?.outer&&b.cut&&b.depth))errors.push('Für das Topteil werden Durchbruch, Korbmaß und Tiefe des Tieftöners benötigt.');
  if(!Forms.hornDriver(tw))errors.push('Passenden Beyma-Treiber für das TD-194 wählen.');
  if(p.freq<1500||p.order!==2)errors.push('Mindestens 1.500 Hz und eine Weiche zweiter Ordnung einstellen.');
  if(R>w||R<=2*t+10)errors.push('Hintere Breite muss zwischen zwei Wandstärken plus 10 mm und der Frontbreite liegen.');
  if(h<=2*t||d<=2*t||w<=2*t)errors.push('Gehäuse vergrößern.');
  if(errors.length)return bad();
  const slope=(w-R)/(2*d),sec=Math.hypot(1,slope),k=sec*t,shift=slope*t;
  const angle=Math.atan(slope)*180/Math.PI,H=h-2*t,front=w-2*k,rear=R-2*k,backBlank=rear+2*shift,side=d*sec;
  const gross=(d-2*t)*H*(front+rear)/2e6,od=D+2*wall;
  const pv=2*Math.PI*(od/2)**2*Math.max(0,L-t)/1e6,net=gross-pv-loss;
  const fb=net>0?343/(2*Math.PI)*Math.sqrt(2*Math.PI*(D/2e3)**2/(net*.001*(L+.732*D)*.001)):0;
  const mid=front/2,px=Math.max(od/2+10,front*.175),py=H-od/2-13;
  const ly=(hy+101+py-od/2)/2,depth=145+tw.depth;
  if(angle>22||rear<70)errors.push('Schräge zu groß. Die Seiten dürfen höchstens 22° geneigt sein und die lichte Rückwand muss mindestens 70 mm breit sein.');
  if(net<=0)errors.push('Einbauten oder Rohrvolumen größer als das Innenvolumen.');
  if(L<t||L+D>d-t||L<wall*2)errors.push('Rohr muss die Schallwand überbrücken und hinten mindestens einen Innendurchmesser frei haben.');
  if(depth+35>d-t||front-2*slope*depth<187||front<214||hy<108||hy+101>H-6)
   errors.push('Für das Hochtonhorn fehlen Breite, Höhe oder Anschlusstiefe.');
  if(ly-b.outer/2<hy+101+7||py-od/2-ly-b.outer/2<7||front<b.outer+12)errors.push('Tieftöner braucht mehr Platz zwischen Horn, Seiten und Rohren.');
  if(b.depth+25>d-t||front-2*slope*b.depth<b.cut+8)errors.push('Tieftöner kollidiert mit der verjüngten Seitenwand oder der Rückwand.');
  if(2*px-od<8||front-2*slope*L<2*px+od+10)errors.push('Rohrabstand oder Abstand zur Seitenwand zu klein.');
  if(errors.length)return bad();
  const holes=[{x:mid,y:hy,d:177,w:177,h:177,shape:'rect',kind:'horn',label:'Horn TD-194'},
   {x:mid,y:ly,d:b.cut,kind:'driver',label:'Tiefmitteltöner'},
   ...[-1,1].map((s,i)=>({x:mid+s*px,y:py,d:od,kind:'br',label:'Reflexrohr '+(i+1)}))];
  const caps=[[0,0],[w,0],[(w+R)/2,d],[(w-R)/2,d]];
  const panel=(name,w,h,holes=[],outline)=>({name,w:mm(w),h:mm(h),holes,qty:1,...(outline?{outline}:{} )});
  const panels=[panel('Schallwand',front,H,holes),panel('Rückwand',backBlank,H),
   panel('Seite links',side+shift,H),panel('Seite rechts',side+shift,H),panel('Deckel',w,d,[],caps),panel('Boden',w,d,[],caps)];
  const topTable=[['Bauteil','Breite außen mm','Breite innen mm','Versatz je Kante mm','Winkel °'],
   ['Schallwand',front,front-2*shift,shift,angle],['Rückwand',rear,backBlank,shift,angle],
   ['Seite links',side,side,shift,angle],['Seite rechts',side,side,shift,angle]];
  const lf=b.mount?Math.max(b.cut,...b.mount.body.map(a=>2*Math.abs(a[0]))):b.cut;
  const lfHeight=b.mount?Math.max(b.cut,...b.mount.body.map(a=>2*Math.abs(a[1]))):b.cut;
  const top={k,shift,slope,sec,side,front,backBlank,rear,net,fb,angle,H,
   obstacles:[{name:'Horn und Treiber',x0:w/2-88.5,x1:w/2+88.5,y0:0,y1:depth,z0:h-t-hy-88.5,z1:h-t-hy+88.5},
    {name:'Tiefmitteltöner',x0:w/2-lf/2,x1:w/2+lf/2,y0:0,y1:b.depth,z0:h-t-ly-lfHeight/2,z1:h-t-ly+lfHeight/2},
    ...holes.slice(2).map(c=>({name:c.label,x0:k+c.x-od/2,x1:k+c.x+od/2,y0:0,y1:L+D,z0:h-t-py-od/2,z1:h-t-py+od/2}))]};
  if(front-2*slope*b.depth<lf+2)errors.push('Die STEP-Hülle passt nicht zwischen die schrägen Wände.');
  const ts=b.fs>0&&b.vas>0&&b.qts>0?Box.transfer(b,1,net,fb,ql):null;
  if(!ts)tips.push('Für die Basskurve Fs, Vas und Qts ergänzen.');
  const stats=[['Schräge je Seite',fmt(angle,2)+'°'],['Tieftöner · Y ab Frontplatte',fmt(ly,2)+' mm'],['Innen brutto',fmt(gross,2)+' l'],['Netto',fmt(net,2)+' l'],['Abstimmung',fmt(fb)+' Hz'],['Untere Grenzfrequenz −3 dB',ts?.f3?fmt(ts.f3)+' Hz':'–'],['Hochtonhorn','TD-194 · 202 × 202 mm']];
  const steps=[
   'Deckel und Boden nach der Außenkontur schneiden. Die breite Kante zeigt nach vorn. Die Wandplatten stehen zwischen den beiden Kappen.',
   'Alle vier Wandplatten an den senkrechten Kanten um '+fmt(angle,3)+'° aus dem rechten Winkel schneiden. Bei der Schallwand ist die Außenseite breiter, bei der Rückwand die Innenseite.',
   'Bei den Seitenteilen beginnt die Innenkante '+fmt(shift,3)+' mm weiter hinten als die Außenkante. Die Seiten sind spiegelbildlich. Beide Enden je Seite parallel schneiden.',
   'Ausschnitte vor dem Verleimen erstellen. Beide Rohre bündig ab Schallwandvorderseite einsetzen. Länge '+fmt(L)+' mm, Innen-Ø '+fmt(D)+' mm. Horn und Chassis trocken einpassen.',
   'Korpus luftdicht verleimen. Weiche und Kabel befestigen. '+tw.model+' an das TD-194 montieren. Polung, Last und akustische Trennung vor dem Betrieb prüfen.'
  ];
  const ports=holes.slice(2).map(a=>({...a,d:D,outer:od,L}));
  const frontFace=[[k,0],[w-k,0],[w-k-shift,t],[k+shift,t]];
  const backFace=[[(w-rear)/2,d],[(w+rear)/2,d],[(w+backBlank)/2,d-t],[(w-backBlank)/2,d-t]];
  const left=[[0,0],[k,0],[k+slope*d,d],[slope*d,d]],right=left.map(([x,y])=>[w-x,y]);
  const scad=['// CM LautsprecherCAD · Trapezgehäuse, X rechts, Y hinten, Z oben, mm','$fn=128;',
   ...[0,h-t].map(z=>'translate([0,0,'+z+']) linear_extrude('+t+') polygon('+mesh(caps)+');'),
   ...[left,right,backFace].map(q=>'translate([0,0,'+t+']) linear_extrude('+H+') polygon('+mesh(q)+');'),
   'difference(){translate([0,0,'+t+']) linear_extrude('+H+') polygon('+mesh(frontFace)+');',
   'translate(['+(w/2-88.5)+',-1,'+(h-t-hy-88.5)+']) cube([177,'+(t+2)+',177]);',
   ...holes.slice(1).map(a=>'translate(['+mm(a.x+k)+','+(t+1)+','+mm(h-t-a.y)+']) rotate([90,0,0]) cylinder(d='+a.d+',h='+(t+2)+');'),'}'].join('\n');
  const svg=art({w,h,d,t,H,k,front,mid,ly,hy,holes,b,caps,left,right,frontFace,backFace,R,angle});
  const volumes=[{name:'Basskammer',kind:'chamber',qty:1,gross,loss,port:pv,net,fb}];
  return {panels,top,topTable,ports,volumes,errors,tips,stats,steps,scad,svg,curve:ts?.db||null,curveLabel:'Bass des Trapez-Topteils · relativ in dB, ohne Weiche und Hochtonhorn'};
 }
 function art(v){
  const {w,h,d,t,H,k,front,mid,ly,hy,holes,b,caps,left,right,frontFace,backFace,R,angle}=v;
  const scale=Math.min(345/w,350/h,300/d),cx=238,cy=226,tx=704,ty=215;
  const text=(x,y,n,s=16)=>'<text x="'+x+'" y="'+y+'" font-size="'+s+'" fill="#1c4051" text-anchor="middle">'+n+'</text>';
  const plate=q=>'<polygon points="'+q.join(' ')+'" fill="#dbe9e9" stroke="#24485b" stroke-width="'+1.8/scale+'"/>';
  return '<svg viewBox="0 0 940 464" xmlns="http://www.w3.org/2000/svg"><rect width="940" height="464" fill="#fff"/>'+
    text(cx,30,'Schallwand · '+fmt(w)+' × '+fmt(h)+' mm',19)+text(tx,30,'Draufsicht · hinten '+fmt(R)+' mm',19)+
    '<g transform="translate('+(cx-w*scale/2)+' '+(cy-h*scale/2)+') scale('+scale+')" stroke="#24485b" stroke-width="'+1.7/scale+'">'+
    '<rect width="'+w+'" height="'+h+'" fill="#e0e9eb"/><rect x="'+k+'" y="'+t+'" width="'+front+'" height="'+H+'" fill="#fcf5e8"/>'+
    '<g transform="translate('+k+' '+t+')"><rect x="'+(mid-101)+'" y="'+(hy-101)+'" width="202" height="202" fill="#588088"/>'+
    '<rect x="'+(mid-88.5)+'" y="'+(hy-88.5)+'" width="177" height="177" fill="#174654"/><circle cx="'+mid+'" cy="'+hy+'" r="13" fill="#f3cb8e"/>'+
    '<circle cx="'+mid+'" cy="'+ly+'" r="'+b.outer/2+'" fill="#8bbab6"/>'+holes.slice(1).map(a=>'<circle cx="'+a.x+'" cy="'+a.y+'" r="'+a.d/2+'" fill="#204554"/>').join('')+
    '</g></g><g transform="translate('+(tx-w*scale/2)+' '+(ty+d*scale/2)+') scale('+scale+' '+(-scale)+')">'+
    [left,right,frontFace,backFace].map(plate).join('')+'</g>'+
    text(tx,ty-d*scale/2-14,'Rückwand')+text(tx,ty+d*scale/2+25,'Vorderkante')+
    text(cx,440,'Horn TD-194 · Tieftöner · zwei Reflexrohre')+text(tx,440,'Tiefe '+fmt(d)+' mm · '+fmt(angle,2)+'° je Seite')+'</svg>';
 }
 return {top10:make(10,325,600,273,240,54,112,3.8),top12:make(12,385,660,327,274,64,85,5.3),top15:make(15,460,740,357,315,75,85,7)};
})();
