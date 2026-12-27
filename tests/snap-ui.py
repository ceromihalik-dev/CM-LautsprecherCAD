"""Snap to exact half dimensions, mirror, alignment, undo and manufacturer part retention."""
from pathlib import Path
import os,tempfile
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
out=Path(os.environ.get('CM_OUTPUT',tempfile.mkdtemp()));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN') or None,headless=True,args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1500,'height':940});page.set_default_timeout(6000)
 errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto((root/'win/cm-lautsprechercad.html').as_uri())
 ev=page.evaluate
 def click(a):(page.locator('dialog') if page.locator('dialog[open]').count() else page).locator('[data-do="'+a+'"]').first.click()
 def field(key,val):
  f=page.locator('[data-partkey="'+key+'"]');f.fill(str(val));f.press('Tab')
 def point(x,y):
  return ev('([x,y])=>{const p=new DOMPoint(x,y).matrixTransform(document.querySelector("#partCanvas").getScreenCTM());return [p.x,p.y]}',[x,y])
 def drag(i,x,y,release=True):
  a=ev('p.accessories['+str(i)+']');page.mouse.move(*point(a['x'],a['y']));page.mouse.down()
  page.mouse.move(*point(x,y),steps=8)
  if release:page.mouse.up()
 ev("p.auto=false;p.d=379;p.h=619;render()")
 click('accessory');click('partFace:left');click('partAdd:0')
 page.select_option('#partSnap','all')
 field('x',121.5);field('y',167.75)
 click('partCopy')
 assert ev('p.accessories[1].face==="right"&&p.accessories[1].x===faceToEdit().w-121.5&&p.accessories[1].y===167.75')
 assert ev('!r.errors.length'),ev('r.errors')
 click('undo');assert ev('p.accessories.length===1')
 click('partFace:left');click('partPick:0');click('partCopy')
 target=ev('p.accessories[1]')
 field('x',150);field('y',272)
 page.select_option('#partAlign','0')
 assert ev('p.accessories[1]')==target
 drag(1,172,314,False);assert page.locator('#snapLines path').count()==2
 page.screenshot(path=out/'Fang-Mitte.png');page.mouse.up()
 assert ev('p.accessories[1].x===faceToEdit().w/2&&p.accessories[1].y===p.h/2')
 drag(1,target['x']+3,target['y']+2,False)
 assert 'Gegenüber' in page.inner_text('#partPos')
 page.screenshot(path=out/'Fang-Gegenueber.png');page.mouse.up()
 assert ev('p.accessories[1]')==target
 page.keyboard.down('Alt');drag(1,175,310);page.keyboard.up('Alt')
 assert ev('p.accessories[1].x!==faceToEdit().w/2')
 page.select_option('#partSnap','off');page.select_option('#partAlign','0')
 click('partFace:back');click('partAdd:8')
 assert ev('p.accessories[2].outerW===26&&p.accessories[2].outerH===31')
 field('y',230)
 assert ev("p.accessories[2].modelId==='Neutrik_NL4MPXX' && !r.errors.length"),ev('r.errors')
 reloaded=ev("Box.parse(JSON.parse(projectDoc()))");orig=ev("p")
 assert reloaded==orig,[(k,reloaded.get(k),orig.get(k)) for k in set(reloaded)|set(orig) if reloaded.get(k)!=orig.get(k)]
 click('cadPart');assert 'Neutrik NL4MPXX' in page.inner_text('dialog')
 click('cadManage');assert page.locator('[data-status]').count()==51
 page.screenshot(path=out/'Modelle.png')
 click('close');click('inside')
 assert not errors,errors
 with page.expect_download() as dl:click('save')
 dl.value.save_as(out/'Griffpaar.cmls')
 print('PASS Fang, Alt, Linien, Spiegellage, Löschen über Undo, Ausrichten, Neutrik und Projektdatei',ev('p.accessories.map(a=>[a.label,a.face,a.x,a.y])'))
