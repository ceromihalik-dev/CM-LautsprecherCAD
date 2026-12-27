/* CM LautsprecherCAD · passives Zweiwegefilter, ein Kanal, ein gemeinsamer Rückleiter */
(() => {
  'use strict';
  const dim=[150,110], holes=[[5,5],[145,5],[145,105],[5,105]];
  const edges=[[0,0],[150,0],dim,[0,110],[0,0]];
  const nets=['','IN','RET','LOW','HIGH'];
  const ink='#203249', muted='#50657c', teal='#007b75', blue='#285db4';
  const num=n=>String(+Number(n).toPrecision(5)).replace('.',',');
  const path=(p,c,w)=>'<path d="M'+p.map(v=>v.join(' ')).join('L')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
  const text=(x,y,t,size,c=ink,weight=500,anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+t+'</text>';
  const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  const rect=(x,y,w,h,fill,stroke,sw,r)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
  const svg=(w,h,s,alt)=>'<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+alt+'" font-family="Segoe UI, Arial, sans-serif" viewBox="0 0 '+w+' '+h+'"><rect width="100%" height="100%" fill="white"/>'+s+'</svg>';

  function layout(two, values) {
    const pads=[], components=[], lines=[], silk=[];
    const link=(net,...p)=>lines.push({net,p});
    const add=(ref,x,y,x2,y2,n1,n2,bw,bh)=>{
      const pair=[[x,y,n1],[x2,y2,n2]].map(([x,y,net],i)=>({x,y,net,ref,pin:i+1,drill:ref[0]==='J'?2:1.6}));
      pads.push(...pair);
      const cx=(x+x2)/2, cy=(y+y2)/2;
      components.push({ref,x,y,cx,cy,bw,bh,pair,value:values[ref],silk:[]});

    };
    add('J1',10,47,10,57,1,2);
    add('J2',140,20,140,30,3,2);
    add('J3',140,73,140,83,4,2);
    add('L1',23,27,73,27,1,3,40,40);
    add('C2',31,78,66,78,1,4,27,21);
    if(two) {
      add('C1',103,10,103,45,3,2,21,27);
      add('L2',109,54,109,104,4,2,40,40);
    }
    link(1,[10,47],[10,40],[23,27]);
    link(1,[10,47],[31,68],[31,78]);
    link(3,[73,27],[86,27],[103,10],[130,10],[140,20]);
    link(4,[66,78],[85,78],[109,54],[121,54],[140,73]);
    link(2,[10,57],[10,94],[20,104],[109,104],[119,104],[140,83]);
    link(2,[140,83],[145,78],[145,35],[140,30]);
    if(two) link(2,[103,45],[125,45],[140,30]);
    // Vector lettering shared by Gerber and KiCad. Signs are electrical pin polarity, not driver polarity.
    const strokes={
      L:[[[0,0],[0,4],[2,4]]],C:[[[2,0],[0,0],[0,4],[2,4]]],J:[[[2,0],[2,4],[0,4],[0,3]]],
      '1':[[[0,1],[1,0],[1,4]],[[0,4],[2,4]]],'2':[[[0,0],[2,0],[2,2],[0,2],[0,4],[2,4]]],
      '3':[[[0,0],[2,0],[2,4],[0,4]],[[0,2],[2,2]]],
      '+':[[[0,2],[2,2]],[[1,1],[1,3]]],'-':[[[0,2],[2,2]]]
    };

    for (const {ref,cx,cy,x,y,bw,bh,silk:art} of components) {
      const label=(x,y,s)=>[...s].forEach((ch,i)=>strokes[ch].forEach(seg=>art.push(seg.map(([a,b])=>[x+a+i*4,y+b]))));
      if(bw) {
        art.push([[cx-bw/2,cy-bh/2],[cx+bw/2,cy-bh/2],[cx+bw/2,cy+bh/2],[cx-bw/2,cy+bh/2],[cx-bw/2,cy-bh/2]]);
        label(cx-3,cy-2,ref);
      }
      else {
        const lx=x===10?16:132;
        label(x===10?23:ref==='J3'?130.5:122,cy-2,ref);
        label(lx,y-2,'+');label(lx,y+8,'-');
      }
      silk.push(...art);
    }
    return {components,pads,lines,silk};
  }

  function boardSvg({components,pads,lines},two) {
    let a=rect(0,0,150,110,'#e6f4f1','#18685e',0.5,0);
    for(const [x,y] of holes) a+=dot(x,y,2.1,'#667b8a')+dot(x,y,1.6,'#fff');
    for(const {net,p} of lines) a+=path(p,['','#c68431','#89a3ae','#42aaa0','#6d92d3'][net],3);
    for(const {x,y,pin,ref} of pads) a+=dot(x,y,2.5,'#694212')+dot(x,y,2.22,'#f3c464')+dot(x,y,0.96,'white')+(ref[0]==='J'?text(x+(x===140?-5:5),y+1.1,pin===1?'+':'−',3.6,ink,700):'');
    // The reactive components have no polarity.
    for(const {ref,cx,cy,bw,bh,value,x} of components) {
      if(!bw) {
        if(ref==='J3'){a+=text(133.5,cy+1.4,ref,3.8,ink,700);continue;}
        const dx=x===10?26:125;
        a+=text(dx,cy-0.8,ref,3.8,ink,700)+text(dx,cy+3.1,value,3,muted,600);
      } else {
        const c=ref[0]==='L'?teal:blue;
        a+=rect(cx-bw/2,cy-bh/2,bw,bh,'#ffffff',c,0.4,1.5);
        if(ref[0]==='L') for(const r of [14.3,15.4,16.5,17.6]) a+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="#d7a353" stroke-width=".65"/>';
        a+=text(cx,cy-0.4,ref,4.7,c,700)+text(cx,cy+4.4,value,2.9,ink,600);
      }
    }
    return svg(166,132,text(8,6,'Bestückungsseite',4.2,ink,700,'start')+text(158,6,'150 × 110 mm',3.8,muted,600,'end')+'<g transform="translate(8 10)">'+a+'</g>'+text(83,127,'J3 Hochton  ·  Pin 1 (+) an HT '+(two?'−':'+')+'  ·  Pin 2 (−) an HT '+(two?'+':'−'),3.45,ink,600),'Platinenentwurf von oben');
  }

  function schematicSvg(two,v,lo,hi) {
    const symbol=(ref,x,y,vertical,c)=>{
      const d=ref[0]==='L'?'M-28 0 a7 7 0 0 1 14 0 a7 7 0 0 1 14 0 a7 7 0 0 1 14 0 a7 7 0 0 1 14 0':'M-28 0 H-5 M-5 -14 V14 M5 -14 V14 M5 0 H28';
      return '<path transform="translate('+x+' '+y+') rotate('+(vertical?90:0)+')" d="'+d+'" stroke="'+c+'" fill="none" stroke-width="3"/>';
    };
    const row=(y,h)=>{
      const c=h?blue:teal, a=h?'C2':'L1',b=h?'L2':'C1',j=h?'J3':'J2';
      let s=rect(6,y+4,668,146,h?'#f3f7ff':'#effaf8',h?'#dce7fb':'#d5ebe7',1,10);
      s+=text(22,y+29,h?'Hochpass':'Tiefpass',17,c,700,'start')+text(656,y+29,(h?'HT':'TT')+'  ·  '+num(h?hi:lo)+' Ω',16,c,700,'end');
      s+=path([[90,y+62],[202,y+62]],ink,2.4)+path([[258,y+62],[560,y+62]],ink,2.4)+path([[90,y+126],[560,y+126]],ink,2.4);
      s+=symbol(a,230,y+62,false,c)+text(230,y+41,a+'  ·  '+v[a],15,ink,600);
      if(two) {
        s+=path([[359,y+62],[359,y+66]],ink,2.4)+path([[359,y+122],[359,y+126]],ink,2.4)+symbol(b,359,y+94,true,c);
        s+=dot(359,y+62,4,ink)+dot(359,y+126,4,ink)+text(385,y+99,b+'  ·  '+v[b],15,ink,600,'start');
      }
      for(const pin of [1,2]){
        const py=y+(pin===1?62:126);
        s+=dot(90,py,5,ink)+dot(90,py,2.5,'#fff')+dot(560,py,5,ink)+dot(560,py,2.5,'#fff');
        s+=text(78,py+5,'J1.'+pin+'  '+(pin===1?'+':'−'),14,ink,600,'end')+text(572,py+5,j+'.'+pin+'   '+(h?'HT':'TT')+' '+((pin===1)!==(h&&two)?'+':'−'),14,ink,600,'start');
      }
      return s;
    };
    return svg(680,335,row(0,false)+row(155,true)+text(340,326,'J1 ist der gemeinsame Verstärkereingang beider Zweige.',14,muted),'Schaltplan der passiven Zweiwegeweiche');
  }

  // All drawing coordinates in mm, top view, y down. CAM files use a common lower-left origin.
  function cam({pads,lines,silk}) {
    const xy=([x,y])=>'X'+Math.round(x*1e6)+'Y'+Math.round((110-y)*1e6);
    const trace=p=>p.map((pt,i)=>xy(pt)+(i?'D01*':'D02*')).join('\n');
    const flash=pads.map(({x,y})=>xy([x,y])+'D03*').join('\n');
    const layer=(ap,body,more='')=>['G04 CM LautsprecherCAD prototype*','%FSLAX46Y46*%','%MOMM*%','%LPD*%','%ADD10C,'+ap+'*%',more,'G01*','D10*',body,'M02*',''].filter((s,i)=>s||i!==5).join('\n');
    const mask=layer(5.2,flash+'\nD11*\n'+holes.map(pt=>xy(pt)+'D03*').join('\n'),'%ADD11C,3.400*%');
    const drill=(dia,p)=>['M48','METRIC','T01C'+dia.toFixed(3),'%','G90','G05','T01',...p.map(([x,y])=>'X'+x.toFixed(3)+'Y'+(110-y).toFixed(3)),'M30',''].join('\n');
    return {
      'Weiche-F_Cu.gtl':layer(5,flash),
      'Weiche-B_Cu.gbl':layer(5,flash+'\nD11*\n'+lines.map(({p})=>trace(p)).join('\n'),'%ADD11C,3.000*%'),
      'Weiche-F_Mask.gts':mask,
      'Weiche-B_Mask.gbs':mask,
      'Weiche-F_Silkscreen.gto':layer(0.35,silk.map(trace).join('\n')),
      'Weiche-Edge_Cuts.gm1':layer(0.1,trace(edges)),
      'Weiche-PTH.drl':['M48','METRIC','T01C1.600','T02C2.000','%','G90','G05',...[1.6,2].flatMap((d,i)=>['T0'+(i+1),...pads.filter(p=>p.drill===d).map(p=>'X'+p.x.toFixed(3)+'Y'+(110-p.y).toFixed(3))]),'M30',''].join('\n'),
      'Weiche-NPTH.drl':drill(3.2,holes)
    };
  }

  // Board format readable from KiCad 6. Segments and pad positions use the same geometry as CAM.
  function kicad({lines,components}) {
    const out=['(kicad_pcb (version 20211014) (generator cm_lautsprechercad)',
      '(general (thickness 1.6)) (paper "A4")',
      '(layers (0 "F.Cu" signal) (31 "B.Cu" signal) (36 "B.SilkS" user "b.silkscreen") (37 "F.SilkS" user "f.silkscreen") (38 "B.Mask" user) (39 "F.Mask" user) (44 "Edge.Cuts" user) (48 "B.Fab" user) (49 "F.Fab" user))',
      '(setup (pad_to_mask_clearance 0.1))', ...nets.map((n,i)=>'(net '+i+' "'+n+'")')];
    const xy=([x,y])=>(x+50)+' '+(y+45);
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

  function calc({freq,low,high,order,ways,boxes=1}) {
    [freq,low,high,order]=[freq,low,high,order].map(Number);
    if(![freq,low,high].every(n=>Number.isFinite(n)&&n>0)||![1,2].includes(order)) throw new RangeError('Frequenz und Impedanzen müssen positiv sein. Ordnung 1 oder 2 wählen.');
    const two=order===2,w=2*Math.PI*freq,k=two?Math.SQRT2:1;
    const raw={L1:k*low/w,C2:1/(k*w*high)};
    if(two) Object.assign(raw,{C1:1/(k*w*low),L2:k*high/w});
    if(!Object.values(raw).every(n=>Number.isFinite(n*1e6)&&n>0)) throw new RangeError('Werte außerhalb des Rechenbereichs.');
    const v={J1:'Eingang',J2:'Tiefton',J3:'Hochton'};
    for(const [ref,n] of Object.entries(raw)) v[ref]=ref[0]==='L'?num(n*1e3)+' mH':num(n*1e6)+' µF';
    const parts=[];
    const put=(ref,description)=>parts.push({ref,value:v[ref],description});
    put('L1','Serienspule im Tiefpass, Raster 50 mm');
    if(two) put('C1','Kondensator parallel zum Tieftöner, bipolar, Raster 35 mm');
    put('C2','Serienkondensator im Hochpass, bipolar, Raster 35 mm');
    if(two) put('L2','Spule parallel zum Hochtöner, Raster 50 mm');
    // Y_in = Y_load / (1 + Z_series · Y_load), both branches in parallel.
    const impedance=f=>{
      if(f===0) return low;
      if(!(f>0)) throw new RangeError('Ungültige Frequenz');
      const omega=2*Math.PI*f;
      const branch=(resistance,X,B)=>{
        const G=1/resistance, a=1-X*B, b=X*G, d=a*a+b*b;
        return [G/d,(B*a-G*b)/d];
      };
      const [g1,b1]=branch(low,omega*raw.L1,two?omega*raw.C1:0);
      const [g2,b2]=branch(high,-1/(omega*raw.C2),two?-1/(omega*raw.L2):0);
      return 1/Math.hypot(g1+g2,b1+b2);
    };
    const minimum={ohm:impedance(20),hz:20};
    for(let i=1;i<=600;i++){
      const hz=20*10**(i/200), ohm=impedance(hz);
      if(ohm<minimum.ohm-1e-10) Object.assign(minimum,{ohm,hz});
    }
    const notes=[
      'Idealwerte an ohmschen Lasten. Prüfe Impedanz und Schalldruck beider Wege im Gehäuse sowie die zulässige Trennfrequenz der Hochtöner.',
      two?'Butterworth 2. Ordnung. Hochtöner für den ersten Test umpolen. Die ideale Summe liegt dann bei der Trennfrequenz um 3 dB höher. Beide Polungen messen.':'1. Ordnung mit 6 dB pro Oktave. Alle Chassis zunächst gleich polen. Der flache Hochpass schützt Hochtöner nur begrenzt.',
      'Platine als Prototyp. Prüfe Baugrößen, Drahtstärken, Spulenwiderstände, Mindestimpedanz, Ströme und Spannungsfestigkeit vor der Fertigung.'
    ];
    const response=f=>{
      const r=f/freq;
      if(!(r>=0)) throw new RangeError('Ungültige Frequenz');
      return [-10*Math.log10(1+r**(2*order)),-10*Math.log10(1+(1/r)**(2*order))];
    };
    // Keep the compact board for the original one-driver-per-way design.
    // Larger groups use the same physical output routing as 3- and 4-way boards.
    if(ways!=null){
      if(!globalThis.MFilter&&typeof require==='function')require('./multi-filter.js');
      const extended=MFilter.twoWay({ways,boxes,order,freq,ohms:[low,high],parts,raw,minimum,notes});
      if(extended)return {...extended,raw,notes,response,impedance,minimum};
    }
    put('J1','Lötanschluss vom Verstärker, 1 an + und 2 an −');
    put('J2','Lötanschluss zum Tieftöner, 1 an + und 2 an −');
    put('J3','Lötanschluss zum Hochtöner, '+(two?'1 an − und 2 an +':'1 an + und 2 an −'));
    const g=layout(two,v);
    const schematic=schematicSvg(two,v,low,high), board=boardSvg(g,two);
    const title='CM LautsprecherCAD · '+order+'. Ordnung · '+num(freq)+' Hz · TT '+num(low)+' Ω · HT '+num(high)+' Ω';
    const details=[
      title,'Prototyp für einen Verstärkerkanal. Keine Fertigungsfreigabe.','',...notes,'',
      'Betrag der idealen Eingangsimpedanz bei der Trennfrequenz '+num(impedance(freq))+' Ω. Kleinster Abtastwert von 20 Hz bis 20 kHz (601 Punkte) '+num(minimum.ohm)+' Ω'+(low===high?' bei gleichen Lasten im ganzen Modellband.':' bei '+num(minimum.hz)+' Hz.'),
      'Diese Modellrechnung ersetzt keine Messung der tatsächlichen Verstärkerlast.','',
      'Verdrahtung ab Bestückungsseite. Pin 1 liegt bei jedem Lötanschluss oben und ist mit + markiert. Pin 2 ist der gemeinsame Rückleiter RET. Das Zeichen bezeichnet das elektrische Filterpotential.',
      ...parts.map(p=>p.ref+'  '+p.value+'  '+p.description),
      'Spulen und bipolare Kondensatoren haben keine Polung. Eingangsmasse RET bleibt am Minuspol dieses Verstärkerausgangs.','',
      'Platine 150 × 110 mm, FR4 1,6 mm, zwei Kupferlagen, Leiterbahnen 3 mm unten, oben nur Lötaugen. Kupferdicke nach Strom und zulässiger Erwärmung bestimmen.',
      'Bohrungen PTH für Bauteile 1,6 mm, für flexible Anschlussleitungen 2,0 mm. Lötaugen Ø 5 mm. J1 bis J3 sind direkte Drahtanschlüsse mit 10 mm Raster. Zugentlastung separat vorsehen.',
      'Vier Montagebohrungen NPTH Ø 3,2 mm, jeweils 5 mm von den Kanten. Geeignete isolierende Abstandhalter verwenden.',
      'Spulen bis 40 × 40 mm Grundfläche, L1 flach'+(two?', L2 mit senkrecht zu L1 stehender Wickelachse':'')+'. Bauteile vibrationsfest fixieren. Kondensatoren bis 27 × 21 mm, lange Seite parallel zur Anschlussachse.',
      'Die Raster gelten für die herausgeführten Anschlussdrähte. Tatsächliche Bauteile und Einbauhöhe prüfen. Bei anderer Bauform das Layout in KiCad anpassen und die Fertigungsdaten neu erzeugen.','',
      'Gerber RS-274X in mm, 4.6, positive Maskenöffnungen. Excellon metrisch mit Dezimalpunkt. Gemeinsamer Nullpunkt links unten. Nicht spiegeln. Montage gemäß Bestueckung.svg. Vor Bestellung alle Lagen deckungsgleich im CAM-Viewer kontrollieren.',
      'Die SPICE-Datei betrachtet nur ideale Filter mit ohmschen Lasten. Die Polarität am Treiber wird außerhalb des elektrischen Modells festgelegt.'
    ];
    const spice=['* CM LautsprecherCAD - ideal two-way network','V1 IN 0 AC 1','L1 IN LOW '+raw.L1,'C2 IN HIGH '+raw.C2,...(two?['C1 LOW 0 '+raw.C1,'L2 HIGH 0 '+raw.L2]:[]),'R1 LOW 0 '+low,'R2 HIGH 0 '+high,'.ac dec 100 10 100000','.print ac vdb(LOW) vdb(HIGH)','.end',''].join('\n');
    const files={
      'Hinweise.txt':details.join('\r\n')+'\r\n',
      'Schaltplan.svg':schematic, 'Bestueckung.svg':board,
      'Stueckliste.csv':'\uFEFFReferenz;Anzahl;Wert;Beschreibung\r\n'+parts.map(p=>[p.ref,1,p.value,p.description].join(';')).join('\r\n')+'\r\n',
      'Weiche.kicad_pcb':kicad(g),'Weiche.cir':spice,...cam(g)
    };
    return {parts,raw,schematic,board,dim:[...dim],notes,files,response,impedance,minimum};
  }
  globalThis.Cross=Object.freeze({calc});
})();
