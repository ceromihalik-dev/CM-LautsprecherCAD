"""Playwright checks of the cabinet selector and the new-project gallery."""
from pathlib import Path
import json
import os
import tempfile

from playwright.sync_api import sync_playwright


root = Path(__file__).resolve().parents[1]
out = Path(os.environ.get("CM_OUTPUT") or tempfile.mkdtemp())
out.mkdir(exist_ok=True, parents=True)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROME_BIN") or None,
                                 headless=True, args=["--no-sandbox"])
    page = browser.new_page(viewport={"width": 1366, "height": 768})
    page.set_default_timeout(4500)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto((root / "win/cm-lautsprechercad.html").as_uri())
    page.wait_for_selector("#model svg")
    ev = page.evaluate
    modal = page.locator("#modal")
    query = page.locator("#right #formQuery")
    choices = page.locator("#right #formList button[data-form]:visible")
    tiles = modal.locator(".shapeTile:visible")
    forms = ev("Object.keys(Forms.defs)")
    assert len(forms) == 21

    def action(name, scope=page):
        return scope.locator(f'[data-do="{name}"]:visible').first

    def choose(key):
        page.locator(f'#right #formList button[data-form="{key}"]').click()
        assert not errors, errors[:3]

    def check_width(selector):
        assert page.locator(selector).evaluate("e => e.scrollWidth <= e.clientWidth + 1"), selector

    def open_list():
        if not query.is_visible():
            action("chooseForm", page.locator("#right")).click()
        query.wait_for()
        assert not modal.is_visible()
        query.fill("")
        found = choices.evaluate_all("buttons => buttons.map(b => b.dataset.form)")
        assert len(found) == 23 and set(found) == {"sealed", "reflex", *forms}, found
        check_width("#formList")

    def gallery():
        action("new").click()
        modal.locator("#shapeSearch").wait_for()
        assert tiles.count() == 30
        for key in ["start:sealed", "start:reflex", *(f"preset:{i}" for i in range(7)),
                    *("shape:" + key for key in forms)]:
            assert modal.locator(f'.shapeTile [data-do="{key}"]:visible').count() == 1, key
        check_width("#modal")

    def search(text, key):
        modal.locator("#shapeSearch").fill(text)
        assert action(key, modal).is_visible(), (text, key)

    # A basic cabinet change is a single undoable edit, even with custom dimensions.
    page.locator("#autoSize").uncheck()
    width = page.locator('#right [data-key="w"]')
    width.fill("295")
    width.press("Enter")
    page.locator('#right [data-key="material"]').select_option("MDF")
    action("front").click()
    centre = page.locator('#right [data-pos="0-x"]')
    centre.fill("151")
    centre.press("Enter")
    action("model").click()
    before = ev("p")
    assert before["type"] == "Bassreflex" and before["w"] == 295 and before["pos"][0]["x"] == 151
    open_list()
    page.screenshot(path=out / "Bauformen-Rechts.png")
    query.press("ArrowDown")
    assert ev("document.activeElement.matches('#formList button[data-form]')")
    page.keyboard.press("Escape")
    assert not query.is_visible() and ev("p") == before
    open_list()
    query.fill("keinTreffer026")
    assert choices.count() == 0
    query.fill("geschlossen")
    choose("sealed")
    assert not modal.is_visible() and ev("dirty")
    sealed = ev("p")
    assert sealed["type"] == "Geschlossen" and sealed["pos"] == before["pos"][:-1]
    for key in ("title", "bass", "tweet", "count", "w", "h", "d", "t", "material", "auto"):
        assert before[key] == sealed[key], key
    action("undo").click()
    assert ev("p") == before
    action("redo").click()
    assert ev("p") == sealed

    # Picking a template, then cancelling, must not mutate the edited project.
    open_list()
    query.fill("Achenbach")
    assert choices.count() == 1
    choose("fold18")
    assert action("shape:fold18", modal).is_visible()
    assert action("reuseShape:fold18", modal).is_visible()
    action("close", modal).click()
    assert ev("p") == sealed and ev("dirty")
    gallery()
    page.screenshot(path=out / "Neues-Projekt.png")
    modal.get_by_role("button", name="Grundformen", exact=True).click()
    assert tiles.count() == 2
    modal.get_by_role("button", name="Alle", exact=True).click()
    assert tiles.count() == 30
    search("3 Wege", "preset:4")
    search("Achenbach", "shape:fold18")
    search("Geschlossen", "start:sealed")
    search("Bassreflex", "start:reflex")
    action("start:reflex", modal).click()
    assert action("saveFirst", modal).is_visible()
    assert action("discard", modal).is_visible()
    action("close", modal).click()
    assert ev("p") == sealed and ev("dirty")
    gallery()
    action("start:reflex", modal).click()
    with page.expect_download() as save:
        action("saveFirst", modal).click()
    assert save.value.suggested_filename.endswith(".cmls")
    assert json.loads(save.value.path().read_text(encoding="utf-8-sig"))["project"] == sealed
    assert ev("p.type === 'Bassreflex' && !p.form && !dirty && !r.errors.length")

    # Short viewport, other theme, and a real click below the fold of the list.
    action("theme").click()
    page.set_viewport_size({"width": 1024, "height": 700})
    open_list()
    page.screenshot(path=out / "Bauformen-Rechts-Hell.png")
    key = choices.last.get_attribute("data-form")
    assert key in forms
    choose(key)
    action("close", modal).click()
    open_list()
    choose("fold18")
    action("shape:fold18", modal).click()
    assert ev("p.form?.id === 'fold18' && p.bass.model === 'L18P300' && !r.errors.length")
    open_list()
    query.fill("Bassreflex")
    assert page.locator('#formList [data-form="reflex"]').is_visible()
    choose("reflex")
    assert action("start:reflex", modal).is_visible()
    assert action("reuseBase:reflex", modal).is_visible()
    action("close", modal).click()
    assert ev("p.form?.id === 'fold18'")
    action("new").click()
    search("Geschlossen", "start:sealed")
    action("start:sealed", modal).click()
    if action("discard", modal).is_visible():
        action("discard", modal).click()
    assert ev("!p.form && p.type === 'Geschlossen' && !dirty && !r.errors.length")
    open_list()
    choose("reflex")
    assert ev("!p.form && p.type === 'Bassreflex' && dirty")
    # Verify a real transfer with a driver other than the template's default.
    gallery()
    action("shape:floor215", modal).click()
    action("discard", modal).click()
    assert ev("p.form?.id === 'floor215' && p.bass.ohm === 8")
    driver = ev("p.bass")
    open_list()
    choose("floor15")
    action("reuseShape:floor15", modal).click()
    assert ev("p.form?.id === 'floor15' && p.count === 1 && !r.errors.length")
    assert ev("p.bass") == driver

    # The panel moves below the project settings at these widths. Clicking
    # outside must dismiss the list without stealing the target field's focus.
    for w, h in [(890, 632), (412, 840)]:
        page.set_viewport_size({"width": w, "height": h})
        open_list()
        width.click()
        assert not query.is_visible() and width.evaluate("el => el === document.activeElement")
        open_list()
        query.fill("Achenbach")
        query.press("Enter")
        assert action("shape:fold18", modal).is_visible()
        check_width("#modal")
        page.keyboard.press("Escape")
        assert ev("p.form?.id === 'floor15'")
        gallery()
        search("Achenbach", "shape:fold18")
        modal.locator("#shapeSearch").press("Enter")
        assert ev("p.form?.id === 'fold18' && !r.errors.length")
        gallery()
        action("shape:floor15", modal).click()
        assert ev("p.form?.id === 'floor15' && !r.errors.length")

    # Exercise every right-panel route in both directions. Return to a basic
    # enclosure each time so that changing a horn profile cannot mask a reset.
    page.set_viewport_size({"width": 1366, "height": 768})
    gallery()
    action("start:reflex", modal).click()
    for key in forms:
        open_list()
        choose(key)
        action("shape:" + key, modal).click()
        assert ev("[p.form?.id, r.errors]") == [key, []], key
        open_list()
        choose("reflex")
        action("start:reflex", modal).click()
        assert ev("!p.form && p.type === 'Bassreflex' && !r.errors.length"), key
    assert not errors, errors[:5]
    print("PASS · 23 Bauformen rechts, 30 Einträge unter Neu, Suche, Wechsel, Abbruch, Undo/Redo und beide Designs")
    browser.close()
