'use strict';
// Same axes as Cad3, in millimetres: X right, Y down, Z back.
// The boards are extruded quadrilaterals, the horn braces triangular prisms.
// All cut centres and interior axes are in 3D.
globalThis.PaCad=(()=>{
 const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],neg=v=>v.map(q=>-q);
 const green='#149d93',blue='#337dc7',purple='#9966c7';
 // Indices correspond to the cutting schedule and Accessories.faces().
 const bpFaces=['front','back','pair','lids'],hornFaces=[null,'back',null,null,'pair','lids'];
 const regular={bp4:bpFaces,bp6:bpFaces,tl:['front','back',null,'pair','lids'],
  horn:hornFaces,hornexp:hornFaces,horncone:hornFaces,horn2:hornFaces,
  open:['front'],dipole:['front','pair','lids'],wdipole:[null,'pair','lids','closures','back']};
 const facesFor=id=>Object.hasOwn(regular,id)?regular[id]:globalThis.PAMount?.list(id);
 const supported=p=>!!facesFor(p.form?.id);
 const hasRoute=p=>p.form?.id==='fold18'||p.form?.id==='tl'||facesFor(p.form?.id)===hornFaces;
 function scene(p,r){
  const boards=[],items=[],route=[],result={boards,items,route};
  const {w,h,d,t,bass,tweet,form}=p,id=form?.id,faces=facesFor(id);
  if(!faces||!r.panels?.length||(id!=='open'&&Math.min(w,h,d)<=2*t))return result;
  const prism=(name,a,b,shell=false)=>boards.push({name,points:a.concat(b),shell});
  const xy=(name,xz,y0,y1,shell=false)=>{
   const at=y=>xz.map(([x,z])=>[x,y,z]);prism(name,at(y0),at(y1),shell);
  };
  const rect=(name,x0,x1,y0,y1,z0,z1,shell=true)=>
   xy(name,[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],y0,y1,shell);
  const section=({name,x0,x1,points})=>{
   const at=x=>points.map(([z,height])=>[x,h-height,z]);prism(name,at(x0),at(x1));
  };
  const driver=(center,side,x,y,u=X,v=Y,n=Z,back=false)=>{
   const c=globalThis.CadIndex?.get?.(bass)||{};
   const W=bass.cut||0,A=bass.outer||0,D=bass.depth||0;
   const magnet=c.magnet>0&&c.magnet<=W?c.magnet:0;
   const md=magnet&&c.magnetDepth>0&&c.magnetDepth<D?c.magnetDepth:0;
   const shell=back&&r.foldObstacles?.find(o=>o.name==='Chassis');
   const item={driver:bass,label:bass.brand+' '+bass.model,center,side,x,y,u,v,n,W,H:W,A,B:A,D,circle:true,
    color:green,magnet,md,magnetDepth:md,flange:back?0:bass.mount?.offset??c.flange??0,back,
    profile:back?'Rückseitiger Einbau · Hüllkörper':md?'Magnetprofil, Korbübergang angenähert':'Einbauhülle'};
   // The RCF's profile is also used in the horn's actual clearance check.
   // Revolve the positive half of the section about its mounting normal.
   if(shell&&shell.points.length>4){
    item.sections=shell.points.slice(1,shell.points.length/2+1).map(([z,H])=>{
     const dz=z-center[2],dy=h-H-center[1];
     const mm=x=>Math.round(x*1e3)/1e3;
     return [mm(-2*(dz*v[2]+dy*v[1])),mm(dz*n[2]+dy*n[1])];
    });
    item.profile='Rückseitiger Einbau · Korbprofil';
   }
   items.push(item);
  };
  const port=(a,x0=0,y0=0)=>items.push({label:a.label,side:'Front',x:a.x,y:a.y,
   center:[x0+a.x,y0+a.y,0],u:X,v:Y,n:Z,circle:true,color:blue,port:true,bore:a.d,
   W:a.outer,H:a.outer,A:a.outer,B:a.outer,D:a.L,profile:'Reflexrohr'});
  if(r.fold||r.floor||id==='tl'||faces===hornFaces){
   rect('Seite links',0,t,0,h,0,d);rect('Seite rechts',w-t,w,0,h,0,d);
   rect('Deckel',t,w-t,0,t,0,d);rect('Boden',t,w-t,h-t,h,0,d);
   rect('Rückwand',t,w-t,t+(id==='tl'?form.slot:0),h-t,d-t,d);
   if(id==='tl'){
    const {front,gap,slot}=form,{x,y}=r.panels[0].holes[0];
    rect('Front',t,w-t,t,h-t,0,t);
    rect('Leitbrett',t,w-t,t,h-t-gap,t+front,2*t+front,false);
    driver([t+x,t+y,0],'Front',x,y);
    const a=t+front/2,b=(d+t+front)/2,bend=h-t-gap/2,mouth=t+slot/2;
    for(const [z,y] of [[a,t],[a,bend],[b,bend],[b,mouth],[d,mouth]])route.push([w/2,y,z]);
   }else if(faces===hornFaces){
    const {length:L,cheek,polygons}=r;
    rect('Treiberplatte',t,w-t,t,h-t,L,L+t,false);
    const {x,y}=r.panels[0].holes[0];
    driver([t+x,t+y,L+t],'Treiberplatte · Rückseite',x,y,X,Y,Z,true);
    route.push([w/2,h/2,L],[w/2,h/2,0]);
    // Use the very same mitre intersections as the SCAD assembly. The
    // straight horn's combined six-point cheek includes its bracing wedge.
    for(const sign of [-1,1]){
     const side=sign<0?' links':' rechts';
     const wall=(name,pts)=>xy(name+side,pts,t,h-t);
     if(cheek){
      const pts=cheek.map(([x,z])=>[sign<0?x:w-x,z]);
      wall('Hornwange',pts.slice(0,4));
      wall('Keilleiste',[pts[0],pts[4],pts[5]]);
     }else{
      polygons.forEach((poly,i)=>wall(poly.length===3?'Keilleiste':'Wange W'+(i+1),
       poly.map(([s,radius])=>[w/2+sign*radius,L-s])));
     }
    }
   }else if(r.fold){
    for(const o of r.foldObstacles)if(o.name!=='Chassis')section(o);
    const {driver:[z,H],axis:[a,b]}=r.fold;
    const hole=r.panels.find(q=>q.name.startsWith('V4')).holes[0];
    driver([w/2,h-H,z],'V4 · Kammerseite',hole.x,hole.y,X,[0,b,-a],[0,-a,-b],true);
    for(const {center:[z,H]} of r.foldStations)route.push([w/2,h-H,z]);
   }else{
    const f=r.floor,theta=f.angle*Math.PI/180,c=Math.cos(theta),s=Math.sin(theta);
    for(const o of f.obstacles)if(['Schallwand','Kanalbrett','Kanalsteg','Frontstrebe'].includes(o.name))section(o);
    for(const x of f.axes)driver([t+x,h-f.baseZ,f.baseY],'Schallwand',x,f.cy,X,[0,c,-s],[0,s,c]);
   }
  }else if(r.paLayout||faces===bpFaces){
   rect('Front',0,w,0,h,0,t);rect('Rückwand',0,w,0,h,d-t,d);
   rect('Seite links',0,t,0,h,t,d-t);rect('Seite rechts',w-t,w,0,h,t,d-t);
   rect('Deckel',t,w-t,0,t,t,d-t);rect('Boden',t,w-t,h-t,h,t,d-t);
   if(r.paLayout){
    for(const {x,plane,sign} of r.paLayout.walls){
     const label='Treiberwand '+(sign>0?'rechts':'links');
     rect(label,x,x+t,t,h-t,t,d-t,false);
     driver([plane,h/2,d/2],label,d/2-t,h/2-t,sign>0?neg(Z):Z,Y,[sign,0,0]);
    }
    for(const a of r.ports)port(a);
   }else{
    rect('Trennboden',t,w-t,r.split,r.split+t,t,d-t,false);
    driver([w/2,r.split,d/2],'Trennboden',w/2-t,d/2-t,X,neg(Z),Y);
    for(const [i,{x,label}] of r.panels[0].holes.entries())port({...(i?r.rear:r.front),x,label});
   }
  }else if(id==='open'||id==='dipole'||id==='wdipole'){
   const {x,y}=r.panels[0].holes[0];
   if(id!=='open'){
    rect('Deckel',0,w,0,t,0,d);rect('Boden',0,w,h-t,h,0,d);
    rect('Seite links',0,t,t,h-t,0,d);rect('Seite rechts',w-t,w,t,h-t,0,d);
   }
   if(id==='wdipole'){
    const mid=(w-form.gap)/2;
    rect('Hinterer Verschluss',mid,w-mid,t,h-t,d-t,d);
    for(const sign of [-1,1]){
     const left=sign<0,plane=left?mid:w-mid,side=left?' links':' rechts';
     const label='Innere Schallwand'+side;
     rect('Vorderer Verschluss'+side,left?t:plane+t,left?plane-t:w-t,t,h-t,0,t);
     rect(label,left?plane-t:plane,left?plane:plane+t,t,h-t,0,d,false);
     driver([plane,t+y,x],label,x,y,left?Z:neg(Z),Y,[sign,0,0]);
    }
   }else{
    const inset=id==='open'?0:t,z=form.front||0;
    rect('Schallwand',inset,w-inset,inset,h-inset,z,z+t,id==='open');
    driver([inset+x,inset+y,z],'Schallwand',x,y);
   }
  }else if(r.top){
   const {k,slope,shift,rear,backBlank}=r.top;
   const cap=r.panels[4].outline;
   xy('Deckel',cap,0,t,true);xy('Boden',cap,h-t,h,true);
   const left=[[0,0],[k,0],[k+slope*d,d],[slope*d,d]];
   xy('Seite links',left,t,h-t,true);
   xy('Seite rechts',left.map(([x,z])=>[w-x,z]),t,h-t,true);
   xy('Rückwand',[[(w-rear)/2,d],[(w+rear)/2,d],[(w+backBlank)/2,d-t],[(w-backBlank)/2,d-t]],t,h-t,true);
   xy('Schallwand',[[k,0],[w-k,0],[w-k-shift,t],[k+shift,t]],t,h-t);
   const [horn,lf]=r.panels[0].holes;
   driver([k+lf.x,t+lf.y,0],'Schallwand',lf.x,lf.y);
   for(const a of r.ports)port(a,k,t);
   const center=[k+horn.x,t+horn.y,0];
   items.push({center,x:horn.x,y:horn.y,u:X,v:Y,n:Z,label:'Beyma TD-194',side:'Schallwand',
    color:green,circle:false,horn:true,W:177,H:177,A:202,B:202,D:145,profile:'Horn · vereinfachter Verlauf zum 1-Zoll-Hals'});
   if(tweet)items.push({center:[center[0],center[1],145],x:horn.x,y:horn.y,u:X,v:Y,n:Z,label:tweet.brand+' '+tweet.model,
    side:'TD-194',color:green,circle:true,driver:tweet,W:tweet.outer,H:tweet.outer,A:tweet.outer,B:tweet.outer,D:tweet.depth,
    profile:'Kompressionstreiber am Hornhals',compression:true});
  }
  if(!boards.length)return result;
  // Respect the local axes of the actual cutting blanks (see PAMount.space).
  const top=r.top;
  for(const a of p.accessories||[]){
   const i=+a.face.slice(1),f=faces[i],q=r.panels[i];
   if(!q||!f)continue;
   const {x,y}=a;
   const fit=(center,u,v,n,side=q.name)=>items.push({label:a.label,fitting:a,x,y,center,side,u,v,n,
    color:purple,circle:a.shape==='circle',W:a.w,H:a.h,A:a.outerW,B:a.outerH,D:a.depth,profile:'Zubehör-Hüllkörper'});
   if(f==='front')fit([(w-q.w)/2+x,(h-q.h)/2+y,id==='dipole'?form.front:0],X,Y,Z);
   if(f==='back')fit([(w+q.w)/2-x,(id==='tl'?t+form.slot:(h-q.h)/2)+y,d],neg(X),Y,neg(Z));
   if(f==='closures'){
    fit([t+x,t+y,0],X,Y,Z,q.name+' links');
    fit([w-t-x,t+y,0],neg(X),Y,Z,q.name+' rechts');
   }
   if(f==='pair'){
    const cy=(h-q.h)/2+y,cz=(d-q.w)/2+x;
    fit([0,cy,cz],Z,Y,X,'Seite links');fit([w,cy,cz],Z,Y,neg(X),'Seite rechts');
   }
   if(f==='left'||f==='right'){
    const left=f==='left',sign=left?1:-1,z=left?q.w-x:x;
    const c=top?1/top.sec:1,s=top?top.slope/top.sec:0;
    fit([left?z*s:w-z*s,y+(top?t:0),z*c],[-s,0,-sign*c],Y,[sign*c,0,-s]);
   }
   const cx=x+(w-q.w)/2,cz=y+(d-q.h)/2;
   if(f==='top'||f==='lids')fit([cx,0,cz],X,Z,Y,'Deckel');
   if(f==='bottom'||f==='lids')fit([cx,h,cz],X,Z,neg(Y),'Boden');
  }
  return result;
 }
 return {supported,scene,hasRoute};
})();
