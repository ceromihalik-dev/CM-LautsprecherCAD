'use strict';
// Cabinet frame: X right, Y down, Z back. All inserts share a local coordinate
// system with z=0 on the outside of the panel and z>0 inside the cabinet.
globalThis.Cad3=(()=>{
 const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],neg=v=>v.map(t=>-t);
 const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k);
 const num=x=>Number.isFinite(x)&&x>0?x:0;
 const round=x=>+x.toFixed(5);
 const xml=s=>String(s).replace(/[\x00-\x1f\x7f]/g,' ').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const green='#149d93',blue='#337dc7',orange='#e0872c',purple='#9966c7',gold='#bb8b42',frame='#7192ab';
 function plan(p,r){
  if(p.form)return PaCad.scene(p,r).items;
  const {w,h,d,t}=p;
  const faces={
   front:['Front',[0,0,0],X,Y,Z],
   back:['Rückwand',[w,0,d],neg(X),Y,neg(Z)],
   left:['Seite links',[0,0,d-t],neg(Z),Y,X],
   right:['Seite rechts',[w,0,t],Z,Y,neg(X)],
   top:['Deckel',[t,0,t],X,Z,Y],
   bottom:['Boden',[t,h,t],X,Z,neg(Y)]
  };
  const drivers=[];
  const push=(d,n)=>{if(d)for(let i=0;i<n;i++)drivers.push(d);};
  push(p.tweet,p.tweetCount||1);
  for(const g of p.extra||[])push(g.driver,g.qty);
  push(p.bass,p.count||1);
  const items=[];
  function append(item){
   const [side,O,u,v,n]=faces[item.face];
   const center=add(add(O,u,item.x),v,item.y);
   items.push({...item,side,center,u,v,n});
  }
  for(const [i,e] of (r.entries||[]).entries()){
   const port=e.kind==='br',q=port?null:drivers[i];
   if(port&&e.shape){
    const channel=Ports.geometry(p);
    append({label:e.label,entry:e,face:'front',x:e.x,y:e.y,W:e.w,H:e.h,A:e.w,B:e.h,D:num(e.depth),
     port,channel,circle:false,color:blue,profile:'Reflexkanal innen · '+channel.label+' · Wand '+round(p.wall)+' mm'});
    continue;
   }
   const a=q&&globalThis.CadIndex?.get?.(q)||{};
   const W=num(e.d),D=num(e.depth);
   const outer=port?W:num(q?.outer)||num(a.outer)||(!q?num(e.outer):0);
   const magnet=num(a.magnet)<=W?num(a.magnet):0;
   const magnetDepth=num(a.magnetDepth)<D?num(a.magnetDepth):0;
   const md=magnet?magnetDepth:0;
   const flange=outer?num(a.flange):0;
   const label=q?[q.brand,e.label||q.model].filter(Boolean).join(' '):e.label||'Reflexrohr';
   const profile=port?'Reflexrohr':!W||!D||!outer?'Maße fehlen':md?'Magnetprofil, Korbübergang angenähert':
    magnet?'Hüllkörper mit Magnetkontur':flange?'Hüllkörper mit Flansch':'Hüllkörper';
   append({label,driver:q,entry:e,face:'front',x:e.x,y:e.y,W,H:W,D,A:outer,B:outer,magnet,magnetDepth,md,flange,
    port,bore:port?Math.min(num(p.port),W):0,circle:true,color:port?blue:green,profile});
  }
  for(const a of p.accessories||[])if(faces[a.face]){
   append({fitting:a,face:a.face,label:a.label,x:a.x,y:a.y,W:a.w,H:a.h,D:a.depth,A:a.outerW,B:a.outerH,
    circle:a.shape==='circle',color:purple,profile:a.depth?'Zubehör-Hüllkörper':'Ausschnitt'});
  }
  return items;
 }
 function render(p,r,view={},W=700,H=460){
  const {w,h,t}=p,rad=Math.PI/180;
  const scene=p.form?PaCad.scene(p,r):null;
  if(scene&&!scene.boards.length)return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" role="img"><text x="50%" y="50%" text-anchor="middle" fill="#728396">Gehäusemaße prüfen</text></svg>';
  // A single baffle has no cabinet depth. Frame the actual rear projection
  // instead of the unused project depth, which would clip deep magnets.
  const d=p.form?.id==='open'?scene.items.reduce((z,a)=>Math.max(z,a.D),t):p.d;
  const a=(view.angle??32)*rad,b=(view.pitch??18)*rad;
  const c=Math.cos(a),s=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
  const dx=w*Math.abs(c)+d*Math.abs(s),dy=h*Math.abs(cb)+(w*Math.abs(s)+d*Math.abs(c))*Math.abs(sb);
  const k=(num(view.zoom)||1)*.90*Math.min(W/dx,H/dy);
  const xy=([x,y,z])=>[W/2+k*((x-w/2)*c+(z-d/2)*s),H/2+k*((y-h/2)*cb+((x-w/2)*s-(z-d/2)*c)*sb)];
  const depth=([x,y,z])=>cb*(c*z-s*x)+sb*y;
  const pt=q=>xy(q).map(n=>+n.toFixed(2)).join(',');
  const points=q=>q.map(pt).join(' ');
  const path=(p1,p2,stroke,sw=1,opacity=.8,dash='')=>'<path d="M'+pt(p1)+' L'+pt(p2)+'" fill="none" stroke="'+stroke+'" stroke-width="'+sw+'" stroke-opacity="'+opacity+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
  const polygon=(q,color,fill,opacity=.8,sw=1)=>'<polygon points="'+points(q)+'" fill="'+color+'" fill-opacity="'+fill+'" stroke="'+color+'" stroke-opacity="'+opacity+'" stroke-width="'+sw+'"/>';
  const layers=[];
  function put(q,svg){layers.push([depth(q),svg]);}
  const mid=(q1,q2)=>q1.map((v,i)=>(v+q2[i])/2);
  // Faces are translucent and depth sorted. Including both skins makes the
  // wall thickness and chamber clearances visible from behind, too.
  function block(x,y,z,A,B,C,color,alpha,stroke,sw){
   const P=[[x,y,z],[x+A,y,z],[x+A,y+B,z],[x,y+B,z]];
   P.push(...P.map(q=>add(q,Z,C)));
   for(const ids of [[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]){
    const q=ids.map(i=>P[i]);
    put(mid(q[0],q[2]),polygon(q,color,alpha,stroke,sw));
   }
  }
  if(scene){
   for(const board of scene.boards){
    if(board.shell&&view.hideShell)continue;
    const P=board.points,color=board.shell?frame:gold;
    const faces=P.length===6?[[0,1,2],[3,4,5],[0,1,4,3],[1,2,5,4],[2,0,3,5]]:
     [[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
    for(const ids of faces){
     const q=ids.map(i=>P[i]);
     const face=polygon(q,color,board.shell?.022:.127,board.shell?.42:.82,board.shell?.77:1.04);
     put(mid(q[0],q[2]),'<g data-board="'+xml(board.name)+'"><title>'+xml(board.name)+'</title>'+face+'</g>');
    }
   }
   if(scene.route.length&&view.route!==false){
    const pts=scene.route;
    put(pts[0],'<polyline data-route="true" points="'+points(pts)+'" fill="none" stroke="#1590ca" stroke-width="2.1" stroke-dasharray="6 4"><title>Mittlerer Schallweg</title></polyline>');
   }
  }else{
   block(0,0,0,w,h,d,frame,.025,.66,1.05);
   if(Math.min(w,h,d)>2*t){
    block(t,t,t,w-2*t,h-2*t,d-2*t,frame,.013,.37,.8);
    for(const q of r.partitions||[])block(t,q.y,t,w-2*t,t,d-2*t,gold,.17,.75,1.05);
   }
  }
  for(const item of scene?scene.items:plan(p,r)){
   const {u,v,n,center,W:A,H:B,D,A:outW,B:outH,circle,color,md,magnet,flange=0,bore}=item;
   const at=z=>add(center,n,z);
   const smooth=circle||item.channel&&item.entry.shape==='poly';
   const ring=(width,height,z,inside=false)=>{
    if(item.channel){
     const outline=inside?item.entry.innerPoints:Ports.outline(item.entry);
     return outline.map(([x,y])=>[x,y,z]);
    }
    const origin=at(z),N=circle?48:4;
    return Array.from({length:N},(_,i)=>{
     const x=circle?Math.cos(2*Math.PI*i/N):[1,1,-1,-1][i];
     const y=circle?Math.sin(2*Math.PI*i/N):[-1,1,1,-1][i];
     return add(add(origin,u,x*width/2),v,y*height/2);
    });
   };
   const descriptor=item.driver||(item.fitting&&globalThis.ModelManager?.fitting(item.fitting));
   if(!view.skipMesh&&descriptor&&globalThis.CadMesh?.has?.(descriptor)){
    const mesh=globalThis.CadMesh.draw(descriptor,(x,y,z)=>{
     const pt=item.driver&&!scene?[x,y,z]:add(add(at(z),u,x),v,y);
     return [...xy(pt),-depth(pt)];
    },item.entry||{x:0,y:0});
    if(typeof mesh==='string'&&mesh.trim()){
     put(at(D/2),mesh);
     continue;
    }
   }
   const tip='<title>'+xml(item.label+' · '+item.profile)+'</title>';
   function cap(width,height,z,c,alpha,stroke=1.35){
    if(width&&height)put(at(z),'<g>'+tip+polygon(ring(width,height,z),c,alpha,.96,stroke)+'</g>');
   }
   function barrel(x,y,z,xx,yy,zz,c,alpha,inside=false){
    if(!x||!y||zz<=z)return;
    const start=ring(x,y,z,inside),end=ring(xx,yy,zz,inside);
    const N=start.length;
    // In orthographic projection only the two tangent generators of a
    // cylinder delimit its silhouette. Detect them via edge winding.
    const winds=start.map((q,i)=>{
     const [a,b]=xy(q),[e,f]=xy(start[(i+1)%N]),[g,h]=xy(end[i]);
     return (e-a)*(h-b)-(f-b)*(g-a);
    });
    let shell='';
    for(let i=0;i<N;i++){
     const j=(i+1)%N;
     const flat=smooth&&Math.abs(winds[i])<1e-8;
     if(!flat){
      const shade=smooth?1+.44*Math.sin(i*Math.PI*2/N):1+(i%2)*.35;
      shell+=polygon([start[i],start[j],end[j],end[i]],c,(alpha*shade).toFixed(3),alpha*.65,.8);
     }
     if(!smooth||(winds[i]>0)!==(winds[(i+N-1)%N]>0))shell+=path(start[i],end[i],c,1.2,.9);
     else if(i%12===0)shell+=path(start[i],end[i],c,.7,.52,'4 4');
    }
    put(at((z+zz)/2),'<g>'+tip+shell+'</g>');
   }
   if(item.channel){
    // Draw the same hollow duct as the SCAD export, including the rear lip.
    for(const z of D?[0,D]:[0]){
     const curve=inside=>'M'+points(ring(A,B,z,inside))+'Z';
     const rim='<path d="'+curve(false)+curve(true)+'" fill-rule="evenodd" fill="'+color+'" fill-opacity=".29" stroke="'+color+'" stroke-width="1"/>';
     put(at(z),'<g>'+tip+rim+'</g>');
    }
    if(D>0){
     barrel(A,B,0,A,B,D,color,.09);
     if(p.wall>0)barrel(A,B,0,A,B,D,color,.045,true);
     put(at(D/2),path(at(-5),at(D+5),color,.96,.93,'11 3 2 3'));
    }
    continue;
   }
   if(item.sections){
    // Rear mounting puts the whole chassis on the inside of V4.
    cap(A,B,-t,color,.06);barrel(A,B,-t,A,B,0,color,.08);
    cap(outW,outH,0,color,.21);
    for(let i=1;i<item.sections.length;i++){
     const [a,z]=item.sections[i-1],[b,zz]=item.sections[i];
     const shade=zz===D?orange:color;
     barrel(a,a,z,b,b,zz,shade,.22);
     cap(b,b,zz,shade,zz===D?.25:.07);
    }
    continue;
   }
   if(item.horn){
    cap(outW,outH,0,color,.18);cap(A,B,0,color,.07);
    barrel(A,B,0,25.4,25.4,D,color,.22);
    cap(25.4,25.4,D,color,.25);
    continue;
   }
   if(flange)barrel(outW,outH,-flange,outW,outH,0,color,.24);
   cap(outW,outH,-flange,color,.14,1.65);
   if(flange)cap(outW,outH,0,color,.09);
   if(!A||!B)continue;
   cap(A,B,0,color,.07);
   if(item.back){
    cap(A,B,-t,color,.055);barrel(A,B,-t,A,B,0,color,.09);
    barrel(outW,outH,0,outW,outH,D,color,.025);
   }
   // Reuse the fitting editor's face symbol at the outside surface.
   // From the inside only its measured envelope should be visible.
   if(item.fitting&&D>0&&depth(n)>.03&&typeof globalThis.fittingArt==='function'){
    const art=globalThis.fittingArt({...item.fitting,x:0,y:0});
    const [x,y]=xy(center),[ux,uy]=xy(add(center,u)),[vx,vy]=xy(add(center,v));
    const mat=[ux-x,uy-y,vx-x,vy-y,x,y].map(round).join(' ');
    put(center,'<g opacity="0.64" transform="matrix('+mat+')">'+art+'</g>');
   }
   const axis=Math.max(outW,A)*.58;
   const base=at(-flange);
   const cross=(u,l)=>path(add(base,u,-l),add(base,u,l),color,.85,.85,'9 3 2 3');
   put(base,cross(u,axis)+cross(v,Math.max(outH,B)*.58));
   if(D>0){
    put(at(D/2),path(at(-flange-axis*.12),at(D+axis*.12),color,.96,.93,'11 3 2 3'));
    barrel(A,B,0,A,B,D,color,md?.025:.11);
    cap(A,B,D,color,md?.015:.09,md?.65:1.3);
    if(md){
     barrel(A,B,0,magnet,magnet,D-md,color,.125);
     cap(magnet,magnet,D-md,orange,.29);
     barrel(magnet,magnet,D-md,magnet,magnet,D,orange,.22);
    }
    if(magnet)cap(magnet,magnet,D,orange,.26);
    if(scene&&item.driver&&!item.compression&&!md&&D>t){
     // Illustrative basket inside the dimensioned clearance cylinder.
     barrel(A*.94,B*.94,0,A*.47,B*.47,D*.64,color,.16);
     cap(A*.54,B*.54,D*.64,color,.1);
     barrel(A*.54,B*.54,D*.64,A*.54,B*.54,D,color,.18);
     cap(A*.54,B*.54,D,color,.24);
    }
   }
   if(bore){cap(bore,bore,0,blue,.11);if(D)cap(bore,bore,D,blue,.07);}
  }
  layers.sort((a,b)=>b[0]-a[0]);
  return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 '+W+' '+H+'" stroke-linejoin="round" role="img" aria-label="Einbauten im transparenten Gehäuse">'+layers.map(q=>q[1]).join('')+'</svg>';
 }
 // Map the same frames to Gehaeuse.scad: origin front bottom left,
 // X follows the width, Y the depth and Z the cabinet height.
 function matrix(p,{u,v,n,center}){
  const axes=[u,v,n,center];
  return [axes.map(q=>q[0]),axes.map(q=>q[2]),axes.map((q,i)=>(i===3?p.h:0)-q[1]),[0,0,0,1]].map(row=>row.map(round));
 }
 function cell(v){
  if(v==null)return '';
  if(typeof v==='number')return String(round(v)).replace('.',',');
  const label=String(v).replace(/[\x00-\x1f\x7f]/g,' ');
  return '"'+(/^\s*[=+@-]/.test(label)?"'":'')+label.replaceAll('"','""')+'"';
 }
 function files(p,r){
  const items=plan(p,r),{w,h,d,t}=p;
  const rows=[['Nr.','Bauteil','Platte','Form','X lokal (mm)','Y lokal (mm)','X CAD (mm)','Y CAD (mm)','Z CAD (mm)','Außen B (mm)','Außen H (mm)','Ausschnitt B (mm)','Ausschnitt H (mm)','Einbautiefe ab Oberfläche (mm)','Flanschdicke (mm)','Magnet Ø (mm)','Magnettiefe (mm)','Rohr innen Ø (mm)','Profil']];
  if(p.form)rows[0].push('Achse X','Achse Y','Achse Z');
  const holes=[],solids=[],aux=[];
  for(const [i,a] of items.entries()){
   const {W,H,D,A,B,circle,flange,magnet,md,bore,port}=a;
   const m=matrix(p,a),tr='  multmatrix('+JSON.stringify(m)+') ';
   rows.push([i+1,a.label,a.side,a.channel?.shapeLabel||(circle?'Kreis':'Rechteck'),a.x,a.y,...m.slice(0,3).map(row=>row[3]),A||null,B||null,W||null,H||null,D||null,flange||null,magnet||null,a.magnetDepth||null,bore||null,a.profile]);
   if(p.form){
    if(a.compression){rows.at(-1)[11]=null;rows.at(-1)[12]=null;}
    rows.at(-1).push(...m.slice(0,3).map(row=>row[2]));
    continue;
   }
   if(a.channel){
    const section=(points,z,height)=>{
     const local=points.map(([x,y])=>[round(x-a.x),round(y-a.y)]);
     return 'translate([0,0,'+round(z)+']) linear_extrude(height='+round(height)+',convexity=4) polygon(points='+JSON.stringify(local)+');';
    };
    const outline=Ports.outline(a.entry);
    holes.push(tr+section(outline,-.2,t+.4));
    if(D>0){
     const outer=section(outline,0,D),inner=section(a.entry.innerPoints,-.1,D+.2);
     if(p.wall>0)solids.push(tr+'color("'+blue+'") difference(){ '+outer+' '+inner+' }');
     else aux.push(tr+'color("'+blue+'",0.30) '+outer);
    }
    continue;
   }
   const block=(width,height,z,length)=>circle?
    'translate([0,0,'+round(z)+']) cylinder(d='+round(width)+', h='+round(length)+');':
    'translate(['+[-width/2,-height/2,z].map(round)+']) cube(['+[width,height,length].map(round)+']);';
   const mark=(width,height,z,c)=>aux.push(tr+'color("'+c+'",0.30) '+block(width,height,z,.1));
   if(A&&B&&!flange&&!port)mark(A,B,-.1,a.color);
   if(magnet&&!md)mark(magnet,magnet,D,orange);
   if(!(W&&H))continue;
   holes.push(tr+block(W,H,-.2,t+.4));
   if(!(D>0))continue;
   const body=[];
   if(flange)body.push('color("'+green+'") '+block(A,B,-flange,flange));
   if(md){
    aux.push(tr+'color("'+green+'",0.10) '+block(W,H,0,D));
    body.push('color("'+green+'",0.65) cylinder(d1='+round(W)+',d2='+round(magnet)+',h='+round(D-md)+');');
    body.push('color("'+orange+'") '+block(magnet,magnet,D-md,md));
   }else if(port&&bore>0&&bore<W){
    body.push('color("'+blue+'") difference(){ '+block(W,H,0,D)+' '+block(bore,bore,-.1,D+.2)+' }');
   }else if(port&&bore===W){
    // No material was specified for the tube. Show a preview volume only.
    aux.push(tr+'color("'+blue+'",0.3) '+block(W,H,0,D));
   }else body.push('color("'+a.color+'",0.63) '+block(W,H,0,D));
   if(body.length)solids.push(tr+'{ // Nr. '+(i+1)+' · '+a.profile+'\n    '+body.join('\n    ')+'\n  }');
  }
  // Special shapes carry their own cabinet SCAD file. Never substitute
  // a generic box. The CSV and SVG use the assembled coordinate frame.
  const positions='\uFEFF'+rows.map(row=>row.map(cell).join(';')).join('\r\n')+'\r\n';
  if(p.form)return {'Einbaumasse.csv':positions};
  const lines=[
   '// CM LautsprecherCAD · Einbauten einer Box, Millimeter',
   '// Koordinaten wie Gehaeuse.scad. Ursprung links vorne unten, X rechts, Y hinten, Z oben.',
   '// Einbautiefe ab Außenfläche. Ein bekannter Flansch steht nach außen vor.',
   '// Einbauhüllen, keine Fertigungsmodelle der Bauteile. Korbübergänge sind lineare Näherungen.',
   '// Beim Magnetprofil zeigt die Vorschau zusätzlich den zylindrischen Einbauraum.',
   '// STL-Ansichten bleiben lokal. Unbekannte Flanschdicken und reine Magnetkonturen',
   '// erscheinen nur in der Vorschau als 0,1 mm starke Markierungen.',
   '$fn = 96;',
   'zeige_korpus = true;',
   'zeige_hilfen = true;',
   'module einbauten() {',...solids,'}',
   'module hilfskonturen() {',...aux,'}',
   'module korpus() {','  difference() {',
   '    cube(['+[w,d,h].map(round)+']);',
   '    translate(['+[t,t,t].map(round)+']) cube(['+[w-2*t,d-2*t,h-2*t].map(round)+']);',
   ...holes.map(q=>'  '+q),'  }',
   ...(r.partitions||[]).map(q=>'  translate(['+[t,t,h-q.y-t].map(round)+']) cube(['+[w-2*t,d-2*t,t].map(round)+']);'),
   '}','einbauten();','if ($preview && zeige_korpus) %color("#c4d2df",0.18) korpus();',
   'if ($preview && zeige_hilfen) %hilfskonturen();',''
  ];
  return {'Einbauten.scad':lines.join('\n'),'Einbaumasse.csv':positions};
 }
 return {render,files};
})();
