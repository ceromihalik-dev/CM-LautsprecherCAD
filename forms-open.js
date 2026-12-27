'use strict';
// Millimetres. Shop coordinates start at the upper left of each loose board.
// In assembly coordinates X goes right, Y goes to the rear and Z goes up.
globalThis.OpenForms=(()=>{
 const mm=x=>+x.toFixed(5);
 const fmt=(x,digits=3)=>mm(x).toLocaleString('de-DE',{maximumFractionDigits:digits});
 const len=x=>fmt(x)+' mm';
 const area=x=>fmt(x/100,2)+' cm²';
 const large=x=>Math.ceil(x/10)*10;
 const axis=['Achshöhe ab Unterkante','mm',1,3499,220];
 const types={
  open:{name:'Offene Schallwand',fields:{axis:[...axis],offset:['Versatz nach rechts','mm',-1499,1499,0]}},
  dipole:{name:'H-Dipol',fields:{axis:[...axis],front:['Tiefe vor Schallwand','mm',1,2450,160]}},
  wdipole:{name:'Asymmetrischer W-Dipol',fields:{gap:['Breite des Mittelkanals','mm',1,2000,80],projection:['Vorsprung je Treiber inkl. Hub','mm',1,500,24]}}
 };
 function init(p,id){
  const r=p.bass||{},outer=r.outer||222,depth=r.depth||88,t=18;
  p.t=t;p.count=id==='wdipole'?2:1;
  if(id==='open'){
   p.w=large(Math.max(540,outer*2));p.h=large(Math.max(850,outer*2.7));p.d=100;
   p.form.axis=Math.round(p.h*.62);p.form.offset=0;
  }else if(id==='dipole'){
   p.w=large(Math.max(340,outer+2*t+54));p.h=large(Math.max(440,outer+2*t+90));
   p.d=2*large(Math.max(depth+30,150))+t;
   p.form.front=(p.d-t)/2;p.form.axis=p.h/2;
  }else{
   const projection=Math.max(24,Math.ceil((r.xmax||0)+16));
   p.form.projection=projection;p.form.gap=large(Math.max(80,projection*2+30));
   p.w=p.form.gap+2*large(Math.max(t+depth+30,2*t+65));
   p.h=large(Math.max(330,outer+2*t+50));p.d=large(Math.max(330,outer+2*t+50));
  }
  return p;
 }
 // SCAD and the plan section refer to the same cuboids. The transparent
 // envelopes are preview-only and are excluded from the manufactured solid.
 function makeScad(solids,motors,cut){
  const v=a=>'['+a.map(mm).join(',')+']';
  const lines=['// CM LautsprecherCAD · mm · +Y nach hinten, +Z nach oben','$fn=160;','union() {'];
  for(const a of solids){
   const b='translate('+v([a.x,a.y,a.z])+') cube('+v([a.w,a.d,a.h])+');';
   const color='  color("'+(a.motor?'#C88E49':'#E3C293')+'") ';
   if(!a.motor){lines.push(color+b);continue;}
   const m=a.motor,side=m.dir!==0;
   const at=side?[a.x-1,m.y,m.z]:[m.x,a.y-1,m.z];
   lines.push(color+'difference() {','    '+b,
    '    translate('+v(at)+') rotate('+(side?'[0,90,0]':'[-90,0,0]')+') cylinder(h='+mm((side?a.w:a.d)+2)+',d='+mm(cut)+');','  }');
  }
  lines.push('}','// Nur in der Vorschau sichtbar. Schematische Einbaukörper, kein Frästeil.');
  for(const m of motors){
   const rot=m.dir===0?'[-90,0,0]':m.dir===1?'[0,90,0]':'[0,-90,0]';
   lines.push('%translate('+v([m.x,m.y,m.z])+') rotate('+rot+') cylinder(h='+mm(m.depth)+',d1='+mm(cut*.96)+',d2='+mm(cut*.54)+');');
  }
  return lines.join('\n')+'\n';
 }
 const header='<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 960 452" role="img" aria-label="Schallwand und maßstäblicher Horizontalschnitt"><rect width="960" height="452" fill="#fff"/>';
 function graphic({w,d,t,bw,bh,hole,outer,solids,motors,wd,flat,gap,front,projection}){
  const ink='#183341',blue='#087c7f',wood='#c28746',muted='#506878';
  const a=[header,'<g font-family="Arial, Helvetica, sans-serif">'];
  function text(x,y,label,weight=500,fill=ink,size=16){
   a.push(`<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}" font-weight="${weight}" font-size="${size}">${label}</text>`);
  }
  function line(x1,y1,x2,y2,c=muted,dash=false,width=1.2){
   a.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${width}" ${dash?'stroke-dasharray="6 4"':''}/>`);
  }
  function rect(x,y,width,height,fill,stroke=ink){
   a.push(`<rect x="${x}" y="${y}" width="${width}" height="${height}" stroke="${stroke}" stroke-width="1.5" fill="${fill}"/>`);
  }
  function dim(x,y,l,n,vertical=false){
   a.push(`<g transform="translate(${x} ${y}) rotate(${vertical?-90:0})">`);
   line(0,0,l,0);line(0,-6,0,6);line(l,-6,l,6);text(l/2,-7,len(n),600,muted,15);a.push('</g>');
  }
  line(480,20,480,432,'#d7e1e4');
  text(240,29,wd?'Innere Schallwand  ·  2 Stück':'Schallwand  ·  Fräsansicht',700);
  text(720,29,'Horizontalschnitt auf Achshöhe',700);
  const s=Math.min(326/bw,278/bh),x=245-bw*s/2,y=217-bh*s/2;
  dim(x,y-14,bw*s,bw);dim(x-16,y+bh*s,bh*s,bh,true);
  rect(x,y,bw*s,bh*s,'#f8eee0',wood);
  const cx=x+hole.x*s,cy=y+hole.y*s;
  a.push(`<circle cx="${cx}" cy="${cy}" r="${outer*s/2}" stroke="${blue}" stroke-width="1.5" stroke-dasharray="6 3" fill="#d9efef"/>`);
  a.push(`<circle cx="${cx}" cy="${cy}" r="${hole.d*s/2}" stroke="${ink}" stroke-width="1.7" fill="#fff"/>`);
  line(x-6,cy,x+bw*s+6,cy,blue,true);line(cx,y-6,cx,y+bh*s+6,blue,true);
  text(240,396,'Ausschnitt Ø '+len(hole.d)+'  ·  Platte '+len(t),600);
  text(240,425,'Mitte von links '+len(hole.x)+'  ·  von oben '+len(hole.y),500,muted,15);
  // Front is drawn at the bottom of the section.
  const extent=flat?Math.max(t,motors[0].depth):d;
  const k=Math.min(328/w,256/extent),left=723-w*k/2,bot=218+extent*k/2;
  const X=u=>left+u*k,Y=u=>bot-u*k;
  dim(left,Y(extent)-14,w*k,w);
  if(!flat)dim(left-17,bot,d*k,d,true);
  else dim(left-17,bot,motors[0].depth*k,motors[0].depth,true);
  for(const b of solids){
   if((b.z===0&&!flat)||b.z>motors[0].z)continue;
   const block=(u,v,bw,bd)=>rect(X(u),Y(v+bd),bw*k,bd*k,'#ebc48e',wood);
   const m=b.motor,r=hole.d/2;
   if(!m)block(b.x,b.y,b.w,b.d);
   else if(wd){
    block(b.x,b.y,b.w,m.y-r-b.y);
    block(b.x,m.y+r,b.w,b.y+b.d-m.y-r);
   }else{
    block(b.x,b.y,m.x-r-b.x,b.d);
    block(m.x+r,b.y,b.x+b.w-m.x-r,b.d);
   }
  }
  for(const m of motors){
   const r=hole.d*k/2,l=m.depth*k;
   a.push(`<g transform="translate(${X(m.x)} ${Y(m.y)}) rotate(${90*m.dir})">`);
   a.push(`<path d="M ${-r} 0 L ${-r*.49} ${-l*.67} H ${r*.49} L ${r} 0 Z" fill="#d5efed" stroke="${blue}" stroke-width="1.6"/>`);
   rect(-r*.53,-l,1.06*r,l*.36,ink);
   line(-outer*k/2,0,outer*k/2,0,blue,false,3);
   line(-r,0,0,-l*.46,blue);line(0,-l*.46,r,0,blue);
   if(wd){
    // Both clearance envelopes are referenced to the respective mounting faces.
    const z=projection*k;
    a.push(`<path d="M ${-r} 0 V ${z} H ${r} V 0" fill="#087c7f" fill-opacity="0.075" stroke="${blue}" stroke-dasharray="4 3"/>`);
   }
   a.push('</g>');
  }
  if(wd){
   dim(X((w-gap)/2),bot+27,k*gap,gap);
   const bay=(w-gap-4*t)/2;
   function arrow(x,y,sign){
    line(x,y,x,y+sign*25,blue,false,2);
    line(x-5,y+sign*19,x,y+sign*25,blue,false,2);
    line(x+5,y+sign*19,x,y+sign*25,blue,false,2);
   }
   if(gap*k>15&&d*k>86)arrow(X(w/2),bot-26,1);
   if(bay*k>15&&d*k>86)for(const x of [t+bay/2,w-t-bay/2])arrow(X(x),Y(d)+26,-1);
   text(720,400,'Vorne offen  ·  Mitte',650,blue);
   text(720,426,'Hinten offen  ·  beide Außenkanäle',500,muted,15);
  }else{
   text(720,394,flat?'Vorne  ·  Rückseite frei':'Vorne offen  ·  '+len(front)+' bis zur Schallwand',600,blue);
   text(720,424,flat?'Treiber schematisch  ·  ohne Standfuß':'Hinten offen  ·  '+len(d-front-t)+' ab Plattenrückseite',500,muted,15);
  }
  return a.join('')+'</g></svg>';
 }
 function solve(p,id){
  const flat=id==='open',wd=id==='wdipole',fields=types[id].fields;
  const {w,h,t,bass:b}=p,d=flat?t:p.d,f=p.form||{};
  const panels=[],errors=[],tips=[],steps=[],stats=[],solids=[],motors=[];
  const fail=()=>({panels:[],volumes:[],errors,tips,steps:[],stats:[],scad:'',
   svg:header+'<text x="480" y="221" font-family="sans-serif" font-size="21" fill="#8c4026" text-anchor="middle">Maße und Chassis prüfen</text></svg>'});
  if((p.count!=null&&p.count!==(wd?2:1))||p.tweet||p.extra?.length)
   errors.push(wd?'Der W-Dipol benötigt genau zwei gleiche Chassis.':'Diese Bauform benötigt genau ein Chassis.');
  if(!b||![b.cut,b.outer,b.depth].every(x=>Number.isFinite(x)&&x>0)||b.cut>=b.outer)
   errors.push('Chassis mit gültigem Außenmaß, Ausschnitt und Einbautiefe wählen.');
  if(![w,h,d,t].every(x=>Number.isFinite(x)&&x>0))errors.push('Außenmaße und Materialstärke müssen positiv sein.');
  for(const [key,[label,unit,lo,hi]] of Object.entries(fields)){
   const v=f[key];
   if(!Number.isFinite(v)||v<lo||v>hi)errors.push(label+' zwischen '+fmt(lo)+' und '+fmt(hi)+' '+unit+' wählen.');
  }
  if(errors.length)return fail();
  const {outer,cut,depth}=b,axis=wd?h/2:f.axis,gap=wd?f.gap:0,front=flat||wd?0:f.front;
  const bay=(w-gap-4*t)/2;
  const bw=flat?w:wd?d:w-2*t,bh=flat?h:h-2*t;
  const u=bw/2+(flat?f.offset:0),v=h-axis-(flat?0:t);
  const rim=Math.min(u,bw-u,v,bh-v)-outer/2;
  if(rim<0)errors.push('Der Korb ragt über die Schallwand. Platte vergrößern oder Achse verschieben.');
  else if(rim<10)tips.push('Am Korbrand bleiben nur '+len(rim)+'. Befestigung und Werkzeugzugang prüfen.');
  if(wd){
   if(bay<=0)errors.push('Für die äußeren Kanäle ist kein Platz. Breite erhöhen oder Mittelkanal verkleinern.');
   if(bay+t<=depth)errors.push('Magnet trifft auf die Seitenwand. Gesamtbreite über '+len(gap+2*(depth+t))+' wählen.');
   if(d<outer+2*t)errors.push('Chassis kollidieren mit den Kanalabschlüssen. Tiefe auf mindestens '+len(outer+2*t)+' erhöhen.');
   if(gap<=2*f.projection)errors.push('Die Membranen können sich berühren. Mittelkanal breiter als '+len(2*f.projection)+' wählen.');
   if(b.xmax&&f.projection<b.xmax)errors.push('Der Vorsprung ist kleiner als Xmax. Korbhöhe und maximalen Vorwärtshub zusammen eintragen.');
  }else if(!flat){
   if(front+t>=d)errors.push('Hinter der Schallwand muss ein freier Kanal bleiben.');
   if(front+depth>d)errors.push('Der Magnet ragt hinten heraus. Tiefe vergrößern oder Schallwand nach vorne rücken.');
  }
  if(errors.length)return fail();
  const hole={x:mm(u),y:mm(v),d:cut,label:b.model||'Treiber'};
  function panel(name,w,h,qty=1,holes=[]){panels.push({name,w:mm(w),h:mm(h),qty,holes});}
  function block(x,y,z,w,d,h,motor){solids.push({x,y,z,w,d,h,motor});if(motor)motors.push(motor);}
  panel(wd?'Innere Schallwand':'Schallwand',bw,bh,wd?2:1,[hole]);
  if(!flat){
   panel('Seite',d,bh,2);panel('Boden und Deckel',w,d,2);
   for(const z of [0,h-t])block(0,0,z,w,d,t);
   for(const x of [0,w-t])block(x,0,t,t,d,bh);
  }
  const result={panels,errors,tips,stats,steps};
  const channel=(name,width,depth,qty=1)=>({name,kind:'open',qty,gross:width*bh*depth/1e6,loss:0,port:0,net:null});
  result.volumes=flat?[]:wd?
   [channel('Mittelkanal vorn',gap,d-t),channel('Außenkanal hinten',bay,d-t,2)]:
   [channel('Kanal vorn',bw,front),channel('Kanal hinten',bw,d-front-t)];
  result.volumeNote=flat?'Die offene Schallwand hat keine Gehäusekammer.':
   'Die Kanäle sind offen. Angegeben ist ihr geometrisches Volumen vor dem Einbau der Chassis.';
  if(wd){
   const mid=(w-gap)/2;
   panel('Vorderer Verschluss',bay,bh,2);panel('Hinterer Verschluss',gap,bh);
   block(mid-t,0,t,t,d,bh,{dir:-1,x:mid,y:d/2,z:axis,depth});
   block(mid+gap,0,t,t,d,bh,{dir:1,x:mid+gap,y:d/2,z:axis,depth});
   for(const x of [t,w-t-bay])block(x,0,t,bay,t,bh);
   block(mid,d-t,t,gap,t,bh);
   stats.push(['Vordere Öffnung',area(gap*bh)],['Hinten je Kanal',area(bay*bh)],
    ['Abstand bei vollem Hub',len(gap-2*f.projection)],['Magnet zur Seitenwand',len(bay+t-depth)]);
   if(b.sd>0)stats.push(['Öffnung vorn / 2 Sd',fmt(gap*bh/(200*b.sd),2)+' ×']);
   if(gap>=2*bay)tips.push('Der vordere Schlitz ist mindestens so groß wie beide hinteren Öffnungen zusammen. Für eine kleinere Frontöffnung den Mittelkanal reduzieren.');
   tips.push('Die gestrichelten Linien im Schnitt zeigen den angenommenen Vorsprung. Am Original ab Auflagefläche einschließlich Sicke und maximalem Hub prüfen.');
   tips.push('Kanalresonanzen, Strömung und Last am Chassis müssen am Muster gemessen werden. Die Öffnungsflächen allein liefern keine Frequenzkurve.');
   steps.push('Beide Innenwände gleich bohren. Die Treiber vor dem Zusammenbau mit den Membranen zum Mittelkanal montieren.',
    'Innenwände auf dem Boden mit '+len(gap)+' lichtem Abstand zentrieren. Beide Außenkanäle sind je '+len(bay)+' breit.',
    'Den Mittelkanal nur hinten verschließen, die Außenkanäle nur vorn. Seitenwände montieren und den Deckel zur Wartung abnehmbar ausführen.',
    'Beide Membranen müssen gleichzeitig in den Mittelkanal schwingen. Polarität bei kleinem Pegel prüfen, bevor der Deckel geschlossen wird.');
  }else{
   const left=flat?0:t;
   block(left,front,left,bw,t,bh,{dir:0,x:left+u,y:front,z:axis,depth});
   const path=flat?2*Math.min(u,w-u,v,h-v):d;
   result.curveMax=343000/(2*path);
   stats.push(['Achshöhe',len(axis)],['Modellabstand',len(path)],['Erstes Modellmaximum',fmt(result.curveMax,1)+' Hz']);
   result.curve=freq=>20*Math.log10(Math.max(1e-5,Math.abs(Math.sin(Math.PI*freq*path/343000))));
   result.curveLabel='Idealer Dipol auf Achse · nur Auslöschung, auf Maximum normiert';
   stats.push(['Auslöschung bei 40 Hz',fmt(result.curve(40),1)+' dB']);
   if(flat){
    stats.push(['Plattenfläche',fmt(w*h/1e6)+' m²']);
    steps.push('Das Loch von links und oben anreißen. Ausschnitt mit dem Korb prüfen und die Schraublöcher am Chassis übertragen.',
     'Schallwand an einer tragfähigen Halterung befestigen. Standfuß und Befestigung sind separat zu dimensionieren.',
     'Treiber von vorn montieren und die Rückseite frei lassen.');
    tips.push('Als Modellabstand dient der doppelte kürzeste Weg von der Achse zum Rand. Die tatsächliche Beugung hängt von allen vier Kanten ab.');
   }else{
    stats.push(['Tiefe hinten',len(d-front-t)],['Offene Stirnfläche',area(bw*bh)]);
    steps.push('Seiten zwischen Boden und Deckel setzen. Auf beiden Seiten '+len(front)+' ab Vorderkante anzeichnen.',
     'Schallwand mit der Vorderseite an die Markierung setzen. Den Treiber von vorn einsetzen. Beide Stirnseiten offen lassen.');
    tips.push('Das Modell setzt die beiden Schallquellen an die Stirnseiten. Unterschiedliche Kanallängen, Resonanzen und Schallwandversatz sind darin nicht enthalten.');
   }
   tips.push('Die Kurve zeigt nur die ideale Auslöschung im Tiefton. Der Verlauf oberhalb des ersten Maximums ist kein Bauziel. Treiberfrequenzgang, Raum und Hub fehlen.');
  }
  result.svg=graphic({w,d,t,bw,bh,hole,outer,solids,motors,wd,flat,gap,front,projection:f.projection});
  result.scad=makeScad(solids,motors,cut);
  return result;
 }
 for(const [id,type] of Object.entries(types)){
  type.init=p=>init(p,id);type.solve=p=>solve(p,id);
 }
 return types;
})();
