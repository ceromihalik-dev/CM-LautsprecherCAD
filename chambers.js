'use strict';
// Horizontal partitions run between the two side panels, from front to rear.
// Layout distances use the same top-left external datum as the front DXF.
globalThis.Chambers=(()=>{
 const sum=xs=>xs.reduce((a,b)=>a+b,0);
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const round=n=>+n.toFixed(3);
 const valid=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
 const active=p=>!!(p.multi&&p.bass&&p.tweet&&[1,2].includes(p.extra?.length)&&p.extra.every(g=>g.driver.role!=='Hochton'));
 function groups(p){
  return [{driver:p.bass,qty:p.count,key:'lf'},...p.extra.map((g,i)=>({...g,key:'e'+i})),{driver:p.tweet,qty:p.tweetCount||1,key:'ht'}];
 }
 const diameter=d=>d.outer||d.cut||40;
 const vent=(p,g,axis='h')=>g.key==='lf'&&p.type==='Bassreflex'?Ports.geometry(p)[axis]:0;
 // At each edge both the flange and the panel behind the cutout need clearance.
 const widthFor=(p,g,n)=>Math.max(diameter(g.driver),(g.driver.cut||0)+2*p.t)+10+(n-1)*(diameter(g.driver)+8);
 const columns=(p,g)=>{
  let n=g.qty;
  while(n>1&&widthFor(p,g,n)>p.w)n--;
  return n;
 };
 function required(p,g){
  const n=Math.ceil(g.qty/columns(p,g)),br=vent(p,g);
  return Math.ceil(n*(diameter(g.driver)+6)+6+(br?br+6:0));
 }
 function fixedCells(p,fit=false){
  return groups(p).slice(1).map((g,i)=>{
   const h=p.multi.heights?.[i],loss=p.multi.losses?.[i],min=required(p,g);
   const height=valid(h,0.1,3500)?(fit?Math.max(h,min):h):min;
   return {...g,height,loss:valid(loss,0,500)?loss:(g.key==='ht' ? .12 : round(.35*g.qty))};
  });
 }
 // Model the LF chamber as a standalone box. Both adjacent panels have the
 // same thickness, independent of the vertical position of this chamber.
 function bassBox(p,cells){
  const q={...p,tweet:null,extra:[],pos:null};
  if(active(p))q.h=p.h-sum((cells||fixedCells(p)).map(c=>c.height+p.t));
  delete q.multi;
  return q;
 }
 // The electrical index, the vertical stack and the saved hole sequence are
 // independent. Assign only y in stack order, never rearrange electrical data.
 function layout(p){
  const cells=fixedCells(p),q=bassBox(p,cells);
  const lf={key:'lf',driver:p.bass,qty:p.count,height:q.h-2*p.t,loss:p.loss};
  const chambers=[lf,...cells],byKey=new Map(chambers.map(c=>[c.key,c]));
  const stack=p.multi.stack??[...byKey.keys()].reverse();
  if(!Array.isArray(stack)||stack.length!==chambers.length||
     new Set(stack).size!==chambers.length||chambers.some(c=>!stack.includes(c.key)))
   throw Error('Jeder Weg muss genau einmal in der Kammerreihenfolge vorkommen.');
  const partitions=[];
  let y=p.t;
  for(const key of stack){
   const c=byKey.get(key);
   c.y=y;
   y+=c.height;
   if(key!==stack.at(-1))partitions.push({y});
   y+=p.t;
  }
  return {cells,lf,q,chambers,partitions};
 }
 const levels=p=>active(p)?layout(p).partitions.map(o=>o.y):[];
 function depthFor(p,v){
  const q=bassBox(p);
  if(q.h<=2*q.t||q.w<=2*q.t)return NaN;
  return (Box.baseDepthFor||Box.depthFor)(q,v);
 }
 function centers(p,c){
  const br=vent(p,c),size=diameter(c.driver);
  const singleColumn=c.qty*(size+6)+6+(br?br+6:0);
  const cols=singleColumn<=c.height?1:columns(p,c);
  const rows=Math.ceil(c.qty/cols);
  const gap=(c.height-rows*size-br)/(rows+1+Number(br>0));
  const coords=[];
  for(let i=0;i<c.qty;i++){
   const row=Math.floor(i/cols),n=Math.min(cols,c.qty-row*cols);
   const x=p.w/2+(i%cols-(n-1)/2)*(size+8);
   const y=c.y+(row+1)*gap+size*(row+.5);
   coords.push({x:round(x),y:round(y)});
  }
  if(br)coords.push({x:round(p.w/2),y:round(c.y+c.height-gap-br/2)});
  return coords;
 }
 function solve(p,baseSolve=Box.baseSolve||Box.solve){
  if(!active(p))return baseSolve(p);
  const {cells,lf,q,chambers,partitions}=layout(p);
  const iw=p.w-2*p.t,id=p.d-2*p.t,errors=[],tips=[];
  for(const c of cells){
   const d=c.driver;
   c.gross=iw*id*c.height/1e6;
   c.net=c.gross-c.loss;
   if(c.net<=0)errors.push(d.model+' · Einbauten belegen die gesamte Kammer. Höhe oder Tiefe vergrößern.');
   const canSim=c.key!=='ht'&&d.fs&&d.qts&&d.vas&&c.net>0&&iw>0&&id>0;
   c.sim=canSim?Box.transfer(d,c.qty,c.net):null;
   if(!c.sim&&c.key!=='ht')tips.push(d.model+' · Für die geschlossene Kammer fehlen T/S-Werte oder ein positives Nettovolumen.');
  }
  if(lf.height<=0)errors.push('Für die Basskammer bleibt keine Höhe. Gehäuse vergrößern oder andere Kammern verkleinern.');
  // The front-hole sequence is project data. Retain the old order even when
  // the vertical order differs: HT, e0, e1, LF, optional port.
  const sorted=[cells.at(-1),...cells.slice(0,-1),lf];
  let index=0;
  const entries=[];
  for(const c of sorted){
   const positions=centers(p,c).map(v=>p.pos?p.pos[index++]:v);
   if(c.key==='lf'){
    q.pos=positions.map(o=>({x:o.x,y:o.y-lf.y+p.t}));
    continue;
   }
   const d=c.driver;
   if(!d.cut||!d.outer||!d.depth)errors.push(d.model+' benötigt '+[!d.outer&&'Außen-Ø',!d.cut&&'Ausschnitt',!d.depth&&'Einbautiefe'].filter(Boolean).join(', ')+'. Über Daten → Als Kopie ändern ergänzen.');
   if(d.depth>id)errors.push(d.model+' ist tiefer als der freie Innenraum.');
   positions.forEach(({x,y},j)=>entries.push({
    x,y,key:c.key,kind:c.key==='ht'?'tw':'extra',label:d.model+(c.qty>1?' '+(j+1):''),
    d:d.cut||0,outer:diameter(d),depth:d.depth||0,...(d.mount?{mount:d.mount}:{})
   }));
  }
  const r=baseSolve(q);
  Object.assign(lf,{gross:r.gross,net:r.net,sim:r.sim});
  for(const e of r.entries)entries.push(Ports.position(p,{...e,key:'lf',y:p.pos?.[entries.length]?.y??round(e.y+lf.y-p.t)}));
  for(const [i,e] of entries.entries()){
   if(e.mount)continue;
   const c=chambers.find(v=>v.key===e.key);
   const v=Math.min(e.y-c.y,c.y+c.height-e.y),h=Math.min(e.x,p.w-e.x);
   if(v<(e.h??e.d)/2+.1)errors.push(e.label+' · Ausschnitt außerhalb der zugehörigen Kammer oder am Trennboden. Position und Kammerhöhe prüfen.');
   if(h<Ports.width(e)/2||Math.min(e.y,p.h-e.y)<Ports.height(e)/2||h-(e.w??e.d)/2<p.t+.1)errors.push(e.label+' liegt zu nah am Rand. Position oder Gehäusemaße ändern.');
   for(let j=0;j<i;j++){
    const a=entries[j];
    if(Ports.overlap(a,e))errors.push(a.label+' und '+e.label+' überschneiden sich oder haben weniger als 1 mm Abstand.');
   }
  }
  const ih=p.h-2*p.t;
  const panels=[
   {name:'Front',w:p.w,h:p.h,qty:1,holes:entries.map(Ports.hole)},
   {name:'Rückwand',w:p.w,h:p.h,qty:1,holes:[]},
   {name:'Seite',w:id,h:p.h,qty:2,holes:[]},
   {name:'Boden / Deckel',w:iw,h:id,qty:2,holes:[]},
   {name:'Trennboden',w:iw,h:id,qty:partitions.length,holes:[],levels:partitions.map(o=>o.y)}
  ];
  const surface=sum(panels.map(q=>q.w*q.h*q.qty))*p.boxes/1e6;
  tips.push('Trennböden umlaufend luftdicht verleimen. Die Kabeldurchführungen jeder Kammer abdichten. Einbauten je Kammer nachmessen.');
  if(ih>450)tips.push('Große freie Flächen verstreben. Volumen der Streben bei den Einbauten abziehen.');
  return {...r,ih,panels,entries,surface,chambers,partitions,
   totalGross:sum(chambers.map(c=>c.gross)),totalNet:sum(chambers.map(c=>c.net)),
   errors:[...new Set([...errors,...r.errors])],tips:[...new Set([...r.tips,...tips])]};
 }
 function fit(p,baseSolve=Box.baseSolve||Box.solve,goalNet=0){
  if(!active(p))return p;
  p.pos=null;
  const all=groups(p),lf=all[0],br=p.type==='Bassreflex',t=p.t;
  const minDepth=Math.max(60,...all.map(g=>2*t+8+(g.driver.depth||0)));
  const minWidth=Math.max(60,...all.map(g=>widthFor(p,g,1)));
  const original={w:p.w,h:p.h,d:p.d,heights:p.multi.heights};
  const goal=valid(goalNet,.1,10000)?goalNet:0;
  if(goal)p.target=round(goal);
  for(let pass=0;pass<15;pass++){
   p.w=clamp(Math.max(original.w,Math.ceil(Math.max(minWidth,vent(p,lf,'w')+2*t+10))),60,3000);
   p.multi.heights=original.heights;
   let cells=fixedCells(p,true);
   const fixedHeight=()=>sum(cells.map(c=>c.height+t));
   // Width is allowed to grow if several large units cannot stack vertically.
   while(p.w<3000&&fixedHeight()+required(p,lf)+2*t>3500){
    const choices=all.filter(g=>columns(p,g)<g.qty).map(g=>widthFor(p,g,columns(p,g)+1));
    if(!choices.length)break;
    p.w=Math.min(3000,Math.max(p.w+1,Math.ceil(Math.min(...choices))));
    cells=fixedCells(p,true);
   }
   p.multi.heights=cells.map(c=>Math.min(3500,c.height));
   p.multi.losses=cells.map(c=>c.loss);
   const overhead=fixedHeight()+2*t,iw=p.w-2*t;
   const minLF=required(p,lf);
   let hLF=Math.max(minLF,original.h-overhead);
   let d=Math.max(minDepth,original.d);
   if(goal&&iw>0){
    const {C,k,end}=Box.portSpec(p);
    const portL=br?C/goal-end:0;
    const gross=goal+p.loss+(br?k*Math.max(0,portL-t):0);
    const area=gross*1e6/iw;
    // Prefer a free diameter behind the vent if the baffle can be short
    // enough. Otherwise keep the fit warning from the LF solver.
    const needed=Math.max(minDepth,br?portL+t+Ports.geometry(p).equiv:0);
    const maxLF=Math.floor(overhead+area/(needed-2*t))-overhead;
    hLF=Math.max(minLF,Math.min(maxLF,Math.max(hLF,area/(d-2*t))),area/(2500-2*t));
   }
   const height=overhead+hLF;
   p.h=clamp(Math.abs(height-original.h)<1e-7?original.h:Math.ceil(height-1e-8),60,3500);
   if(goal&&p.h>overhead&&iw>0)d=Math.max(minDepth,depthFor(p,goal));
   p.d=clamp(round(d),60,2500);
   if(!br||p.h<=overhead||iw<=0)break;
   const raw=(p.h-overhead)*iw*(p.d-2*t)/1e6-p.loss;
   const before=p.port;
   if(pass<14&&Ports.custom(p)&&Ports.enlarge(p,raw))continue;
   if(pass<14&&!Ports.custom(p))while(p.port<400){
    const {C,end}=Box.portSpec(p);
    if(C/Math.max(.1,raw)-end>=t+.01)break;
    p.port=Math.min(400,Math.floor(p.port)+1);
   }
   if(before!==p.port)continue;
   const low=bassBox(p);
   const fits=d=>{const r=baseSolve({...low,d});return r.net>0&&r.L<=d-t-6;};
   if(!fits(p.d)&&fits(2500)){
    let a=p.d,b=2500;
    for(let i=0;i<20;i++){const m=(a+b)/2;if(fits(m))b=m;else a=m;}
    p.d=Math.ceil(b*100)/100;
   }
   break;
  }
  return p;
 }
 return Object.freeze({active,solve,fit,bassBox,depthFor,levels});
})();
