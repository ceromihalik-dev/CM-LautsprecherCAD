'use strict';
// Panel coordinate systems are local to the flat blank. Internal volumes
// are resolved in a common X right, Y rear, Z up frame before comparison.
globalThis.PAMount=(()=>{
 const fold=['back','left','right','bottom','top'];
 const floor=[null,'back','left','right','top',null];
 const top=[null,'back','left','right','top','bottom'];
 const bp=['front','back','pair','lids'];
 const list=id=>id==='fold18'?fold:['slant15','floor15','floor215'].includes(id)?floor:/^top(10|12|15)$/.test(id)?top:/^pa(12|21|218|221)$/.test(id)?bp:null;
 function panels(id,raw){
  const names=list(id),pair={front:'back',back:'front',left:'right',right:'left',top:'bottom',bottom:'top'};
  return raw.flatMap((q,i)=>{
   const face=names[i];if(!face)return [];
   const j=names.indexOf(pair[face]);
   return [{...q,paFace:face,...(j>=0?{mate:'s'+j,sameX:['bottom','top'].includes(face)}:{})}];
  });
 }
 const shape=points=>Machining.profile({x:0,y:0,shape:'poly',points});
 const poly=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];
 const asBlock=(name,pts,z0,z1)=>({name,xy:shape(pts),z0,z1});
 const block=(name,x0,x1,y0,y1,z0,z1)=>asBlock(name,poly(x0,x1,y0,y1),z0,z1);
 const meet=(a,b)=>a.z0<=b.z1+.001&&a.z1>=b.z0-.001&&Machining.overlap(a.xy,b.xy);
 function space(p,r){
  const {w,h,d,t}=p,top=r.top;
  const section=(r.floor?.obstacles||r.foldObstacles||[]).map(o=>({...o,yz:shape(o.points)}));
  const obstacles=(r.paObstacles||[]).map(v=>block(v.name,v.x,v.x+v.W,v.z,v.z+v.D,h-v.y-v.H,h-v.y));
  for(const a of top?.obstacles||[])obstacles.push(block(a.name,a.x0,a.x1,a.y0,a.y1,a.z0,a.z1));
  const parts=[];
  return function check(q,a,fail){
   if(a.mount){
    const c=a.mount.cut;
    const run=(x,y,w,h,tag)=>check(q,{label:a.label+' · '+tag,x,y,w,h,outerW:w,outerH:h,depth:t+.1},why=>fail(tag+' · '+why));
    for(const [i,b] of a.mount.holes.entries())run(a.x+b.x,a.y+b.y,b.d,b.d,'Bohrung '+(i+1));
    const box=c.shape==='poly'?Machining.bounds(c.points):[-c.w/2,c.w/2,-c.h/2,c.h/2];
    run(a.x+(box[0]+box[1])/2,a.y+(box[2]+box[3])/2,box[1]-box[0],box[3]-box[2],'Durchbruch');
   }
   const f=q.paFace,kind=list(p.form.id),joint=kind===bp;
   const [x0,x1,y0,y1]=a.mount?Machining.bounds(a.mount.body):[-a.w/2,a.w/2,-a.h/2,a.h/2];
   const u=a.x+x0,v=a.x+x1,s=a.y+y0,e=a.y+y1;
   const deep=Math.max(t,a.depth),name=a.label,local=[];
   const put=(...args)=>local.push(block(name,...args));
   const cutx=Math.min(u,q.w-v),cuty=Math.min(s,q.h-e);
   const badEdge=()=>fail('Einbaukörper oder Durchbruch reicht in eine Nachbarplatte.');
   const cap=(lo,hi)=>put(t+u,t+v,t+s,t+e,lo,hi);
   const edgeX=joint&&['front','back'].includes(f)?t:0;
   const edgeY=joint&&!['lids'].includes(f)?t:0;
   if(cutx<edgeX+2||cuty<edgeY+2)badEdge();
   if(joint){
    if(f==='front')put(u,v,0,deep,h-e,h-s);
    if(f==='back')put(w-v,w-u,d-deep,d,h-e,h-s);
    if(f==='pair'){
     put(0,deep,t+u,t+v,h-e,h-s);
     put(w-deep,w,t+u,t+v,h-e,h-s);
    }
    if(f==='lids'){cap(0,deep);cap(h-deep,h);}
   }else if(top){
    const {front,shift,sec,slope,k,side}=top;
    if(f==='back'){
     if(cutx<shift+2)badEdge();
     put((w+q.w)/2-v,(w+q.w)/2-u,d-deep,d,h-t-e,h-t-s);
    }else if(f==='left'||f==='right'){
     const left=f==='left',m=left?q.w-v:u,n=left?q.w-u:v;
     const pts=poly(m,n,0,deep).map(([z,b])=>{
      const x=(slope*z+b)/sec;
      return [left?x:w-x,(z-b*slope)/sec];
     });
     if(m<shift+2||n>side-2||pts.some(([x,y])=>y<t+2||y>d-t-2||Math.min(x,w-x)+.001<y*slope||(left?w-x:x)<k+y*slope))badEdge();
     local.push(asBlock(name,pts,h-t-e,h-t-s));
    }else{
     const inset=k+slope*e;
     if(s<t+2||e>d-t-2||u<inset+2||v>w-inset-2)badEdge();
     const edge=(q.w-front)/2+slope*(a.y+a.outerH/2);
     if(a.x-a.outerW/2<edge+2||q.w-a.x-a.outerW/2<edge+2)badEdge();
     put(u,v,s,e,f==='top'?h-deep:0,f==='top'?h:deep);
    }
   }else{
    if(f==='back')put(w-t-v,w-t-u,d-deep,d,h-t-e,h-t-s);
    if(f==='left'||f==='right'){
     const left=f==='left',lo=left?d-v:u,hi=left?d-u:v;
     if(cuty<t+2||hi>d-t-2)badEdge();
     put(left?0:w-deep,left?deep:w,lo,hi,h-e,h-s);
    }
    if(f==='top'||f==='bottom'){
     if(e>d-t-2)badEdge();
     put(t+u,t+v,s,e,f==='top'?h-deep:0,f==='top'?h:deep);
    }
   }
   for(const v of local){
    const [xa,xb,ya,yb]=v.xy.b;
    if(xa<-.001||xb>w+.001||ya<-.001||yb>d+.001||v.z0<-.001||v.z1>h+.001)fail('Einbautiefe überschreitet das Gehäuse.');
    if(f==='back'&&ya<(joint||top?t:0)||f==='front'&&yb>d-t||['left','pair'].includes(f)&&xa<t&&xb>w-t||f==='right'&&xa<t||
     f==='top'&&v.z0<t||f==='bottom'&&v.z1>h-t)badEdge();
    for(const o of section)if(xb>o.x0&&xa<o.x1&&Machining.overlap(shape(poly(ya,yb,v.z0,v.z1)),o.yz,.01))fail('Einbauraum kollidiert mit '+o.name+'.');
    for(const o of obstacles)if(meet(v,o))fail('Einbauraum kollidiert mit '+o.name+'.');
    for(const o of parts)if((o.f!==f||o.a===a)&&meet(v,o.v))fail('Einbautiefe kollidiert mit '+o.v.name+'.');
    parts.push({v,f,a});
   }
  };
 }
 function view(q){
  const orientation={left:'Außenansicht links · Front rechts',right:'Außenansicht rechts · Front links',back:'Außenansicht von hinten',top:'Von oben · Frontkante bei Y = 0',bottom:'Innenseite · Frontkante bei Y = 0',pair:'Beide Seiten · Vorderkante bei X = 0',lids:'Boden und Deckel · Vorderkante bei Y = 0',front:'Außenansicht von vorn'};
  return orientation[q.paFace]+' · Maße ab linker oberer Ecke des Rohlings.';
 }
 return {list,space,panels,view};
})();
