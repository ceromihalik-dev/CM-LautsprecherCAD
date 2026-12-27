"""PA high-frequency modules, mechanical depth, export, undo and project import."""
from pathlib import Path
import tempfile, os, zipfile, json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
out=Path(os.environ.get('CM_OUTPUT',tempfile.mkdtemp()))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN') or None,headless=True,args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1470,'height':895});page.set_default_timeout(5000)
 errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto((root/'win/cm-lautsprechercad.html').as_uri())
 ev=page.evaluate
 def click(name):
  page.locator('[data-do="'+name+'"]:visible').first.click()
 for k in ('top10','top12','top15'):
  click('new');click('shape:'+k)
  if page.locator('[data-do="discard"]:visible').count():click('discard')
  click('inside')
  base=ev('p.bass')
  for name,depth in [('CD-11Nd',192),('CD10Nd',211.4),('CD-11Fe',204)]:
   prev=ev('p.tweet.model')
   page.locator('#paTweeter').select_option(name)
   assert ev('[p.tweet.model,p.bass,r.errors,r.top.obstacles[0].y1]')==[name,base,[],depth]
   assert ev('!fitDrivers().includes(p.tweet) && !fitTarget(p.tweet)')
   assert page.locator('#cadViewport svg').count()
   click('undo');assert ev('p.tweet.model')==prev
   click('redo');assert ev('p.tweet.model')==name
   assert ev('Box.parse(JSON.parse(projectDoc())).tweet.model')==name
   assert ev('paperReport(p,r,x)').find(name)>=0
   click('export')
   with page.expect_download() as dl:click('zip')
   with zipfile.ZipFile(dl.value.path()) as z:
    assert not z.testzip()
    assert json.loads(z.read('Entwurf.cmls'))['project']['tweet']['model']==name
    for target in ['Gehaeuse/Einbaumasse.csv','Gehaeuse/Montage.txt','Bezugsquellen.csv','Weiche/Verdrahtung.csv']:
     assert name.encode() in z.read(target),target
   if ev('modal.open'):click('close')
   assert not errors,errors[:2]
 print('PASS 3 PA-Topteile mit je 3 Hochtontreibern, 3D, Montage, Einkauf, Verdrahtung, Undo und Projektdaten')
 b.close()
