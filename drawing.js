'use strict';
// Orthografische Projektion, Modellmaß Millimeter. Die Zeichenebene der Front
// benutzt denselben Maßstab und Ursprung wie die Bohrtabelle.
function enclosure(p,r,view,W=700,H=460,uid='m'){
 const {w,h,d,t}=p,{front,zoom,angle,pitch,explode,plain}=view;
 const a=front?0:angle*Math.PI/180,b=front?0:pitch*Math.PI/180;
 const c=Math.cos(a),s=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
 const z=explode&&!front?Math.max(w,d)*.32:0;
 const k=Math.max(.001,zoom*Math.min((W-136)/(w*c+(d+z)*s),(H-94)/(h*cb+(w*s+(d+z)*c)*sb)));
 const ox=(W-(w*c+(d+z)*s)*k)/2+12,oy=(H-(h*cb+(w*s-(d+z)*c)*sb)*k)/2;
 const xy=(x,y,j=0)=>[ox+(x*c+j*s)*k,oy+(y*cb+(x*s-j*c)*sb)*k];
 const fmtpt=pts=>pts.map(q=>xy(...q).join(',')).join(' ');
 const color=plain?'#24445b':'var(--dim)',line=plain?'#758895':'var(--measure)',accent=plain?'#00635d':'var(--accent)';
 const url=id=>'url(#'+uid+id+')',edge='#3c2a22',stroke='#302118';
 // Reuse the fitting editor's local mm coordinates. The front already has
 // its own projection group. The two remaining visible faces stay attached
 // to the body when the front is pulled forward.
 function fittings(face,matrix){
  if(!Array.isArray(p.accessories)||typeof globalThis.fittingArt!=='function')return '';
  let g='';
  p.accessories.forEach((item,index)=>{
   if(item?.face!==face)return;
   const art=globalThis.fittingArt(item,false,front);
   if(!art)return;
   g+='<g data-fitting-index="'+index+'">'+art;
   if(front){
    const label='Z'+(index+1);
    const dims=item.shape==='circle'?'Ø '+fmt(item.w,2):fmt(item.w,2)+' × '+fmt(item.h,2);
    const full=label+' · '+dims;
    const available=(item.outerW??item.w)*k;
    const caption=available>full.length*6.8+6?full:label;
    if(available>caption.length*6.8+2&&(item.outerH??item.h??item.w)*k>=15)
     g+='<text x="'+item.x+'" y="'+(item.y+3.8/k)+'" text-anchor="middle" font-family="Mono,monospace" font-size="'+11/k+'" fill="'+color+'" stroke="'+(plain?'#fff':'var(--panel)')+'" stroke-width="'+(3/k)+'" paint-order="stroke">'+caption+'</text>';
   }
   g+='</g>';
  });
  if(!g)return '';
  const transform=matrix?' transform="matrix('+matrix.join(' ')+')"':'';
  const print=!plain&&front?' style="--fit-ink:var(--accent);--fit-measure:var(--measure);--fit-panel:var(--panel)"':'';
  return '<g data-fitting-face="'+face+'"'+transform+print+'>'+g+'</g>';
 }
 function gradient(id,colors,radial=false){
  const tag=radial?'radialGradient':'linearGradient';
  return '<'+tag+' id="'+uid+id+'" '+(radial?'cx=".5" cy=".5" fx=".46" fy=".42"':'x1="0" x2=".28" y1="0" y2="1"')+'>'+colors.map((v,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+v+'"/>').join('')+'</'+tag+'>';
 }
 const rings=(radius,fill,stroke='none',sw=1)=>'<circle r="'+radius+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
 function speaker(e){
  if(e.mount)return fitArt(e,front);
  if(e.kind==='br'&&e.shape){
   const outline=Ports.outline(e),{x,y,w,h}=e;
   const body=(pts,fill,stroke,sw)=>'<polygon points="'+pts.join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw/k+'"/>';
   const edges=body(outline,front?(plain?'#f0f5f7':'var(--panel)'):url('rim'),front?accent:edge,1.3);
   if(front)return edges+'<path d="M'+(x-w/2-5)+' '+y+'h'+(w+10)+' M'+x+' '+(y-h/2-5)+'v'+(h+10)+'" fill="none" stroke="'+line+'" stroke-width="'+.8/k+'" stroke-dasharray="9 3 2 3"/>';
   return edges+body(e.innerPoints,url('port'),'#07090b',.7);
  }
  let g='<g transform="translate('+e.x+' '+e.y+') scale('+e.outer/200+')">';
  if(front)return g+rings(100,'none',line,1.3)+rings(e.d/e.outer*100,plain?'#f0f5f7':'var(--panel)',accent,2)+'<path d="M-112 0H112M0 -112V112" fill="none" stroke="'+line+'" stroke-width=".8" stroke-dasharray="9 3 2 3"/></g>';
  if(e.kind==='br')return g+rings(100,url('rim'),edge,2)+rings(94,url('port'))+rings(p.port/e.outer*88,'#07090b')+'</g>';
  g+='<g transform="translate(2 2)">'+rings(101,'#1c130a80')+'</g>'+rings(100,url('rim'),'#11141a',1.8)+rings(97,url('case'),'#495057')+rings(87,'#111419','#535962',.7);
  const N=e.kind==='tw'?4:8;
  for(let i=0;i<N;i++)g+='<g transform="rotate('+(i+.5)*360/N+') translate(0 -92)">'+rings(3.55,'#16191b','#60636a',.6)+rings(2.7,url('metal'))+'<path d="M-1.6 0H1.6 M0 -1.6V1.6" stroke="#181a1d" stroke-width="1.1"/></g>';
  if(e.kind==='tw')g+=rings(86,url('case'))+rings(66,'#191c21','#46494b')+rings(62,url('cone'))+rings(35,'#0e1114','#6c7279',1)+rings(29,url('dome'));
  else{
   g+=rings(86,url('rubber'))+rings(69,url('cone'),'#111317',1.7);
   for(let j=35;j<68;j+=2.8)g+=rings(j,'none','#0a0d111c',.75);
   g+=rings(34,'#0d0e10')+rings(32,url('dome'),'#535964',.55);
  }
  return g+'</g>';
 }
 function polygon(pts,fill,sw=1){return '<polygon points="'+fmtpt(pts)+'" stroke-linejoin="round" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';}
 function dimension(P,Q,dx,dy,label){
  const [x,y]=xy(...P),[u,v]=xy(...Q),X=x+dx,Y=y+dy,U=u+dx,V=v+dy;
  const rot=Math.atan2(V-Y,U-X)*180/Math.PI;
  const size=12,mid=(X+U)/2,my=(Y+V)/2;
  const text=fmt(label,2)+' mm';
  return '<g stroke="'+line+'" stroke-width="1" fill="none"><path d="M'+x+' '+y+' L'+(x+dx*1.22)+' '+(y+dy*1.22)+' M'+u+' '+v+' L'+(u+dx*1.22)+' '+(v+dy*1.22)+' M'+X+' '+Y+'L'+U+' '+V+'"/><path stroke="'+color+'" d="M'+(X-3)+' '+(Y+4)+'l6 -8 M'+(U-3)+' '+(V+4)+'l6 -8"/></g><g transform="translate('+mid+' '+my+') rotate('+rot+')"><rect x="'+(-text.length*3.9-4)+'" y="-10" width="'+(text.length*7.8+8)+'" height="20" rx="4" fill="'+(plain?'white':'var(--desk)')+'"/><text y="4" text-anchor="middle" fill="'+color+'" font-family="Mono,monospace" font-size="'+size+'">'+text+'</text></g>';
 }
 const wood=p.material==='MDF'?['#c8a47e','#b58f69','#c9a580']:['#e1ba8c','#c09668','#d9af7d'];
 let grain='';
 for(let i=0;i<45;i++){
  const g=(i*17.784)%102;
  grain+='<path d="M'+g+' 0 q'+(1+Math.sin(i)*1.5)+' 36 0 65 T'+g+' 130" fill="none" stroke="'+(i%4?'#6c3e1a':'#ffe5bd')+'" stroke-opacity="'+(.08+i%5*.024)+'" stroke-width="'+(.16+i%4*.19)+'"/>';
 }
 let html='<svg xmlns="http://www.w3.org/2000/svg" aria-label="Gehäuseansicht" width="100%" height="100%" viewBox="0 0 '+W+' '+H+'"><defs>'+
 gradient('face',wood)+gradient('side',['#94704c','#846343','#6d5038'])+gradient('top',['#e8c79e','#c5a17a'])+
 gradient('rim',['#979ea5','#393d42','#06090c'])+gradient('case',['#363a3e','#1c1e22','#292c32'])+gradient('metal',['#91979a','#414347'])+
 gradient('rubber',['#17191b','#101215','#111418','#101215','#141618','#131519','#111214','#121418','#1b1d21','#494d51','#181a1e'],true)+
 gradient('cone',['#14171a','#212328','#303338','#54595f'])+gradient('port',['#101010','#000','#111316','#303337','#0f1114'],true)+
 '<radialGradient id="'+uid+'dome" cx=".35" cy=".22" r=".8"><stop stop-color="#777e86"/><stop offset=".42" stop-color="#3c4148"/><stop offset="1" stop-color="#0b0d10"/></radialGradient>'+
 '<pattern id="'+uid+'wood" width="102" height="130" patternUnits="userSpaceOnUse">'+grain+'</pattern></defs>';
 const F=z+t,R=z+d;
 if(!front){
  const side=[[w,0,F],[w,0,R],[w,h,R],[w,h,F]],top=[[0,0,F],[0,0,R],[w,0,R],[w,0,F]];
  html+=polygon(side,url('side'))+polygon(top,url('top'))+polygon(side,url('wood'),.5)+polygon(top,url('wood'),.5);
  // Right: (x,y) -> (w,y,F+x). Lid: (x,y) -> (t+x,0,F+y).
  html+=fittings('right',[s*k,-c*sb*k,0,cb*k,...xy(w,0,F)]);
  html+=fittings('top',[c*k,s*sb*k,s*k,-c*sb*k,...xy(t,0,F)]);
  html+=polygon([[0,0,F],[w,0,F],[w,h,F],[0,h,F]],'#ab865f');
  if(z>0){
   // The inner walls are visible only through the opening. Unclipped, the
   // left inner wall reaches over the lid and obscures its recessed fittings.
   const aperture=[[t,t,F],[w-t,t,F],[w-t,h-t,F],[t,h-t,F]];
   html+='<defs><clipPath id="'+uid+'opening"><polygon points="'+fmtpt(aperture)+'"/></clipPath></defs><g clip-path="'+url('opening')+'">';
   html+=polygon([[t,t,F],[w-t,t,F],[w-t,h-t,F],[t,h-t,F]],'#443122');
   html+=polygon([[t,t,F],[w-t,t,F],[w-t,h-t,F],[t,h-t,F]],url('wood'));
   html+=polygon([[t,t,F],[t,t,R-t],[t,h-t,R-t],[t,h-t,F]],'#684c34');
   html+=polygon([[t,h-t,F],[t,h-t,R-t],[w-t,h-t,R-t],[w-t,h-t,F]],'#8f6645');
   for(const q of [...(r.partitions||[])].reverse()){
    const y=q.y;
    html+=polygon([[t,y,F],[w-t,y,F],[w-t,y,R-t],[t,y,R-t]],'#d2a57a')+polygon([[t,y,F],[w-t,y,F],[w-t,y+t,F],[t,y+t,F]],'#ab7341');
   }
   html+='</g>';
   for(const e of r.entries.filter(e=>e.kind==='br'&&e.depth>0)){
    // Project the duct from the rear face of the baffle to its free end.
    const edge=e.shape?Ports.outline(e):Ports.points(p,e.x,e.y);
    const rear=edge.map(([x,y])=>[x,y,e.depth]);
    html+=polygon(rear,'#16191d',.5);
    for(let i=0;i<edge.length;i++){
     const j=(i+1)%edge.length,from=[...edge[i],t],to=[...edge[j],t];
     const [x,y]=xy(...from),[u,v]=xy(...to),[dx,dy]=xy(...rear[i]);
     if((u-x)*(dy-y)-(v-y)*(dx-x)>=0)continue;
     const shade=26+Math.round(26*(Math.abs(u-x)/Math.max(.001,Math.hypot(u-x,v-y))));
     const rgb='rgb('+shade+','+(shade+4)+','+(shade+9)+')';
     html+='<polygon points="'+fmtpt([from,to,rear[j],rear[i]])+'" fill="'+rgb+'" stroke="'+rgb+'" stroke-width=".6"/>';
    }
   }
  }
  html+=polygon([[w,0,0],[w,0,t],[w,h,t],[w,h,0]],'#916946')+polygon([[0,0,0],[0,0,t],[w,0,t],[w,0,0]],'#e3bc90');
 }
 html+='<g transform="matrix('+[c*k,s*sb*k,0,cb*k,ox,oy].join(' ')+')"><rect width="'+w+'" height="'+h+'" fill="'+(front?plain?'#fff':'var(--stock)':url('face'))+'" stroke="'+(front?color:edge)+'" stroke-width="'+(1/k)+'"/>';
 if(front)html+='<rect x="'+t+'" y="'+t+'" width="'+r.iw+'" height="'+r.ih+'" fill="none" stroke="'+line+'" stroke-dasharray="6 4" stroke-width="'+(.9/k)+'"/>';
 else html+='<rect width="'+w+'" height="'+h+'" fill="'+url('wood')+'" opacity="'+(p.material==='MDF'?.25:1)+'" stroke="#ffedc983" stroke-width="'+(.7/k)+'"/>';
 if(front)for(const q of r.partitions||[])html+='<rect x="'+t+'" y="'+q.y+'" width="'+r.iw+'" height="'+t+'" fill="#da9a45" fill-opacity="0.6" stroke="#bc8035" stroke-width="'+(.8/k)+'"/>';
 html+=fittings('front');
 for(const [i,e] of r.entries.entries()){
  html+='<g data-hole="'+i+'" style="cursor:'+(front?'move':'inherit')+'">'+speaker(e);
  if(front)html+='<text x="'+e.x+'" y="'+(e.y+4/k)+'" text-anchor="middle" font-family="Mono,monospace" font-size="'+12/k+'" fill="'+color+'" stroke="'+(plain?'#fff':'var(--panel)')+'" stroke-width="'+(4/k)+'" paint-order="stroke">'+(i+1)+' · '+(e.kind==='br'&&e.shape?fmt(e.w,2)+' × '+fmt(e.h,2):'Ø '+fmt(e.d))+'</text>';
  html+='</g>';
 }
 html+='</g>';
 if(view.dims){
  html+=dimension([0,h,0],[w,h,0],0,27,w)+dimension([0,h,0],[0,0,0],-32,0,h);
  if(!front)html+=dimension([w,h,z],[w,h,R],18,21,d);
 }
 return {svg:html+'</svg>',ox,oy,k};
}
function chart(series,{mini=false,wide=false,delay=false,print=false,W=650,H=250,id='plot',start=10,end=wide?20000:500,adaptive=false}={}){
 const x0=mini?36:48,x1=W-21,y0=mini?10:17,y1=H-(mini?24:32);
 const ceiling=adaptive?Math.max(6,6*Math.ceil((1+Math.max(...Array.from({length:421},(_,i)=>series[0].fn(start*(end/start)**(i/420)))))/6)):6;
 const ymin=delay?0:mini?-24:-36,ymax=delay?Math.ceil(Math.max(10,...Array.from({length:200},(_,i)=>Math.max(...series.map(a=>a.fn(10*50**(i/199))))))/5)*5:ceiling;
 const ink=print?'#415464':'var(--muted)',grid=print?'#d8dee5':'var(--line)';
 const xf=f=>x0+(x1-x0)*Math.log(f/start)/Math.log(end/start),yf=g=>y1-(y1-y0)*(g-ymin)/(ymax-ymin);
 let h='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" data-chart="'+id+'" width="100%" height="100%" font-family="Mono,monospace" font-size="'+(mini?10:11)+'" fill="'+ink+'">';
 const ticks=wide?[10,20,50,100,200,500,1000,2000,5000,10000,20000]:[10,20,30,50,80,120,200,300,500];
 for(const fr of new Set([start,...ticks,end])){
  if(fr<start||fr>end||fr>start&&xf(fr)-x0<32||fr<end&&x1-xf(fr)<32)continue;
  const x=xf(fr);
  h+='<path d="M'+x+' '+y0+'V'+y1+'" stroke="'+grid+'"/><text text-anchor="middle" x="'+x+'" y="'+(y1+17)+'">'+(fr>=1000?fr/1000+'k':fmt(fr,1))+'</text>';
 }
 for(let i=ymax;i>=ymin-.001;i-=delay?ymax/5:adaptive&&ymax>12?12:6){
  const y=yf(i);h+='<path d="M'+x0+' '+y+'H'+x1+'" stroke="'+(i===0?ink:grid)+'"/><text x="'+(x0-8)+'" y="'+(y+3.5)+'" text-anchor="end">'+fmt(i,1)+'</text>';
 }
 if(!delay)h+='<path d="M'+x0+' '+yf(-3)+'H'+x1+'" stroke="'+ink+'" opacity=".65" stroke-dasharray="4 5"/>';
 h+='<defs><clipPath id="crop'+id+'"><rect x="'+x0+'" y="'+y0+'" width="'+(x1-x0)+'" height="'+(y1-y0)+'"/></clipPath></defs><g clip-path="url(#crop'+id+')">';
 for(const [j,l] of series.entries()){
  let path='';
  for(let i=0;i<=420;i++){
   const fr=start*(end/start)**(i/420);path+=(i?'L':'M')+xf(fr).toFixed(2)+' '+yf(l.fn(fr)).toFixed(2);
  }
  if(j===0&&!print)h+='<path d="'+path+' V'+y1+' H'+x0+'Z" fill="'+l.color+'" opacity=".075"/>';
  h+='<path d="'+path+'" stroke="'+l.color+'" stroke-width="'+(j?1.8:2.4)+'" '+(l.dash?'stroke-dasharray="5 4"':'')+' fill="none"/>';
 }
 return h+'</g><g class="cursor"></g></svg>';
}
