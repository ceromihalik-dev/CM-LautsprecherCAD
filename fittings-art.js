'use strict';
// Inset hardware, drawn in the coordinate system of its loose panel.
// Keep gradient names local to each instance: an editor and several print
// views may all be mounted in the same HTML document.
globalThis.fittingArt=(()=>{
 let serial=0;
 const kind=label=>{
  const l=String(label||'').toLowerCase();
  if(/griff|handle/.test(l))return 'handle';
  if(/spea[kc]|speak-on|nl[248]|nc3[fm]|nj3|pa-buchse/.test(l))return 'socket';
  if(/terminal|anschluss|klemme|polklemme/.test(l))return 'terminal';
  if(/stativ|flansch|hochständer/.test(l))return 'mount';
  if(/lüft|lueft|ventil|gitter|ventilation/.test(l))return 'vent';
  if(/kabel|durchführung|durchfuehrung|tülle/.test(l))return 'grommet';
  return 'cutout';
 };
 return function fittingArt(item,selected=false,plain=false){
  if(!item)return '';
  if(item.mount)return fitArt(item,plain,selected);
  const {x,y,w}=item,round=item.shape==='circle',h=round?w:item.h;
  const outerW=item.outerW??w,outerH=item.outerH??(round?outerW:h);
  if(!Number.isFinite(x)||!Number.isFinite(y)||![w,h,outerW,outerH].every(n=>Number.isFinite(n)&&n>0))return '';
  const type=kind(item.label),id='cmlFit'+(++serial)+'_';
  // Min dimension = 100. Pads and screws stay circular on non-square parts.
  const turn=!round&&outerH>outerW;
  const scale=Math.min(outerW,outerH)/100,W=(turn?outerH:outerW)/scale,H=(turn?outerW:outerH)/scale;
  const ow=W/2,oh=H/2,cw=(turn?h:w)/scale,ch=(turn?w:h)/scale;
  const outerRound=round&&Math.abs(W-H)<.01;
  const rgb=name=>'url(#'+id+name+')';
  let defs='',body='';
  function gradient(name,stops,radial=false){
   const el=radial?'radialGradient':'linearGradient';
   defs+='<'+el+' id="'+id+name+'" '+(radial?'cx=".4" cy=".29" r=".72"':'x1="0" y1="0" x2="0" y2="1"')+'>'+
    stops.map((s,i)=>'<stop offset="'+i/(stops.length-1)+'" stop-color="'+s+'"/>').join('')+'</'+el+'>';
   return rgb(name);
  }
  const style=(fill,stroke,sw)=>'fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"';
  const circle=(r,fill,stroke='none',sw=1,X=0,Y=0)=>`<circle cx="${X}" cy="${Y}" r="${r}" ${style(fill,stroke,sw)}/>`;
  const rect=(a,b,r,fill,stroke='none',sw=1,X=0,Y=0)=>`<rect x="${X-a/2}" y="${Y-b/2}" width="${a}" height="${b}" rx="${r}" ${style(fill,stroke,sw)}/>`;
  const shape=(a,b,isRound,r,...args)=>isRound?circle(a/2,...args):rect(a,b,r,...args);
  const path=(d,stroke,sw,fill='none')=>`<path d="${d}" stroke-linecap="round" stroke-linejoin="round" ${style(fill,stroke,sw)}/>`;
  const group=(X,Y,g)=>`<g transform="translate(${X} ${Y})">${g}</g>`;
  const start=`<g transform="translate(${x} ${y})" data-fitting-kind="${type}"><g transform="scale(${scale})${turn?' rotate(90)':''}">`;
  const selectedColor=plain?'#007969':'#24e6c6';
  if(plain){
   const ink=selected?'#008778':'var(--fit-ink,#007568)',guide='var(--fit-measure,#748593)';
   const edge=outerW>w||outerH>h;
   if(edge)body+='<g stroke-dasharray="6 4">'+shape(W,H,outerRound,0,'none',guide,1.3)+'</g>';
   body+=shape(cw,ch,round,0,'var(--fit-panel,#f2f7f8)',ink,1.5);
   body+='<g stroke-dasharray="8 3 2 3">'+path(`M${-ow-4} 0H${ow+4} M0 ${-oh-4}V${oh+4}`,guide,1)+'</g>';
   body=body.replaceAll('stroke-width="','vector-effect="non-scaling-stroke" stroke-width="');
  }else if(type==='cutout'){
   const cut=gradient('cut',['#100d0b','#30271f','#4d3c2a']);
   body+=shape(cw,ch,round,0,cut,'#684d36',1.5);
   body+=shape(cw*.94,ch*.94,round,0,'#111419','#151413',.5);
  }else{
   const plate=gradient('plate',['#505861','#2b3036','#20242a','#30353c']);
   const rim=gradient('rim',['#929ca6','#414951','#0b0e11','#11161b']);
   const cup=gradient('cup',['#050709','#101419','#20272d','#424b53']);
   const metal=gradient('metal',['#222831','#b7c1c8','#5c676f','#31383e','#13191e']);
   const bolt=gradient('bolt',['#d6dee1','#69747b','#2d363d'],true);
   const charcoal='#0b0f13';
   const frame=(delta,fill,stroke,sw)=>shape(W-delta,H-delta,outerRound,Math.max(1,8-delta*.35),fill,stroke,sw);
   // Three narrow nested edges give the plate a rolled rim without shadows
   // outside the actual mounting footprint.
   body+=frame(1,charcoal,'#131517',1)+frame(3,rim,'#626b72',.6)+frame(6,plate,'#1a1d21',.85);
   const screw=circle(3.55,'#1a1c20','#77838a',.5)+circle(2.45,bolt,'#030507',.6)+path('M-1.6 0H1.6 M0 -1.6V1.6','#13181c',.85);
   function screws(){
    if(outerRound){
     const n=type==='mount'?6:4;
     for(let j=0;j<n;j++){
      const a=(j+.5)*2*Math.PI/n;
      body+=group(Math.cos(a)*42,Math.sin(a)*42,screw);
     }
    }else{
     for(const i of [-1,1])for(const j of [-1,1])body+=group(i*(ow-8.5),j*(oh-8.5),screw);
     if(W>150)for(const j of [-1,1])body+=group(0,j*(oh-8.5),screw);
     if(H>150)for(const i of [-1,1])body+=group(i*(ow-8.5),0,screw);
    }
   }
   if(type==='handle'){
    const bar=gradient('grip',['#10141a','#6f7982','#3f474f','#252b31','#11151a','#07090b']);
    body+=rect(W-27,H-24,12,rim,charcoal,1.4)+rect(W-32,H-30,10,cup,'#121518',1);
    body+=rect(W-40,H-41,9,'#0b0f12','#101417',1);
    body+=rect(W-29,23,6,'#06080b','none',0,0,4);
    for(const dir of [-1,1])body+=rect(15,35,5,plate,'#101317',1,dir*(ow-19),0);
    body+=rect(W-33,19,4,bar,'#070a0d',1);
    for(const dir of [-1,1])body+=rect(6,22,1.8,metal,charcoal,.8,dir*(ow-20),0);
   }else if(type==='terminal'){
    body+=shape(W-26,H-26,outerRound,9,cup,'#77808a',.75)+shape(W-35,H-35,outerRound,7,'#15191d',charcoal,1);
    const gold=gradient('gold',['#ffe3a2','#c59949','#805320'],true);
    const red=gradient('red',['#ff756e','#d72028','#7b0a15'],true),black=gradient('black',['#899099','#31373c','#101419'],true);
    const vertical=H>W*1.14,spacing=(vertical?H:W)*.165;
    for(const dir of [-1,1]){
     const pin=circle(14.5,charcoal,'#383d42',1)+circle(12.4,dir===1?red:black,'#070a0c',1)+
      circle(7.7,gold,'#594022',.7)+circle(4.7,'#27211b','#edc882',.9)+circle(3,'#080a0b');
     const symbol=path('M-3.1 0 H3.1'+(dir===1?' M0 -3.1 V3.1':''),'#d7dcdf',1.55);
     body+=group(vertical?0:dir*spacing,vertical?dir*spacing:0,pin+group(vertical?-19:0,vertical?0:-19,symbol));
    }
   }else if(type==='socket'){
    const blue=gradient('blue',['#73caff','#1679c6','#153e6d']);
    body+=circle(38,rim,charcoal,1)+circle(33,blue,'#151c22',1.1)+circle(28,cup,'#090d11',1);
    body+=rect(12,8,2,'#0b1115','none',0,0,-27)+circle(19,plate,'#05080b',1.5)+circle(8,charcoal,'#515b63',1);
    for(let i=0;i<4;i++)body+='<g transform="rotate('+(i*90+45)+')">'+rect(5,9,1.3,metal,'#0c1015',1,0,-18)+'</g>';
   }else if(type==='mount'){
    body+=circle(35.5,plate,charcoal,1.6)+circle(31,rim,'#77828c',.8)+circle(26,cup,charcoal,1)+circle(21,'#06080a');
   }else if(type==='vent'){
    const louver=gradient('slat',['#96a1a8','#48535b','#2b3338','#13171b']);
    body+=shape(W-25,H-25,outerRound,6,'#090d11','#68747b',.9);
    const n=Math.max(4,Math.min(16,Math.round((H-30)/11)));
    for(let j=0;j<n;j++){
     const v=(j-(n-1)/2)*(H-35)/n;
     const span=outerRound?2*Math.sqrt(35*35-v*v):W-33;
     body+=rect(span,(H-35)*.59/n,1.8,louver,'none',0,0,v);
    }
   }else{
    body+=circle(39,rim,charcoal,1)+circle(34,cup,'#0d1014',.9)+circle(29,plate,charcoal,1.5)+circle(23,'#0d1014','#606c74',.8);
    for(let j=0;j<6;j++)body+='<g transform="rotate('+(j*60)+')">'+path('M0 0 V-20','#030506',2.2)+'</g>';
    body+=circle(9,'#020304','#232a31',.9);
   }
   if(type!=='grommet')screws();
  }
  if(selected){
   const circular=type==='cutout'?round:outerRound;
   body+=shape(W+6,H+6,circular,5,'none','#113c40',4.2)+shape(W+6,H+6,circular,5,'none',selectedColor,2.7);
  }
  return start+(defs?'<defs>'+defs+'</defs>':'')+body+'</g></g>';
 };
})();
