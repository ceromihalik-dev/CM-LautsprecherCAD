'use strict';
// Millimetres in the plate coordinate frame (origin upper left, Y down).
globalThis.Machining=(()=>{
 const mm=x=>Math.round(x*1000)/1000;
 const num=(v,min=.001,max=10000)=>{
  if(!Number.isFinite(v)||v<min||v>max)throw Error('Ungültiges STEP-Maß. Maße und Einheit prüfen.');
  return v;
 };
 const signed=v=>num(v,-10000);
 const cross=([x,y],[u,v],[a,b])=>(u-x)*(b-y)-(v-y)*(a-x);
 function poly(a){
  if(!Array.isArray(a)||a.length<3||a.length>320)throw Error('Ungültige STEP-Kontur.');
  const pts=a.map(v=>[signed(v?.[0]),signed(v?.[1])]);
  let area=0;
  for(let i=0;i<pts.length;i++){
   const p=pts[i],q=pts[(i+1)%pts.length];
   if(q[0]===p[0]&&q[1]===p[1])throw Error('Doppelter STEP-Konturpunkt.');
   area+=p[0]*q[1]-p[1]*q[0];
  }
  if(Math.abs(area)<.001)throw Error('Leere STEP-Kontur.');
  return pts;
 }
 function read(m){
  if(!m||!['circle','poly','rect'].includes(m.cut?.shape)||!Number.isInteger(m.axis)||!Array.isArray(m.holes)||m.holes.length>64)throw Error('Ungültiges STEP-Bohrbild.');
  const {shape}=m.cut,cut={shape,w:num(m.cut.w),h:num(m.cut.h)};
  if(shape==='poly')cut.points=poly(m.cut.points);
  if(shape==='circle'){
   cut.d=num(m.cut.d??cut.w);
   if(cut.d!==cut.w||cut.w!==cut.h)throw Error('Kreisdurchmesser des STEP-Modells prüfen.');
  }
  const v={outerW:num(m.outerW),outerH:num(m.outerH),depth:num(m.depth),thickness:num(m.thickness),axis:num(m.axis,0,5),offset:num(m.offset,0),center:[signed(m.center?.[0]??0),signed(m.center?.[1]??0)],outline:poly(m.outline),body:poly(m.body),cut,holes:m.holes.map(b=>({x:signed(b.x),y:signed(b.y),d:num(b.d,.01,150)}))};
  if(typeof m.meshKey==='string'&&/^(rect|circle)(\/[0-9.]+){5}$/.test(m.meshKey))v.meshKey=m.meshKey;
  if(typeof m.name==='string')v.name=m.name.slice(0,160);
  if(typeof m.meshId==='string'&&/^[a-f0-9]{8,64}$/i.test(m.meshId))v.meshId=m.meshId;
  return v;
 }
 const shift=(points,x,y)=>points.map(([a,b])=>[mm(a+x),mm(b+y)]);
 const box=(x,y,w,h)=>[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
 function bounds(points){
  const u=points.map(a=>a[0]),v=points.map(a=>a[1]);
  return [Math.min(...u),Math.max(...u),Math.min(...v),Math.max(...v)];
 }
 function profile(c){
  const x=c.x,y=c.y;
  if(!Number.isFinite(x)||!Number.isFinite(y))throw Error('Mittelpunkt fehlt.');
  if(c.shape==='rect'||c.shape==='poly'){
   const pts=c.shape==='rect'?box(x,y,num(c.w),num(c.h)):c.points;
   if(!Array.isArray(pts)||pts.length<3||pts.length>12000||pts.some(a=>!Number.isFinite(a[0])||!Number.isFinite(a[1])))throw Error('Ungültige Fräskontur.');
   return {pts,b:bounds(pts),x,y,r:0};
  }
  const r=num(c.d??c.w)/2;
  return {r,x,y,b:[x-r,x+r,y-r,y+r]};
 }
 function dist([x,y],[a,b],[c,d]){
  const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)));
  return Math.hypot(x-a-u*t,y-b-v*t);
 }
 function near([x,y],pts,gap){
  let inside=false;
  for(let i=0,j=pts.length-1;i<pts.length;j=i++){
   const a=pts[i],b=pts[j];
   if(dist([x,y],a,b)<=gap)return true;
   if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;
  }
  return inside;
 }
 function overlap(a,b,gap=.001){
  if(a.b[0]>b.b[1]+gap||a.b[1]+gap<b.b[0]||a.b[2]>b.b[3]+gap||a.b[3]+gap<b.b[2])return false;
  if(a.r&&b.r)return Math.hypot(a.x-b.x,a.y-b.y)<=a.r+b.r+gap;
  if(a.r)return near([a.x,a.y],b.pts,gap+a.r);
  if(b.r)return near([b.x,b.y],a.pts,gap+b.r);
  const A=a.pts,B=b.pts;
  if(A.some(v=>near(v,B,gap))||B.some(v=>near(v,A,gap)))return true;
  return A.some((v,i)=>B.some((w,j)=>{
   const u=A[(i+1)%A.length],z=B[(j+1)%B.length];
   return cross(v,u,w)*cross(v,u,z)<0&&cross(w,z,v)*cross(w,z,u)<0;
  }));
 }
 function checkPanel(q){
  const list=[],issues=[];
  for(const c of q.machining||[]){
   const label=q.name+' · '+(c.label||'Ausschnitt');
   try{
    const v=profile(c),[l,r,t,b]=v.b;
    if(Math.min(l,t,q.w-r,q.h-b)<=.001)issues.push(label+' berührt oder überschreitet den Plattenrand.');
    for(const a of list)if(overlap(v,a.v))issues.push(label+' überschneidet sich mit '+a.c.label+'.');
    list.push({v,c});
   }catch(e){issues.push(label+' · '+e.message);}
   if(issues.length>=16)break;
  }
  return issues;
 }
 function cuts(item,kind,owner){
  const {x,y,label,mount:m}=item;
  const c=m?.cut||item,shape=c.shape||'circle',d=c.d??Math.max(c.w,c.h);
  const out={x,y,label,shape,kind,owner,d,w:c.w||d,h:c.h||d};
  if(shape==='poly')out.points=m?shift(c.points,x,y):c.points;
  return [out,...(m?.holes||[]).map((b,i)=>({x:mm(x+b.x),y:mm(y+b.y),label:label+' · Bohrung '+(i+1),shape:'circle',kind:'bolt',owner,d:b.d,w:b.d,h:b.d}))];
 }
 function apply(p,r){
  if(!r.panels?.length)return r;
  const errs=new Set(r.errors||[]),levels=(r.partitions||[]).map(v=>v.y);
  for(const [index,q] of r.panels.entries()){
   const items=(q.holes||[]).map((c,i)=>{
    const e=!p.form&&index===0?r.entries?.[i]:null;
    const mount=e?.mount||(p.form&&(!r.paObstacles||q.name==='Treiberwand')&&(!r.top||c.kind==='driver')&&!/^Reflexrohr/.test(c.label)&&c.d===p.bass?.cut?p.bass?.mount:null);
    if(mount)c.mount=mount;
    return {...c,...e,mount,kind:e?.kind==='br'||c.kind==='br'||r.paObstacles&&index===0?'br':'driver'};
   }).concat((q.accessories||[]).map(v=>({...v,kind:'part'})));
   if(!items.some(c=>c.mount||c.kind==='br'&&c.shape&&c.shape!=='circle'))continue;
   q.machining=items.flatMap((c,j)=>cuts(c,c.kind,(c.kind==='part'?'Z':'D')+(j+1)));
   for(const issue of checkPanel(q))errs.add(issue);
   const shapes=[];
   for(const a of items){
    const {x,y,mount:m}=a;
    const tag=q.name+' · '+a.label+' · ';
    if(m&&m.thickness!==p.t)errs.add(tag+'Plattenstärke geändert. STEP erneut auswerten.');
    if(m&&a.kind==='driver'&&!p.form&&m.depth>p.d-p.t)errs.add(tag+'Einbautiefe reicht in die Rückwand.');
    if(!a.d&&!a.w&&!m)continue;
    const outline=m?{x,y,shape:'poly',points:shift(m.outline,x,y)}:a.kind==='part'?{...a,w:a.outerW,h:a.outerH,d:a.outerW,shape:a.outerW!==a.outerH?'rect':a.shape}:{...a,d:a.outer||a.d};
    const body=m?{x,y,shape:'poly',points:shift(m.body,x,y)}:a;
    const flange=profile(outline),rear=profile(body),[x0,x1,y0,y1]=flange.b;
    if(m&&Math.min(x0,y0,q.w-x1,q.h-y1)<0)errs.add(tag+'Flansch ragt über die Platte hinaus.');
    if(m&&a.kind==='driver'&&!p.form){
     const [l,h,t,b]=rear.b;
     if(Math.min(l,t,q.w-h,q.h-b)<p.t)errs.add(tag+'Einbaukörper berührt eine Gehäusewand.');
     if(levels.some(y=>b>=y&&t<=y+p.t))errs.add(tag+'Einbaukörper kollidiert mit Trennboden.');
    }
    for(const u of shapes)if(m||u.a.mount){
     const part=u.a.kind==='part'||a.kind==='part';
     if(overlap(flange,u.flange,part?1.999:.999))errs.add(tag+'Flansch und '+u.a.label+' haben zu wenig Abstand.');
     else if(overlap(rear,u.rear))errs.add(tag+'Einbaukörper kollidiert mit '+u.a.label+'.');
    }
    shapes.push({a,flange,rear});
   }
   if(!p.form)for(const c of q.machining){
    const [l,h,t,b]=profile(c).b,tag=q.name+' · '+c.label+' · ';
    if((index<2&&Math.min(l,q.w-h)<p.t+.001)||(index<4&&Math.min(t,q.h-b)<p.t+.001))errs.add(tag+'Öffnung reicht in eine Nachbarplatte.');
    if(index<4&&levels.some(y=>b>=y&&t<=y+p.t))errs.add(tag+'Öffnung berührt einen Trennboden.');
   }
  }
  r.errors=[...errs];
  return r;
 }
 return {read,checkPanel,apply,cuts,profile,overlap,bounds};
})();
