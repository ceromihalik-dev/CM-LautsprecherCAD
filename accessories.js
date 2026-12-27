'use strict';
// Millimetres, depth from the mounting face. Examples, not manufacturer data.
globalThis.Accessories=(()=>{
 const rect=(label,w,h,outerW,outerH,depth)=>({label,shape:'rect',w,h,outerW,outerH,depth});
 const disc=(label,d,outer,depth)=>({...rect(label,d,d,outer,outer,depth),shape:'circle'});
 const catalog=[
  rect('Griffschale',132,82,160,110,55),
  rect('Anschlussterminal',74,52,94,72,48),
  disc('Speakon-Buchse',24,34,41),
  disc('Stativflansch',42,105,90),
  rect('Lüftung',90,45,110,65,24),
  disc('Kabeldurchführung',18,27,24),
  rect('Freier rechteckiger Ausschnitt',60,40,60,40,0),
  disc('Freier Kreis',50,50,0)
 ];
 const standard=['front','back','left','right','bottom','top'];
 const names=['Front','Rückwand','Seite links','Seite rechts','Boden','Deckel'];
 // Keep the original panel index in the id even when interior plates are skipped.
 const exterior={bp4:[0,1,2,3],bp6:[0,1,2,3],tl:[0,1,3,4],horn:[1,4,5],hornexp:[1,4,5],horncone:[1,4,5],horn2:[1,4,5],open:[0],dipole:[0,1,2],wdipole:[1,2,3,4]};
 const valid=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
 function read(list){
  if(list==null)return [];
  if(!Array.isArray(list)||list.length>40)throw Error('Höchstens 40 Zubehörpositionen pro Projekt.');
  return Array.from(list,(a,i)=>{
   const fail=reason=>{throw Error('Zubehör '+(i+1)+' · '+reason);};
   if(!a||typeof a.label!=='string'||!a.label.trim()||a.label.length>90||/[\x00-\x1f\x7f]/.test(a.label))fail('Bezeichnung prüfen.');
   if(typeof a.face!=='string'||!(standard.includes(a.face)||/^s(?:0|[1-9]\d?)$/.test(a.face)))fail('Platte prüfen.');
   if(!['rect','circle'].includes(a.shape))fail('Kreis oder Rechteck wählen.');
   const v={label:a.label.trim(),face:a.face,shape:a.shape};
   for(const k of ['x','y','w','h','outerW','outerH','depth']){
    if(!valid(a[k],k==='x'||k==='y'?-10000:k==='depth'?0:.01,10000))fail('Maß oder Mittelpunkt ungültig.');
    v[k]=a[k];
   }
   if(typeof a.modelId==='string'&&/^[a-zA-Z0-9._-]{1,120}$/.test(a.modelId))v.modelId=a.modelId;
   if(a.mount)v.mount=Machining.read(a.mount);
   if(v.mount&&(v.w!==v.mount.cut.w||v.h!==v.mount.cut.h||v.outerW!==v.mount.outerW||v.outerH!==v.mount.outerH||v.depth!==v.mount.depth))fail('STEP-Zuordnung passt nicht zu den Abmessungen.');
   if(v.w>v.outerW||v.h>v.outerH)fail('Außenmaß kleiner als Ausschnitt.');
   if(v.shape==='circle'&&(v.w!==v.h||(!v.modelId&&!v.mount&&v.outerW!==v.outerH)))fail('Bei Kreisen müssen Breite und Höhe gleich sein.');
   return v;
  });
 }
 function faces(p,r){
  const q=r.panels||[],items=read(p.accessories);
  const make=(a,id,name,qty)=>({...a,id,name:name||a.name,qty:qty||a.qty,holes:a.holes||[],accessories:items.filter(v=>v.face===id)});
  if(globalThis.PAMount?.list(p.form?.id))return PAMount.panels(p.form.id,q.map((panel,i)=>make(panel,'s'+i)));
  if(p.form)return q.flatMap((panel,i)=>(exterior[p.form.id]||[]).includes(i)?[make(panel,'s'+i)]:[]);
  if(q.length<4)return [];
  const split=q.length>=6;
  return standard.map((id,i)=>make(q[split?i:[0,1,2,2,3,3][i]],id,names[i],1));
 }
 // Minkowski distance between two disks, rectangles or disk and rectangle.
 function conflict(a,b){
  const radius=v=>v.shape==='circle'&&v.outerW===v.outerH&&!v.modelId?v.outerW/2:0;
  const ra=radius(a),rb=radius(b);
  const dx=Math.abs(a.x-b.x)-(a.outerW+b.outerW)/2+ra+rb;
  const dy=Math.abs(a.y-b.y)-(a.outerH+b.outerH)/2+ra+rb;
  return Math.hypot(Math.max(0,dx),Math.max(0,dy))<ra+rb+2-1e-8;
 }
 // Cabinet frame: X right, Y down, Z towards rear. Each volume includes
 // the thickness of its mounting panel. Interior envelopes are conservative.
 function space(p,r){
  const {w,h,d,t,form:f,bass:b}=p,id=f?.id;
  if(globalThis.PAMount?.list(id))return PAMount.space(p,r);
  const obstacles=[],parts=[];
  const solid=(name,x,y,z,W,H,D)=>({name,x,y,z,W,H,D});
  const stop=(...args)=>obstacles.push(solid(...args));
  const chassis=(x,y,z)=>{if(b?.cut)stop('Chassis',x-b.cut/2,y-b.cut/2,z,b.cut,b.cut,b.depth||t);};
  const through=(tag,y)=>stop(tag,0,y-2,0,w,t+4,d);
  if(!id){
   const levels=r.partitions?.map(v=>v.y)||r.panels.find(q=>q.levels)?.levels||[];
   for(const y of levels)through('Trennboden',y);
   for(const e of r.entries||[])if(e.d>0){
    const W=e.w||e.d,H=e.h||e.d;
    const [x0,x1,y0,y1]=e.mount?Machining.bounds(e.mount.body):[-W/2,W/2,-H/2,H/2];
    stop(e.label,e.x+x0,e.y+y0,0,x1-x0,y1-y0,Math.max(t,e.depth||0));
   }
  }else if(id==='bp4'||id==='bp6'){
   const y=t+f.frontH;
   through('Trennboden',y);
   if(b?.outer)stop('Chassis innen',(w-b.outer)/2,y-20,(d-b.outer)/2,b.outer,20+(b.depth||t),b.outer);
   for(const [i,c] of r.panels[0].holes.entries())stop(c.label,c.x-c.d/2,c.y-c.d/2,0,c.d,c.d,i?f.rearL:f.frontL);
  }else if(id==='tl'){
   stop('Leitbrett',0,0,t+f.front,w,h-t-f.gap,t);
   chassis(w/2,t+f.offset,0);
  }else if(id.startsWith('horn')){
   const z=d-f.rear-2*t;
   stop('Treiberplatte',0,0,z,w,h,t);
   chassis(w/2,h/2,z);
   // Reserve both full wedge envelopes. A positive test needs manual relocation.
   for(const x of [0,(w+f.throat)/2])stop('Hornwange · Hüllraum',x,0,0,(w-f.throat)/2,h,z);
  }else if(id==='dipole'){
   stop('Schallwand',0,0,f.front,w,h,t);
   chassis(w/2,h-f.axis,f.front);
  }else if(id==='wdipole'){
   const m=(w-f.gap)/2,depth=b.depth||t;
   for(const x of [m-t,w-m])stop('Innere Schallwand',x,0,0,t,h,d);
   for(const x of [m-depth,w-m-f.projection])stop('Chassis innen',x,(h-b.outer)/2,(d-b.outer)/2,depth+f.projection,b.outer,b.outer);
  }
  function actual(face,a){
   const [x0,x1,y0,y1]=a.mount?Machining.bounds(a.mount.body):[-a.w/2,a.w/2,-a.h/2,a.h/2];
   const x=a.x+x0,y=a.y+y0,l=Math.max(t,a.depth),A=x1-x0,B=y1-y0;
   const box=(...v)=>solid(a.label,...v);
   const basic=side=>{
    if(side==='front')return [box(x,y,0,A,B,l)];
    if(side==='back')return [box(w-x-A,y,d-l,A,B,l)];
    if(side==='left')return [box(0,y,d-t-x-A,l,B,A)];
    if(side==='right')return [box(w-l,y,t+x,l,B,A)];
    if(side==='bottom'||side==='top')return [box(t+x,side==='top'?0:h-l,t+y,A,l,B)];
    if(side==='pair')return [box(0,y,t+x,l,B,A),box(w-l,y,t+x,l,B,A)];
    return [box(t+x,0,t+y,A,l,B),box(t+x,h-l,t+y,A,l,B)];
   };
   if(!id)return basic(face);
   const i=+face.slice(1);
   if(id==='bp4'||id==='bp6')return basic(['front','back','pair','lids'][i]);
   if(id==='open')return [box(x,y,0,A,B,l)];
   if(id==='tl'||id.startsWith('horn')){
    if(i===0)return [box(t+x,t+y,0,A,B,l)];
    if(i===1)return [box(w-t-x-A,t+y+(f.slot||0),d-l,A,B,l)];
    if(i===(id==='tl'?3:4))return [box(0,y,x,l,B,A),box(w-l,y,x,l,B,A)];
    return [box(t+x,0,y,A,l,B),box(t+x,h-l,y,A,l,B)];
   }
   if(i===0)return [box(t+x,t+y,f.front,A,B,l)];
   if(i===1)return [box(0,t+y,x,l,B,A),box(w-l,t+y,x,l,B,A)];
   if(i===2)return [box(x,0,y,A,l,B),box(x,h-l,y,A,l,B)];
   if(i===3)return [box(t+x,t+y,0,A,B,l),box(w-t-x-A,t+y,0,A,B,l)];
   return [box((w+f.gap)/2-x-A,t+y,d-l,A,B,l)];
  }
  const meet=(a,b)=>a.x<b.x+b.W&&b.x<a.x+a.W&&a.y<b.y+b.H&&b.y<a.y+a.H&&a.z<b.z+b.D&&b.z<a.z+a.D;
  function check(face,a,fail){
   const k=face.id;
   for(const v of actual(k,a)){
    if(id!=='open'&&(v.x<0||v.x+v.W>w||v.y<0||v.y+v.H>h||v.z<0||v.z+v.D>d))fail('Einbautiefe oder Lage überschreitet das Gehäuse.');
    for(const o of obstacles){
     if((!id&&k==='front'||(id==='bp4'||id==='bp6')&&k==='s0')&&o.name!=='Trennboden'&&o.name!=='Chassis innen')continue;
     if(id==='tl'&&k==='s0'&&o.name==='Chassis')continue;
     if(id==='dipole'&&k==='s0')continue;
     if(meet(v,o))fail(o.name==='Trennboden'?'Am Trennboden fehlen 2 mm Freiraum.':'Einbauraum kollidiert mit '+o.name+'.');
    }
    for(const prev of parts){
     // For different items on one face the exact planar test is authoritative.
     if(prev.face===k&&prev.a!==a)continue;
     if(meet(v,prev.v))fail('Einbautiefe kollidiert mit '+prev.a.label+'.');
    }
    parts.push({v,face:k,a});
   }
  }
  return check;
 }
 const previous=new WeakMap();
 function apply(p,r){
  if(p.accessories!=null&&!Array.isArray(p.accessories))throw Error('Zubehörliste prüfen.');
  if(!p.accessories?.length)return r;
  const facesList=faces(p,r),f=p.form?.id,t=p.t;
  const old=previous.get(r)||[];
  const errors=new Set();
  for(const a of p.accessories)if(!facesList.some(v=>v.id===a.face))errors.add(a.label+' · Platte ist bei dieser Bauform nicht verfügbar.');
  if(facesList.length){
   const spatial=space(p,r);
   for(const face of facesList){
    const k=face.id,i=+k.slice(1),bp=f==='bp4'||f==='bp6';
    const standardFront=!f&&['front','back'].includes(k)||bp&&i<=1;
    const standardSide=!f&&['left','right'].includes(k)||bp&&i===2;
    const line=f==='tl'||f?.startsWith('horn'),lineSide=line&&i===(f==='tl'?3:4);
    let marginX=0,marginY=0,maxDepth=Infinity;
    if(standardFront){marginX=marginY=t;maxDepth=p.d-t;}
    else if(standardSide||lineSide){marginY=t;maxDepth=p.w-t;if(lineSide)marginX=t;}
    else if(!f||bp){maxDepth=p.h-t;}
    else if(line){if(i<=1)maxDepth=p.d-t;else{maxDepth=p.h-t;marginY=t;}}
    else if(f==='dipole'||f==='wdipole'){
     if(i===0)maxDepth=p.d-p.form.front;
     else if(i===1){maxDepth=p.w-t;if(f==='wdipole')marginX=t;}
     else if(i===2){marginX=t;maxDepth=p.h-t;if(f==='wdipole')marginY=t;}
     else maxDepth=p.d-t;
    }
    const others=face.holes.map((c,j)=>{
     if(c.shape==='rect'||c.shape==='poly')return {...rect(c.label,c.w,c.h,c.w,c.h,0),x:c.x,y:c.y};
     if(c.mount||(!f&&k==='front'&&r.entries?.[j]?.mount))return {mount:true};
     let diameter=c.d;
     if(!f&&k==='front')diameter=Math.max(diameter,r.entries?.[j]?.outer||0);
     if(f&&!bp&&!face.paFace&&i===0)diameter=Math.max(diameter,p.bass.outer||0);
     return {...disc(c.label||'Ausschnitt',c.d,diameter,0),x:c.x,y:c.y};
    });
    for(const a of face.accessories){
     const fail=why=>errors.add(face.name+' · '+a.label+' · '+why);
     const mx=Math.min(a.x,face.w-a.x),my=Math.min(a.y,face.h-a.y);
     if(mx<a.outerW/2+2||my<a.outerH/2+2||mx<a.w/2+marginX+2||my<a.h/2+marginY+2)
       fail('Mindestens 2 mm Steg zum Rand und zu angrenzenden Platten einhalten.');
     if(a.depth>maxDepth)fail('Einbautiefe reicht in die gegenüberliegende Wand.');
     for(const q of others)if(!a.mount&&!q.mount&&conflict(a,q))fail('Überlappt '+q.label+' oder hat weniger als 2 mm Abstand.');
     others.push(a);
     spatial(face,a,fail);
    }
   }
   if(f)r.panels=r.panels.map((q,i)=>facesList.find(v=>v.id==='s'+i)||{...q,accessories:[]});
   else r.panels=[...facesList,...r.panels.slice(r.panels.length>=6?6:4).map(q=>({...q,accessories:[]}))];
  }
  r.errors=[...new Set([...(r.errors||[]).filter(s=>!old.includes(s)),...errors])];
  previous.set(r,[...errors]);
  const insight='Zubehörmaße sind Beispiele. Für die Tiefe gelten vereinfachte Hüllquader ab Außenfläche. Kabelraum, Flansche, Prägungen und Dichtheit am Original prüfen. Verdrängung in den Einbauten ergänzen.';
  r.tips=[...new Set([...(r.tips||[]),insight])];
  return r;
 }
 return Object.freeze({catalog,read,faces,apply});
})();
