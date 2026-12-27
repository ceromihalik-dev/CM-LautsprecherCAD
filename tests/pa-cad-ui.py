"""PA CAD integration. Optional argument points to a folder containing Neutrik_NL4MPXX.step."""
from pathlib import Path
import os, sys, tempfile, zipfile
from xml.etree import ElementTree as ET
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
output = Path(os.environ.get('CM_OUTPUT', tempfile.mkdtemp()))
output.mkdir(exist_ok=True, parents=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN') or None,
                                 headless=True, args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 1430, 'height': 910})
    page.set_default_timeout(6500)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((root/'win/cm-lautsprechercad.html').as_uri())
    ev = page.evaluate

    def click(action, scope=''):
        page.locator(scope+' [data-do="'+action+'"]:visible').first.click()

    def check_export(required):
        with page.expect_download() as dl:
            click('cad', '#right')
        with zipfile.ZipFile(dl.value.path()) as archive:
            assert not archive.testzip()
            for filename in ['Einbaumasse.csv', 'Einbauraum.svg', *required]:
                assert filename in archive.namelist(), filename
            data = archive.read('Einbauraum.svg')
            ET.fromstring(data)
            assert b'data-board' in data and b'data-cad-model' not in data
            assert b'Achse X' in archive.read('Einbaumasse.csv')
            assert 'Einbauten.scad' not in archive.namelist()
        assert not errors, errors[:2]

    click('theme')
    for key in ['fold18', 'top15', 'pa218', 'slant15', 'floor15', 'top10',
                'top12', 'pa21', 'pa221', 'pa12', 'floor215']:
        click('shapes', '#ribbon')
        click('shape:'+key, '#modal')
        assert ev('p.form.id') == key
        click('inside', '#ribbon')
        box = page.locator('#cadViewport')
        count = box.locator('[data-board]').count()
        assert count == ev('r.panels.reduce((s,q)=>s+q.qty,0)*6') > 0
        if key in ['fold18', 'top15', 'pa218', 'slant15']:
            box.screenshot(path=output/('CAD-'+key+'.png'))
        click('cadSide')
        if key == 'fold18':
            box.screenshot(path=output/'CAD-Horn-Seite.png')
            assert box.locator('[data-route]').count()
            page.locator('#cadRoute').uncheck()
            assert not box.locator('[data-route]').count()
        click('cadTop')
        assert ev('insideView.pitch') == 90
        page.locator('#cadShell').uncheck()
        assert 0 < box.locator('[data-board]').count() < count
        click('cadFront')
        assert ev('insideView.pitch===0 && insideView.angle===0')
        click('cadHome')
        assert page.locator('#cadShell').is_checked()
        box.hover()
        page.mouse.wheel(0, -120)
        page.wait_for_function('insideView.zoom>1')
        page.mouse.down()
        page.mouse.move(800, 410, steps=4)
        page.mouse.up()
        assert ev('insideView.angle!==48')
        check_export(['Gehaeuse.scad'])
        print(key, 'PASS', flush=True)

    if len(sys.argv)>1:
        ev("""()=>{const q=shapePreset('fold18');
            q.accessories=[{...ModelManager.templates().find(a=>a.modelId==='Neutrik_NL4MPXX'),
                            face:'s0',x:250,y:482}];
            setProject(q);}""")
        assert not ev('r.errors'), ev('r.errors')
        click('inside', '#ribbon')
        click('cadPart:0', '#right')
        page.locator('#cadFile').set_input_files(Path(sys.argv[1])/'Neutrik_NL4MPXX.step')
        page.wait_for_selector('[data-do=fitCommit]', timeout=90000)
        click('fitCommit')
        assert not ev('r.errors'), ev('r.errors')
        assert ev('p.accessories[0].mount.holes.length') == 2
        page.wait_for_selector('#cadViewport [data-cad-model]')
        click('cadBack')
        assert page.locator('#cadViewport [data-cad-model]').count() == 1
        check_export(['Plattensatz.scad', 'Bohrungen.csv'])
        print('PASS Falthorn RCF, NL4MPXX STEP, Export')
    browser.close()
