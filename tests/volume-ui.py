"""One volume action and a common plot below every drawing. CHROME_BIN is optional."""
import os, zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN') or None,
                                 headless=True, args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':1366,'height':768})
    page.set_default_timeout(6200)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((root/'win/cm-lautsprechercad.html').as_uri())
    ev = page.evaluate

    def click(action, scope=''):
        page.locator(scope+' [data-do="'+action+'"]:visible').first.click()
        assert not errors, errors[:2]

    def ready():
        assert not ev('r.errors'), ev('r.errors')
        assert ev("!Box.solve(Box.parse(JSON.parse(projectDoc()))).errors.length")
        assert not errors, errors[:2]

    def commit(before):
        assert ev('projectDoc()') == before
        assert ev("!$('volApply').disabled"), ev("$('volOut').innerText")
        page.click('#volApply')
        assert not ev('modal.open'), ev("$('volOut')?.innerText")
        ready()
        after=ev('projectDoc()')
        assert after != before
        click('undo','#ribbon')
        assert ev('projectDoc()') == before
        click('redo','#ribbon')
        assert ev('projectDoc()') == after

    def chart(key):
        assert ev("!!document.querySelector('#scene ~ .strip') && !!document.querySelector('#middle .stats')")
        assert ev("$('middle').scrollHeight <= $('middle').clientHeight + 1"), key
        if key=='wdipole':
            assert page.locator('.strip .volBars').is_visible()
            return
        plot=page.locator('.strip .plot')
        assert plot.is_visible(), key
        assert ev("!(/NaN|Infinity|undefined/.test(document.querySelector('.strip').innerHTML))")
        plot.hover()
        assert 'Hz' in plot.locator('.cursor').text_content(), key

    forms = ['sealed','reflex',*ev('Object.keys(Forms.defs)')]
    assert len(forms)==23
    for key in forms:
        click('new','#nav')
        click(('start:' if key in ['sealed','reflex'] else 'shape:')+key,'#modal')
        if ev('modal.open'):click('discard','#modal')
        ready()
        chart(key)
        click('inside','#ribbon')
        assert page.locator('#cadViewport svg').is_visible(),key
        chart(key)
        before=ev('projectDoc()')
        click('volume','#right')
        assert ev('modal.open')
        if key in ['open','wdipole','dipole']:
            assert page.locator('#volApply').count()==int(key!='open')
            click('close','#modal')
            assert ev('projectDoc()')==before
            if key=='wdipole':
                page.locator('#cabinetFile').set_input_files({'name':'test.frd','mimeType':'text/plain','buffer':b'20 75 0\n40 90 12\n240 82 44\n'})
                page.wait_for_selector('[data-plot=cabinetFRD]')
                assert ev("cabinetReading.start===20&&cabinetReading.end===240&&cabinetReading.level(40)===0&&cabinetReading.level(20)===-15")
                click('cabinetSwitch','#middle')
                assert page.locator('.strip .volBars').is_visible()
                click('cabinetSwitch','#middle')
                click('model','#ribbon')
                assert page.locator('[data-plot=cabinetFRD]').is_visible()
                click('cabinetForget','#middle')
            if key=='open':continue
            click('volume','#right')
        if key not in ['sealed','reflex']:
            assert ev("$('volApply').disabled !== !!(r.top||r.floor)")
            target=ev("Volume.litres(r.volumes[0])*1.05")
            page.fill('[data-vol=c0]',str(target))
            if page.locator('[data-vol=c1]').count():
                page.fill('[data-vol=c1]',str(ev('Volume.litres(r.volumes[1])*1.05')))
            page.click('#volCompute')
        if key=='pa218':
            with page.expect_download() as dl:click('litresCSV','#modal')
            assert 'Magnetseite' in dl.value.path().read_text(encoding='utf-8-sig')
        commit(before)
        if key not in ['sealed','reflex']:
            assert abs(ev('Volume.litres(r.volumes[0])')-target)<.015
        chart(key)
        print(key,'ok')
    for num in (4,5,6):
        ev(f'setProject(starter({num}))')
        before=ev('projectDoc()')
        click('volume','#right')
        assert page.locator('[data-vol]').count()==ev('r.chambers.length')
        commit(before)
    ev("setProject(cabinetPreset('reflex'))")
    before=ev('projectDoc()')
    click('volume','#right')
    page.fill('[data-vol=lf]','-1')
    page.click('#volCompute')
    assert ev("$('volApply').disabled")
    page.fill('[data-vol=lf]','32')
    page.uncheck('#volTune')
    page.click('#volCompute')
    commit(before)
    assert ev('Math.abs(r.net-32)<.01 && p.fb===40')
    with page.expect_download() as dl:
        click('export','#nav')
        click('zip','#modal')
    with zipfile.ZipFile(dl.value.path()) as z:
        assert 'Volumen.csv' in z.namelist()
        assert 'SPH-170' in z.read('Volumen.csv').decode('utf-8-sig')
    ev("setProject(cabinetPreset('sealed'));dataSheet(p.bass)")
    click('driverLitres','#modal')
    old=ev("$('driverRes').innerText")
    page.fill('#driverN','2')
    page.press('#driverN','Tab')
    assert old!=ev("$('driverRes').innerText")
    click('close','#modal')
    ev("setProject({...p,bass:{...p.bass,vas:null}})")
    click('volume','#right')
    assert ev("$('volApply').disabled")
    assert 'T/S' in ev("$('volOut').innerText")
    assert not errors,errors[:2]
    print('PASS 23 cabinet views, 22 fits, multi, FRD, undo/redo, driver data, geometry and CSV')
    browser.close()
