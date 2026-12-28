import importlib.util
import pathlib
import tempfile
import unittest
import json

script=pathlib.Path(__file__).with_name("SoundImports-Import.py")
sp=importlib.util.spec_from_file_location("importer",script);m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)

URL=m.ROOT+"/en/synthetic-driver.html"

def fixture(typ="Bass-midwoofer",impedance="8 Ω",outer="158 mm",cut="132 mm",extra=""):
    # Synthetische Testdaten, keine Herstellerangaben.
    p={"@type":"Product","name":"Synthetic driver","brand":{"name":"TestLab"},"mpn":"TEST-001","sku":"TEST-001"}
    return '<script type="application/ld+json">'+json.dumps(p)+'</script><section id="specs"><dl>'+''.join(
        '<div><dt>'+k+'</dt><dd>'+v+'</dd></div>' for k,v in [
        ("Woofer Type",typ),("Impedance (Z)",impedance),("Resonant Frequency (Fs)","40 Hz"),("Total Q (Qts)","0.4"),("Compliance Equivalent Volume (Vas)","20 L"),("Surface Area of Cone (Sd)","120 cm²"),("Maximum Linear Excursion (Xmax)","4 mm"),("Overall Outside Diameter",outer),("Baffle Cutout Diameter",cut),("Overall Depth","60 mm")])+extra+'</dl></section>'

class TestImport(unittest.TestCase):
    def test_listing(self):
        p=m.page('<div class="results"><b>2</b> Products</div><h4><a href="'+URL+'">one</a></h4><h4><a href="'+URL+'">one</a></h4><a rel="next" href="'+m.ROOT+'/en/audio-components/woofers/page2.html"></a>')
        self.assertEqual(p.count,2);self.assertEqual(len(p.products),1);self.assertIn("page2",p.next)
    def test_fields(self):
        d=m.parse_product(fixture(),URL,"woofers")["record"]
        self.assertEqual(d["role"],"Bass");self.assertEqual(d["vas"],20);self.assertEqual(d["sd"],120);self.assertEqual(d["ohm"],8)
    def test_dvc(self):
        r=m.parse_product(fixture(impedance="2 + 2 Ω"),URL,"woofers")
        self.assertTrue(r["reason"]);self.assertIsNone(r["record"]["ohm"])
    def test_passive(self):
        r=m.parse_product(fixture(typ="Passive radiator",impedance=""),URL,"woofers")
        self.assertIn("Passivmembran",r["reason"]);self.assertIsNone(r["record"]["role"])
    def test_rectangle(self):
        r=m.parse_product(fixture(outer="150 x 130 mm",cut="352 mm"),URL,"woofers")
        self.assertIsNone(r["record"]["cut"]);self.assertIsNone(r["record"]["outer"])
    def test_invalid_cut(self):
        r=m.parse_product(fixture(outer="150 mm",cut="352 mm"),URL,"woofers")
        self.assertIsNone(r["record"]["cut"])
    def test_vas_plausibility(self):
        r=m.parse_product(fixture(extra="<dt>Mechanical Compliance of Suspension (Cms)</dt><dd>100 mm/N</dd>"),URL,"woofers")
        self.assertIn("widersprüchlich",r["reason"])
    def test_units(self):
        self.assertEqual(m.number("1,2 cm",m.UNITS["outer"]),12)
        self.assertEqual(m.number("12000 mm²",m.UNITS["sd"]),120)
        self.assertIsNone(m.number("2 - 4 mm",m.UNITS["outer"]))
    def test_dedup(self):
        r=m.parse_product(fixture(),URL,"woofers")
        base=[{**r["record"],"source":"https://example.test/1","fs":33}]
        with tempfile.TemporaryDirectory() as td:
            out=pathlib.Path(td)
            m.output({"products":{URL:r}},base,out)
            self.assertEqual(json.loads((out/"SoundImports-Import.json").read_text()),[])
            self.assertEqual(len(json.loads((out/"SoundImports-Gesamtdatenbank.json").read_text())),1)
    def test_url(self):
        with self.assertRaises(ValueError):m.product_url("https://example.test/en/test.html")

if __name__=="__main__":unittest.main()
