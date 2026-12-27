"""Go through every cabinet, PDF, project round-trip, CAD archive and optional CM Nesting import."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import tempfile, os, zipfile, json
root=Path(__file__).resolve().parents[1]
out=Path(os.environ.get('CM_OUTPUT',tempfile.mkdtemp()));out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN') or None,headless=True,args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1490,'height':940});p.set_default_timeout(3900)
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto((root/'win/cm-lautsprechercad.html').as_uri())
 def click(a):p.locator('[data-do="'+a+'"]').first.click()
 def save(a,f):
  with p.expect_download() as dl:click(a)
  dl.value.save_as(out/f)
 click('shapes')
 for query,n in [('Jobst',2),('JM-Sub15K',2),('Achenbach',1),('TD-194',3)]:
  p.fill('#shapeSearch',query)
  assert p.locator('.shapeTile:visible').count()==n
 p.fill('#shapeSearch','L18P300')
 assert p.locator('.shapeTile:visible').count()==1
 p.fill('#shapeSearch','keinSuchtreffer')
 assert p.locator('#noShape').is_visible()
 p.fill('#shapeSearch','')
 assert p.locator('.shapeTile:visible').count()==21
 p.screenshot(path=out/'Bauformen.png')
 click('close')
 for k in ['bp4','bp6','tl','horn','hornexp','horncone','horn2','open','dipole','wdipole','floor15','floor215','slant15','fold18','pa12','pa21','pa218','pa221','top10','top12','top15']:
  click('shapes');click('shape:'+k)
  if p.locator('dialog[open]').count():click('discard')
  assert not errors,errors[:3]
  assert p.evaluate('p.form.id')==k and not p.evaluate('r.errors'),p.evaluate('r.errors')
  assert p.locator('.shapeArt svg').count()
  segments=k in ('hornexp','horncone','horn2')
  if segments:
   before=p.evaluate('[p.w,p.h,p.d,p.t,p.bass.model,p.form.throat,p.form.rear]')
   p.locator('[data-horn-profile]').select_option('horn')
   assert p.evaluate("p.form.id==='horn'&&!r.hornTable")
   p.locator('[data-horn-profile]').select_option(k)
   assert p.evaluate('!!r.hornTable')
   assert p.evaluate('[p.w,p.h,p.d,p.t,p.bass.model,p.form.throat,p.form.rear]')==before
  p.screenshot(path=out/(k+'.png'))
  save('save',k+'.cmls');click('export');save('zip',k+'.zip')
  with zipfile.ZipFile(out/(k+'.zip')) as z:
   assert not z.testzip()
   z.extractall(out/k)
   nest=json.loads(z.read('Gehaeuse/Projekt.cmnest'))
   assert len(nest['files'])==p.evaluate('r.panels.length')
   assert 'Gehaeuse/Gehaeuse.scad' in z.namelist()
   if segments:
    assert 'Gehaeuse/Hornschnitt.svg' in z.namelist()
    assert len(z.read('Gehaeuse/Hornwangen.csv').splitlines())==p.evaluate('r.hornTable.length')
  if k.startswith('top'):
   assert 'Gehaeuse/Gehrungen.csv' in z.namelist()
   click('weiche')
   assert p.locator('h2:visible').filter(has_text='Passive Zweiwegeweiche').count()
   freq=p.locator('[data-key=freq]')
   for hz in [1250,1800,2000]:
    freq.fill(str(hz));freq.press('Enter')
    assert p.evaluate('p.freq')==(2000 if hz<1500 else hz)
    assert not p.evaluate('r.errors')
   click('pcb')
   assert p.locator('h2:visible').filter(has_text='Leiterplatte').count()
   assert p.evaluate('x.board.includes("<svg")')
  if k=='fold18':assert all('Gehaeuse/'+a+'.csv' in z.namelist() for a in ('Faltbretter','Brettecken'))
  click('sim')
  if k!='wdipole':assert p.locator('svg.mwgraph').count()
  click('plans')
  p.evaluate("()=>{document.getElementById('paper').innerHTML=paperReport(p,r,x)}")
  p.emulate_media(media='print')
  heights=p.evaluate("""[...document.querySelectorAll('.sh-pg')].map(e=>e.getBoundingClientRect().height/3.77953)""")
  if segments:assert len(heights)==4
  assert heights and max(heights)<297
  print(k,len(nest['files']),[round(v) for v in heights],p.evaluate('r.curveLabel'),errors[:1])
  p.pdf(path=out/(k+'.pdf'),format='A4',print_background=True,prefer_css_page_size=True)
  p.emulate_media(media='screen')
  f=p.locator('[data-key=w]');f.fill('60');f.press('Enter')
  assert not errors,errors[:2]
  p.locator('#projectFile').set_input_files(out/(k+'.cmls'));click('discard')
  assert p.evaluate('p.form.id')==k and not p.evaluate('r.errors')
  if os.environ.get('CM_NESTING'):
   n=b.new_page();n.set_default_timeout(12000)
   n.goto(Path(os.environ['CM_NESTING']).resolve().as_uri())
   n.locator('#project').set_input_files(out/k/'Gehaeuse/Projekt.cmnest')
   n.wait_for_function('parts.length>0')
   check=n.evaluate('[parts.length,parts.reduce((s,q)=>s+q.qty,0),files.flatMap(f=>f.warnings)]')
   print('CM Nesting',k,check)
   assert check==[len(nest['files']),p.evaluate('r.panels.reduce((s,q)=>s+q.qty,0)*p.boxes'),[]]
   n.close()
 assert not errors,errors[:2]
 print('PASS 21 Sonderbauformen')
