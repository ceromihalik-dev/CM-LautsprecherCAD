/* CM LautsprecherCAD · passive Drei- und Vierwegeweichen. SI units internally. */
(() => {
 'use strict';
 const TAU=2*Math.PI;
 const fmt=v=>String(+v.toPrecision(5)).replace('.',',');
 const between=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
 const reciprocal=(r,i)=>{
   const d=r*r+i*i;
   if(!Number.isFinite(d)||d===0)throw RangeError('Keine endliche Lösung. Impedanz und Messwerte prüfen.');
   return [r/d,-i/d];
 };
 function suggest(drivers){
   if(!Array.isArray(drivers)||![3,4].includes(drivers.length))throw RangeError('Drei oder vier Wege in aufsteigender Reihenfolge angeben.');
   const targets=drivers.length===3?[400,3000]:[100,600,3000];
   // Empirical starting values only. Fs is a lower-bound hint, not a power rating.
   return targets.map((target,i)=>{
     const upper=drivers[i+1],lower=drivers[i];
     const fs=upper?.fs||0,high=i===targets.length-1;
     const min=fs*(high?2.5:2);
     const aperture=lower?.sd?Math.sqrt(4*lower.sd/Math.PI)/100:0;
     const beam=aperture?343/aperture:Infinity;
     const raw=Math.max(min,Math.min(target,beam));
     const step=raw>=1000?50:raw>=200?10:5;
     return Math.max(20,Math.min(18000/2**(targets.length-1-i),step*Math.ceil(raw/step)));
   }).reduce((f,v)=>{f.push(Math.max(v,2*(f.at(-1)||0)));return f;},[]);
 }

 // Net names are shared by the circuit model, physical board and SPICE export.
 function design({freqs,order,ohms,boxes=1,polarities}={}){
   if(!Array.isArray(ohms)||![3,4].includes(ohms.length)||!Array.isArray(freqs)||freqs.length!==ohms.length-1||
      ![1,2].includes(order)||!Number.isInteger(boxes)||boxes<1||boxes>100||
      !Array.from(ohms).every(r=>between(r,1e-5,1e4))||
      !Array.from(freqs).every((f,i)=>between(f,20,20000)&&(!i||f>freqs[i-1])))
     throw RangeError('Drei oder vier positive Lasten und aufsteigende Trennfrequenzen von 20 Hz bis 20 kHz angeben.');
   const n=ohms.length,two=order===2,k=two?Math.SQRT2:1;
   if(polarities==null)polarities=ohms.map((_,i)=>two&&i%2?-1:1);
   if(!Array.isArray(polarities)||polarities.length!==n||!Array.from(polarities).every(v=>v===1||v===-1))
     throw RangeError('Pro Weg eine Polung +1 oder −1 angeben.');
   polarities=[...polarities];freqs=[...freqs];ohms=[...ohms];
   const raw={},parts=[],counts={L:0,C:0};
   const rows=ohms.map((r,i)=>{
     const a=TAU*(freqs[i-1]||0),b=TAU*(freqs[i]||0);
     const row={i,r,name:!a?'Tiefpass':!b?'Hochpass':'Bandpass',out:'OUT'+(i+1),series:[],shunt:[]};
     const add=(what,type,v)=>{
       if(!(Number.isFinite(v)&&v>0))throw RangeError('Unzulässiger Bauteilwert.');
       const ref=type+(++counts[type]),coil=type==='L';
       const value=coil?fmt(v*1e3)+' mH':fmt(v*1e6)+' µF';
       const description='Weg '+(i+1)+' · '+(what==='series'?'in Reihe':'parallel zum Chassis')+' · '+(coil?'Spule, Raster 50 mm':'bipolar, Raster 35 mm');
       raw[ref]=v;
       const item={ref,value,description};
       parts.push(item);row[what].push({...item,v,type});
     };
     if(!a){
       add('series','L',k*r/b);
       if(two)add('shunt','C',1/(k*r*b));
     }else if(!b){
       add('series','C',1/(k*r*a));
       if(two)add('shunt','L',k*r/a);
     }else{
       // p = (s² + a·b) / ((b−a)·s). Zs = k R p, Yp = p / (k R) for order 2.
       const bandwidth=b-a;
       add('series','L',k*r/bandwidth);
       add('series','C',bandwidth/(k*r*a*b));
       if(two){
         add('shunt','C',1/(k*r*bandwidth));
         add('shunt','L',k*r*bandwidth/(a*b));
       }
     }
     row.series.forEach((v,j)=>{v.a=j?'MID'+(i+1):'IN';v.b=j===row.series.length-1?row.out:'MID'+(i+1);});
     row.shunt.forEach(v=>{v.a=row.out;v.b='RET';});
     return row;
   });
   const pins=i=>polarities[i]<0?'1 an − und 2 an +':'1 an + und 2 an −';
   parts.push({ref:'J1',value:'Eingang',description:'Verstärker · 1 an + und 2 an −'},
    ...rows.map(({i,name})=>({ref:'J'+(i+2),value:'Weg '+(i+1),description:name+' · '+pins(i)})));
   function point(f,loads){
     if(!between(f,1e-4,1e8))throw RangeError('Positive Frequenz von 0,0001 Hz bis 100 MHz angeben.');
     if(loads!=null&&(!Array.isArray(loads)||loads.length!==n))throw RangeError('Für jeden Weg die komplexe Impedanz angeben.');
     const w=TAU*f;
     let real=0,imag=0;
     const branches=rows.map(({i,r,series,shunt})=>{
       const z=loads==null?[r,0]:loads[i];
       if(!Array.isArray(z)||z.length!==2||!Number.isFinite(z[0])||!Number.isFinite(z[1]))throw RangeError('Ungültige komplexe Last.');
       const [g,h]=reciprocal(z[0],z[1]);
       let X=0,B=h;
       for(const {v,type} of series)X+=type==='L'?w*v:-1/(w*v);
       for(const {v,type} of shunt)B+=type==='C'?w*v:-1/(w*v);
       // H = 1/(1+jX·Y), Y_in = H·Y for each branch.
       const [u,v]=reciprocal(1-X*B,X*g);
       real+=g*u-B*v;
       imag+=B*u+g*v;
       return [u,v];
     });
     return {branches,input:reciprocal(real,imag)};
   }
   const response=f=>point(f).branches.map(z=>20*Math.log10(Math.hypot(...z)));
   const impedance=f=>Math.hypot(...point(f).input);
   const minimum={hz:20,ohm:Infinity};
   const testAt=hz=>{const ohm=impedance(hz);if(ohm<minimum.ohm)Object.assign(minimum,{ohm,hz});};
   for(let i=0;i<=600;i++)testAt(20*10**(i/200));
   freqs.forEach(testAt);
   for(let i=1;i<freqs.length;i++)testAt(Math.sqrt(freqs[i-1]*freqs[i]));
   const notes=[
     'Die elektrische Auslegung nimmt ideale Bauteile und ohmsche Lasten an. Die akustische Summe und die Mindestimpedanz am aufgebauten System nachmessen.',
     'Butterworth, '+order+'. Ordnung je Flanke. Die Bandpässe verwenden abgestimmte LC-Kreise. Trennfrequenzen, Belastbarkeit und Polung anhand der realen Chassis prüfen.',
     'Prototyp mit Sollwerten. Vor der Fertigung Bauteilgrößen, Strom, Spannungsfestigkeit, Spulenwiderstände und Einbauplatz prüfen.'
   ];
   const schematic=schematicSvg(rows,polarities,freqs);
   const pcb=layout(rows,two);
   const board=boardSvg(pcb),dim=[pcb.W,pcb.H];
   const spice=['* CM LautsprecherCAD - '+n+'-way crossover, nominal resistive loads','V1 IN 0 AC 1'];
   for(const {i,r,out,series,shunt} of rows){
     for(const v of [...series,...shunt])spice.push([v.ref,v.a,v.b==='RET'?'0':v.b,v.v].join(' '));
     spice.push('R'+(i+1)+' '+out+' 0 '+r);
   }
   spice.push('.ac dec 100 10 100000','.print ac '+rows.map(({out})=>'vdb('+out+')').join(' '),'.end','');
   const details=[
     'CM LautsprecherCAD · '+n+' Wege · '+freqs.map(f=>fmt(f)+' Hz').join(' / '),
     'Pro Gehäuse eine Platine an einem Verstärkerkanal. Gesamtzahl '+boxes+'. Die Gerber-Daten beschreiben eine Platine.',
     ...notes,'',
     'Nennlasten je Weg in Ω · '+ohms.map(fmt).join(' / '),
     'Kleinster berechneter Impedanzbetrag im Raster von 20 Hz bis 20 kHz · '+fmt(minimum.ohm)+' Ω bei '+fmt(minimum.hz)+' Hz.',
     'Die SPICE-Netzliste zeigt die ungepolten Filterausgänge. Polung am jeweiligen Lautsprecheranschluss umsetzen.',
     'Oberes Lötauge an J1 bis J'+(n+1)+' ist Pin 1 (+), unteres ist Pin 2 (−, gemeinsamer Rückleiter zum Verstärker).',
     ...parts.map(p=>p.ref+'  '+p.value+'  '+p.description),'',
     'Platine '+dim.join(' × ')+' mm, FR4 1,6 mm. Zwei Kupferlagen, 3 mm Leiterbahnen unten, oben nur Lötaugen. Kupferdicke nach Strom und Erwärmung wählen.',
     'Bohrungen 1,6 mm für Bauteile, 2 mm für Anschlussdrähte, Lötaugen Ø 5 mm. Vier mechanische Bohrungen Ø 3,2 mm im Abstand von 5 mm zu den Kanten.',
     'Spulen bis 40 × 40 mm. Kondensatoren bis 27 × 21 mm, lange Seite parallel zur Anschlussachse. Raster beziehen sich auf die herausgeführten Drähte.',
     'Einbauhöhe prüfen. Achsen benachbarter Spulen rechtwinklig ausrichten. Leitungen zugentlasten, Bauteile gegen Vibration sichern.',
     'Größere Bauteile erfordern ein angepasstes Layout und neu erzeugte Fertigungsdaten. KiCad-Layout und SVG-Schaltplan getrennt pflegen.',
     'Gerber RS-274X in mm, 4.6, positive Maskenöffnungen. Excellon metrisch mit Dezimalpunkt. Gemeinsamer Nullpunkt links unten. Nicht spiegeln.',
     'Vor Bestellung alle Lagen und Bohrungen gemeinsam im CAM-Viewer kontrollieren. Keine Fertigungsfreigabe.'
   ];
   const files={
     'Schaltplan.svg':schematic,'Bestueckung.svg':board,
     'Stueckliste.csv':'\ufeffReferenz;Je Platine;Gesamt;Wert;Beschreibung\r\n'+parts.map(p=>[p.ref,1,boxes,p.value,p.description].join(';')).join('\r\n')+'\r\n',
     'Hinweise.txt':details.join('\r\n')+'\r\n','Weiche.cir':spice.join('\n'),'Weiche.kicad_pcb':kicad(pcb),...cam(pcb)
   };
   return {parts,raw,polarities,schematic,board,dim,notes,files,point,response,impedance,minimum};
 }
  const ink='#203249', muted='#50657c', teal='#007b75', blue='#285db4';

  const path=(p,c,w)=>'<path d="M'+p.map(v=>v.join(' ')).join('L')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
  const text=(x,y,t,size,c=ink,weight=500,anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+t+'</text>';
  const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  const rect=(x,y,w,h,fill,stroke,sw,r)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
  const svg=(w,h,s,alt)=>'<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+alt+'" font-family="Segoe UI, Arial, sans-serif" viewBox="0 0 '+w+' '+h+'"><rect width="100%" height="100%" fill="white"/>'+s+'</svg>';

  // All drawing coordinates in mm, top view, y down. CAM files use a common lower-left origin.
  function cam({pads,lines,silk,holes,edges,H}) {
    const xy=([x,y])=>'X'+Math.round(x*1e6)+'Y'+Math.round((H-y)*1e6);
    const trace=p=>p.map((pt,i)=>xy(pt)+(i?'D01*':'D02*')).join('\n');
    const flash=pads.map(({x,y})=>xy([x,y])+'D03*').join('\n');
    const layer=(ap,body,more='')=>['G04 CM LautsprecherCAD prototype*','%FSLAX46Y46*%','%MOMM*%','%LPD*%','%ADD10C,'+ap+'*%',more,'G01*','D10*',body,'M02*',''].filter((s,i)=>s||i!==5).join('\n');
    const mask=layer(5.2,flash+'\nD11*\n'+holes.map(pt=>xy(pt)+'D03*').join('\n'),'%ADD11C,3.400*%');
    const drill=(dia,p)=>['M48','METRIC','T01C'+dia.toFixed(3),'%','G90','G05','T01',...p.map(([x,y])=>'X'+x.toFixed(3)+'Y'+(H-y).toFixed(3)),'M30',''].join('\n');
    return {
      'Weiche-F_Cu.gtl':layer(5,flash),
      'Weiche-B_Cu.gbl':layer(5,flash+'\nD11*\n'+lines.map(({p})=>trace(p)).join('\n'),'%ADD11C,3.000*%'),
      'Weiche-F_Mask.gts':mask,
      'Weiche-B_Mask.gbs':mask,
      'Weiche-F_Silkscreen.gto':layer(0.35,silk.map(trace).join('\n')),
      'Weiche-Edge_Cuts.gm1':layer(0.1,trace(edges)),
      'Weiche-PTH.drl':['M48','METRIC','T01C1.600','T02C2.000','%','G90','G05',...[1.6,2].flatMap((d,i)=>['T0'+(i+1),...pads.filter(p=>p.drill===d).map(p=>'X'+p.x.toFixed(3)+'Y'+(H-p.y).toFixed(3))]),'M30',''].join('\n'),
      'Weiche-NPTH.drl':drill(3.2,holes)
    };
  }

  // Board format readable from KiCad 6. Segments and pad positions use the same geometry as CAM.
  function kicad({lines,components,nets,holes,edges}) {
    const out=['(kicad_pcb (version 20211014) (generator cm_lautsprechercad)',
      '(general (thickness 1.6)) (paper "A3")',
      '(layers (0 "F.Cu" signal) (31 "B.Cu" signal) (36 "B.SilkS" user "b.silkscreen") (37 "F.SilkS" user "f.silkscreen") (38 "B.Mask" user) (39 "F.Mask" user) (44 "Edge.Cuts" user) (48 "B.Fab" user) (49 "F.Fab" user))',
      '(setup (pad_to_mask_clearance 0.1))', ...nets.map((n,i)=>'(net '+i+' "'+n+'")')];
    const xy=([x,y])=>(x+25)+' '+(y+12);
    const seg=(p,cb)=>p.slice(1).forEach((q,i)=>out.push(cb('(start '+xy(p[i])+') (end '+xy(q)+')')));
    const fp=(ref,val,x,y,pads,art=[])=>{
      const local=([ax,ay])=>(ax-x)+' '+(ay-y);
      const artwork=art.flatMap(p=>p.slice(1).map((q,i)=>'(fp_line (start '+local(p[i])+') (end '+local(q)+') (layer "F.SilkS") (width 0.35))'));
      out.push('(footprint "CM_'+ref+'" (layer "F.Cu") (at '+xy([x,y])+')',
        '(attr through_hole)',
        '(fp_text reference "'+ref+'" (at 0 -3.5) (layer "F.Fab") hide (effects (font (size 1 1) (thickness 0.15))))',
        '(fp_text value "'+val+'" (at 0 3.5) (layer "F.Fab") hide (effects (font (size 1 1) (thickness 0.15))))',
        ...artwork,...pads,')');
    };
    for(const {ref,x,y,value,pair,silk:art} of components) fp(ref,value,x,y,pair.map(p=>'(pad "'+p.pin+'" thru_hole circle (at '+(p.x-x)+' '+(p.y-y)+') (size 5 5) (drill '+p.drill+') (layers "*.Cu" "*.Mask") (net '+p.net+' "'+nets[p.net]+'"))'),art);
    holes.forEach(([x,y],i)=>fp('H'+(i+1),'3.2 mm',x,y,['(pad "" np_thru_hole circle (at 0 0) (size 3.2 3.2) (drill 3.2) (layers "*.Cu" "*.Mask"))']));
    for(const {net,p} of lines) seg(p,d=>'(segment '+d+' (width 3) (layer "B.Cu") (net '+net+'))');
    seg(edges,d=>'(gr_line '+d+' (layer "Edge.Cuts") (width 0.1))');
    return out.join('\n')+'\n)\n';
  }

 function schematicSvg(rows,polarities,freqs){
   const H=rows.length*154+28;
   const symbol=(v,x,y,rotate,col)=>{
     const shape=v.type==='L'?'M-24 0a6 6 0 0 1 12 0a6 6 0 0 1 12 0a6 6 0 0 1 12 0a6 6 0 0 1 12 0':'M-24 0H-5M-5 -12V12M5 -12V12M5 0H24';
     return '<path transform="translate('+x+' '+y+') rotate('+rotate+')" d="'+shape+'" stroke="'+col+'" fill="none" stroke-width="2.6"/>';
   };
   let s='';
   for(const {i,r,name,series,shunt} of rows){
     const y=i*154,c=i%2?blue:teal,top=y+68,bottom=y+132;
     const band=(i===freqs.length?'ab ':i?'':'bis ')+(i?fmt(freqs[i-1])+' Hz':'')+(i&&i<freqs.length?' bis ':'')+(i<freqs.length?fmt(freqs[i])+' Hz':'');
     s+=rect(6,y+4,828,146,i%2?'#f3f7ff':'#effaf8',i%2?'#dce7fb':'#d5ebe7',1,10);
     s+=text(22,y+26,'Weg '+(i+1)+' · '+name,16,c,700,'start')+text(813,y+26,band+' · '+fmt(r)+' Ω',16,c,700,'end');
     let x=84;
     series.forEach((v,j)=>{
       const cx=series.length>1?166+j*158:245;
       s+=path([[x,top],[cx-24,top]],ink,2.1)+symbol(v,cx,top,0,c)+text(cx,top-18,v.ref+' · '+v.value,14,ink,600);
       x=cx+24;
     });
     s+=path([[x,top],[726,top]],ink,2.1)+path([[84,bottom],[726,bottom]],ink,2.1);
     shunt.forEach((v,j)=>{
       const cx=shunt.length>1?404+j*161:480;
       s+=path([[cx,top],[cx,top+8]],ink,2.1)+path([[cx,bottom-8],[cx,bottom]],ink,2.1)+symbol(v,cx,top+32,90,c);
       s+=dot(cx,top,3.8,ink)+dot(cx,bottom,3.8,ink)+text(cx+18,top+37,v.ref+' · '+v.value,14,ink,600,'start');
     });
     for(const pin of [1,2]){
       const py=pin===1?top:bottom;
       for(const px of [84,726])s+=dot(px,py,4.7,ink)+dot(px,py,2.3,'white');
       s+=text(72,py+5,'J1.'+pin+'  '+(pin===1?'+':'−'),14,ink,600,'end');
       s+=text(739,py+5,'J'+(i+2)+'.'+pin+'   W'+(i+1)+' '+((pin===1)===(polarities[i]>0)?'+':'−'),14,ink,600,'start');
     }
   }
   return svg(840,H,s+text(420,H-8,'J1 ist der gemeinsame Eingang. W1 bis W'+rows.length+' zeigen die Polung der Chassis.',14,muted),'Schaltplan der passiven Mehrwegeweiche');
 }

 function layout(rows,two){
   const W=two?236:164,H=58*rows.length+34;
   const holes=[[5,5],[W-5,5],[W-5,H-5],[5,H-5]],edges=[[0,0],[W,0],[W,H],[0,H],[0,0]];
   const nets=['','IN','RET',...rows.map(r=>r.out),...rows.filter(r=>r.series.length===2).map(r=>'MID'+(r.i+1))];
   const pads=[],components=[],lines=[],silk=[];
   const link=(name,...p)=>lines.push({net:nets.indexOf(name),p});
   const strokes={
     L:[[[0,0],[0,4],[2,4]]],C:[[[2,0],[0,0],[0,4],[2,4]]],J:[[[0,0],[2,0],[2,4],[0,4],[0,3]]],
     '1':[[[0,1],[1,0],[1,4]],[[0,4],[2,4]]],'2':[[[0,0],[2,0],[2,2],[0,2],[0,4],[2,4]]],
     '3':[[[0,0],[2,0],[2,4],[0,4]],[[0,2],[2,2]]],
     '4':[[[0,0],[0,2],[2,2]],[[2,0],[2,4]]],
     '5':[[[2,0],[0,0],[0,2],[2,2],[2,4],[0,4]]],
     '6':[[[2,0],[0,0],[0,4],[2,4],[2,2],[0,2]]],
     '+':[[[0,2],[2,2]],[[1,1],[1,3]]],'-':[[[0,2],[2,2]]]
   };
   function add({ref,value,a,b},x,y,u,v){
     const net=nets.indexOf(a),net2=nets.indexOf(b);
     if(net<1||net2<1)throw Error('Fehlendes Netz');
     const jack=ref[0]==='J',coil=ref[0]==='L';
     const pair=[[x,y,net],[u,v,net2]].map(([x,y,net],i)=>({x,y,net,ref,pin:i+1,drill:jack?2:1.6}));
     pads.push(...pair);
     const cx=(x+u)/2,cy=(y+v)/2;
     const bw=jack?0:coil?40:x===u?21:27,bh=jack?0:coil?40:x===u?27:21;
     const art=[];
     const label=(x,y,s)=>[...s].forEach((ch,i)=>strokes[ch].forEach(seg=>art.push(seg.map(([a,b])=>[x+a+i*4,y+b]))));
     if(jack){
       const left=ref==='J1',xx=x+(left?5:-7);
       label(xx,y-2,'+');label(xx,v-2,'-');label(x+(left?10:-16),cy-2,ref);
     }else{
       art.push([[cx-bw/2,cy-bh/2],[cx+bw/2,cy-bh/2],[cx+bw/2,cy+bh/2],[cx-bw/2,cy+bh/2],[cx-bw/2,cy-bh/2]]);
       label(cx-3,cy-2,ref);
     }
     silk.push(...art);
     components.push({ref,x,y,cx,cy,bw,bh,pair,value,silk:art});
   }
   const inlet=12,bus=W-9,port=W-20;
   add({ref:'J1',value:'Eingang',a:'IN',b:'RET'},inlet,H-22,inlet,H-12);
   const input=[],ret=[];
   for(const {i,out,series,shunt} of rows){
     const y=34+i*58,top=y-10,bottom=y+10;
     add({ref:'J'+(i+2),value:'Weg '+(i+1),a:out,b:'RET'},port,top,port,bottom);
     input.push([inlet,y]);ret.push([bus,bottom]);
     link('RET',[port,bottom],[bus,bottom]);
     let prev=[inlet,y];
     for(const v of series){
       const x=v.type==='L'?24:84,x2=v.type==='L'?74:119;
       add(v,x,y,x2,y);
       link(v.a,prev,[x,y]);
       prev=[x2,y];
     }
     const feed=[prev],returns=[];
     for(const v of shunt){
       const x=v.type==='L'?174:135,d=v.type==='L'?25:17.5;
       add(v,x,y-d,x,y+d);
       feed.push([x,y-d]);returns.push([x,y+d]);
     }
     link(out,...feed,[port,top]);
     if(returns.length)link('RET',...returns,[port,bottom]);
   }
   link('IN',...input,[inlet,H-22]);
   link('RET',...ret,[bus,H-12],[inlet,H-12]);
   return {W,H,pads,components,lines,nets,silk,edges,holes};
 }

 function boardSvg({W,H,pads,components,lines,nets,holes}){
   let s=rect(0,0,W,H,'#e6f4f1','#18685e',0.5,0);
   for(const [x,y] of holes)s+=dot(x,y,2,'#667b8a')+dot(x,y,1.6,'#fff');
   for(const {net,p} of lines)s+=path(p,net===1?'#bd8134':net===2?'#8299a9':nets[net].startsWith('MID')?'#8f61a8':'#36a699',3);
   for(const {x,y,pin,ref} of pads){
     s+=dot(x,y,2.5,'#694212')+dot(x,y,2.22,'#f3c464')+dot(x,y,ref[0]==='J'?1:0.8,'white');
     if(ref[0]==='J')s+=text(x+(ref==='J1'?6:-6),y+1.5,pin===1?'+':'−',4.2,ink,700);
   }
   for(const {ref,cx,cy,bw,bh,value,x} of components){
     if(!bw){
       const left=ref==='J1';
       s+=text(x+(left?11:-11),cy+1.35,ref,4,ink,700);
       s+=text(left?36:x,cy+(left?1.35:22),value,3.6,muted,600,left?'start':'middle');
     }else{
       const c=ref[0]==='L'?teal:blue;
       s+=rect(cx-bw/2,cy-bh/2,bw,bh,'#fff',c,0.5,1.5);
       if(ref[0]==='L')for(const r of [14.5,15.7,16.9,18.1])s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="#d7a353" stroke-width=".65"/>';
       s+=text(cx,cy-0.8,ref,4.5,c,700)+text(cx,cy+4.4,value,2.95,ink,600);
     }
   }
   return svg(W+12,H+27,text(6,7,'Bestückungsseite',4.4,ink,700,'start')+text(W+6,7,W+' × '+H+' mm',4.4,ink,700,'end')+
     '<g transform="translate(6 11)">'+s+'</g>'+text((W+12)/2,H+21,'Pin 1 oben · Pin 2 gemeinsamer Rückleiter · Polung laut Schaltplan',3.4,muted,600),'Platinenentwurf von oben');
 }
 globalThis.MFilter=Object.freeze({design,suggest});
})();
