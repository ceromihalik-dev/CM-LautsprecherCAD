"""Interactive CAD, persisted local STL, export separation, JBL search aliases."""
import os, tempfile, struct, zipfile
from pathlib import Path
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
 def check():assert not errors,errors[:5]
 click('inside');check()
 assert page.locator('#cadViewport svg').count()
 click('cadGroup:lf')
 assert 'Magnet-Ø' in page.inner_text('dialog') and 'Maßzeichnung' in page.inner_text('dialog')
 pts=[(0,0,-66),(92.5,0,7),(0,92.5,7),(-92.5,0,7),(0,-92.5,7)]
 mesh=bytes(80)+struct.pack('<I',6)
 for i,j,k in [(0,1,2),(0,2,3),(0,3,4),(0,4,1),(1,3,2),(1,4,3)]:
  mesh+=struct.pack('<12fH',0,0,0,*pts[i],*pts[j],*pts[k],0)
 page.locator('#cadFile').set_input_files({'name':'test.stl','mimeType':'model/stl','buffer':mesh})
 page.wait_for_selector('dialog [data-local-stl]')
 page.select_option('#cadAxis','1');page.wait_for_function('CadMesh.get(p.bass).axis===1')
 page.select_option('#cadAxis','2');page.wait_for_function('CadMesh.get(p.bass).axis===2')
 click('close');check();page.wait_for_selector('#cadViewport [data-local-stl]')
 click('cadBack')
 save('cad','CAD.zip')
 with zipfile.ZipFile(out/'CAD.zip') as z:
  assert not z.testzip() and 'Einbauten.scad' in z.namelist() and 'Einbaumasse.csv' in z.namelist()
  assert b'test.stl' not in z.read('Einbauten.scad') and b'data-local-stl' not in z.read('Einbauraum.svg')
  assert b'MONACOR SPH-170' in z.read('CAD-Quellen.txt')
 page.reload();page.wait_for_function('CadMesh.has(p.bass)');click('inside')
 assert page.locator('#cadViewport [data-local-stl]').count()==1
 click('cadGroup:lf');click('cadForget');click('close')
 page.wait_for_function('!CadMesh.has(p.bass)');check()
 click('new');click('preset:6');click('inside')
 click('cadSide');click('cadBack');click('cadHome')
 view=page.locator('#cadViewport').bounding_box();print('Viewport',view)
 page.mouse.move(view['x']+100,view['y']+100);page.mouse.down()
 page.mouse.move(view['x']+193,view['y']+122,steps=6);page.mouse.up()
 assert ev('insideView.angle>80')
 click('cadHome')
 page.screenshot(path=out/'Innen.png')
 check()
 click('catalog')
 for s,n in [('JBL GT2',3),('GT²',3),('JBL GT 2.12',1),('GT2-8',1)]:
  page.fill('#search',s)
  assert page.locator('#catalog [data-do^="info:"]').count()==n,s
 page.locator('#catalog [data-do^="info:"]').first.click();click('cadDetail')
 assert 'JBL-Katalog' in page.inner_text('dialog')
 click('close');click('new');click('preset:3')
 click('swap:lf');page.fill('#search','GT²12');page.locator('#catalog [data-do^="use:"]').first.click()
 click('inside');check()
 print(ev('[p.bass.model,r.sim?.f3,r.errors]'))
 assert ev("p.bass.model==='GT2-12'&&r.sim.f3>0&&r.errors.some(s=>s.includes('Außen'))")
 click('export');assert page.locator('dialog [data-do=cad]').is_disabled()
 print('PASS 3D, STL import and persistence, rotation, export, JBL lookup, geometry gate')
