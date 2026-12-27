'use strict';
// Keep visual meshes local. A reviewed STEP section is saved separately. Never let a project request external geometry.
globalThis.CadMesh=(()=>{
 const map=new Map(),limit=100000;
 const key=d=>JSON.stringify([d.brand,d.model,d.ohm]);
 const get=d=>map.get(key(d)),has=d=>!!get(d);
 function parse(buffer){
  if(!(buffer instanceof ArrayBuffer)||buffer.byteLength>24*1024*1024)throw Error('STL bis 24 MB wählen.');
  const dv=new DataView(buffer);
  const n=buffer.byteLength>=84?dv.getUint32(80,true):0;
  let points;
  if(n&&84+n*50===buffer.byteLength){
   if(n>limit)throw Error('Maximal 100.000 Dreiecke pro Modell.');
   points=new Float32Array(9*n);
   for(let i=0;i<n;i++)for(let j=0;j<9;j++)points[i*9+j]=dv.getFloat32(96+50*i+j*4,true);
  }else{
   const s=new TextDecoder().decode(buffer);
   if(!/^\s*solid\b/i.test(s)||!/\bendsolid\b/i.test(s))throw Error('Kein gültiges STL-Modell.');
   const v=[];
   for(const hit of s.matchAll(/\bvertex\s+([^\s]+)\s+([^\s]+)\s+([^\s]+)/gi)){
    v.push(+hit[1],+hit[2],+hit[3]);
    if(v.length>9*limit)throw Error('Maximal 100.000 Dreiecke pro Modell.');
   }
   if(!v.length||v.length%9||(s.match(/\bendfacet\b/gi)||[]).length!==v.length/9)throw Error('Unvollständige STL-Flächen.');
   points=new Float32Array(v);
  }
  if(!points.every(q=>Number.isFinite(q)&&Math.abs(q)<=1e6))throw Error('Ungültige Koordinaten.');
  return points;
 }
 function orient(src,axis=2,offset=0){
  if(!(src instanceof Float32Array)||!src.length||src.length%9||src.length>350000*9||!Number.isInteger(axis)||axis<0||axis>5||!Number.isFinite(offset)||Math.abs(offset)>1000)throw Error('Modell oder Ausrichtung prüfen.');
  const pts=new Float32Array(src.length),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  const idx=axis%3,sign=axis<3?1:-1;
  for(let i=0;i<src.length;i+=3){
   pts[i]=src[i+(idx+1)%3]*sign;
   pts[i+1]=-src[i+(idx+2)%3];
   pts[i+2]=-src[i+idx]*sign;
   for(let j=0;j<3;j++){min[j]=Math.min(min[j],pts[i+j]);max[j]=Math.max(max[j],pts[i+j]);}
  }
  const size=max.map((q,j)=>q-min[j]);
  if(size.some(q=>!Number.isFinite(q)||q<.01||q>5000))throw Error('Modell in Millimetern mit Volumen erforderlich.');
  for(let i=0;i<pts.length;i+=3){
   pts[i]-=(min[0]+max[0])/2;pts[i+1]-=(min[1]+max[1])/2;pts[i+2]-=min[2]+offset;
  }
  return {pts,size,axis,offset,src};
 }
 function attach(d,entry){
  if(!entry){map.delete(key(d));return;}
  const item=orient(entry.src,entry.axis,entry.offset);
  item.sha256=entry.sha256||'';
  item.name=String(entry.name||'Chassis.stl').slice(0,160);
  map.set(key(d),item);return item;
 }
 // Cache one shaded orthographic projection. Repeated drivers use translations of the same view.
 function draw(d,proj,e){
  const m=get(d);if(!m)return '';
  const mount=d.accessory?.mount||d.mount;
  if(mount){
   if(mount.axis!==m.axis||Math.abs(mount.offset-m.offset)>.001||mount.meshId&&globalThis.fitId?.(m)!==mount.meshId)return '';
   e={...e,x:e.x-mount.center[0],y:e.y-mount.center[1]};
  }
  const c=proj(e.x,e.y,0);
  const axes=[[1,0,0],[0,1,0],[0,0,1]].map(([x,y,z])=>proj(e.x+x,e.y+y,z).map((a,i)=>a-c[i]));
  const hash=axes.flat().map(n=>n.toFixed(7)).join(',');
  if(m.last!==hash){
   const pts=m.pts,polys=[];
   let x1=Infinity,x2=-Infinity,y1=Infinity,y2=-Infinity;
   for(let i=0;i<pts.length;i+=9){
    const tri=[];
    for(let j=i;j<i+9;j+=3){
     const u=pts[j],v=pts[j+1],w=pts[j+2];
     const x=axes[0][0]*u+axes[1][0]*v+axes[2][0]*w;
     const y=axes[0][1]*u+axes[1][1]*v+axes[2][1]*w;
     const z=axes[0][2]*u+axes[1][2]*v+axes[2][2]*w;
     x1=Math.min(x,x1);x2=Math.max(x,x2);y1=Math.min(y,y1);y2=Math.max(y,y2);
     tri.push(x,y,z);
    }
    const [a,b,z,f,g,h,l,n,o]=tri;
    const nx=(g-b)*(o-z)-(h-z)*(n-b),ny=(h-z)*(l-a)-(f-a)*(o-z),nz=(f-a)*(n-b)-(g-b)*(l-a);
    if(Math.abs(nz)<1e-8)continue;
    const bright=Math.abs(-.36*nx-.5*ny+.77*nz)/Math.hypot(nx,ny,nz);
    polys.push([z+h+o,a,b,f,g,l,n,Math.round(54+bright*155)]);
   }
   if(!polys.length)return '';
   const w=x2-x1+2,h=y2-y1+2,scale=Math.min(1.7,1400/Math.max(w,h));
   const cv=document.createElement('canvas');cv.width=Math.ceil(w*scale);cv.height=Math.ceil(h*scale);
   const ctx=cv.getContext('2d');ctx.setTransform(scale,0,0,scale,(1-x1)*scale,(1-y1)*scale);
   ctx.lineWidth=.48/scale;ctx.lineJoin='round';
   polys.sort((a,b)=>a[0]-b[0]);
   for(const [,a,b,f,g,l,n,t] of polys){
    ctx.fillStyle=ctx.strokeStyle='rgb('+Math.round(.48*t)+','+Math.round(.92*t)+','+(t+10)+')';
    ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(f,g);ctx.lineTo(l,n);ctx.closePath();ctx.fill();ctx.stroke();
   }
   m.rendered={x:x1-1,y:y1-1,w:cv.width/scale,h:cv.height/scale,src:cv.toDataURL('image/png')};m.last=hash;
  }
  const q=m.rendered;
  return '<image data-cad-model="true" data-local-stl="true" x="'+(c[0]+q.x)+'" y="'+(c[1]+q.y)+'" width="'+q.w+'" height="'+q.h+'" href="'+q.src+'"/>';
 }
 let connection;
 function storage(){
  if(!connection)connection=new Promise((resolve,reject)=>{
   const rq=indexedDB.open('CM-LautsprecherCAD-Geometrie',1);
   rq.onupgradeneeded=()=>rq.result.createObjectStore('stl');
   rq.onsuccess=()=>resolve(rq.result);rq.onerror=()=>reject(rq.error);
  });
  return connection;
 }
 async function save(d){
  const m=get(d),db=await storage();
  return new Promise((ok,fail)=>{
   const t=db.transaction('stl','readwrite'),os=t.objectStore('stl');
   if(m)os.put({src:m.src,axis:m.axis,offset:m.offset,name:m.name,sha256:m.sha256},key(d));else os.delete(key(d));
   t.oncomplete=ok;t.onabort=t.onerror=()=>fail(t.error);
  });
 }
 async function load(){
  const db=await storage();
  await new Promise((ok,fail)=>{
   const rq=db.transaction('stl').objectStore('stl').openCursor();
   rq.onerror=()=>fail(rq.error);
   rq.onsuccess=()=>{
    const s=rq.result;if(!s)return ok();
    try{const [brand,model,ohm]=JSON.parse(s.key);if(!map.has(s.key))attach({brand,model,ohm},s.value);}catch{}
    s.continue();
   };
  });
 }
 return {parse,orient,attach,get,has,draw,save,load};
})();
