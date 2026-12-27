"""End-to-end offline tests. Playwright Chromium, optional CM Nesting 0.9.10."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import tempfile, json, zipfile,os
root=Path(__file__).resolve().parents[1]
out=Path(os.environ.get('CM_OUTPUT',tempfile.mkdtemp()));out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN') or None,headless=True,args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1440,'height':940})
 p.set_default_timeout(3700)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
 p.goto((root/'win/cm-lautsprechercad.html').as_uri())
 p.wait_for_selector('#model svg')
 def click(key):p.locator('[data-do="'+key+'"]').first.click()
 def field(key,val):
  f=p.locator('[data-key="'+key+'"]');f.fill(str(val));f.press('Enter')
 def download(key,file):
  with p.expect_download() as dl:click(key)
  dl.value.save_as(out/file)
 def screen(file):
  p.wait_for_timeout(70);p.screenshot(path=out/(file+'.png'))
 def st():return p.evaluate('()=>[p.mode,p.bass.model,p.type,p.w,r.errors,r.sim?.f3,x?.parts.length]')
 print('Default',st());assert not st()[4]
 screen('entwurf')
 click('export');download('zip','Werkstatt.zip')
 with zipfile.ZipFile(out/'Werkstatt.zip') as archive:
  assert not archive.testzip();archive.extractall(out/'Werkstatt')
  assert json.loads(archive.read('Entwurf.cmls'))['project']['w']==260
  assert 'Weiche/Weiche.kicad_pcb' in archive.namelist()
  print(len(archive.namelist()),'Dateien im Werkstattpaket')
 download('save','Test.cmls')
 click('swap:lf');p.fill('#search','APS 8 R');assert 'Audison' in p.inner_text('#catalog');p.locator('#catalog button').last.click()
 assert st()[1]=='APS 8 R'
 click('undo');assert st()[1]=='SPH-170'
 click('redo');assert st()[1]=='APS 8 R'
 click('undo');click('theme');click('theme')
 p.locator('[data-key=w]').fill('290')
 p.locator('[data-key=h]').click()
 assert p.evaluate("document.activeElement.dataset.key")=='h'
 p.locator('[data-key=h]').fill('520');click('sim');assert p.evaluate('tab')=='sim' and st()[3]==290
 click('pin');field('fb',42);assert p.locator('.legend').first.inner_text().count('Bassreflex')==2
 screen('Simulation')
 click('front');screen('Front')
 p.locator('[data-pos="0-x"]').fill('10');p.locator('[data-pos="0-x"]').press('Enter')
 assert st()[4]
 click('export');assert p.locator('[data-do=zip]').is_disabled();click('close')
 click('center');assert not st()[4]
 pos=p.locator('[data-hole="0"]').bounding_box()
 xx=pos['x']+pos['width']/2;yy=pos['y']+pos['height']/2
 p.mouse.move(xx,yy);p.mouse.down();p.mouse.move(xx+9,yy,steps=6);p.mouse.up()
 assert p.evaluate('p.pos?.[0].x>145')
 click('center');click('chooseForm');click('type:Geschlossen');click('target');click('ideal');click('setDepth')
 assert abs(p.evaluate('r.sim.qc')-0.707)<0.001
 click('weiche');screen('Weiche');p.select_option('[data-key=order]','1');assert st()[-1]==5
 click('lab')
 for k in ['lf','lt','hf','ht']:
  val='8' if k.endswith('t') else '86'
  p.locator('[data-measure="'+k+'"]').set_input_files({'name':'test.'+('frd' if k.endswith('f') else 'zma'),'mimeType':'text/plain','buffer':f'20 {val} 0\n20000 {val} 0\n'.encode()})
  p.locator('#label-'+k).get_by_text('2 Werte').wait_for()
 click('labSolve')
 assert len(p.evaluate('labRows'))==601
 click('reverse:1');download('measCSV','Vergleich.csv');screen('Messung')
 click('pcb');screen('Platine');download('crossZip','Weiche.zip')
 click('plans');screen('Bauplan');assert not st()[4]
 for i,typ in enumerate(['Kfz','PA','Subwoofer','HiFi']):
  click('new');click('preset:'+str((i+1)%4))
  if p.locator('dialog[open]').count():click('discard')
  print('Vorlage',st());assert st()[0]==typ and not st()[4]
  p.evaluate("()=>{document.getElementById('paper').innerHTML=paperReport(p,r,x)}")
  p.pdf(path=out/(typ+'.pdf'),format='A4',print_background=True,prefer_css_page_size=True)
  download('nest',typ+'.cmnest')
 field('w',100);assert st()[4]
 p.locator('#projectFile').set_input_files(out/'Test.cmls');click('discard')
 assert st()[3]==260 and not st()[4]
 click('swap:lf');click('custom')
 for k,v in [('brand','Mein'),('model','Chassis'),('ohm','8'),('fs','35'),('qts','0.37'),('vas','36'),('outer','165'),('cut','143'),('depth','75')]:p.fill('#custom-'+k,v)
 click('addDriver');assert st()[1]=='Chassis'
 click('catalog');download('exportDB','Chassis.json');assert len(json.loads((out/'Chassis.json').read_text()))==p.evaluate('stock.length')+1
 click('close');click('help');click('guide:exit');click('updates');click('close')
 p.set_viewport_size(dict(width=1024,height=700));screen('small')
 p.set_viewport_size(dict(width=412,height=840));screen('mobile')
 assert not errors,errors[:5]
 print('PASS UI, Chassis, Projekt, CAD, ZIP, Vorlagen, Weiche und Berichte')
 if os.environ.get('CM_NESTING'):
  n=b.new_page();n.set_default_timeout(12000)
  n.goto(Path(os.environ['CM_NESTING']).resolve().as_uri())
  n.locator('#project').set_input_files(out/'Werkstatt/Gehaeuse/Projekt.cmnest')
  for _ in range(90):
   if n.evaluate('parts.length===4'):break
   n.wait_for_timeout(100)
  state=n.evaluate('()=>[parts.map(q=>[q.name,q.qty,q.rings.length-1,materialFor(q).thickness]),files.flatMap(f=>f.warnings)]')
  print('CM Nesting',state)
  assert state==[[['Front',2,3,18],['Rückwand',2,0,18],['Seite',4,0,18],['Boden / Deckel',4,0,18]],[]]
  n.locator('#run').click()
  for _ in range(180):
   if n.evaluate('result?.sheets?.length>0 && !worker'):break
   n.wait_for_timeout(250)
  assert n.evaluate('result.sheets.flat().length===12 && result.missing.length===0')
  print('PASS CM Nesting 0.9.10 · 12 Teile')
 b.close()
