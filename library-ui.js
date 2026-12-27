'use strict';
const namesDE=new Intl.Collator('de',{numeric:true,sensitivity:'base'});
const sortDrivers=(a,b)=>namesDE.compare(a.brand,b.brand)||namesDE.compare(a.model,b.model)||a.ohm-b.ohm||namesDE.compare(a.kind,b.kind);
const cadReady=d=>!!(d.cut&&d.outer&&d.depth);
const tsReady=d=>!!(d.fs&&d.qts&&d.vas);
const normal=s=>s.normalize('NFKC').toLocaleLowerCase('de-DE').replace(/[^a-z0-9äöüß]/g,'');
const emptySearch=()=>({query:'',brand:'',role:'Alle Typen',origin:'Alle Quellen',ready:'Alle Daten',scroll:0});
let searchState=emptySearch(),slot=null,makers=[];
function manageGroup(action,key,d){
 const before=[p.w,p.h,p.d].join(' × '),portBefore=Ports.geometry(p).label;
 const edited=Assembly.edit(p,action,key,d);
 modal.close();changed(()=>{p=edited;});
 if(r.errors.length)notify(r.errors[0]);
 else if(!isMW()&&Multi.eligible(p))notify('Mehrwegeplanung links unter Bestückung aktivieren.');
 else if(before!==[p.w,p.h,p.d].join(' × ')||portBefore!==Ports.geometry(p).label)notify('Automatisch angepasst · '+[p.w,p.h,p.d].map(n=>fmt(n)).join(' × ')+' mm'+(r.br&&Ports.geometry(p).label!==portBefore?' · '+Ports.geometry(p).label:''));
 else notify(Box.size(p)+' Chassis je Box · '+(p.auto?'Maße passen':'Maße fest'));
}
function listGroup(g){
 const d=g.driver,k=g.key,main=k==='lf',tw=k==='ht';
 const id=esc(d.brand+' '+d.model);
 const role=isMW()?x.labels[r.chambers.findIndex(c=>c.key===k)]:(main?'Hauptweg':tw?'Hochtöner':d.role);
 return '<div class="group">'+
 '<button class="driver" title="'+id+' wechseln" data-do="swap:'+k+'"><span class="disc '+(d.role==='Hochton'?'tw':'')+'"></span>'+
 '<span class="caption"><b>'+id+'</b><small>'+esc(role)+' · '+fmt(d.ohm)+' Ω'+(d.outer?' · Ø '+fmt(d.outer)+' mm':'')+'</small></span>'+icon('swap')+'</button>'+
 '<div class="qtybar"><div class="counter">'+button('dec:'+k,'minus','','icon','Ein Chassis weniger',g.qty<=1)+
 (main?'<input type="number" step="1" min="1" max="10" value="'+p.count+'" data-key="count" aria-label="Anzahl Hauptchassis je Box">':'<span>'+g.qty+'</span>')+
 button('inc:'+k,'add','','icon','Ein weiteres '+d.model,Box.size(p)>=12||g.qty>=10)+'</div><span class="spacer"></span>'+button('details:'+k,'inspect','Daten','link')+
 button('remove:'+k,'trash','','icon danger','Entfernen · '+d.model+' ('+g.qty+' Stück)')+'</div>'+
 (main?'<div class="groupdata">'+(p.count>1?sel('wire','Verschaltung',Wiring.options(p.count)):'')+
 '<div class="tsp">'+['Fs','Qts','Vas'].map((q,i)=>'<div><small>'+q+'</small><b>'+num(d[['fs','qts','vas'][i]],3,[' Hz','',' l'][i])+'</b></div>').join('')+'</div>'+
 (p.count>1?summary([['Hauptweg',num(r.low,2,' Ω')]]):'')+'</div>':'')+
 (!main&&g.qty>1?'<div class="groupdata"><label>Verschaltung<select data-groupwire="'+k+'">'+options(Wiring.options(g.qty),(tw?p.tweetWire:g.wire)||'Parallel')+'</select></label>'+summary([['Last je Weg',num(Wiring.ohms(d.ohm,g.qty,(tw?p.tweetWire:g.wire)||'Parallel'),2,' Ω')]])+'</div>':'')+
 (!main&&!tw&&d.role!=='Hochton'?button('primaryGroup:'+k,'speaker','Als Hauptweg','link groupMain'):'')+
 (!cadReady(d)?'<p class="missing">Einbaumaße fehlen · über Daten ergänzen</p>':'')+'</div>';
}
function left(){
 if(tab==='accessory')return accessoryPalette();
 if(p.form)return shapeLeft();
 const groups=Box.groups(p);
 return '<section>'+topRow('Projekt',button('new','new','Vorlage','link'))+fields(sel('mode','Einsatz',Box.modes),fld('boxes','Boxen','Stk.'))+'</section>'+
 '<section class="config">'+topRow('Bestückung','<span class="muted">'+Box.size(p)+' je Box</span>')+button('addChassis','add','Chassis hinzufügen','primary full','Chassis hinzufügen',Box.size(p)>=12)+'</section>'+
 (isMW()?'<section class="mwbox">'+topRow(x.labels.length+' Wege',button('plans','layers','Kammern','link'))+note(p.multi.freqs.map(f=>fmt(f,1)+' Hz').join(' · '))+'</section>':Multi.eligible(p)?'<section>'+button('mwEnable','wave',(2+p.extra.length)+' Wege berechnen','normal full')+note('Mit getrennten Kammern und passiver Weiche.')+'</section>':'')+
 (isMW()?Box.groups(p).sort((a,b)=>r.chambers.findIndex(c=>c.key===a.key)-r.chambers.findIndex(c=>c.key===b.key)):groups).map(listGroup).join('')+
 (!p.bass?'<section>'+note('Noch kein Haupttreiber. Füge z. B. einen Tiefmitteltöner oder ein Breitbandchassis hinzu.')+'</section>':'')+
 '<section>'+topRow('Bauhinweise',button('tips','inspect','Alle','link'))+(r.errors.length?callout(esc(r.errors[0]),true):isMW()?note(esc(x.warnings[0]||r.damping)):p.extra?.length?callout('Zusatzchassis im CAD. Die Basskurve gilt allein für den getrennten Hauptweg. Die Zweiwegeweiche ist deaktiviert.'):note(esc(r.damping)))+
 (r.tips.length?'<div style="margin-top:12px">'+button('tips','auto',r.tips.length+(r.tips.length===1?' weiterer Hinweis':' weitere Hinweise'),'normal small full')+'</div>':'')+'</section>';
}
function pick(target=null,restore=false,filterRole=''){
 if(p.form)target='lf';
 if(!restore){slot=target;searchState=emptySearch();if(filterRole)searchState.role=filterRole;}
 let g=Box.groups(p).find(o=>o.key===slot);
 if(!g)slot=null;
 const list=all().map((d,i)=>({d,i,origin:i<own.length?'Eigene':d.kind||'Hersteller',search:normal([d.brand,d.model,d.publication,d.role].join(' '))})).sort((a,b)=>sortDrivers(a.d,b.d));
 const sourceOptions=['Alle Quellen','Hersteller','Test','Archiv','Eigene'];
 const fitOptions=['Alle Daten','Fs, Qts und Vas','CAD vollständig','T/S und CAD','Lücken','CAD-Quelle','Lokales 3D-Modell','Hersteller-STEP'];
 const state=searchState;
 const label=g?'Ersetzen · '+g.driver.brand+' '+g.driver.model:'Chassis hinzufügen';
 const roleOptions=slot==='ht'?['Hochton']:slot==='lf'?['Alle Typen',...Box.roles.filter(t=>t!=='Hochton')]:['Alle Typen',...Box.roles];
 if(!roleOptions.includes(state.role))state.role=roleOptions[0];
 show(label,'<div class="filter catalogfilters"><input type="search" id="search" placeholder="Modell, Hersteller oder Zeitschrift" aria-label="Chassis suchen" value="'+esc(state.query)+'"><select id="roleFilter" aria-label="Typ">'+options(roleOptions,state.role)+'</select><select id="origin" aria-label="Quelle">'+options(sourceOptions,state.origin)+'</select><select id="ready" aria-label="Vollständigkeit">'+options(fitOptions,state.ready)+'</select>'+ib('resetSearch','rotate','Filter zurücksetzen')+'</div>'+
 '<div class="browser"><div id="maker" aria-label="Hersteller"></div><div class="catalog" id="catalog"></div></div>'+
 '<div class="row btns catfoot"><span class="muted" id="quantity"></span><span class="spacer"></span>'+button('custom','add','Eigenes Chassis','normal small')+button('importDB','import','Import','normal small')+button('supplierCatalog','download','Bezugsquellen','normal small')+button('exportDB','download','JSON','normal small')+button('exportCSV','download','CSV','normal small')+'</div>'+
 note('Modellname öffnet Werte und Quelle. T/S umfasst Fs, Qts und Vas. CAD umfasst Außenmaß, Ausschnitt und Tiefe. Fehlende Werte sind mit „–“ gekennzeichnet.'),true);
 modal.classList.add('catalogDialog');
 const filter=(reset=true)=>{
  const raw=$('search').value,match=normal(raw),role=$('roleFilter').value,origin=$('origin').value,ready=$('ready').value;
  Object.assign(state,{query:raw,role,origin,ready});
  const filtered=list.filter(({d,origin:o,search})=>{
   if(slot==='lf'&&d.role==='Hochton')return false;
   if(role!=='Alle Typen'&&d.role!==role||origin!=='Alle Quellen'&&origin!==o||!search.includes(match))return false;
   return [true,tsReady(d),cadReady(d),tsReady(d)&&cadReady(d),!tsReady(d)||!cadReady(d),!!CadIndex.get(d),CadMesh.has(d),!!ModelManager.spec(d)][fitOptions.indexOf(ready)];
  });
  const counts=new Map();
  for(const {d} of filtered)counts.set(d.brand,(counts.get(d.brand)||0)+1);
  makers=['',...counts.keys()];if(state.brand&&!counts.has(state.brand))makers.push(state.brand);
  const rows=filtered.filter(({d})=>!state.brand||d.brand===state.brand);
  const position=$('maker').scrollTop;
  $('maker').innerHTML='<div class="makerTitle">Hersteller</div>'+makers.map((m,i)=>'<button data-make="'+i+'" title="'+esc(m||'Alle Hersteller')+'" class="maker '+(m===state.brand?'on':'')+'"><span>'+esc(m||'Alle Hersteller')+'</span><small>'+(m?(counts.get(m)||0):filtered.length)+'</small></button>').join('');
  $('maker').scrollTop=position;
  let last='',html='<table><thead><tr>'+['Modell','Typ','Ω','Fs · Hz','Qts','Vas · l','Ø Loch','Quelle',''].map(col=>'<th>'+col+'</th>').join('')+'</tr></thead><tbody>';
  for(const {d,i,origin:o} of rows){
   if(last!==d.brand){last=d.brand;html+='<tr class="catBrand"><td colspan="9">'+esc(last)+' <small>'+counts.get(last)+'</small></td></tr>';}
   html+='<tr><td>'+button('info:'+i,'',d.model,'link')+'</td><td>'+esc(d.role)+'</td><td>'+num(d.ohm,2)+'</td><td>'+num(d.fs,2)+'</td><td>'+num(d.qts,3)+'</td><td>'+num(d.vas,3)+'</td><td>'+num(d.cut,2)+'</td><td><span class="origin origin'+o+'" title="'+esc(d.publication||o)+'">'+o+'</span></td><td>'+
    button('use:'+i,slot?'swap':'add',slot?'Ersetzen':'Hinzufügen','normal small',slot?'Ausgewählte Gruppe ersetzen':'Zusätzlich in die Box einsetzen')+'</td></tr>';
  }
  $('catalog').innerHTML=rows.length?html+'</tbody></table>':'<div class="emptySearch">'+note('Keine Treffer'+(state.brand?' bei '+esc(state.brand):'')+'.')+button('resetSearch','','Filter zurücksetzen','link')+'</div>';
  $('quantity').textContent=rows.length+' Datensätze · '+(state.brand||counts.size+' Hersteller');
  $('catalog').scrollTop=reset?0:state.scroll;
 };
 $('search').oninput=()=>{filter();};
 for(const k of ['roleFilter','origin','ready'])$(k).onchange=()=>{filter();};
 $('maker').onclick=e=>{const b=e.target.closest('button[data-make]');if(!b)return;state.brand=makers[+b.dataset.make];filter();};
 filter(false);$('search').focus();
 if(restore&&state.brand)$('maker').querySelector('.on')?.scrollIntoView({block:'nearest'});
}
function dataSheet(d,idx=null,group=null){
 if($('catalog'))searchState.scroll=$('catalog').scrollTop;
 if(group){slot=group;searchState=emptySearch();}
 staged=d;
 const info=[d.kind,d.publication].filter(Boolean).map(esc).join(' · ');
 const known=stock.some(q=>d.source&&q.source===d.source&&/^https:\/\//.test(q.source));
 const other=all().map((q,i)=>({q,i})).filter(({q})=>normal(q.brand)===normal(d.brand)&&normal(q.model)===normal(d.model)&&q.source!==d.source&&(!slot||slot==='ht'&&q.role==='Hochton'||slot==='lf'&&q.role!=='Hochton'||slot.startsWith('e')));
 show(d.brand+' '+d.model,summary([['Chassistyp',esc(d.role)],...Object.entries(Box.attributes).map(([k,t])=>[t,num(d[k],4)])])+
 '<div class="divider"></div>'+(info?'<h3>'+info+'</h3>':'')+(d.note?note(esc(d.note)):'')+note(esc(d.source||'Eigene Eingabe'))+
 button('cadDetail','box','CAD & 3D','normal btns')+
 button('supplierDriver','external','Bezugsquellen','normal btns')+
 (known?button('source','external','Originalquelle öffnen','link btns'):'')+
 (d.model==='CD-11Fe'&&d.brand==='Beyma'?note('Für den Plattenausschnitt gilt das Maß des gewählten Horns. Das Topteil nutzt den quadratischen Durchbruch des TD-194.'):!cadReady(d)?callout('Für die Fertigung alle drei Montageabmessungen ergänzen. Fehlende Maße werden nicht geschätzt.'):'')+
 (other.length?'<div class="divider"></div><h3>Quellenvergleich</h3>'+table(['Quelle','Ω','Fs · Hz','Qts','Vas · l','Ø Loch'],
 [{q:d,i:-1},...other].map(({q,i})=>[i<0?esc(q.kind||'Auswahl'):button('info:'+i,'',q.kind||'Eigene','link',q.publication||q.model),num(q.ohm,2),num(q.fs,2),num(q.qts,3),num(q.vas,3),num(q.cut,2)]))+
 note('Erste Zeile ausgewählt. Quelle zum Wechseln anklicken. Bei abweichenden Maßen vor dem Fräsen am Chassis nachmessen.'):'')+
 '<div class="row btns">'+button('backCatalog','library','Bibliothek','normal')+button('copyDriver','edit','Als Kopie ändern','normal')+(idx!==null?button('use:'+idx,slot?'swap':'add',slot?'Ersetzen':'Hinzufügen','primary'):'')+'</div>'+
 (idx!==null&&idx<own.length?button('deleteDriver:'+idx,'trash','Eigenen Eintrag löschen','link danger btns'):''));
 modal.classList.add('driverInfo');
}
function useDriver(d){manageGroup(slot?'replace':'add',slot,fitUsedDriver(d));}
