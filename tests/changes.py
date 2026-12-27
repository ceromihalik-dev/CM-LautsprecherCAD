"""Integration checks for multiple drivers, filters and fabrication exports."""
import os, csv, io, json, zipfile, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
out=Path(os.environ.get('CM_OUTPUT',tempfile.mkdtemp()))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN') or None,headless=True,args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1366,'height':768})
 p.set_default_timeout(4300)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto((root/'win/cm-lautsprechercad.html').as_uri())
 def click(a):p.locator('[data-do="'+a+'"]').first.click()
 def save(a,f):
  with p.expect_download() as dl:click(a)
  dl.value.save_as(out/f)
 def check():
  assert not errors,errors[:5]
 def state():return p.evaluate('[p.w,p.h,p.d,p.count,Box.size(p),r.errors]')
 def use(s):
  p.fill('#search',s);p.locator('#catalog [data-do^="use:"]').first.click()
 def pdf(f):
  p.evaluate("()=>{document.getElementById('paper').innerHTML=paperReport(p,r,x)}")
  p.emulate_media(media='print')
  gaps=p.evaluate("""[...document.querySelectorAll('.lsc-sheet')].map(e=>e.lastElementChild.getBoundingClientRect().top-e.lastElementChild.previousElementSibling.getBoundingClientRect().bottom)""")
  print('Seitenabstand',f,list(map(int,gaps)))
  assert min(gaps)>1
  p.pdf(path=out/f,format='A4',print_background=True,prefer_css_page_size=True)
  p.emulate_media(media='screen')
 start=state()
 click('inc:lf');assert state()==[260,669,390.61,2,3,[]],state()
 click('dec:lf');assert state()==start
 p.click('#autoSize');click('inc:lf');assert state()[:4]==[260,460,310,2] and state()[-1]
 click('undo');click('undo');assert p.is_checked('#autoSize')
 p.fill('[data-key=count]','2');p.press('[data-key=count]','Enter');assert state()[3:]==[2,3,[]]
 p.screenshot(path=out/'Zwei-Baesse.png')
 click('addChassis')
 save('exportCSV','Katalog.csv')
 content=(out/'Katalog.csv').read_text(encoding='utf-8-sig')
 assert p.evaluate("s=>JSON.stringify(parseCatalog(s))===JSON.stringify(stock)",content)
 names=p.locator('#maker .maker span').all_inner_texts()
 assert len(names)>=61 and all(x in names for x in ('Kenwood','JBL','Philips','CARPOWER'))
 p.get_by_title('CARPOWER',exact=True).click()
 assert p.locator('#catalog [data-do^="use:"]').count()==34
 p.fill('#search','sonic 10mk2')
 assert p.locator('#catalog [data-do^="use:"]').count()==2
 p.screenshot(path=out/'Hersteller.png')
 p.locator('#catalog [data-do^="info:"]').first.click()
 assert 'Quellenvergleich' in p.inner_text('dialog') and '10,4' in p.inner_text('dialog')
 p.screenshot(path=out/'Quellenvergleich.png')
 click('backCatalog');p.select_option('#origin','Test')
 assert p.locator('#catalog [data-do^="use:"]').count()==1
 p.locator('#catalog [data-do^="use:"]').first.click()
 assert state()[3:]==[2,4,[]],state()
 assert p.evaluate("p.extra[0].driver.fs===42 && !x")
 click('inc:e0');assert state()[4:]==[5,[]],state()
 click('dec:e0');click('primaryGroup:e0')
 assert p.evaluate("p.bass.model==='SONIC-10MK2' && p.extra[0].qty===2")
 click('undo');click('plans');pdf('Mehrwege.pdf');check()
 save('save','Mehrwege.cmls');click('export');save('zip','Mehrwege.zip')
 with zipfile.ZipFile(out/'Mehrwege.zip') as z:
  assert not z.testzip() and not any(k.startswith('Weiche/') for k in z.namelist())
  csvrows=list(csv.reader(io.StringIO(z.read('Chassis.csv').decode('utf-8-sig')),delimiter=';'))
  assert [a[5] for a in csvrows[1:]]==['4','2','2']
  assert 'SONIC-10MK2' in z.read('Bauanleitung.html').decode()
  assert json.loads(z.read('Gehaeuse/Projekt.cmnest'))['files'][0]['text'].count('CIRCLE')==5
  z.extract('Gehaeuse/Projekt.cmnest',out/'Mixed')
 click('remove:e0');assert p.evaluate('!!x')
 click('remove:lf');click('remove:ht');click('chooseForm');click('type:Geschlossen')
 assert state()[4]==0 and state()[-1]
 for k in ['model','front','weiche','pcb','sim','plans','model']:click(k)
 check();save('save','Leer.cmls')
 click('addChassis');use('SPH-170');assert state()[4]==1
 p.locator('#projectFile').set_input_files(out/'Mehrwege.cmls');click('discard')
 assert state()[3:]==[2,4,[]],state()
 click('remove:e0');click('swap:lf');p.get_by_title('JBL',exact=True).click()
 p.select_option('#ready','T/S und CAD')
 assert p.locator('#catalog [data-do^="use:"]').count()==57
 p.select_option('#ready','Lücken')
 p.locator('#catalog [data-do^="use:"]').first.click()
 assert p.evaluate('r.sim!==null && r.errors.length>0')
 click('export');assert p.locator('[data-do=zip]').is_disabled();click('close')
 p.locator('#projectFile').set_input_files(root/'examples/Kompaktbox-17.cmls');click('discard')
 assert state()==start
 click('inc:ht');assert state()[4]==3
 click('remove:ht');assert state()[4]==1 and not p.evaluate('!!p.tweet')
 click('undo');click('dec:ht');assert state()[4]==2 and p.evaluate('!!x')
 p.evaluate("""()=>{let q=Assembly.edit(p,'count','lf',8);q=Assembly.edit(q,'count','ht',4);setProject(q);}""")
 assert state()[4:]==[12,[]],state()
 assert p.locator('[data-do=addChassis]').is_disabled()
 pdf('Voll.pdf');check()
 if os.environ.get('CM_NESTING'):
  n=b.new_page();n.set_default_timeout(12000)
  n.goto(Path(os.environ['CM_NESTING']).resolve().as_uri())
  n.locator('#project').set_input_files(out/'Mixed/Gehaeuse/Projekt.cmnest')
  n.wait_for_function('parts.length===4')
  assert n.evaluate('parts[0].rings.length===6 && !files.flatMap(f=>f.warnings).length')
  print('PASS CM Nesting 0.9.10 · 5 Ausschnitte je Front')
 print('PASS · hinzufügen, ersetzen, entfernen, Größenautomatik, Hersteller, Quellenwechsel, Filter, alte und leere Projekte, Zusatzwege, Druck und Zuschnitt')
