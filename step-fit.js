'use strict';
// Measured profiles on the oriented STEP mesh. Millimetres, flange at z=0,
// +z into the box. No catalogue values, drill allowances or cutter compensation.
globalThis.StepFit=(()=>{
 const mm=x=>Math.abs(x)<.0005?0:+x.toFixed(3);
 const sq=x=>x*x;
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const sumArea=p=>p.reduce((s,[x,y],i)=>{const a=p[(i+1)%p.length];return s+x*a[1]-y*a[0];},0)/2;
 const norm=(x,y)=>Math.sqrt(x*x+y*y);
 const shift=(points,cx,cy)=>hull(points.map(([x,y])=>[mm(x-cx),mm(y-cy)]));
 function bounds(points){
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const [x,y] of points){
   x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);
  }
  return {x:(x0+x1)/2,y:(y0+y1)/2,w:x1-x0,h:y1-y0};
 }
 // Monotone chain. Convex envelopes deliberately bridge cut-outs between
 // basket ribs. A thin protruding terminal must survive the projection.
 function hull(list){
  if(list.length<3)return [];
  list.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const out=[];
  function append(pt,base){
   while(out.length>base&&cross(out[out.length-2],out[out.length-1],pt)<=1e-8)out.pop();
   out.push(pt);
  }
  for(const a of list)append(a,1);
  const bottom=out.length;
  for(let i=list.length-2;i>=0;i--)append(list[i],bottom);
  out.pop();return out;
 }
 // Bound large contours by a circumscribed polygon (never decimate inwards).
 function limited(points){
  if(points.length<=256)return points;
  const n=192,step=2*Math.PI/n;
  let a=0;
  const lines=Array.from({length:n},(_,i)=>{
   const x=Math.cos(step*i),y=Math.sin(step*i),dot=j=>x*points[j][0]+y*points[j][1];
   if(!i){for(let j=1;j<points.length;j++)if(dot(j)>dot(a))a=j;}
   while(dot((a+1)%points.length)>dot(a))a=(a+1)%points.length;
   return [x,y,dot(a)];
  });
  return hull(lines.map(([x,y,d],i)=>{
   const [u,v,e]=lines[(i+1)%n],det=x*v-y*u;
   return [(v*d-y*e)/det,(x*e-u*d)/det];
  }));
 }
 // Triangle projection clipped by the two actual faces of the wooden panel.
 // Include intersections of long edges even when neither endpoint is in it.
 function project(p,t,z0=.075){
  const front=new Map(),wall=new Map(),rear=new Map();
  let seatArea=0;
  function put(map,x,y){
   const key=Math.round(x*1000)*10000001+Math.round(y*1000);
   if(!map.has(key))map.set(key,[x,y]);
  }
  function edge(a,b,z){
   const f=(z-p[a+2])/(p[b+2]-p[a+2]);
   const x=p[a]+f*(p[b]-p[a]),y=p[a+1]+f*(p[b+1]-p[a+1]);
   put(wall,x,y);if(z===z0)put(rear,x,y);
  }
  for(let i=0;i<p.length;i+=9){
   if(Math.max(Math.abs(p[i+2]),Math.abs(p[i+5]),Math.abs(p[i+8]))<.08)
    seatArea+=Math.abs((p[i+3]-p[i])*(p[i+7]-p[i+1])-(p[i+4]-p[i+1])*(p[i+6]-p[i]))*.5;
   for(let j=i;j<i+9;j+=3){
    const k=j===i+6?i:j+3,z=p[j+2],z2=p[k+2];
    if(z<=z0)put(front,p[j],p[j+1]);
    else{
     put(rear,p[j],p[j+1]);
     if(z<=t)put(wall,p[j],p[j+1]);
    }
    if((z<=z0)!==(z2<=z0))edge(j,k,z0);
    if((z<=t)!==(z2<=t))edge(j,k,t);
   }
  }
  return [...[front,wall,rear].map(s=>hull([...s.values()])),seatArea];
 }
 // Fit a circle to a measured ring. The gap and residual checks exclude
 // regular low-sided polygons, partial arcs, open seams and slotted holes.
 function fit(points,small=false){
  if(points.length<10)return null;
  let a=0,b=0,c=0,u=0,v=0,mx=0,my=0;
  const n=points.length;
  for(const [x,y] of points){mx+=x/n;my+=y/n;}
  for(const [x,y] of points){
   const i=x-mx,j=y-my,h=i*i+j*j;
   a+=i*i;b+=i*j;c+=j*j;u+=i*h;v+=j*h;
  }
  const det=2*(a*c-b*b);
  if(det<1e-9)return null;
  const x=mx+(u*c-v*b)/det,y=my+(v*a-u*b)/det;
  let lo=Infinity,hi=0,s=0;
  const angles=[];
  for(const [px,py] of points){
   const r=norm(px-x,py-y);
   lo=Math.min(lo,r);hi=Math.max(hi,r);s+=r;angles.push(Math.atan2(py-y,px-x));
  }
  if(hi-lo>(small?Math.max(.018,hi*.015):Math.max(.02,hi*.002)))return null;
  angles.sort((a,b)=>a-b);
  angles.push(angles[0]+2*Math.PI);
  for(let i=1;i<angles.length;i++)if(angles[i]-angles[i-1]>.61)return null;
  return {x,y,r:s/n,hi};
 }
 function clearance(points,x,y){
  let min=Infinity;
  const q=[x,y];
  for(let i=0;i<points.length;i++){
   const a=points[i],b=points[(i+1)%points.length];
   const n=norm(a[0]-b[0],a[1]-b[1]);if(n<1e-6)continue;
   min=Math.min(min,cross(a,b,q)/n);
  }
  return min;
 }
 function profile(points){
  const {w,h,x,y}=bounds(points),r=Math.max(...points.map(([a,b])=>norm(a,b))),min=clearance(points,0,0);
  if(points.length>=12&&min>=.953*r){
   const d=mm(2*r);return {shape:'circle',d,w:d,h:d};
  }
  if(Math.abs(x)<.01&&Math.abs(y)<.01&&sumArea(points)>.99998*w*h)
   return {shape:'rect',w:mm(w),h:mm(h)};
  return {shape:'poly',w:mm(w),h:mm(h),points};
 }
 // Intersect a soup of STEP triangles with a plane just inside the flange.
 // Only closed cycles with exactly two neighbours per vertex are considered.
 function section(p,z){
  const edges=new Map(),vertices=new Map();
  function hit(j,k){
   const t=(z-p[j+2])/(p[k+2]-p[j+2]),x=p[j]+t*(p[k]-p[j]),y=p[j+1]+t*(p[k+1]-p[j+1]);
   const v=Math.round(1e4*x)+','+Math.round(1e4*y);
   if(!vertices.has(v))vertices.set(v,[x,y]);return v;
  }
  for(let i=0;i<p.length;i+=9){
   const c0=p[i+2]>z,c1=p[i+5]>z,c2=p[i+8]>z;
   if(c0===c1&&c1===c2) continue;
   const a=c0!==c1?hit(i,i+3):hit(i+6,i);
   const b=c1!==c2?hit(i+3,i+6):hit(i+6,i);
   if(a===b)continue;
   if(!edges.has(a))edges.set(a,new Set());edges.get(a).add(b);
   if(!edges.has(b))edges.set(b,new Set());edges.get(b).add(a);
  }
  const done=new Set(),loops=[];
  for(const start of edges.keys())if(!done.has(start)){
   const loop=[];let a=start,last;
   while(!done.has(a)){
    done.add(a);loop.push(vertices.get(a));const s=edges.get(a);if(s?.size!==2)break;
    const [u,v]=s;const next=last===u?v:u;last=a;a=next;
   }
   if(a===start&&loop.length>=10)loops.push(loop);
  }
  return loops;
 }
 // Probe the full screw channel. A triangle across the axis means a blind
 // hole, screw head or cover. The nearest cylindrical ring determines the
 // shaft diameter, not the larger countersink or the aperture in a gasket.
 function shaft(p,x,y,guess){
  let min=1e6,span=0,near=Infinity;
  const rr=guess+.08,vertices=new Map();
  for(let i=0;i<p.length;i+=9){
   const a=p[i]-x,b=p[i+1]-y,c=p[i+3]-x,d=p[i+4]-y,e=p[i+6]-x,f=p[i+7]-y;
   if(Math.min(a,c,e)>rr||Math.max(a,c,e)<-rr||Math.min(b,d,f)>rr||Math.max(b,d,f)<-rr)continue;
   const g=a*d-b*c,h=c*f-d*e,j=e*b-f*a;
   if(Math.abs(g+h+j)>1e-9&&(Math.min(g,h,j)>=-1e-8||Math.max(g,h,j)<=1e-8))return 0;
   for(let k=i;k<i+9;k+=3){
    const t=k===i+6?i:k+3,px=p[k]-x,py=p[k+1]-y,qx=p[t]-x,qy=p[t+1]-y;
    const r=norm(px,py);
    if(r<=rr){
     const key=Math.floor((Math.atan2(py,px)+Math.PI)*6);
     min=Math.min(min,r);vertices.set(key,Math.min(vertices.get(key)??Infinity,r));
    }
    const l=sq(px-qx)+sq(py-qy);
    if(l<1e-8)continue;
    const s=Math.max(0,Math.min(1,(px*(px-qx)+py*(py-qy))/l));
    near=Math.min(near,norm(px+s*(qx-px),py+s*(qy-py)));
   }
  }
  if(min<.35||min>10||near<min*.95)return 0;
  for(const v of vertices.values())if(v-min<.035)span++;
  return span>=10?min*2:0;
 }
 function drills(m,outline,cut,cx,cy,warnings,first){
  const candidates=[],levels=[.0653,.1317,.4319,1.7387,2.3513,3.7193].filter(h=>h<m.offset);
  const maxD=Math.min(20,.44*Math.min(m.size[0],m.size[1]));
  for(const value of levels){
   for(const points of value===levels[0]?first:section(m.pts,-value)){
    const b=bounds(points);if(b.w<.7||b.w>maxD||Math.abs(b.w-b.h)>.08*b.w)continue;
    const q=fit(points,true);if(!q)continue;
    const x=q.x-cx,y=q.y-cy;
    if(clearance(outline,x,y)<.36||clearance(cut,x,y)>-.34)continue;
    let c=candidates.find(v=>norm(v.x-x,v.y-y)<.05);
    if(!c){c={x,y,r:q.hi,values:new Set()};candidates.push(c);}
    if(candidates.length>64){warnings.push('Zu viele mögliche Bohrungen. Lochbild separat prüfen.');return [];}
    c.values.add(value);c.r=Math.min(c.r,q.hi);
   }
  }
  const holes=[];
  for(const c of candidates){
   if(c.values.size<2)continue;
   const {x,y,r}=c;
   const d=shaft(m.pts,x+cx,y+cy,r);
   if(!d||clearance(outline,x,y)<d/2-.05||clearance(cut,x,y)>-d/2+.05)continue;
   holes.push({x:mm(x),y:mm(y),d:mm(d)});
  }
  if(!holes.length)warnings.push('Keine eindeutig durchgehenden Befestigungsbohrungen erkannt. Befestigung am Original prüfen.');
  else if(holes.length<candidates.filter(c=>c.values.size>=2).length)
   warnings.push('Weitere runde Vertiefungen sind keine eindeutigen Durchgangsbohrungen. Lochbild prüfen.');
  return holes.sort((a,b)=>a.y-b.y||a.x-b.x);
 }
 function analyze(m,{thickness=18}={}){
  if(!(m?.pts instanceof Float32Array)||!m.pts.length||m.pts.length%9||!Number.isFinite(thickness)||thickness<.1||thickness>1000)
   throw Error('3D-Modell und Plattenstärke prüfen.');
  if(!(m.offset>.08&&m.offset<m.size[2]-.1))throw Error('Auflagefläche liegt nicht im Modell. Vorderseite und Überstand prüfen.');
  let [front,wall,rear,seatArea]=project(m.pts,thickness);
  const warnings=[];
  // An anti-slip bead can extend a few tenths below the seating plane.
  // Keep the nominal plane and depth. Only accept that interpretation
  // when there is a separate shoulder AND confirmed fixing holes.
  const lip=thickness>1&&sumArea(wall)>.98*sumArea(front);
  if(lip)[front,wall,rear]=project(m.pts,thickness,.41);
  if([front,wall,rear].some(q=>q.length<3||sumArea(q)<.1))throw Error('Flansch oder Einbaukörper nicht eindeutig. Überstand und Achse prüfen.');
  const ring=fit(front),b=bounds(front),first=section(m.pts,-.0653);
  // A release lever sticking out on one side must not shift the drill pattern.
  const seat=!ring&&first.map(bounds).find(q=>q.w>b.w*.96&&q.h>b.h*.96);
  const {x:cx,y:cy}=ring||seat||b;
  const outline=shift(limited(front),cx,cy),opening=shift(limited(wall),cx,cy),body=shift(limited(rear),cx,cy);
  const cut=profile(opening),outerW=mm(ring?2*ring.hi:b.w+2*Math.abs(cx-b.x)),outerH=mm(ring?2*ring.hi:b.h+2*Math.abs(cy-b.y));
  if(sumArea(opening)>.98*sumArea(outline))throw Error('Kein eindeutiger Flansch. Montageebene und Vorderseite prüfen.');
  if(seatArea<.01*sumArea(outline))
   warnings.push('Keine breite Auflagefläche auf Höhe der Platte. Überstand und Vorderseite prüfen.');
  if(opening.some(([x,y])=>clearance(outline,x,y)<-.05))
   warnings.push('Teile des Durchbruchs liegen außerhalb des Flansches. Abdeckung und Montage prüfen.');
  if(cut.shape==='poly')warnings.push('Durchbruch als konvexe Hüllkontur. Aussparungen, Fräserradius und Spiel prüfen.');
  const holes=drills(m,outline,opening,cx,cy,warnings,first);
  if(cut.shape==='circle'&&holes.some(q=>norm(q.x,q.y)<(cut.d+q.d)/2)){
   Object.assign(cut,{shape:'poly',points:opening,w:mm(bounds(opening).w),h:mm(bounds(opening).h)});
   delete cut.d;
   warnings.push('Durchbruch wegen knapper Lochabstände als konvexe Hüllkontur. Randabstände prüfen.');
  }
  if(lip){
   if(!holes.length)throw Error('Kein eindeutiger Flansch. Montageebene und Vorderseite prüfen.');
   warnings.push('Flansch steht bis zu 0,41 mm über die Auflagefläche. Sitz und Dichtung vor dem Fräsen prüfen.');
  }
  if(body.some(([x,y])=>cut.shape==='circle'?norm(x,y)>cut.d/2+.05:clearance(opening,x,y)<-.05))
   warnings.push('Der Körper hinter der Platte ist breiter als der Ausschnitt. Einführen und Montagefolge prüfen.');
  return {outerW,outerH,depth:mm(m.size[2]-m.offset),thickness,axis:m.axis,offset:mm(m.offset),center:[mm(cx),mm(cy)],outline,body,cut,holes,warnings};
 }
 // Look for a broad, rear-facing planar shoulder near the front. Triangle
 // winding supplies the sign, independent of how the STEP axes were named.
 // Catalogue dimensions only break ties, never replace measured geometry.
 function suggest(src,d={}){
  if(!(src instanceof Float32Array)||!src.length||src.length%9||src.length>3150000)return null;
  const result=[];
  for(let j=0;j<3;j++){
   const u=(j+1)%3,v=(j+2)%3,planes=new Map();
   let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
   for(let i=0;i<src.length;i+=9){
    const z=src[i+j],a=src[i+j+3],b=src[i+j+6];
    const x=src[i+u],y=src[i+v],r=src[i+u+3],s=src[i+v+3],t=src[i+u+6],w=src[i+v+6];
    z0=Math.min(z0,z,a,b);z1=Math.max(z1,z,a,b);
    x0=Math.min(x0,x,r,t);x1=Math.max(x1,x,r,t);
    y0=Math.min(y0,y,s,w);y1=Math.max(y1,y,s,w);
    if(Math.max(Math.abs(a-z),Math.abs(b-z))>.001)continue;
    const k=Math.round(z*500);
    let q=planes.get(k);
    if(!q){
     q={z,area:0,x0:x,x1:x,y0:y,y1:y};planes.set(k,q);
    }
    q.area+=((r-x)*(w-y)-(s-y)*(t-x))*.5;
    q.x0=Math.min(q.x0,x,r,t);q.x1=Math.max(q.x1,x,r,t);
    q.y0=Math.min(q.y0,y,s,w);q.y1=Math.max(q.y1,y,s,w);
   }
   const h=y1-y0,w=x1-x0,depth=z1-z0;
   if(!(h>.1&&w>.1&&depth>.1))return null;
   for(const q of planes.values()){
    const offset=q.area<0?z1-q.z:q.z-z0,axis=q.area<0?j:j+3;
    if(offset<.1||offset>1000||offset>depth*.55)continue;
    const area=Math.abs(q.area)/(w*h),a=(q.x1-q.x0)/w,b=(q.y1-q.y0)/h;
    if(area<.012||Math.min(a,b)<.83)continue;
    let score=a*b+.25*Math.sqrt(area)+.09*offset/depth;
    if(d?.depth>0)score-=.08*Math.min(1,Math.abs((depth-offset)/d.depth-1));
    if(d?.outer>0)score-=.08*Math.min(1,Math.abs(Math.max(w,h)/d.outer-1));
    result.push({score,axis,offset:mm(offset)});
   }
  }
  result.sort((a,b)=>b.score-a.score);
  const best=result[0];
  if(!best||result.some(q=>q.axis!==best.axis&&q.score>best.score-.04))return null;
  const {axis,offset}=best;
  return {axis,offset};
 }
 return {analyze,suggest};
})();
