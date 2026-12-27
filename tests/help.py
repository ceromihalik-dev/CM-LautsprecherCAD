"""F1, search, dark/light app dialogs and PDF pages under Chromium."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from os import environ
import tempfile
root=Path(__file__).resolve().parents[1]
out=Path(environ.get('CM_OUTPUT',tempfile.mkdtemp()));out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=environ.get('CHROME_BIN') or None,headless=True,args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1420,'height':920});page.set_default_timeout(3700)
 errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto((root/'win/cm-lautsprechercad.html').as_uri())
 ev=page.evaluate
 def click(a):page.locator('[data-do="'+a+'"]:visible').first.click()
 def shot(a,host):page.locator(host).screenshot(path=out/(a+'.png'))
 for n in ('dark','light'):
  click('updates');shot(n+'update','#modal');click('close')
  click('about');shot(n+'info','#modal')
  page.keyboard.press('F1')
  assert page.locator('#guideNav button').count()==24
  page.fill('#guideQ','STEP bohr');assert page.locator('#guideNav button').count()>0
  click('guide:9');assert page.locator('#guideView mark').count()>=2
  shot(n+'hilfe','#cmGuide')
  for kw,i in [('Jobst',18),('Achenbach',19),('21NLW9601',20),('TD-194',21),('18NLW9601',22),('Litervorschlag',23)]:
   page.fill('#guideQ',kw)
   click('guide:'+str(i))
   assert page.locator('#guideView .guideFigure svg').count()
  page.fill('#guideQ','<test>');assert not page.locator('#guideNav button').count()
  click('guide:clear');page.fill('#guideQ','daemmung')
  assert page.locator('[data-do="guide:11"]').count()
  page.keyboard.press('Escape');assert ev("modal.open")
  click('close')
  ev('''()=>{appPrompt({kind:'exit',message:'Änderungen speichern?',detail:'„Kompaktbox 17 · Stereo“ enthält ungespeicherte Änderungen. Beim Verwerfen gehen sie verloren.',buttons:['Abbrechen','Verwerfen','Speichern und schließen'],cancelId:0})}''')
  shot(n+'exit','.cmPrompt');page.keyboard.press('Escape')
  ev('''()=>{appPrompt({kind:'offer',from:VERSION,to:'0.3.0',mb:150,message:'Ein Update ist verfügbar',detail:'Die Installation startet nach deiner Bestätigung.',buttons:['Herunterladen und installieren','Später'],cancelId:1})}''')
  shot(n+'offer','.cmPrompt');page.keyboard.press('Escape');click('theme')
 page.set_viewport_size({'width':980,'height':680});page.keyboard.press('F1')
 assert ev("document.querySelector('#cmGuide').scrollWidth<=document.querySelector('#cmGuide').clientWidth")
 ev('window.print=()=>window.printCalled=true');click('manual')
 assert ev('window.printCalled')
 page.emulate_media(media='print')
 assert ev("document.querySelectorAll('.manualPage').length===26")
 print(ev("Array.from(document.querySelectorAll('.manualPage')).map(n=>Math.round(n.querySelector('.manualFoot').getBoundingClientRect().top-n.querySelector('.manualFoot').previousElementSibling.getBoundingClientRect().bottom))"))
 assert ev("Array.from(document.querySelectorAll('.manualPage')).every(n=>n.querySelector('.manualFoot').getBoundingClientRect().top>n.querySelector('.manualFoot').previousElementSibling.getBoundingClientRect().bottom)")
 ev('document.title="CM LautsprecherCAD "+VERSION+" | Benutzerhandbuch"')
 page.pdf(path=out/'Handbuch.pdf',print_background=True,prefer_css_page_size=True)
 assert not errors,errors[:5]
 print('PASS F1 · 24 Kapitel, Suche, Hervorhebung, Links, PDF, helle und dunkle Dialoge')
 b.close()
