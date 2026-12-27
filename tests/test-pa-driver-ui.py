"""Chassis changes in a real project, including fit proposals and persistent data."""
import csv
import io
import json
import os
import tempfile
import zipfile
from pathlib import Path

from playwright.sync_api import sync_playwright


root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROME_BIN") or None,
                                 headless=True, args=["--no-sandbox"])
    page = browser.new_page(viewport={"width": 1366, "height": 768})
    page.set_default_timeout(6000)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto((root / "win/cm-lautsprechercad.html").as_uri())
    page.wait_for_selector("#model svg")
    ev = page.evaluate
    modal = page.locator("#modal")
    resize = modal.locator('[data-fit-driver="resize"]')
    keep = modal.locator('[data-fit-driver="keep"]')

    def click(action):
        page.locator(f'[data-do="{action}"]:visible').first.click()
        assert not errors, errors[:2]

    def project(name):
        click("new")
        click("shape:" + name)
        if modal.is_visible():
            click("discard")
        assert ev("p.form.id") == name and not ev("r.errors")

    def search(query, action="swap:lf"):
        click(action)
        assert ev("slot === 'lf'")
        assert page.locator("#roleFilter option[value=Hochton]").count() == 0
        page.fill("#search", query)
        return page.locator("#catalog")

    def replace(name, action="swap:lf"):
        search(name, action).locator('[data-do^="use:"]').first.click()

    def save(action, name):
        target = Path(work) / name
        with page.expect_download() as download:
            click(action)
        download.value.save_as(target)
        return target

    def reopen(file):
        old = ev("p")
        project("open")
        page.locator("#projectFile").set_input_files(file)
        page.wait_for_function("id => p.form?.id === id", arg=old["form"]["id"])
        assert ev("p") == old and not ev("r.errors")
        assert not errors, errors[:2]

    project("fold18")
    original = ev("p")
    assert original["bass"]["model"] == "L18P300"
    assert "Chassis wechseln" in page.locator("#left").inner_text()
    click("details:lf")
    results = search("18NLW9601", "backCatalog")
    assert "Einbau prüfen" in results.inner_text()
    results.locator('[data-do^="info:"]').first.click()
    assert modal.locator(".callout.bad").count()
    modal.locator('[data-do^="use:"]').click()
    assert resize.is_visible() and "Vorschlag" in modal.inner_text()
    modal.get_by_text("Abbrechen", exact=True).click()
    assert ev("p") == original and not ev("dirty")
    replace("18NLW9601", "catalog")
    keep.click()
    assert ev("p.bass.model === '18NLW9601' && r.errors.length > 0 && p.h === 1000")
    click("export")
    assert modal.locator('[data-do="zip"]').is_disabled()
    click("close")
    click("undo")
    assert ev("p") == original
    replace("18NLW9601")
    assert ev("p") == original
    resize.click()
    nxt = ev("p")
    assert nxt["bass"]["model"] == "18NLW9601" and nxt["bass"]["outer"] > 430
    assert ev("tsReady(p.bass) && r.fold.vent >= 8 && !r.errors.length && !!r.curve && dirty")
    for key in original.keys() - {"bass", "w", "h", "d"}:
        assert nxt[key] == original[key], key
    assert nxt["h"] > 1000 and nxt["d"] > 1000
    click("inside")
    page.wait_for_selector("#cadViewport svg")
    assert "NaN" not in page.locator("#cadViewport").inner_html()
    click("undo")
    assert ev("p") == original
    click("redo")
    assert ev("p") == nxt
    click("sim")
    assert page.locator("svg.mwgraph").count()
    click("plans")
    click("export")
    archive = save("zip", "Horn.zip")
    with zipfile.ZipFile(archive) as z:
        assert not z.testzip()
        assert json.loads(z.read("Entwurf.cmls"))["project"] == nxt
        assert "18NLW9601" in z.read("Chassis.csv").decode("utf-8-sig")
        holes = list(csv.reader(io.StringIO(z.read("Gehaeuse/Ausschnitte.csv").decode("utf-8-sig")), delimiter=";"))
        assert float(holes[1][-1]) == nxt["bass"]["cut"]
        assert len(json.loads(z.read("Gehaeuse/Projekt.cmnest"))["files"]) == 15
        assert b"416" in z.read("Gehaeuse/Gehaeuse.scad")
    reopen(save("save", "Falthorn.cmls"))
    print("Horn", ev("[p.bass.model, p.w,p.h,p.d,r.fold.net,r.fold.vent]"), flush=True)

    # A custom copy must not be stored if a collision proposal is cancelled.
    project("fold18")
    own_count = ev("own.length")
    for cancel in (True, False):
        search("B&C 18PS100").locator('[data-do^="info:"]').first.click()
        click("copyDriver")
        page.fill("#custom-model", "Probe 18")
        click("addDriver")
        assert resize.is_visible() and ev("own.length") == own_count
        if cancel:
            page.keyboard.press("Escape")
            assert ev("p") == original and ev("own.length") == own_count
        else:
            resize.click()
            assert ev("p.bass.model === 'Probe 18' && !r.errors.length")
            assert ev("own.length") == own_count + 1
    reopen(save("save", "Eigenes-Horn.cmls"))
    click("details:lf")
    click("copyDriver")
    page.fill("#custom-model", "Probe 18 B")
    click("addDriver")
    assert ev("p.bass.model === 'Probe 18 B' && !r.errors.length")

    # The low-frequency catalogue cannot replace a PA top's horn driver.
    project("top12")
    bass = ev("p.bass")
    for tweeter in ev("Object.keys(Forms.topDrivers)"):
        page.locator("#paTweeter").select_option(tweeter)
        click("details:ht")
        assert "TD-194" in modal.inner_text()
        assert modal.locator('[data-do="backCatalog"],[data-do="copyDriver"],[data-do^="use:"]').count() == 0
        click("close")
        assert ev("p.bass") == bass and ev("p.tweet.model") == tweeter
    tweeter = ev("p.tweet")
    replace("12LW1400", "catalog")
    assert ev("p.bass.model === '12LW1400' && !r.errors.length")
    assert ev("p.tweet") == tweeter
    reopen(save("save", "Topteil.cmls"))

    # Two equal woofers change together. Cases without CAD data remain editable.
    project("floor215")
    replace("18NLW9601")
    resize.click()
    assert ev("p.count === 2 && p.bass.model === '18NLW9601' && !r.errors.length")
    project("pa12")
    replace("18NLW9601")
    resize.click()
    assert ev("p.bass.model === '18NLW9601' && !r.errors.length")
    # The same fit check applies when carrying an existing driver into a template.
    click("chooseForm")
    page.locator('#formList [data-form="fold18"]').click()
    click("reuseShape:fold18")
    assert resize.is_visible()
    resize.click()
    assert ev("p.form.id==='pa12' && dirty")
    click("discard")
    assert ev("p.form.id==='fold18' && p.bass.model==='18NLW9601' && !r.errors.length")
    project("bp4")
    replace("8MB500")
    assert ev("p.bass.model === '8MB500' && !r.errors.length")
    assert "Maße fehlen" in search("GT2-12").inner_text()
    click("close")
    assert not errors, errors[:3]
    print("PASS · Falthorn, CAD innen, Volumen, Abbruch, Konflikt, Undo, ZIP, eigene Chassis, PA-Topteil und Bandpässe")
    browser.close()
