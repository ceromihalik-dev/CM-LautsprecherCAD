'use strict';
function ranked(){
 const rows=isMW()?r.chambers:r.entries;
 return rows.map((item,i)=>({item,i})).sort((a,b)=>a.item.y-b.item.y||(a.item.x||0)-(b.item.x||0)||a.i-b.i);
}
function stackControls(){
 const multi=isMW(),rows=ranked();
 if(rows.length<2)return '';
 return '<section>'+topRow(multi?'Kammern von oben':'Reihenfolge von oben')+
 rows.map(({item:v,i},j)=>'<div class="stackRow"><span>'+esc(multi?x.labels[i]+' · '+v.driver.model:v.label)+'</span>'+
 button('moveUp:'+i,'','↑','normal small','Nach oben · '+(j+1),!j)+button('moveDown:'+i,'','↓','normal small','Nach unten · '+(j+1),j===rows.length-1)+'</div>').join('')+
 note(multi?'Der Weg verschiebt sich mit allen Chassis und ggf. dem Reflexkanal. Die Ausgänge der Weiche bleiben gleich.':'Die Pfeile tauschen benachbarte Positionen. Mit Verteilen zentrierst du die Ausschnitte in dieser Reihenfolge.')+'</section>';
}
function distributeRows(rows){
 const gap=(p.h-rows.reduce((s,q)=>s+Ports.height(q.item),0))/(rows.length+1);
 let y=gap;
 p.pos=Array(rows.length);
 for(const {item:q,i} of rows){
  p.pos[i]={x:p.w/2,y:+(y+Ports.height(q)/2).toFixed(3)};y+=gap+Ports.height(q);
 }
}
function moveRow(index,step){
 const rows=ranked(),i=rows.findIndex(a=>a.i===index),j=i+step;
 if(i<0||!rows[j])return;
 const first=rows[Math.min(i,j)],second=rows[Math.max(i,j)];
 [rows[i],rows[j]]=[rows[j],rows[i]];
 changed(()=>{
  if(isMW()){
   p.multi.stack=rows.map(a=>a.item.key);
   const target=Chambers.solve({...p,pos:null},Box.baseSolve).chambers;
   if(p.pos)p.pos=p.pos.map(({x,y},idx)=>{
    const key=r.entries[idx].key;
    return {x,y:+(y+target.find(q=>q.key===key).y-r.chambers.find(q=>q.key===key).y).toFixed(3)};
   });
  }else{
   const a=first.item,b=second.item;
   const shift=(Ports.height(b)-Ports.height(a))/2;
   p.pos=r.entries.map(({x,y})=>({x,y}));
   p.pos[first.i]={x:b.x,y:b.y+shift};
   p.pos[second.i]={x:a.x,y:a.y+shift};
   if(Math.abs(b.y-a.y)<(Ports.height(a)+Ports.height(b))/2){
    p.pos[first.i]={x:b.x,y:b.y};p.pos[second.i]={x:a.x,y:a.y};
   }
  }
 });
 if(r.errors.length)notify(r.errors[0]);
}
