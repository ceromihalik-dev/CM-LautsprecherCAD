/* CM LautsprecherCAD · Millimeter. Die Y-Koordinaten der Platten beginnen oben.
   Keine externen Dateiverweise. Ein CM-Nesting-Projekt enthält alle DXF-Quellen. */
(() => {
  'use strict';
  const baseNames = ['Front','Rueckwand','Seite','Boden-Deckel','Trennboden'];
  const separateNames = ['Front','Rueckwand','Seite-links','Seite-rechts','Boden','Deckel','Trennboden'];
  const mm = n => +n.toFixed(6);
  const dec = n => String(mm(n)).replace('.',',');
  function csv(rows) {
    const cell = v => {
      if (typeof v === 'number') return dec(v);
      const s = String(v ?? '').replace(/[\x00-\x1f]/g,' ').trim();
      return '"' + (/^[=+@-]/.test(s) ? "'" : '') + s.replace(/"/g,'""') + '"';
    };
    return '\ufeff' + rows.map(row=>row.map(cell).join(';')).join('\r\n')+'\r\n';
  }

  function dxf({w,h,holes,outline,accessories=[]}) {
    // AC1015. Eigene Ebenen für die Außenkontur und die echten Innenkreise.
    const a = [0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1015',9,'$INSUNITS',70,4,
      9,'$MEASUREMENT',70,1,0,'ENDSEC',0,'SECTION',2,'TABLES',
      0,'TABLE',2,'LAYER',5,'2',330,'0',100,'AcDbSymbolTable',70,3];
    for (const [layer,color] of [['0',7],['AUSSEN',7],['INNEN',5]]) {
      a.push(0,'LAYER',100,'AcDbSymbolTableRecord',100,'AcDbLayerTableRecord',
        2,layer,70,0,62,color,6,'CONTINUOUS');
    }
    a.push(0,'ENDTAB',0,'ENDSEC',0,'SECTION',2,'ENTITIES');
    for (const c of holes) {
      a.push(0,'CIRCLE',100,'AcDbEntity',8,'INNEN',100,'AcDbCircle',
        10,mm(c.x),20,mm(h-c.y),30,0,40,mm(c.d/2));
    }
    for (const c of accessories) {
      if(c.shape==='circle')a.push(0,'CIRCLE',100,'AcDbEntity',8,'INNEN',100,'AcDbCircle',
        10,mm(c.x),20,mm(h-c.y),30,0,40,mm(c.w/2));
      else a.push(0,'LWPOLYLINE',100,'AcDbEntity',8,'INNEN',100,'AcDbPolyline',90,4,70,1,
        ...[[-1,1],[1,1],[1,-1],[-1,-1]].flatMap(([u,v])=>[10,mm(c.x+u*c.w/2),20,mm(h-c.y-v*c.h/2)]));
    }
    const points=outline||[[0,h],[w,h],[w,0],[0,0]];
    a.push(0,'LWPOLYLINE',100,'AcDbEntity',8,'AUSSEN',100,'AcDbPolyline',90,points.length,70,1,
      ...points.flatMap(([x,y])=>[10,mm(x),20,mm(h-y)]),0,'ENDSEC',0,'EOF','');
    return a.join('\r\n');
  }

  function svg({w,h,holes,outline,accessories=[]}) {
    return [
      '<?xml version="1.0" encoding="UTF-8"?>',
      `<svg xmlns="http://www.w3.org/2000/svg" width="${mm(w)}mm" height="${mm(h)}mm" viewBox="0 0 ${mm(w)} ${mm(h)}">`,
      '<g fill="none" stroke-width="0.1">',
      ...holes.map(c=>`<circle stroke="#1649af" cx="${mm(c.x)}" cy="${mm(c.y)}" r="${mm(c.d/2)}"/>`),
      ...accessories.map(c=>c.shape==='circle'
        ?'<circle stroke="#1649af" cx="'+mm(c.x)+'" cy="'+mm(c.y)+'" r="'+mm(c.w/2)+'"/>'
        :'<rect stroke="#1649af" x="'+mm(c.x-c.w/2)+'" y="'+mm(c.y-c.h/2)+'" width="'+mm(c.w)+'" height="'+mm(c.h)+'"/>'),
      outline?`<polygon stroke="#111111" points="${outline.map(([x,y])=>mm(x)+","+mm(y)).join(" ")}"/>`:`<rect stroke="#111111" width="${mm(w)}" height="${mm(h)}"/>`,'</g>','</svg>',''
    ].join('\n');
  }

  function project(p,panels,files,bases=baseNames) {
    const name=String(p.material||'Plattenmaterial').trim().slice(0,100);
    const kind=['Multiplex','Sperrholz','MDF','Massivholz','Kunststoff','Metall'].find(s=>name.toLowerCase().includes(s.toLowerCase()))||'Sonstiges';
    return JSON.stringify({
      format:'CM-Nesting-3',version:'0.9.10',archiveId:globalThis.crypto?.randomUUID?.(),
      title:String(p.title||'Lautsprecher').slice(0,70),
      files:panels.map(({name,qty},i)=>{
        const file=bases[i]+'.dxf';
        return {name:file,text:files[file],unit:'mm',tol:0.02,ignoreFrame:false,excluded:[],
          items:[{on:true,qty:qty*p.boxes,name,materialId:'m0',step:0}]};
      }),
      cfg:{w:2500,h:1250,gap:8,margin:12,step:90,holes:false,multi:true,thorough:true},
      work:{materials:[{id:'m0',name,kind,thickness:p.t,rate:0}],defaultMat:'m0',
        useBase:true,baseQty:500,zones:[],stocks:[],autoThickness:true,objective:'waste',seconds:6,alternatives:3,
        tools:[{name:'Beispiel 6 mm · Werte prüfen',d:6,feed:2400,pass:4}],tool:0,
        tab:5,hourly:0,rapid:5000,showTabs:false,protect:false},
      plan:null
    });
  }

  function scad(p,panels) {
    const holes=i=>JSON.stringify(panels[i].holes.map(c=>[mm(c.x),mm(c.y),mm(c.d)]));
    return `// CM LautsprecherCAD · eine Box in mm
// X nach rechts, Y nach hinten, Z nach oben. Ursprung vorne links unten.
// Jeder Kreis wird von außen als [X von links, Abstand von oben, Durchmesser] angegeben.
B = ${mm(p.w)};
H = ${mm(p.h)};
T = ${mm(p.d)};
S = ${mm(p.t)};
abstand = 0; // z. B. 35 für eine Explosionsansicht
front = ${holes(0)};
rueckwand = ${holes(1)};
trennboeden = ${JSON.stringify((panels[4]?.levels||[]).map(mm))}; // Oberkante ab Gehäuseoberseite
$fn = 192;
assert(S > 0 && min(B,H,T) > 2*S);
module wand(loecher) {
  difference() {
    cube([B,S,H]);
    for (k = loecher)
      translate([k[0],-1,H-k[1]]) rotate([-90,0,0])
        cylinder(h=S+2,d=k[2]);
  }
}
color("#D5AD77") translate([0,-abstand,0]) wand(front);
color("#BC9159") translate([B,T+abstand,0]) rotate([0,0,180]) wand(rueckwand);
for (x = [-abstand,B-S+abstand])
  color("#B78B5E") translate([x,S,0]) cube([S,T-2*S,H]);
for (z = [-abstand,H-S+abstand])
  color("#EAC797") translate([S,S,z]) cube([B-2*S,T-2*S,S]);
for (kante = trennboeden)
  color("#C6A36B") translate([S,S,H-kante-S]) cube([B-2*S,T-2*S,S]);
`;
  }

  // STL: zusammenhängendes Gehäuse ohne doppelte Kontaktflächen. Alle Seiten
  // verwenden dieselben Z-Schnitte. Am Anfang und Ende eines Lochs wird die
  // gegenüberliegende Kante geteilt, damit keine T-Knoten entstehen.
  function stl(p,panels) {
    const W=mm(p.w),H=mm(p.h),D=mm(p.d),T=mm(p.t),top=mm(H-T),right=mm(W-T),back=mm(D-T);
    const lines=['solid CM_LautsprecherCAD_mm'];
    const zSet=new Set([0,H,T,top]);
    // Inside the thickness of a divider there are no internal wall faces.
    // Its upper and lower surfaces meet the walls along the same z-cuts.
    const partitions=(panels[4]?.levels||[]).map(y=>[mm(H-y-T),mm(H-y)]);
    for (const [a,b] of partitions) {zSet.add(a);zSet.add(b);}
    const walls=[0,1].map(i=>panels[i].holes.map(c=>{
      const x=mm(i?W-c.x:c.x),z=mm(H-c.y),r=mm(c.d/2);
      for(let j=0;j<=64;j++)zSet.add(mm(z+r*Math.cos(Math.PI*j/64)));
      return {x,z,r,bottom:mm(z-r),top:mm(z+r)};
    }));
    const rows=[...zSet].sort((a,b)=>a-b);
    function tri(a,b,c,flip=false) {
      if(flip)[b,c]=[c,b];
      const u=b.map((n,i)=>n-a[i]),v=c.map((n,i)=>n-a[i]);
      const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      const len=Math.hypot(...n);
      if(!len)throw Error('Das 3D-Modell enthält eine Fläche ohne Größe.');
      lines.push('facet normal '+n.map(q=>mm(q/len)).join(' '),' outer loop',
        '  vertex '+a.join(' '),'  vertex '+b.join(' '),'  vertex '+c.join(' '),' endloop','endfacet');
    }
    function quad(a,b,c,d,flip) {tri(a,b,c,flip);tri(a,c,d,flip);}
    function side(x0,x1,z0,z1,y0,y1,flip){
      quad([x0,y0,z0],[x1,y0,z1],[x1,y1,z1],[x0,y1,z0],flip);
    }
    for(const inner of [false,true]) {
      const [x0,x1,y0,y1,z0,z1]=inner?[T,right,T,back,T,top]:[0,W,0,D,0,H];
      for(const z of [z0,z1])
        quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],(z===z0)!==inner);
    }
    for(const [a,b] of partitions){
      for (const z of [a,b])quad([T,T,z],[right,T,z],[right,back,z],[T,back,z],z===a);
    }
    for(let i=1;i<rows.length;i++){
      const lo=rows[i-1],hi=rows[i],inside=lo>=T&&hi<=top&&!partitions.some(([a,b])=>lo>=a&&hi<=b);
      side(0,0,lo,hi,0,D,false);
      side(W,W,lo,hi,0,D,true);
      if(inside){
        side(T,T,lo,hi,T,back,true);
        side(right,right,lo,hi,T,back,false);
      }
      for(const [idx,circles] of walls.entries()){
        const rear=!!idx,outerY=rear?D:0,innerY=rear?back:T;
        const cuts=z=>circles.filter(c=>c.bottom===z||c.top===z).map(c=>c.x).sort((a,b)=>a-b);
        const lower=cuts(lo),upper=cuts(hi);
        const active=circles.filter(c=>c.bottom<=lo&&c.top>=hi).sort((a,b)=>a.x-b.x);
        function band(y,l0,l1,r0,r1,swap){
          const a=[l0,...lower.filter(x=>x>l0&&x<r0),r0].map(x=>[x,y,lo]);
          const b=[l1,...upper.filter(x=>x>l1&&x<r1),r1].map(x=>[x,y,hi]);
          for(let k=1;k<a.length;k++)tri(a[k-1],a[k],b[b.length-1],swap);
          for(let k=1;k<b.length;k++)tri(a[0],b[k],b[k-1],swap);
        }
        let left=null;
        function solid(end){
          band(outerY,left?.[0]??0,left?.[1]??0,end?.[0]??W,end?.[1]??W,rear);
          if(inside)band(innerY,left?.[0]??T,left?.[1]??T,end?.[0]??right,end?.[1]??right,!rear);
        }
        for(const c of active){
          const half=z=>z===c.bottom||z===c.top?0:Math.sqrt(Math.max(0,c.r*c.r-(z-c.z)**2));
          const l=[lo,hi].map(z=>mm(c.x-half(z))),r=[lo,hi].map(z=>mm(c.x+half(z)));
          solid(l);
          side(l[0],l[1],lo,hi,outerY,innerY,!rear);
          side(r[0],r[1],lo,hi,outerY,innerY,rear);
          left=r;
        }
        solid(null);
      }
    }
    lines.push('endsolid CM_LautsprecherCAD_mm','');
    return lines.join('\n');
  }

  function details(panel){
    return [...panel.holes.map(c=>({...c,shape:'circle',w:c.d,h:c.d})),...(panel.accessories||[])];
  }
  function accessoryLists(p,panels,files){
    const header=['Platte','Öffnung','Mitte X mm','Mitte Y mm','Durchmesser mm','Form','Breite mm','Höhe mm','Je Box','Gesamt'];
    const rows=[header],access=[[...header,'Flansch B mm','Flansch H mm','Einbautiefe mm']];
    for(const panel of panels)for(const [i,c] of details(panel).entries()){
      if(!['rect','circle'].includes(c.shape)||![c.x,c.y,c.w,c.h].every(v=>Number.isFinite(v)&&v>0)||
         c.shape==='circle'&&c.w!==c.h||Math.min(c.x,panel.w-c.x)<=c.w/2||Math.min(c.y,panel.h-c.y)<=c.h/2)
        throw Error('Ausschnitt außerhalb der Platte oder unvollständig.');
      const row=[panel.name,c.label,c.x,c.y,c.shape==='circle'?c.w:'',c.shape==='circle'?'Kreis':'Rechteck',c.w,c.h,panel.qty,panel.qty*p.boxes];
      rows.push(row);
      if(i>=panel.holes.length)access.push([...row,c.outerW,c.outerH,c.depth]);
    }
    if(access.length!==p.accessories.length+1)throw Error('Zuordnung der Zubehöröffnungen zu den Platten prüfen.');
    files['Zubehoer.csv']=csv(access);
    files['Ausschnitte.csv']=csv(rows);
  }
  // The six local frames use u right, v upwards, s into the material. Thus
  // du x dv points outwards. Horizontal panels use the front edge as Y datum.
  function frames(p,panels){
    const {w:W,h:H,d:D,t:T}=p;
    const maps=[(u,v,s)=>[u,s,v],(u,v,s)=>[W-u,D-s,v],(u,v,s)=>[s,D-u,v],(u,v,s)=>[W-s,u,v],
      (u,v,s)=>[u,D-v,s],(u,v,s)=>[u,v,H-s]];
    return maps.map((map,i)=>({
      map,width:i===2||i===3?D:W,height:i<4?H:D,
      cuts:details(panels[i]).map(c=>({...c,x:mm(c.x+(i>=2?T:0)),y:mm(i<4?H-c.y:i===4?D-T-c.y:T+c.y)}))
    }));
  }
  function drilledScad(p,panels){
    const {w:W,h:H,d:D,t:T}=p;
    const block=(x,y,z,a,b,c)=>'translate(['+[x,y,z].map(mm)+']) cube(['+[a,b,c].map(mm)+']);\n';
    const out=['// mm, Front Y = 0, links X = 0, Boden Z = 0\n$fn=144;\ndifference(){\n',block(0,0,0,W,D,H)];
    let last=T;
    for(const y of [...(panels[6]?.levels||[]),H-T]){
      out.push(block(T,T,H-y,W-2*T,D-2*T,y-last));last=y+T;
    }
    for(const {map,cuts} of frames(p,panels))for(const c of cuts){
      if(c.shape==='circle'){
        const [x,y,z]=map(c.x,c.y,-1),end=map(c.x,c.y,T+1);
        const rotation=end[0]!==x?[0,end[0]>x?90:-90,0]:end[1]!==y?[end[1]>y?-90:90,0,0]:[end[2]>z?0:180,0,0];
        out.push('translate(['+[x,y,z].map(mm)+']) rotate(['+rotation+']) cylinder(d='+mm(c.w)+',h='+mm(T+2)+');\n');
      }else{
        const a=map(c.x-c.w/2,c.y-c.h/2,-1),b=map(c.x+c.w/2,c.y+c.h/2,T+1);
        out.push(block(...a.map((v,i)=>Math.min(v,b[i])),...a.map((v,i)=>Math.abs(v-b[i]))));
      }
    }
    return out.join('')+'}\n';
  }
  function flatScad(p,panels){
    const lines=['// Einzelne Platten und Rohlinge je Box, in mm. Keine montierte Baugruppe.\n$fn=144;'];
    let x=0;
    for(const q of panels)for(let k=0;k<q.qty;k++){
      const points=(q.outline||[[0,0],[q.w,0],[q.w,q.h],[0,q.h]]).map(([a,b])=>[mm(a),mm(q.h-b)]);
      lines.push('translate(['+mm(x)+',0,0]) linear_extrude(height='+mm(p.t)+') difference(){','polygon(points='+JSON.stringify(points)+');');
      for(const c of details(q))lines.push('translate(['+mm(c.x)+','+mm(q.h-c.y)+']) '+(c.shape==='circle'?'circle(d='+mm(c.w)+');':'square(['+mm(c.w)+','+mm(c.h)+'],center=true);'));
      lines.push('}');x+=q.w+15;
    }
    return lines.join('\n');
  }
  // Accessory STL: triangulate the outside of each box face, each cavity
  // wall and all through-hole reveals. A thin marginal fan joins the scan
  // strips to four unsplit boundary edges, shared with the adjacent panels.
  function drilledStl(p,panels){
    const {h:H,t:T}=p,facets=['solid CM_LautsprecherCAD_mm'];
    function triangle(a,b,c,flip=false){
      if(flip)[b,c]=[c,b];
      const u=b.map((v,i)=>v-a[i]),v=c.map((n,i)=>n-a[i]);
      const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],length=Math.hypot(...n);
      if(!length)throw Error('Unzulässige Fläche an einer Öffnung.');
      facets.push('facet normal '+n.map(q=>mm(q/length)).join(' '),' outer loop','  vertex '+a.join(' '),'  vertex '+b.join(' '),'  vertex '+c.join(' '),' endloop','endfacet');
    }
    function quad(a,b,c,d,flip){triangle(a,b,c,flip);triangle(a,c,d,flip);}
    function face(frame,left,right,low,high,cuts,inside){
      const convert=(u,v,z=inside?T:0)=>frame.map(u,v,z).map(mm);
      const A=convert(left,low),B=convert(right,low),C=convert(right,high),D=convert(left,high);
      if(!cuts.length){quad(A,B,C,D,inside);return;}
      let margin=Infinity;
      const levels=new Set();
      for(const c of cuts){
        const {x,y,w,h}=c;
        margin=Math.min(margin,x-w/2-left,right-x-w/2,y-h/2-low,high-y-h/2);
        c.lo=mm(y-h/2);c.hi=mm(y+h/2);levels.add(c.lo);levels.add(c.hi);
        if(c.shape==='circle')for(let j=1;j<64;j++)levels.add(mm(y+h/2*Math.cos(Math.PI*j/64)));
      }
      if(margin<.0001)throw Error('Ausschnitt greift in eine angrenzende Platte ein.');
      const l=mm(left+margin/2),r=mm(right-margin/2),v0=mm(low+margin/2),v1=mm(high-margin/2);
      levels.add(v0);levels.add(v1);
      const rows=[...levels].sort((a,b)=>a-b);
      quad(A,B,convert(r,v0),convert(l,v0),inside);
      quad(convert(l,v1),convert(r,v1),C,D,inside);
      triangle(A,convert(l,v1),D,inside);triangle(B,C,convert(r,v1),inside);
      const ends=y=>cuts.filter(c=>c.lo===y||c.hi===y).flatMap(c=>c.shape==='circle'?[c.x]:[mm(c.x-c.w/2),mm(c.x+c.w/2)]).sort((a,b)=>a-b);
      for(let j=1;j<rows.length;j++){
        const a=rows[j-1],b=rows[j],ea=ends(a),eb=ends(b);
        triangle(A,convert(l,a),convert(l,b),inside);triangle(B,convert(r,b),convert(r,a),inside);
        const open=cuts.filter(c=>c.lo<=a&&c.hi>=b).sort((x,y)=>x.x-y.x);
        let x0=l,x1=l;
        function solid(y0,y1){
          if(x0>y0||x1>y1)throw Error('Öffnungen überlappen sich.');
          const bottom=[x0,...ea.filter(x=>x>x0&&x<y0),y0].map(x=>convert(x,a));
          const top=[x1,...eb.filter(x=>x>x1&&x<y1),y1].map(x=>convert(x,b));
          for(let i=1;i<bottom.length;i++)triangle(bottom[i-1],bottom[i],top.at(-1),inside);
          for(let i=1;i<top.length;i++)triangle(bottom[0],top[i],top[i-1],inside);
        }
        for(const c of open){
          const half=y=>c.shape==='rect'?c.w/2:y===c.lo||y===c.hi?0:Math.sqrt(Math.max(0,c.w*c.w/4-(y-c.y)**2));
          const al=mm(c.x-half(a)),ar=mm(c.x+half(a)),bl=mm(c.x-half(b)),br=mm(c.x+half(b));
          solid(al,bl);x0=ar;x1=br;
          if(!inside){
            quad(convert(al,a),convert(al,a,T),convert(bl,b,T),convert(bl,b));
            quad(convert(ar,a),convert(ar,a,T),convert(br,b,T),convert(br,b),true);
            if(c.shape==='rect'&&a===c.lo)quad(convert(al,a),convert(ar,a),convert(ar,a,T),convert(al,a,T));
            if(c.shape==='rect'&&b===c.hi)quad(convert(bl,b),convert(br,b),convert(br,b,T),convert(bl,b,T),true);
          }
        }
        solid(r,r);
      }
    }
    const fs=frames(p,panels);
    for(const f of fs)face(f,0,f.width,0,f.height,f.cuts,false);
    let last=T;
    for(const y of [...(panels[6]?.levels||[]),H-T]){
      const a=mm(H-y),b=mm(H-last);
      for(const f of fs.slice(0,4))face(f,T,f.width-T,a,b,f.cuts.filter(c=>c.y>a&&c.y<b),true);
      for(const i of [4,5]){
        const f=fs[i],z=i===4?a:H-b;
        face({...f,map:(u,v)=>f.map(u,v,z)},T,f.width-T,T,f.height-T,Math.abs(z-T)<1e-5?f.cuts:[],true);
      }
      last=y+T;
    }
    facets.push('endsolid CM_LautsprecherCAD_mm','');
    return facets.join('\n');
  }
  function shapeFiles(p){
    const solved=Forms.solve(p),result={},names=[],rows=[['Teil','B mm','H mm','Stärke mm','Material','Je Box','Gesamt']],holes=[['Teil','Öffnung','X mm von links','Y mm von oben','Durchmesser mm']];
    if(p.accessories?.length&&globalThis.Accessories)Accessories.apply(p,solved);
    if(solved.errors.length)throw Error(solved.errors[0]);
    solved.panels.forEach((v,i)=>{
      const base='Teil-'+String(i+1).padStart(2,'0');
      names.push(base);
      result[base+'.dxf']=dxf(v);result[base+'.svg']=svg(v);
      rows.push([v.name,v.w,v.h,p.t,p.material,v.qty,v.qty*p.boxes]);
      v.holes.forEach(c=>holes.push([v.name,c.label,c.x,c.y,c.d]));
    });
    result['Zuschnitt.csv']=csv(rows);result['Ausschnitte.csv']=csv(holes);
    result['Projekt.cmnest']=project(p,solved.panels,result,names);
    if(p.accessories?.length){
      accessoryLists(p,solved.panels,result);
      result['Plattensatz.scad']=flatScad(p,solved.panels);
    }else result['Gehaeuse.scad']=solved.scad;
    if(solved.hornTable){
      result['Hornwangen.csv']=csv(solved.hornTable);
      result['Hornschnitt.svg']=solved.svg;
    }
    result['Montage.txt']=[Forms.defs[p.form.id].name,'',...solved.steps,'',...solved.tips,
      ...(p.accessories?.length?['','Plattensatz.scad zeigt die einzelnen Platten und Rohlinge einer Box nebeneinander. Zubehöröffnungen auf Platten mit Stückzahl größer eins gelten für jedes Exemplar.']:[])].join('\r\n');
    return result;
  }
  function files(p,panels) {
    if(p.form)return shapeFiles(p);

    const separate=!!p.accessories?.length,names=separate?separateNames:baseNames;
    const divider=separate?6:4;
    const result={};
    const positive=n=>Number.isFinite(n)&&n>=.001&&n<=100000;
    if(![p.w,p.h,p.d,p.t].every(positive)||Math.min(p.w,p.h,p.d)<=2*p.t||
       !Number.isInteger(p.boxes)||p.boxes<1||p.boxes>833||![divider,divider+1].includes(panels.length))
      throw Error('Außenmaße, Plattenstärke und Boxenzahl prüfen.');
    const levels=panels[divider]?.levels||[];
    if(panels.length===divider+1&&(!Array.isArray(levels)||![2,3].includes(levels.length)||
       levels.some((y,i)=>!positive(y)||y<=(i?levels[i-1]+p.t:p.t)+.00001||y>=p.h-2*p.t-.00001)))
      throw Error('Lage der Trennböden prüfen.');
    if(p.multi&&p.multi.heights?.length){
      const positions=Chambers.levels(p);
      if(levels.length!==positions.length||levels.some((y,i)=>Math.abs(y-positions[i])>.001))
        throw Error('Trennböden und Kammerhöhen stimmen nicht überein.');
    }
    panels=panels.map((q,i)=>{
      const holes=q.holes??[];
      if(!positive(q.w)||!positive(q.h)||q.qty!==(separate?[1,1,1,1,1,1,levels.length]:[1,1,2,2,levels.length])[i]||(i>1&&holes.length))
        throw Error('Zuschnitt und Mengen der Gehäuseplatten prüfen.');
      const [w,h]=[[p.w,p.h],[p.w,p.h],[p.d-2*p.t,p.h],[p.w-2*p.t,p.d-2*p.t]][separate?(i<2?i:i<4?2:3):Math.min(i,3)];
      const fits=(a,b)=>Math.abs(q.w-a)<.001&&Math.abs(q.h-b)<.001;
      if(!fits(w,h)&&!(i>1&&fits(h,w)))throw Error('Plattenmaß passt nicht zum Gehäuse.');
      holes.forEach((c,j)=>{
        if(![c.x,c.y,c.d].every(positive)||Math.min(c.x,c.y,q.w-c.x,q.h-c.y)<=p.t+c.d/2+0.00001)
          throw Error('Ein Ausschnitt greift in eine angrenzende Platte ein.');
        if(levels.some(y=>c.y+c.d/2>=y-.00001&&c.y-c.d/2<=y+p.t+.00001))
          throw Error('Ein Ausschnitt greift in einen Trennboden ein.');
        if(holes.slice(0,j).some(a=>Math.hypot(a.x-c.x,a.y-c.y)<=(a.d+c.d)/2+0.00001))
          throw Error('Ausschnitte überlappen sich oder berühren einander.');
      });
      if(separate)for(const c of q.accessories||[]){
        if(i===divider)throw Error('Zubehör ist auf Trennböden nicht vorgesehen.');
        if(i<2&&Math.min(c.x,q.w-c.x)<=p.t+c.w/2||i<4&&Math.min(c.y,q.h-c.y)<=p.t+c.h/2)
          throw Error('Zubehör greift in eine angrenzende Platte ein.');
        if(i<4&&levels.some(y=>c.y+c.h/2>=y&&c.y-c.h/2<=y+p.t))
          throw Error('Zubehör greift in einen Trennboden ein.');
      }
      return {...q,holes};
    });
    const parts=[['Bauteil','Material','Breite mm','Höhe mm','Stärke mm','Stück je Box','Boxen','Stück gesamt','Fläche brutto m² gesamt']];
    const cutouts=[['Platte von außen','Ausschnitt','Mitte von links mm','Mitte von oben mm','Durchmesser mm','Anzahl gesamt']];
    panels.forEach((a,i)=>{
      const total=a.qty*p.boxes;
      parts.push([a.name,p.material,a.w,a.h,p.t,a.qty,p.boxes,total,a.w*a.h*total/1e6]);
      for(const c of a.holes)cutouts.push([a.name,c.label||'Durchbruch',c.x,c.y,c.d,total]);
      result[names[i]+'.dxf']=dxf(a);
      result[names[i]+'.svg']=svg(a);
    });
    result['Zuschnitt.csv']=csv(parts);
    if(levels.length)result['Trennboeden.csv']=csv([
      ['Nr. von oben','Oberkante ab Gehäuseoberseite mm','Unterkante ab Gehäuseoberseite mm','Breite mm','Tiefe mm','Stärke mm','Anzahl gesamt'],
      ...levels.map((y,i)=>[i+1,y,y+p.t,panels[divider].w,panels[divider].h,p.t,p.boxes])
    ]);
    result['Ausschnitte.csv']=csv(cutouts);
    result['Projekt.cmnest']=project(p,panels,result,names);
    if(separate){
      accessoryLists(p,panels,result);
      result['Gehaeuse.scad']=drilledScad(p,panels);
      result['Gehaeuse.stl']=drilledStl(p,panels);
      return result;
    }
    result['Gehaeuse.scad']=scad(p,panels);
    result['Gehaeuse.stl']=stl(p,panels);
    return result;
  }
  globalThis.Plans=Object.freeze({files});
})();
