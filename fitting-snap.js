'use strict';
// Coordinates are in the local view of the panel. Only top/bottom use
// the same X direction. Left/right and front/back must be reflected.
globalThis.FittingSnap=(()=>{
 const pair={left:'right',right:'left',front:'back',back:'front',top:'bottom',bottom:'top'};
 function project(a,f){
  if(!a||!f||(f.mate?f.mate!==a.face:pair[a.face]!==f.id))return null;
  return {x:f.sameX||['top','bottom'].includes(f.id)?a.x:+(f.w-a.x).toFixed(6),y:a.y};
 }
 function candidates(f,parts,index=-1){
  return parts.flatMap((a,i)=>{
   const at=project(a,f);
   return i!==index&&at?[{...at,index:i,label:a.label}]:[];
  });
 }
 function find(pos,f,parts,index,mode,tolerance){
  const q={...pos},guides=[];
  if(mode==='off'||!f)return {q,guides};
  if(mode!=='center'){
   const near=candidates(f,parts,index).map(v=>({...v,distance:Math.hypot(pos.x-v.x,pos.y-v.y)}))
    .filter(v=>v.distance<=tolerance).sort((a,b)=>a.distance-b.distance)[0];
   if(near)return {q:{x:near.x,y:near.y},guides:['x','y'],label:'Gegenüber · '+near.label};
  }
  if(mode==='opposite')return {q,guides};
  for(const [axis,mid] of [['x',f.w/2],['y',f.h/2]]){
   const lines=[mid];
   if(mode==='all'){
    parts.forEach((v,i)=>{if(i!==index&&v.face===f.id)lines.push(v[axis]);});
    lines.push(...(f.holes||[]).map(h=>h[axis]));
   }
   const dist=x=>Math.abs(pos[axis]-x),best=lines.sort((a,b)=>dist(a)-dist(b))[0];
   if(dist(best)<=tolerance){q[axis]=best;guides.push(axis);}
  }
  const center=guides.length&&guides.every(a=>q[a]===(a==='x'?f.w:f.h)/2);
  return {q,guides,label:guides.length?(center?'Mitte ':'Flucht ')+guides.join(' + ').toUpperCase():''};
 }
 return {pair,project,candidates,find};
})();
