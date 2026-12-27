'use strict';
// All port dimensions are millimetres. Width and height describe the free
// opening, not the cutout. The baffle carries a straight, flush-mounted duct.
globalThis.Ports=(()=>{
 const options=Object.freeze({circle:'Rund',rect:'Rechteck / Schlitz',oval:'Oval',rounded:'Abgerundeter Schlitz'});
 const bounds={portW:[5,1400],portH:[5,1400],portR:[.1,700]};
 const pi=Math.PI,round=n=>+n.toFixed(5),format=n=>String(+n.toFixed(2)).replace('.',',');
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const custom=p=>!!p.portShape&&p.portShape!=='circle';
 function check(k,x){
  const [a,b]=bounds[k];
  if(!Number.isFinite(x)||x<a||x>b)throw Error('Kanalmaß '+k+' außerhalb des Bereichs '+a+' bis '+b+' mm.');
 }
 function read(p){
  if(p.portShape===undefined)return {};
  if(typeof p.portShape!=='string'||!Object.hasOwn(options,p.portShape))throw Error('Unbekannte Bassreflexöffnung.');
  const fields={portShape:p.portShape};
  if(custom(p)){
   for(const k of ['portW','portH']){check(k,p[k]);fields[k]=p[k];}
   if(p.portShape==='rounded'){
    check('portR',p.portR);
    if(p.portR>Math.min(p.portW,p.portH)/2+1e-8)throw Error('Eckradius größer als die halbe kurze Kanalseite.');
    fields.portR=p.portR;
   }
  }
  return fields;
 }
 // Compute the parallel outer curve of an elliptical tube with constant wall
 // thickness. Simpson quadrature of the arc gives perimeter P. The area added
 // by a uniform outward offset t is P*t + PI*t*t for this convex shape.
 function perimeter(w,h){
  const n=96,step=pi/(2*n);
  let length=0;
  for(let i=0;i<=n;i++)length+=(i===0||i===n?1:i%2?4:2)*Math.hypot(w/2*Math.sin(i*step),h/2*Math.cos(i*step));
  return 4*length*step/3;
 }
 function section(shape,w,h,r){
  if(shape==='circle'||shape==='oval')return pi*w*h/4;
  if(shape==='rounded')return w*h-(4-pi)*r*r;
  return w*h;
 }
 function geometry(p){
  const shape=p.portShape??'circle',circle=shape==='circle',wall=p.wall;
  if(!circle)read(p);
  const W=circle?p.port:p.portW,H=circle?p.port:p.portH,R=shape==='rounded'?p.portR:0;
  const w=W+2*wall,h=H+2*wall,outerR=shape==='rounded'?R+wall:0;
  const area=section(shape,W,H,R);
  const outerArea=shape==='oval'?area+perimeter(W,H)*wall+pi*wall*wall:section(shape,w,h,outerR);
  const equiv=circle?W:Math.sqrt(4*area/pi);
  const text=(x,y,r)=>circle?'Ø '+format(x)+' mm':format(x)+' × '+format(y)+' mm'+(r?' · R '+format(r)+' mm':'');
  return {shape,shapeLabel:options[shape],label:options[shape]+' · '+text(W,H,R),holeLabel:text(w,h,outerR),
   innerW:W,innerH:H,innerR:R,w,h,outerR,area,innerArea:area,outerArea,equiv};
 }
 function setShape(p,key){
  if(typeof key!=='string'||!Object.hasOwn(options,key))throw Error('Unbekannte Bassreflexöffnung.');
  if((p.portShape??'circle')===key)return;
  const g=geometry(p);
  delete p.portW;delete p.portH;delete p.portR;delete p.sizing;
  // User-set centres belong to the baffle. Keep them when changing the duct.
  if(key==='circle'){p.port=round(clamp(g.equiv,10,400));delete p.portShape;return;}
  p.portShape=key;
  // Preserve the clear area at each change, unless a size limit intervenes.
  const aspect=key==='oval'?2:4,rad=key==='rounded'?0.5:0;
  const H=Math.sqrt(g.area/section(key,aspect,1,rad));
  p.portH=Math.round(clamp(H,...bounds.portH)*500)/500;
  p.portW=+clamp(H*aspect,...bounds.portW).toFixed(3);
  if(rad)p.portR=p.portH/2;
 }
 function setSize(p,k,v){
  if(!Object.hasOwn(bounds,k)||!custom(p)||k==='portR'&&p.portShape!=='rounded')throw Error('Ungültiges Kanalmaß.');
  check(k,v);
  const limit=Math.min(k==='portW'?v:p.portW,k==='portH'?v:p.portH)/2;
  if(k==='portR'&&v>limit+1e-8)throw Error('Eckradius auf maximal '+format(limit)+' mm verkleinern.');
  p[k]=v;
  if(p.portShape==='rounded')p.portR=Math.min(p.portR,limit);
  delete p.sizing;
 }
 function scale(p,a,factor){
  if(!custom(a))return;
  const k=clamp(factor,5/Math.min(a.portW,a.portH),1400/Math.max(a.portW,a.portH));
  p.portW=k===1?a.portW:+(a.portW*k).toFixed(3);
  p.portH=k===1?a.portH:+(a.portH*k).toFixed(3);
  if(p.portShape==='rounded'){
   const full=a.portR===Math.min(a.portW,a.portH)/2,limit=Math.min(p.portW,p.portH)/2;
   p.portR=full?limit:clamp(k===1?a.portR:+(a.portR*k).toFixed(3),.1,limit);
  }
 }
 function enlarge(p,raw){
  // If the target length cannot span the baffle, solve for a larger area.
  // Effective length = A*c² / [(2π*f)² V], with A = π D_eq² / 4.
  const {equiv}=geometry(p),f=343000/(2*pi*p.fb);
  const c=pi/4*f*f/(1e6*Math.max(.1,raw));
  const required=(.732+Math.sqrt(.732**2+4*c*(p.t+.01)))/(2*c);
  if(required<=equiv)return false;
  const w=p.portW,h=p.portH;
  scale(p,{...p},(required+.015)/equiv);
  return w!==p.portW||h!==p.portH;
 }
 // Parametric perimeter. Convert only at export/rendering time. No duplicate
 // endpoint: closing the polyline belongs to the consumer (SVG/DXF/SCAD).
 function points(p,x=0,y=0,inside=false){
  const g=geometry(p),a=(inside?g.innerW:g.w)/2,b=(inside?g.innerH:g.h)/2;
  const out=[];
  function add(dx,dy){
   const u=round(x+dx),v=round(y+dy),last=out.at(-1);
   if(!last||u!==last[0]||v!==last[1])out.push([u,v]);
  }
  function arc(radius){return Math.max(8,Math.ceil(pi/(4*Math.acos(1-Math.min(.025/radius,.5)))));}
  if(g.shape==='rect'){
   add(-a,-b);add(a,-b);add(a,b);add(-a,b);
  }else if(g.shape==='rounded'){
   const r=inside?g.innerR:g.outerR,n=arc(r);
   for(const [i,sx,sy] of [[0,1,1],[1,-1,1],[2,-1,-1],[3,1,-1]]){
    for(let j=0;j<=n;j++){
     const t=(i+j/n)*pi/2;
     add(sx*(a-r)+r*Math.cos(t),sy*(b-r)+r*Math.sin(t));
    }
   }
  }else{
   const rx=g.innerW/2,ry=g.innerH/2,wall=inside?0:p.wall;
   // An offset ellipse turns most sharply at the tips. Refine those arcs
   // locally, including strongly elongated ducts, to about 0.025 mm sag.
   function pos(t){
    const c=Math.cos(t),s=Math.sin(t),n=wall/Math.hypot(c/rx,s/ry);
    return [c*(rx+n/rx),s*(ry+n/ry)];
   }
   function segment(t1,t2,u,v,level){
    const mid=(t1+t2)/2,m=pos(mid);
    if(level<15&&Math.hypot(m[0]-(u[0]+v[0])/2,m[1]-(u[1]+v[1])/2)>.025){
     segment(t1,mid,u,m,level+1);segment(mid,t2,m,v,level+1);
    }else add(...u);
   }
   for(let i=0;i<32;i++){
    const t1=i*pi/16,t2=(i+1)*pi/16;
    segment(t1,t2,pos(t1),pos(t2),0);
   }
  }
  const last=out.at(-1);
  if(last[0]===out[0][0]&&last[1]===out[0][1])out.pop();
  return out;
 }
 function makeEntry(p,L){
  if(!custom(p))return {kind:'br',label:'Reflexrohr',d:p.port+p.wall*2,outer:p.port+p.wall*2,depth:L};
  const g=geometry(p),d=Math.max(g.w,g.h);
  return {kind:'br',label:'Reflexkanal · '+g.shapeLabel,shape:g.shape==='rect'?'rect':'poly',w:g.w,h:g.h,d,outer:d,depth:L};
 }
 function position(p,e){
  if(e.kind==='br'&&custom(p)){
   if(e.shape==='poly')e.points=points(p,e.x,e.y);
   e.innerPoints=points(p,e.x,e.y,true);
  }
  return e;
 }
 function outline({x,y,w,h,points}){
  if(points)return points;
  return [[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
 }
 function hole({x,y,d,label,shape,w,h,points}){
  return {x,y,d,label,...(shape?{shape,w,h}:{}),...(points?{points}:{})};
 }
 const width=e=>e.w??e.outer,height=e=>e.h??e.outer;
 function overlap(a,b){
  if(a.mount||b.mount)return false;
  const dx=Math.abs(a.x-b.x),dy=Math.abs(a.y-b.y);
  if(!a.shape&&!b.shape)return Math.hypot(dx,dy)<(a.outer+b.outer)/2+1;
  const port=a.kind==='br'?a:b,driver=port===a?b:a;
  const limit=driver.outer/2+1;
  if(dx>=port.w/2+limit||dy>=port.h/2+limit)return false;
  if(port.shape==='rect')return Math.hypot(Math.max(0,dx-port.w/2),Math.max(0,dy-port.h/2))<limit;
  // Distance from the other driver's centre to each convex boundary edge.
  let inside=true;
  const q=port.points;
  for(let i=0,j=q.length-1;i<q.length;j=i++){
   const [x,y]=q[j],u=q[i][0]-x,v=q[i][1]-y,px=driver.x-x,py=driver.y-y;
   const t=clamp((px*u+py*v)/(u*u+v*v),0,1);
   if(Math.hypot(px-t*u,py-t*v)<limit+.026)return true;
   if(px*v-py*u>0)inside=false;
  }
  return inside;
 }
 return Object.freeze({options,bounds,read,custom,geometry,setShape,setSize,scale,enlarge,points,makeEntry,position,outline,hole,width,height,overlap});
})();
