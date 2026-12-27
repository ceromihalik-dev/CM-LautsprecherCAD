'use strict';
// Editing a driver group is one undoable operation including geometry and port changes.
globalThis.Assembly=(()=>{
 const keyOf=d=>d?[d.brand,d.model,d.ohm,d.source,d.kind||'Hersteller',...Object.keys(Box.attributes).map(k=>d[k])].join('|'):'';
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v)),round=n=>+n.toFixed(2);
 function base(p){
  const r=Box.solve(p);
  return {w:p.w,h:p.h,d:p.d,port:p.port,count:p.count||1,net:r.net>0?r.net:p.target,...Ports.read(p)};
 }
 // A single centre line is preferred. If the stack exceeds the maximum panel
 // height use multiple columns, preserving the original numbering in CAD.
 function layout(es,p,a){
  const clear=e=>Math.max(7,(e.d-e.outer)/2+p.t+4);
  const margin=Math.max(clear(es[0]),clear(es.at(-1)));
  const minW=Math.ceil(Math.max(...es.map(e=>Ports.width(e)+2*clear(e))));
  const minH=Math.ceil(es.reduce((v,e)=>v+Ports.height(e),0)+margin*(es.length+1));
  p.pos=null;
  p.w=clamp(Math.max(a.w,minW),60,3000);
  p.h=clamp(Math.max(a.h,minH),60,3500);
  if(minH<=3500)return;
  // A wide slot spans the columns. Reserving one slot-sized square per
  // driver would reject otherwise feasible rows of woofers.
  const vent=es.at(-1)?.shape&&es.at(-1).kind==='br'?es.at(-1):null;
  const grid=vent?es.slice(0,-1):es;
  const edge=Math.max(...es.map(clear)),diam=Math.max(...grid.map(q=>q.outer)),pitch=diam+edge;
  const footer=vent?edge+vent.h:0;
  const rows=Math.floor((3500-edge-footer)/pitch);
  if(rows<1)return;
  const cols=Math.ceil(grid.length/rows),width=Math.ceil(cols*pitch+edge);
  if(width>3000)return;
  p.w=Math.max(p.w,width);p.h=Math.max(a.h,Math.ceil(Math.ceil(grid.length/cols)*pitch+edge+footer));
  p.pos=grid.map((e,i)=>{
   const inRow=Math.min(cols,grid.length-Math.floor(i/cols)*cols);
   return {x:round(p.w/2+(i%cols-(inRow-1)/2)*pitch),y:round(edge+diam/2+Math.floor(i/cols)*pitch)};
  });
  if(vent)p.pos.push({x:p.w/2,y:round(p.h-edge-vent.h/2)});
 }
 function fit(before,p){
  p.pos=null;
  if(p.count!==4&&p.wire==='2 × 2')p.wire='Parallel';
  if(globalThis.Wiring){
   if(!Wiring.options(p.count||1).includes(p.wire))p.wire='Parallel';
   for(const g of p.extra||[])if(g.wire&&!Wiring.options(g.qty).includes(g.wire))delete g.wire;
   if(p.tweetWire&&!Wiring.options(p.tweetCount||1).includes(p.tweetWire))delete p.tweetWire;
  }
  if(!p.auto){delete p.sizing;return;}
  if(!p.bass){delete p.sizing;return;}
  const a=p.sizing=before.sizing||base(before);
  const factor=p.count/a.count,target=a.net*factor,br=p.type==='Bassreflex';
  if(Ports.custom(p))Ports.scale(p,a,br?Math.sqrt(factor):1);
  else p.port=br?clamp(round(a.port*Math.sqrt(factor)),10,400):a.port;
  p.target=clamp(round(target),.1,10000);
  if(p.multi&&Chambers.active(p)){
   p.w=a.w;p.h=a.h;p.d=a.d;
   Chambers.fit(p,Box.baseSolve,target);return;
  }
  for(let iter=0;iter<15;iter++){
   const es=Box.solve(p).entries;
   layout(es,p,a);
   const minDepth=Math.max(0,...es.filter(q=>q.kind!=='br').map(q=>q.depth))+2*p.t+8;
   p.d=clamp(Math.max(minDepth,round(Box.depthFor(p,target))),60,2500);
   if(!br)break;
   // A deep driver can impose a larger volume than requested. Increase vent
   // area if necessary so the physical vent reaches through the front.
   const minimum=(p.w-2*p.t)*(p.h-2*p.t)*(p.d-2*p.t)/1e6-p.loss;
   if(iter<14&&Ports.custom(p)&&Ports.enlarge(p,minimum))continue;
   if(!Ports.custom(p)&&p.port<400&&iter<14){
    const original=p.port;
    while(p.port<400){
     const {C,end}=Box.portSpec(p);
     if(C/Math.max(.1,minimum)-end>=p.t+.01)break;
     p.port=Math.min(400,Math.floor(p.port)+1);
    }
    if(p.port!==original)continue;
   }
   const fits=d=>{const s=Box.solve({...p,d});return s.net>0&&s.L<=d-p.t-6;};
   if(!fits(p.d)&&fits(2500)){
    let lo=p.d,hi=2500;
    for(let i=0;i<18;i++){const m=(lo+hi)/2;if(fits(m))hi=m;else lo=m;}
    p.d=Math.ceil(hi);
   }
   break;
  }
  if(p.w===a.w&&p.h===a.h&&Math.abs(p.d-a.d)<.015)p.d=a.d;
 }
 function edit(p,action,key,value){
  const next=structuredClone(p);
  next.extra??=[];next.auto??=true;
  const groups=Box.groups(next),g=groups.find(q=>q.key===key);
  function put(d,qty=1){
   if(d.role!=='Hochton'&&!next.bass){next.bass=d;next.count=qty;return;}
   if(d.role==='Hochton'&&(!next.tweet||keyOf(next.tweet)===keyOf(d))){
    const n=next.tweet?(next.tweetCount||1)+qty:qty;next.tweet=d;
    if(n>1)next.tweetCount=n;
    return;
   }
   if(d.role!=='Hochton'&&keyOf(next.bass)===keyOf(d)){next.count+=qty;return;}
   const found=next.extra.find(q=>keyOf(q.driver)===keyOf(d));
   if(found)found.qty+=qty;else next.extra.push({driver:d,qty});
  }
  function remove(){
   if(key==='lf'){next.bass=null;next.count=0;}
   else if(key==='ht'){next.tweet=null;delete next.tweetCount;delete next.tweetWire;}
   else next.extra.splice(Number(key.slice(1)),1);
  }
  if(action==='add')put(value);
  else if(action==='fit'){delete next.sizing;next.auto=true;}
  else {
   if(!g)throw Error('Gruppe fehlt.');
   if(action==='remove')remove();
   if(action==='replace'){
    if((key==='ht'&&value.role!=='Hochton')||(key==='lf'&&value.role==='Hochton'))throw Error('Für diesen Platz passt der Chassistyp nicht.');
    if(key==='lf')next.bass=value;
    else if(key==='ht')next.tweet=value;
    else if(next.multi&&value.role!=='Hochton')next.extra[Number(key.slice(1))].driver=value;
    else {remove();put(value,g.qty);}
   }
   if(action==='count'){
    if(!Number.isInteger(value)||value<0||value>10)throw Error('Bis zu zehn Chassis je Gruppe.');
    if(!value)remove();
    else if(key==='lf')next.count=value;
    else if(key==='ht'){next.tweetCount=value;}
    else next.extra[Number(key.slice(1))].qty=value;
   }
   if(action==='main'&&key.startsWith('e')&&g.driver.role!=='Hochton'){
    remove();const old=next.bass,n=next.count;next.bass=g.driver;next.count=g.qty;
    if(old)put(old,n);
   }
  }
  for(const ht of [false,true]){
   if(ht?next.tweet:next.bass)continue;
   const i=next.extra.findIndex(q=>(q.driver.role==='Hochton')===ht);
   if(i>=0){const q=next.extra.splice(i,1)[0];put(q.driver,q.qty);}
  }
  if(Box.size(next)>12)throw Error('Maximal zwölf Chassis je Box. Reduziere zuerst eine Gruppe.');
  if(Box.groups(next).some(g=>g.qty>10))throw Error('Maximal zehn gleiche Chassis pro Gruppe.');
  if(next.multi){
   if(!Multi.eligible(next)){delete next.multi;delete next.sizing;}
   else if(next.extra.length!==p.extra.length||action==='main'||action==='replace'){
    const original=p.multi;
    next.multi=Multi.defaults(next);
    if(p.extra.length===next.extra.length&&action==='replace'){
      if(original.stack)next.multi.stack=[...original.stack];next.multi.heights=[...original.heights];next.multi.losses=[...original.losses];
    }
   }
  }
  fit(action==='fit'?next:p,next);
  return next;
 }
 return {edit,fit,base,keyOf};
})();
