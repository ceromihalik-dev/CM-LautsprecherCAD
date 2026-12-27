"""Drag and drop, shopping links, ten drivers, positions and round-trip of DXF projects."""
from pathlib import Path
import tempfile, os, zipfile, json, csv, io
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
out=Path(os.environ.get('CM_OUTPUT',tempfile.mkdtemp()));out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN') or None,headless=True,args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1500,'height':940});page.set_default_timeout(5000)
 errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto((root/'win/cm-lautsprechercad.html').as_uri())
 ev=page.evaluate
 def click(a):(page.locator('dialog') if page.locator('dialog[open]').count() else page).locator('[data-do="'+a+'"]').first.click()
 def save(a,f):
  with page.expect_download() as dl:click(a)
  dl.value.save_as(out/f)
 def check():
  assert not errors,errors[:5]
  assert not ev('r.errors'),ev('r.errors')
 def pdf(f):
  ev("()=>{$('paper').innerHTML=paperReport(p,r,x)}")
  page.emulate_media(media='print')
  gaps=ev("""[...document.querySelectorAll('.lsc-sheet')].map(e=>e.lastElementChild.getBoundingClientRect().top-e.lastElementChild.previousElementSibling.getBoundingClientRect().bottom)""")
  print('PDF',f,list(map(int,gaps)))
  assert min(gaps)>1
  page.pdf(path=out/f,format='A4',print_background=True,prefer_css_page_size=True)
  page.emulate_media(media='screen')
 def move(target,x,y):
  t=page.locator(target).first.bounding_box()
  page.mouse.move(t['x']+t['width']/2,t['y']+t['height']/2)
  page.mouse.down()
  page.mouse.move(t['x']+t['width']/2+x,t['y']+t['height']/2+y,steps=6)
  page.mouse.up()
 def drop(n):
  page.locator('[data-part="'+str(n)+'"]').drag_to(page.locator('#partCanvas'))
 click('front');click('moveDown:0');check()
 assert ev('r.entries[1].y<r.entries[0].y')
 click('center');assert ev('r.entries[1].y<r.entries[0].y')
 old=ev('r.entries[0].x');move('#model [data-hole="0"]',14,0);assert old!=ev('r.entries[0].x')
 click('accessory');drop(1);check();assert ev('p.accessories?.length===1')
 move('#partCanvas [data-placed="0"]',0,80)
 assert ev('p.accessories[0].y>p.h/2')
 click('supplierPart');assert 'Lyndahl' in page.inner_text('dialog');click('close')
 click('partFace:left');drop(0);check();click('partTurn');check()
 page.screenshot(path=out/'Zubehoer.png')
 click('partAdd:0');assert ev('r.errors.length>0')
 click('export');assert page.locator('[data-do=zip]').is_disabled();click('close');click('undo');check()
 click('partPick:1');click('partRemove');assert ev('p.accessories.length===1')
 click('undo');check()
 save('save','Zubehoer.cmls');click('export');save('zip','Zubehoer.zip');pdf('Zubehoer.pdf')
 with zipfile.ZipFile(out/'Zubehoer.zip') as z:
  assert not z.testzip() and 'Gehaeuse/Zubehoer.csv' in z.namelist()
  assert 'Griffschale' in z.read('Einkauf.html').decode() and 'Lyndahl' in z.read('Einkauf.html').decode()
  assert len(z.read('Gehaeuse/Zubehoer.csv').splitlines())==3
 click('model');click('details:lf');click('supplierDriver')
 assert 'hifisound' in page.inner_text('dialog');click('close')
 click('catalog');save('supplierCatalog','Bezugsquellen.csv');click('close')
 with open(out/'Bezugsquellen.csv',encoding='utf-8-sig') as f:
  lines=list(csv.reader(f,delimiter=';'))
  assert len(lines)==ev("Purchase.catalog(all()).length+1") and len(set(map(len,lines)))==1
 click('weiche');click('supplierCross:0');assert 'Reichelt' in page.inner_text('dialog');click('close')
 click('export');click('supplierList');click('supplierIndex:0');click('supplierList');save('supplierHtml','Einkauf.html');click('close')
 ev('setProject(multiPreset(4))')
 for key,n in [('lf',4),('e0',2),('e1',2),('ht',2)]:
  for i in range(n-1):click('inc:'+key)
 page.select_option('[data-key=wire]','2 × 2')
 for key in ['e0','e1','ht']:page.select_option('[data-groupwire="'+key+'"]','Reihe')
 check();print('10 Chassis',ev('[p.w,p.h,p.d,x.ohms,x.minimum]'));assert ev('Box.size(p)===10&&x.ohms.join()==="8,16,16,16"')
 original=ev('JSON.stringify(x.raw)')
 click('front');click('moveDown:3');check()
 assert ev('p.multi.stack[0]==="e1"')
 field=page.locator('[data-pos="0-x"]');field.fill('110');field.press('Enter');check()
 click('moveUp:0');check();assert ev('r.entries[0].x===110')
 assert ev('JSON.stringify(x.raw)')==original
 click('accessory');click('partFace:back')
 ev("addPart(1,{x:Math.round(p.w/2),y:Math.round(r.chambers[0].y+r.chambers[0].height*.65)})");check()
 click('front');page.screenshot(path=out/'Anordnung.png')
 save('save','10-Chassis.cmls');doc=ev("projectDoc()")
 ev("setProject(preset())");page.locator('#projectFile').set_input_files(out/'10-Chassis.cmls');page.wait_for_function('Box.size(p)===10')
 assert ev("JSON.stringify(Box.parse(JSON.parse(projectDoc())))===JSON.stringify(p)")
 check();assert ev('p.multi.stack[0]==="e1"&&x.ohms.join()==="8,16,16,16"&&r.entries[0].x===110')
 click('weiche');save('crossZip','10-Weiche.zip');click('export');save('zip','10-Chassis.zip');pdf('10-Chassis.pdf')
 with zipfile.ZipFile(out/'10-Chassis.zip') as z:
  assert not z.testzip() and len(z.read('Weiche/Verdrahtung.csv').splitlines())==11
  assert sum(int(row[5]) for row in list(csv.reader(io.StringIO(z.read('Chassis.csv').decode()),delimiter=';'))[1:])==20
  assert 'Verdrahtung.svg' in zipfile.ZipFile(out/'10-Weiche.zip').namelist()
 check()
 ev('setProject(preset())');click('new');click('preset:6');check()
 assert ev('p.accessories.length===3&&Box.size(p)===10&&x.ohms.join()==="8,16,16,16"')
 assert ev('p.accessories[1].x+p.accessories[2].x===p.d-2*p.t&&p.accessories[1].y===p.accessories[2].y')
 save('save','Doppelreihe.cmls')
 click('export');save('zip','Doppelreihe.zip');pdf('Doppelreihe.pdf')
 page.screenshot(path=out/'Doppelreihe.png')
 print('PASS Montage, Zubehör, Einkaufsdaten, Kammerposition, Weichen und 10 Chassis')
