"""Mehrwegetests im Browser. CHROME_BIN und CM_OUTPUT sind optional."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import tempfile, os, zipfile, json
root=Path(__file__).resolve().parents[1]
out=Path(os.environ.get('CM_OUTPUT',tempfile.mkdtemp()));out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN') or None,headless=True,args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1500,'height':940});p.set_default_timeout(4500)
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto((root/'win/cm-lautsprechercad.html').as_uri())
 def click(a):p.locator('[data-do="'+a+'"]').first.click()
 def save(a,f):
  with p.expect_download() as dl:click(a)
  dl.value.save_as(out/f)
 def field(k,i,v):
  f=p.locator(f'[data-mw="{k}"][data-idx="{i}"]');f.fill(str(v));f.press('Enter')
 def pdf(f):
  p.evaluate("()=>{document.getElementById('paper').innerHTML=paperReport(p,r,x)}")
  p.emulate_media(media='print')
  gaps=p.evaluate("""[...document.querySelectorAll('.lsc-sheet')].map(e=>e.lastElementChild.getBoundingClientRect().top-e.lastElementChild.previousElementSibling.getBoundingClientRect().bottom)""")
  print('Seitenabstand',f,list(map(int,gaps)))
  assert min(gaps)>1
  p.pdf(path=out/f,format='A4',print_background=True,prefer_css_page_size=True)
  p.emulate_media(media='screen')
 for i in [3,4]:
  click('new');click('preset:'+str(i+1))
  if p.locator('dialog[open]').count():click('discard')
  assert p.evaluate('r.errors.length===0&&x.multiRows.length===721')
  prefix=str(i)+'-Wege'
  save('save',prefix+'.cmls')
  click('export');save('zip',prefix+'.zip')
  with zipfile.ZipFile(out/(prefix+'.zip')) as z:
   assert not z.testzip()
   assert len(z.read('Mehrwege-Simulation.csv').splitlines())==722
   assert len(z.read('Kammern.csv').splitlines())==i+1
   assert 'Keine gemeinsame Weiche' not in z.read('Bauanleitung.html').decode()
   assert len([n for n in z.namelist() if n.startswith('Weiche/')])>=14
   z.extractall(out/prefix)
  pdf(prefix+'.pdf')
  for k in ['model','front','sim','weiche','pcb','plans']:
   click(k)
   if i==4:p.screenshot(path=out/(prefix+k+'.png'))
  old=p.evaluate('r.net')
  field('heights',0,2);assert p.evaluate('r.errors.length>0')
  click('undo');assert p.evaluate('r.net')==old
  click('inc:lf');assert abs(p.evaluate('r.net')-old*2)<.02
  click('dec:lf');assert abs(p.evaluate('r.net')-old)<.02
  click('weiche');p.select_option('[data-key=order]','1');assert p.evaluate('p.multi.polarities.every(k=>k===1)')
  field('freqs',0,320)
  assert p.evaluate('p.multi.freqs[0]')==320
  click('mwSuggest');assert p.evaluate('p.multi.freqs[0]')!=320
  click('sim');click('mwPol:1');field('gains',0,-2);field('offsets',1,12)
  click('mwLab')
  for n in range(i):
   for kind in ['frd','zma']:
    val='8' if kind=='zma' else '86'
    p.locator(f'[data-fileway="{n}"][data-kind="{kind}"]').set_input_files({'name':'test.'+kind,'mimeType':'text/plain','buffer':f'20 {val} 0\n20000 {val} 0\n'.encode()})
    p.locator(f'#mwcount{n}{kind}').get_by_text('2 Werte').wait_for()
  click('mwApply');assert p.evaluate('x.labRows?.length===721')
  save('mwCSV',prefix+'-Messung.csv')
  click('mwClear');assert p.evaluate('!x.labRows')
  click('remove:e0');p.locator('#projectFile').set_input_files(out/(prefix+'.cmls'));click('discard')
  assert p.evaluate('r.chambers.length')==i and not p.evaluate('r.errors')
  assert not errors,errors[:4]
 click('mwOff');assert not p.evaluate('!!x')
 click('mwEnable');assert p.evaluate('x.labels.length===4')
 print('PASS 3 und 4 Wege · Modell, Kammern, Messungen, Weiche, Zeichnungen, Werkstatt und Projektdateien')
