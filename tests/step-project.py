"""Integration with local copies of the manufacturer's actual STEP files."""
import os,tempfile,zipfile,sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
src=Path(sys.argv[1])
out=Path(os.environ.get('CM_OUTPUT',tempfile.mkdtemp()));out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN') or None,headless=True,args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1510,'height':940});page.set_default_timeout(5000)
 errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto((root/'win/cm-lautsprechercad.html').as_uri())
 ev=page.evaluate
 def click(a):page.locator('[data-do="'+a+'"]:visible').first.click()
 def save(a,f):
  with page.expect_download(timeout=13000) as dl:click(a)
  dl.value.save_as(out/f)
 def check():assert not errors,errors[:5]
 def step(name):
  page.locator('#cadFile').set_input_files(src/(name+'.step'))
  try:page.wait_for_selector('[data-do=fitCommit]',timeout=196000)
  except Exception:
   print('problem',errors[:2],page.inner_text('#modal')[-600:]);raise
  page.locator('#modal').screenshot(path=out/(name+'.png'))
  print(name,ev("fitQueue[0].z.holes.length"),ev("fitQueue[0].z.cut.shape"),ev("fitQueue[0].z.depth"))
  check()
 def apply():
  click('fitCommit')
  if ev('modal.open'):print(page.inner_text('#modal')[-480:]);raise Exception('Transfer failed')
  print('errors',ev('r.errors'))
  check()
 ev("""()=>{const q=structuredClone(preset());q.bass=structuredClone(stock.find(d=>d.model==='PTT4.0X04-NAC-03'));q.title='Regalbox · STEP und Bassreflex';q.boxes=1;setProject(q);}""")
 page.select_option('[data-key="portShape"]','rounded')
 click('accessory');click('partAdd:8')
 click('inside');click('cadPart:0')
 step('Neutrik_NL4MPXX')
 assert ev('fitQueue[0].z.holes.length===2')
 assert float(page.input_value('.fitD'))==24
 page.fill('.fitPilot','2.5');apply()
 assert ev("p.accessories[0].mount.holes[1].d===2.5")
 click('cadGroup:lf');step('PTT4.0X04-NAC-03')
 assert ev('fitQueue[0].z.holes.length===6')
 apply()
 click('fitAll');assert ev('fitQueue.length===2')
 click('close')
 click('front');check()
 assert ev("document.querySelectorAll('[data-step-fit]').length>0")
 click('plans');check()
 assert not ev('r.errors'),ev('r.errors')
 assert ev("r.panels.flatMap(q=>q.machining||[]).filter(v=>v.kind==='bolt').length===8")
 assert ev("Box.parse(JSON.parse(projectDoc())).accessories[0].mount.holes.length===2")
 save('save','Regalbox.cmls');save('nest','Regalbox.cmnest')
 click('export');save('zip','Regalbox-Werkstatt.zip')
 with zipfile.ZipFile(out/'Regalbox-Werkstatt.zip') as z:
  assert not z.testzip() and any(n.endswith('Bohrungen.csv') for n in z.namelist())
  assert len([n for n in z.namelist() if n.endswith('Konturpunkte.csv')])
 ev("()=>{window.print=()=>{};return output('pdf')}")
 page.pdf(path=out/'Regalbox.pdf',print_background=True,prefer_css_page_size=True)
 ev('()=>{const q=Box.parse(JSON.parse(projectDoc()));setProject(q);}')
 assert ev("p.bass.mount.holes.length===6&&!r.errors.length")
 ev("changed(()=>{p.t=19;})");assert ev("r.errors.some(s=>s.includes('Plattenstärke'))")
 click('undo')
 ev("changed(()=>{p.accessories[0].x=16;})");assert ev("r.errors.length>0")
 click('undo');assert not ev('r.errors')
 check()
 print('PASS STEP import, predrill, circles, stepped project restore and export')
 b.close()
