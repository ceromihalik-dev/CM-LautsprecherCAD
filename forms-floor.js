'use strict';
// Vented PA enclosures with a duct formed by a shelf and the cabinet bottom.
// Cabinet coordinates in mm, +X right, +Y rear, +Z up. Drill positions on
// the tilted baffle use the rectangular blank before the two bevel cuts.
globalThis.FloorForms=(()=>{
 const pi=Math.PI;
 const fmt=(n,d=2)=>Number(n.toFixed(d)).toLocaleString('de-DE',{maximumFractionDigits:d});
 const mm=n=>fmt(n,3)+' mm',round=n=>+n.toFixed(7);
 const box=(y,z,d,h)=>[[y,z],[y+d,z],[y+d,z+h],[y,z+h]];
 const plate=(name,w,h,holes=[])=>({name,w:round(w),h:round(h),qty:1,holes});
 function make(name,n,slanted){
  const pair=n===2;
  const fields={
   portH:['Bodenport · lichte Höhe','mm',10,500,65],
   portL:['Kanalbrett · Tiefe','mm',25,2400,pair?246:slanted?235:254],
   recess:['Rücksprung unten','mm',0,800,35],
   ...(slanted?{angle:['Neigung ab Senkrechter','°',1,35,10]}:{}),
   loss:['Einbauten inkl. Treiber','l',0,500,6.5*n],
   ql:['Verlustgüte Ql','',2,50,7]
  };
  function init(p){
   Object.assign(p,{w:pair?885:450,h:560,d:slanted?550:500,t:15,mode:'PA',type:'Bassreflex'});
  }
  function solve(p){
   const {w,h,d,t,bass:b,form:f}=p;
   const errors=[],steps=[],tips=[],stats=[];
   const r={errors,steps,tips,stats,panels:[],volumes:[],curve:null,curveLabel:'Bassreflex · relativer Kleinsignalpegel in dB',svg:'',scad:''};
   if((p.count??n)!==n||!b||b.role==='Hochton'||p.tweet||p.extra?.length||pair&&p.wire&&p.wire!=='Parallel')
    errors.push(pair?'Zwei gleiche Tieftöner parallel verwenden.':'Einen Tieftöner für den Bodenport wählen.');
   if(![w,h,d,t].every(a=>Number.isFinite(a)&&a>0)||Math.min(w,h,d)<=2*t)
    errors.push('Außenmaße vergrößern oder dünnere Platten wählen.');
   for(const [key,[label,,lo,hi]] of Object.entries(fields)){
    if(!Number.isFinite(f?.[key])||f[key]<lo||f[key]>hi)errors.push(label+' außerhalb des Einstellbereichs.');
   }
   if(errors.length)return r;
   const W=w-2*t,H=h-2*t,P=f.portH,L=f.portL,yA=f.recess;
   const angle=slanted?f.angle:0,a=angle*pi/180,c=Math.cos(a),s=Math.sin(a),tan=s/c;
   const R=H-P-t,z0=t+P+t,z1=h-t,yB=yA+R*tan;
   const face=R/c,trim=t*tan,blank=face+trim,backA=yA+t/c,backB=yB+t/c;
   // For two drivers a full-length central web splits the duct. The short
   // stiffener behind the baffle leaves a single common air volume.
   const brace=pair?70:0,portW=(W-(n-1)*t)/n;
   if(R<=0||portW<=0)errors.push('Für Schallwand, Kanal und Seiten bleibt zu wenig Platz.');
   if(backB+8>d-t)errors.push('Schallwand zu dicht an der Rückwand. Neigung oder Rücksprung verringern.');
   if(L<backA+brace)errors.push('Kanalbrett muss mindestens '+mm(backA+brace)+' tief sein, damit die Front'+(pair?' und die Mittelstrebe':'')+' aufliegt.');
   if(d-t-L<P)errors.push('Hinter dem Kanalbrett mindestens eine lichte Schlitzhöhe freilassen.');
   if(errors.length)return r;
   const axes=Array.from({length:n},(_,i)=>portW/2+i*(portW+t));
   const cy=blank-face/2;
   const cut=b.cut;
   const holes=cut?axes.map((x,i)=>({x:round(x),y:round(cy),d:cut,label:n===1?'Tieftöner':'Tieftöner '+(i+1)})):[];
   r.panels=[plate(slanted?'Schallwand · Rohling':'Schallwand',W,blank,holes),
    plate('Rückwand',W,H),plate('Seite links',d,h),plate('Seite rechts',d,h),
    plate('Deckel',W,d),plate('Boden',W,d),plate('Kanalbrett',W,L)];
   if(pair)r.panels.push(plate('Kanalsteg',L,P),plate('Frontstrebe',brace,R));
   // Above the shelf the interior is a trapezoid in side view. Below the
   // shelf the remaining chamber begins at the inner end of the duct.
   const gross=W*(R*(d-t-(backA+backB)/2)+(P+t)*(d-t-L))/1e6;
   const braceLoss=t*brace*R/1e6,net=gross-braceLoss-f.loss;
   const area=n*portW*P,deq=Math.sqrt(4*portW*P/pi),effectiveL=L+.732*deq;
   const fb=net>0?343000/(2*pi)*Math.sqrt(area/(net*1e6*effectiveL)):null;
   if(!fb)errors.push('Kein positives Restvolumen. Einbauten und Maße prüfen.');
   else{
    r.volumes=[{name:'Basskammer',kind:'chamber',qty:1,gross,loss:f.loss+braceLoss,port:0,net,fb}];
    r.volumeNote='Der Bodenkanal und sein Brett liegen außerhalb des Bruttovolumens.'+
     (pair?' Beide Treiber teilen eine Kammer. Die Frontstrebe zählt zu den Einbauten.':'');
   }
   const baseY=(yA+yB)/2,baseZ=(z0+z1)/2;
   // u is measured from the driver axis up along the baffle, v into the box.
   const yz=(u,v)=>[baseY+u*s+v*c,baseZ+u*c-v*s];
   const project=(u0,u1,v0,v1)=>[yz(u0,v0),yz(u0,v1),yz(u1,v1),yz(u1,v0)];
   const board=[[yA,z0],[backA,z0],[backB,z1],[yB,z1]];
   const obstacles=[],add=(name,x0,x1,points)=>obstacles.push({name,x0,x1,points});
   add('Schallwand',t,w-t,board);
   add('Kanalbrett',t,w-t,box(0,t+P,L,t));
   if(pair){
    add('Kanalsteg',(w-t)/2,(w+t)/2,box(0,t,L,P));
    add('Frontstrebe',(w-t)/2,(w+t)/2,box(backA,z0,brace,R));
   }
   for(const x of axes)add('Bodenport und Lufteintritt',t+x-portW/2,t+x+portW/2,box(0,t,L+P,P));
   const dims=[b.outer,cut,b.depth].every(v=>Number.isFinite(v)&&v>0);
   if(!dims)errors.push('Außenmaß, Ausschnitt und Einbautiefe am Chassis ergänzen.');
   else{
    const radius=b.outer/2,frontLip=b.mount?.offset??16;
    if(cut>=b.outer||b.outer+12>Math.min(face,portW))errors.push('Für den Korb je Seite mindestens 6 mm Rand zur nächsten Platte lassen.');
    if(cut/2+trim+2>face/2)errors.push('Der Durchbruch liegt zu nahe am Schrägschnitt.');
    if(b.mount?.holes.some(q=>Math.min(portW/2-Math.abs(q.x),face/2-trim-Math.abs(q.y))<q.d/2+2))
     errors.push('Das Bohrbild reicht an die Gehrung oder eine benachbarte Platte.');
    const body=b.mount?.body;
    const minX=body?Math.min(...body.map(v=>v[0])):-cut/2,maxX=body?Math.max(...body.map(v=>v[0])):cut/2;
    const u0=body?-Math.max(...body.map(v=>v[1])):-cut/2,u1=body?-Math.min(...body.map(v=>v[1])):cut/2;
    if(Math.max(-minX,maxX)+2>portW/2)errors.push('Einbaukörper zu nahe an Seite oder Mittelstrebe.');
    if(yz(u0,b.depth)[1]<z0+2||yz(u1,0)[1]>z1-2)errors.push('Einbauhülle reicht an Kanalbrett oder Deckel. Höhe, Neigung oder Port prüfen.');
    if(yz(u1,b.depth)[0]+10>d-t)errors.push('Mindestens 10 mm Platz hinter der Einbauhülle lassen.');
    if(yz(radius,-frontLip)[1]>z1)errors.push('Der Flansch stößt am Deckel an.');
    if(slanted&&radius/c+baseY*tan>R/2-2)tips.push('Gerades Einführen entlang der Treiberachse kann am Deckel scheitern. Einbaufolge am Muster prüfen.');
    if(yz(-radius,-frontLip-(b.xmax||0))[0]<2)tips.push('Frontgitter weiter vorsetzen. Korb und Membranhub können über die Vorderkante reichen.');
    for(const x of axes){
     add('Korb und Magnet',t+x+minX,t+x+maxX,project(u0,u1,0,b.depth));
     add('Treiberflansch',t+x-radius,t+x+radius,project(-radius,radius,-frontLip,0));
    }
   }
   r.floor={gross,net,braceLoss,fb,area,portW,effectiveL,face,trim,blank,axes,cy,angle,
    yA,yB,z0,z1,backA,backB,baseY,baseZ,board,brace,obstacles};
   r.floorTable=[['Größe','Wert','Einheit'],
    ['Portanzahl',n,'Stk.'],['Breite je Kanal',portW,'mm'],['Lichte Höhe',P,'mm'],['Kanalbrett ab Vorderkante',L,'mm'],
    ['Gesamtquerschnitt',area/100,'cm²'],['Ersatzlänge inkl. Endkorrektur',effectiveL,'mm'],
    ['Volumen hinter Schallwand und Kanal',gross,'l'],['Frontstrebe',braceLoss,'l'],['Treiber und weitere Einbauten',f.loss,'l'],
    ['Kammer netto',net,'l'],['Abstimmung',fb,'Hz'],['Neigung ab Senkrechter',angle,'°'],['Vorderkante unten ab Front',yA,'mm'],
    ['Vorderkante oben ab Front',yB,'mm'],['Schallwand lichte Höhe senkrecht',R,'mm'],['Schallwand Länge vorn',face,'mm'],
    ['Schallwand Rohling',blank,'mm'],['Gehrungsversatz je Ende',trim,'mm'],['Achse am Rohling ab oben',cy,'mm'],
    ...axes.map((x,i)=>['Achse '+(i+1)+' am Rohling ab links',x,'mm'])];
   stats.push(['Netto je Box',fmt(net)+' l'],['Abstimmung',fb?fmt(fb,1)+' Hz':'–'],
    ['Kanal · B × H, je',n+' × ('+fmt(portW)+' × '+fmt(P)+') mm'],['Öffnung gesamt',fmt(area/100)+' cm²'],
    ['Freiraum hinter Kanal',mm(d-t-L)],['Rücksprung oben',mm(yB)],['Schallwand vorn',mm(face)]);
   if(![b.fs,b.qts,b.vas].every(v=>Number.isFinite(v)&&v>0))tips.push('Für die Kurve Fs, Qts und Vas ergänzen.');
   else if(fb){
    const sim=Box.transfer(b,n,net,fb,f.ql);
    r.curve=freq=>{
     if(!Number.isFinite(freq)||freq<=0)throw RangeError('Eine positive Frequenz angeben.');
     return sim.db(freq);
    };
    r.curveMax=Math.min(500,343000/(2*Math.max(W,H,d-t-yA,L)));
    if(sim.f3&&sim.f3<=r.curveMax)stats.push(['Grenze −3 dB',fmt(sim.f3,1)+' Hz']);
   }
   if(pair&&b.ohm<8)tips.push('Parallel ergeben sich '+fmt(b.ohm/2)+' Ω Nennimpedanz. Last und Verstärkerfreigabe prüfen.');
   if(b.sd&&area/100<b.sd*n*.18)tips.push('Kleine Portfläche im Verhältnis zur Membran. Luftgeschwindigkeit und Geräusche bei Zielpegel prüfen.');
   tips.push('Eigenentwurf. Kanal, Brett und Frontstrebe sind eingerechnet. Treiber, weitere Streben, Griffe und Buchsen über „Einbauten“ abziehen.',
    'Das Modell schätzt die Endkorrektur je Schlitz über einen flächengleichen Kreis. Abstimmung und Membranhub am Muster messen.');
   steps.push('Seiten durchlaufen lassen. Boden und Deckel dazwischen setzen. Die Rückwand sitzt innen bündig mit der Hinterkante.',
    'Kanalbrett vorn bündig, Unterseite '+mm(P)+' über der Bodeninnenseite. Die '+mm(d-t-L)+' bis zur Rückwand freihalten.');
   if(pair)steps.push('Den Kanalsteg längs mittig einsetzen. Frontstrebe hochkant mittig auf die Rückseite der Schallwand leimen. Sie verbindet Kanalbrett und Deckel.');
   steps.push('Am rechteckigen Rohling die Achsmitten '+axes.map(x=>mm(x)).join(' und ')+' von links sowie '+mm(cy)+' von oben markieren. Senkrecht zur Platte fräsen.');
   if(slanted)steps.push('Beide Stirnkanten parallel um '+fmt(angle)+'° aus dem rechten Schnitt anschrägen. Oben auf der Vorderseite und unten auf der Rückseite je '+mm(trim)+' abtragen. Vorderlänge '+mm(face)+'.');
   steps.push('Schallwand auf das Kanalbrett stellen. Ab Vorderkante liegen die vordere Unterkante bei '+mm(yA)+' und die vordere Oberkante bei '+mm(yB)+'. Fugen abdichten.',
    'Treiber probeweise einsetzen. Kabel vom Kanal fernhalten. Nach dem Einbau Polung, Dichtheit und Impedanz prüfen.');
   if(!errors.length){
    r.svg=drawing(p,r.floor,yz);
    r.scad=model(p,r.floor);
   }
   return r;
  }
  return {name,fields,init,solve};
 }
 function drawing(p,g,yz){
  const {w,h,d,t,bass:b,form:f}=p,{portW,axes,z0,z1,board,angle,brace,backA}=g;
  const n=axes.length,P=f.portH,L=f.portL,c=Math.cos(angle*pi/180);
  const k=Math.min(354/w,350/d,288/h),ink='#193448',wood='#dbad76',air='#dbf4f3',sea='#08786f';
  const base=(h*k)/2+210,left=226-w*k/2,right=675-d*k/2;
  const front=(x,z)=>[left+x*k,base-z*k],side=(y,z)=>[right+y*k,base-z*k];
  const v=p=>p.map(a=>round(a)).join(' ');
  let out='<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 900 500" font-family="Arial, sans-serif" role="img" aria-label="Front und Seitenschnitt mit Bodenport"><rect width="900" height="500" fill="#fff"/>';
  function poly(map,points,fill,stroke=ink){
   out+='<polygon points="'+points.map(q=>v(map(...q))).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-linejoin="round" stroke-width="1.25"/>';
  }
  function line(a,b,color=ink,dash='',width=1.2){
   out+='<path d="M'+v(a)+' L'+v(b)+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>';
  }
  function text(x,y,label,size=15,color=ink,bold=false){
   out+='<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="middle" fill="'+color+'" font-weight="'+(bold?700:400)+'">'+label+'</text>';
  }
  function dimension(x1,x2,y,value){
   line([x1,y],[x2,y]);
   for(const x of [x1,x2])line([x,y-5],[x,y+5]);
   text((x1+x2)/2,y-7,mm(value),14);
  }
  function vertical(x){
   out+='<g transform="translate('+x+' '+base+') rotate(-90)">';
   dimension(0,h*k,0,h);out+='</g>';
  }
  text(226,27,'Frontansicht',18,ink,true);
  text(675,27,'Seitenschnitt · Front links',18,ink,true);
  line([448,15],[448,390],'#c4d2d6');
  poly(front,box(0,0,w,h),wood);
  poly(front,box(t,z0,w-2*t,z1-z0),'#f8e9d7');
  poly(front,box(t,t,w-2*t,P),air,sea);
  if(n>1)poly(front,box((w-t)/2,t,t,P),wood);
  for(const x of axes){
   const [u,v]=front(t+x,(z0+z1)/2);
   for(const [dia,fill] of [[b.outer,'#486579'],[b.cut,'#e4edf1'],[b.cut*.36,'#9db3c1']])
    out+='<ellipse cx="'+u+'" cy="'+v+'" rx="'+dia*k/2+'" ry="'+dia*k*c/2+'" fill="'+fill+'" stroke="'+ink+'"/>';
   line([u-12,v],[u+12,v]);line([u,v-12],[u,v+12]);
  }
  vertical(left-21);
  dimension(left,left+w*k,base+31,w);
  dimension(right,right+d*k,base+31,d);
  poly(side,[[backA,z0],[g.backB,z1],[d-t,z1],[d-t,t],[L,t],[L,z0]],'#f2f6f7','none');
  poly(side,box(0,0,d,t),wood);poly(side,box(0,h-t,d,t),wood);poly(side,box(d-t,t,t,h-2*t),wood);
  poly(side,box(0,t,L,P),air,sea);
  poly(side,box(0,t+P,L,t),wood);
  poly(side,board,wood);
  if(brace){
   const points=box(backA,z0,brace,z1-z0);
   points.forEach((v,i)=>line(side(...v),side(...points[(i+1)%4]),'#a06625','5 4',1.8));
  }
  const pos=(u,v)=>side(...yz(u,v));
  const A=b.cut/2,B=b.outer/2,Z=b.depth;
  line(pos(-A,t/2),pos(A,t/2),'#f2f6f7','',t*k+1.6);
  for(const sign of [-1,1]){
   line(pos(sign*B,0),pos(sign*A,0),ink,'',3.3);
   line(pos(sign*A,0),pos(sign*A*.51,Z*.66),ink,'',2);
   line(pos(sign*A,0),pos(sign*A*.26,Z*.45),sea,'',2.3);
  }
  poly(side,[yz(-A*.51,Z*.65),yz(A*.51,Z*.65),yz(A*.51,Z),yz(-A*.51,Z)],'#486579');
  poly(side,[yz(-A*.27,Z*.45),yz(0,Z*.29),yz(A*.27,Z*.45),yz(A*.27,Z*.65),yz(-A*.27,Z*.65)],'#acc2c9');
  const end=side(0,t+P/2);
  line([right-24,end[1]],side(L,t+P/2),sea,'6 4',2);
  line([right-24,end[1]],[right-16,end[1]-5],sea,'',2);line([right-24,end[1]],[right-16,end[1]+5],sea,'',2);
  out+='<rect x="17" y="406" rx="8" width="866" height="76" fill="#eff5f5"/>';
  for(const [x,head,value] of [
   [159,n>1?'Zwei Luftwege · je':'Lichter Bodenport',fmt(portW)+' × '+mm(P)],
   [450,'Kanalbrett · Tiefe',mm(L)],
   [743,'Schallwand · Neigung',angle?fmt(angle)+'° nach hinten':'senkrecht']
  ]){text(x,434,head,15,sea,true);text(x,462,value,18);}
  return out+'</svg>';
 }
 function model(p,g){
  const {w,h,d,t,bass:b,form:f}=p,{axes,board,angle,z0,z1,backA,baseY,baseZ,brace}=g;
  const W=w-2*t,H=h-2*t;
  const vector=a=>'['+a.map(round).join(',')+']';
  const cube=(point,size)=>'  translate('+vector(point)+') cube('+vector(size)+');';
  const parts=['// Bodenport in mm. X rechts, Y nach hinten, Z nach oben.',
   '// Treiber nur in der Vorschau. Die Ausgabe enthält das Holz.',
   '$fn=160;','color("#E3BC8B") union(){',
   cube([0,0,0],[t,d,h]),cube([w-t,0,0],[t,d,h]),
   cube([t,0,0],[W,d,t]),cube([t,0,h-t],[W,d,t]),cube([t,d-t,t],[W,t,H]),
   cube([t,0,t+f.portH],[W,f.portL,t])];
  if(brace)parts.push(cube([(w-t)/2,0,t],[t,f.portL,f.portH]),cube([(w-t)/2,backA,z0],[t,brace,z1-z0]));
  const axis=x=>'translate('+vector([t+x,baseY,baseZ])+') rotate('+vector([-90-angle,0,0])+') ';
  parts.push('  difference(){','    translate('+vector([t,0,0])+') rotate([90,0,90]) linear_extrude(height='+round(W)+') polygon(points=['+board.map(vector).join(',')+']);');
  for(const x of axes)parts.push('    '+axis(x)+'translate([0,0,-1]) cylinder(h='+round(t+2)+',d='+b.cut+');');
  parts.push('  }','}');
  for(const x of axes)parts.push('%'+axis(x)+'{',
   '  color("#34475C") translate([0,0,-3]) cylinder(h=3,d='+b.outer+');',
   '  color("#667C90") cylinder(h='+round(.65*b.depth)+',d1='+round(.97*b.cut)+',d2='+round(.50*b.cut)+');',
   '  color("#293C4B") translate([0,0,'+round(.65*b.depth)+']) cylinder(h='+round(.35*b.depth)+',d='+round(.5*b.cut)+');','}');
  return parts.join('\n')+'\n';
 }
 return Object.freeze({
  floor15:make('15″ · Bodenport',1,false),
  slant15:make('15″ · Geneigte Schallwand',1,true),
  floor215:make('2 × 15″ · Doppelter Bodenport',2,false)
 });
})();
