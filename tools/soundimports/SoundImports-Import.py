#!/usr/bin/env python3
"""SoundImports -> CM LautsprecherCAD 0.2.7. Python 3.10+, Standardbibliothek."""
import argparse, collections, datetime, html, json, pathlib, re, sys, time
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
from urllib.robotparser import RobotFileParser

HOST = "www.soundimports.eu"
ROOT = "https://" + HOST
AGENT = "CM-LautsprecherCAD-Import/1.0"
CATEGORIES = ("woofers", "tweeters", "exciters", "bass-shakers")
FIELDS = ("ohm","fs","qts","vas","sd","xmax","outer","cut","depth")
BRANDS = {"peerlessbytymphany":"Peerless","eighteensound":"18Sound",
          "18sound":"18Sound","monacor":"MONACOR","scanspeak":"Scan-Speak",
          "faitalpro":"FaitalPRO"}
VOID = {"area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"}

def norm(s): return re.sub(r"[^a-z0-9]", "", str(s).casefold())
def clean(s): return " ".join(html.unescape(str(s or "")).split())
def canonical(url):
    p = urlsplit(url)
    if p.scheme != "https" or p.netloc != HOST or not p.path.startswith("/en/"):
        raise ValueError(f"Unzulässige URL: {url}")
    if not re.fullmatch(r"/en/[a-zA-Z0-9_./%\-]+",p.path) or ".." in p.path:
        raise ValueError(f"Unzulässiger Pfad: {url}")
    return ROOT + p.path
def product_url(url):
    u=canonical(url)
    if not re.fullmatch(r"https://www\.soundimports\.eu/en/[^/]+\.html", u):
        raise ValueError("Keine Produktseite")
    return u

class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack=[]; self.capture=[]; self.products={}; self.next=None
        self.specs={}; self.ld=[]; self.current_dt=None; self.count=None
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag in VOID: return
        self.stack.append((tag,a))
        depth=len(self.stack)
        tags=[x[0] for x in self.stack]
        is_specs=any(x[1].get("id")=="specs" for x in self.stack)
        if tag=="script" and a.get("type")=="application/ld+json":
            self.capture.append([depth,"ld",a,[]])
        elif tag in ("dt","dd") and is_specs:
            self.capture.append([depth,tag,a,[]])
        elif tag=="a" and "h4" in tags[:-1] and a.get("href"):
            self.capture.append([depth,"product",a,[]])
        elif tag=="div" and "results" in a.get("class","").split():
            self.capture.append([depth,"count",a,[]])
        if tag=="a" and "next" in a.get("rel","").split() and a.get("href"):
            self.next=a["href"]
    def handle_startendtag(self,tag,attrs):
        if tag not in VOID: self.handle_starttag(tag,attrs);self.handle_endtag(tag)
    def handle_data(self,data):
        for c in self.capture:c[3].append(data)
    def handle_endtag(self,tag):
        pos=next((i for i in range(len(self.stack)-1,-1,-1) if self.stack[i][0]==tag),None)
        if pos is None:return
        for c in self.capture[:]:
            if c[0] > pos:
                _,kind,a,parts=c;raw="".join(parts);t=clean(raw)
                if kind=="ld":self.ld.append(raw)
                elif kind=="dt":self.current_dt=t
                elif kind=="dd" and self.current_dt:
                    self.specs[self.current_dt]=t;self.current_dt=None
                elif kind=="product":
                    try:self.products[product_url(a["href"])]=t
                    except ValueError:pass
                elif kind=="count":
                    m=re.match(r"^(\d+)",t)
                    if m:self.count=int(m[1])
                self.capture.remove(c)
        del self.stack[pos:]

def page(data):
    p=PageParser();p.feed(data);p.close();return p

def objects(x):
    if isinstance(x,list):
        for v in x:yield from objects(v)
    elif isinstance(x,dict):
        yield x
        if "@graph" in x:yield from objects(x["@graph"])

def get_product(p):
    for raw in p.ld:
        try:
            for obj in objects(json.loads(raw,strict=False)):
                if obj.get("@type")=="Product":return obj
        except (ValueError,TypeError):continue
    return {}

# Nur eindeutige Einzelwerte mit bekannten Einheiten. Keine Bereiche, keine geschätzten Daten.
def number(raw,units):
    if not raw:return None
    t=clean(raw).casefold().replace("−","-").replace("²","2").replace("³","3")
    m=re.fullmatch(r"(?:±\s*)?([0-9]+(?:[.,][0-9]+)?)\s*(.*?)",t)
    if not m:return None
    u=m[2].replace(" ","").replace("ω","ohm").replace("Ω","ohm")
    if u not in units:return None
    n=float(m[1].replace(",","."))*units[u]
    return round(n,8) if 0.0001<=n<=100000 else None

ALIASES = {
 "ohm": ("impedancez","nominalimpedance","impedance"),
 "fs": ("resonantfrequencyfs","resonancefrequencyfs","resonantfrequency","fs"),
 "qts": ("totalqqts","totalq","qts"),
 "vas": ("complianceequivalentvolumevas","equivalentcompliancevolumevas","vas"),
 "sd": ("surfaceareaofconesd","effectivediaphragmarea","effectiveradiatingareasd","sd"),
 "xmax": ("maximumlinearexcursionxmax","linearexcursionxmax","xmax"),
 "outer": ("overalloutsidediameter","outsidediameter","overall diameter"),
 "cut": ("bafflecutoutdiameter","cutoutdiameter","mountingcutoutdiameter"),
 "depth": ("mountingdepth","overalldepth"),
}
UNITS = {"ohm":{"ohm":1,"ohms":1},"fs":{"hz":1},"qts":{"":1},"vas":{"l":1,"liter":1,"litre":1,"dm3":1,"ft3":28.316846592},
         "sd":{"cm2":1,"mm2":.01,"m2":10000,"in2":6.4516},
         "xmax":{"mm":1,"cm":10,"in":25.4,'"':25.4},
         "outer":{"mm":1,"cm":10,"in":25.4,'"':25.4},
         "cut":{"mm":1,"cm":10,"in":25.4,'"':25.4},
         "depth":{"mm":1,"cm":10,"in":25.4,'"':25.4}}

def scalar(specs,key):
    by_norm={norm(k):(k,v) for k,v in specs.items()}
    for alias in ALIASES[key]:
        if norm(alias) in by_norm:
            orig,value=by_norm[norm(alias)]
            return number(value,UNITS[key]),orig,value
    return None,"",""

def classify(category,specs,name):
    types=" ".join(v for k,v in specs.items() if norm(k) in ("woofertype","tweetertype","excitertype","drivertype","speakertype")).casefold()
    combined=(types+" "+name.casefold())
    if any(x in combined for x in ("mounting kit","mounting ring","replacement diaphragm","repair kit","bundle","recone kit","reconekit","grille","voice coil replacement")):
        return None,"Zubehör, Ersatzteil oder Bundle"
    if "passive radiator" in combined or "passive" in types:return None,"Passivmembran: separates mechanisches Modell erforderlich"
    if category in ("exciters","bass-shakers") or "bass shaker" in combined or "bass-shaker" in combined or "exciter" in combined:return None,"Körperschallwandler: kein normales Gehäusemodell"
    if category=="tweeters" or "tweeter" in name.casefold() and "coaxial" not in name.casefold() or any(x in types for x in ("tweeter","compression","dome","ribbon","amt","planar","piezo","piëzo")):
        return "Hochton",""
    if "subwoofer" in combined:return "Subwoofer",""
    if any(x in combined for x in ("full-range","full range","fullrange","coaxial","extended-range","micro speaker")):return "Breitband",""
    if any(x in combined for x in ("bass-mid","bass mid","midbass","mid-bass","midwoofer","bass woofer")):return "Bass",""
    if any(x in combined for x in ("mid-range","mid range","midrange","mid-range dome")):return "Mittelton",""
    if "woofer" in combined and category=="woofers":return "Bass",""
    return None,"Nicht eindeutig klassifizierbar (z. B. Modul oder Zubehör)"

def parse_product(data,url,category,label=""):
    p=page(data); obj=get_product(p); specs=p.specs
    if not obj or not specs: raise ValueError("Product-JSON-LD oder Spezifikationstabelle fehlt")
    b=obj.get("brand",{}); brand=clean(b.get("name") if isinstance(b,dict) else b)
    model=clean(obj.get("mpn") or obj.get("sku") or specs.get("Article number"))
    if not brand or not model: raise ValueError("Hersteller oder Modell fehlt")
    brand=BRANDS.get(norm(brand),brand)
    name=clean(obj.get("name"))
    role,reason=classify(category,specs,name+" "+label)
    d=dict(brand=brand,model=model,role=role,source=product_url(url),kind="Archiv",
           publication="SoundImports · Produktspezifikationen")
    raw={};notes=[]
    for k in FIELDS:
        value,field,original=scalar(specs,k)
        d[k]=value
        if original:raw[k]=original
        if original and value is None:notes.append(f"{k}: keine eindeutige Einzelangabe ({original})")
        if k=="depth" and value and norm(field)=="overalldepth":
            notes.append("Gesamttiefe als konservativer Einbauraum; Montagezeichnung prüfen")
    # Kreisförmiger Ausschnitt nur bei eindeutigen runden Abmessungen.
    if d["outer"] is None and raw.get("outer") and re.search(r"\d\s*[x×]\s*\d",raw["outer"],re.I):
        d["cut"]=None
        notes.append("Nicht eindeutig runder Korb: keinen Kreis-Durchbruch übernommen")
    if d["outer"] and d["cut"] and d["cut"]>=d["outer"]:
        d["outer"]=d["cut"]=None;notes.append("Widersprüchliche Durchmesser; beide nicht übernommen")
    # Plausibilitätskontrolle mit rein physikalischem Zusammenhang und expliziter Nenngröße.
    # Auffällige Daten bleiben unverändert in der Prüfliste statt in einer Simulation.
    n=next((v for k,v in specs.items() if norm(k)=="nominaldiameter"),"")
    nominal=number(n,{"mm":1,"cm":10,'"':25.4,"in":25.4})
    if nominal and d["cut"] and d["cut"]>1.5*nominal and role!="Hochton":
        d["cut"]=None;notes.append("Ausschnitt unplausibel zur Nenngröße; nicht übernommen")
    c=next((v for k,v in specs.items() if "(Cms)" in k),"")
    cms=number(c,{"mm/n":0.001,"m/n":1,"µm/n":0.000001})
    if role and role!="Hochton" and cms and d["sd"] and d["vas"]:
        estimate=1.2*343**2*(d["sd"]/10000)**2*cms*1000
        ratio=estimate/d["vas"]
        if ratio<0.5 or ratio>2:
            reason=reason or "Vas, Sd und Cms deutlich widersprüchlich; Herstellerdatenblatt prüfen"
            notes.append(f"Vas-Plausibilität: rechnerisches Verhältnis {ratio:.3g}")
    if "coaxial" in (name+" "+label).casefold():
        reason=reason or "Koaxial: getrennte oder gemeinsame elektrische Anschlüsse prüfen"
    if re.search(r"\b(dvc|dual voice coil)\b",name+" "+label,re.I):
        reason=reason or "Doppelschwingspule: Messschaltung und wirksame Impedanz prüfen"

    if d["ohm"] is None or d["ohm"]>100:
        if not reason:reason="Eindeutige Nennimpedanz fehlt; DVC/Piezovarianten nicht raten"
        d["ohm"]=None
    if not d["role"] and not reason:reason="Chassistyp nicht eindeutig"
    if any(len(d[k])>90 for k in ("brand","model")):
        reason="Hersteller oder Modell überschreitet die Datenbankgrenze"
    d["note"]="; ".join(notes)[:800]
    # Nur technische Angaben, keine Shoptexte, Fotos, Preise oder Bewertungen.
    return {"record":d,"reason":reason,"category":category,"raw":raw,"sku":clean(obj.get("sku"))}

def identity(d):
    brand=norm(d.get("brand",""));brand=norm(BRANDS.get(brand,brand))
    model=clean(d.get("model",""))
    # Entfernt nur die wirklich explizite Impedanzangabe, nie Modellzusätze wie -4/-8.
    model=re.sub(r"\s+[0-9]+(?:[.,][0-9]+)?\s*(?:Ω|ohms?)\s*$","",model,flags=re.I)
    return (brand,norm(model),d.get("ohm"))

def valid(d):
    return d.get("role") in ("Bass","Subwoofer","Breitband","Mittelton","Hochton") and isinstance(d.get("ohm"),(int,float)) and 0<d["ohm"]<=100 
def atomic_json(path,obj):
    tmp=path.with_suffix(path.suffix+".tmp")
    tmp.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    tmp.replace(path)

class Fetcher:
    def __init__(self):
        self.last=0;self.delay=2.2
        robots=RobotFileParser();robots.parse(self._get(ROOT+"/robots.txt",False).splitlines());self.robots=robots
        self.delay=max(2.2,float(robots.crawl_delay(AGENT) or robots.crawl_delay("*") or 2))
    def _get(self,url,check=True):
        if check:
            url=canonical(url)
            if not self.robots.can_fetch(AGENT,url):raise RuntimeError("robots.txt untersagt "+url)
        time.sleep(max(0,self.delay-(time.monotonic()-self.last)))
        try:
            with urlopen(Request(url,headers={"User-Agent":AGENT,"Accept":"text/html, text/plain;q=0.8"}),timeout=30) as f:
                if urlsplit(f.geturl()).hostname!=HOST:raise RuntimeError("Unerwartete Weiterleitung")
                data=f.read(12_000_001)
                if len(data)>12_000_000:raise RuntimeError("Seite größer als 12 MB")
                return data.decode(f.headers.get_content_charset() or "utf-8",errors="replace")
        finally:self.last=time.monotonic()

def discover(fetch,state,save):
    catalogs=state.setdefault("catalogs",{});urls=state.setdefault("urls",{})
    for cat in CATEGORIES:
        progress=catalogs.setdefault(cat,{"next":ROOT+"/en/audio-components/"+cat+"/","seen":[],"expected":None,"urls":[]})
        while progress["next"]:
            u=canonical(progress["next"])
            if not re.fullmatch(re.escape(ROOT)+r"/en/audio-components/"+cat+r"/(?:page[0-9]+\.html)?",u):raise RuntimeError("Katalog-Navigation unerwartet: "+u)
            if u in progress["seen"]:raise RuntimeError("Katalog-Navigationsschleife "+u)
            p=page(fetch._get(u))
            if not p.products:raise RuntimeError("Keine Produktlinks: "+u)
            if progress["expected"] is None:progress["expected"]=p.count
            progress["seen"].append(u)
            for url,label in p.products.items():
                if url not in progress["urls"]:progress["urls"].append(url)
                urls.setdefault(url,{"category":cat,"label":label})
            progress["next"]=canonical(urljoin(u,p.next)) if p.next else None
            save()
            print(cat,len(progress["urls"]),"von",progress["expected"] or "?","Artikel",flush=True)
        if progress["expected"] is None or progress["expected"]!=len(progress["urls"]):
            print("ACHTUNG: Kataloganzahl nicht bestätigt",cat,progress["expected"],len(progress["urls"]),file=sys.stderr)

def output(state,base,out):
    base_ids=collections.defaultdict(list)
    for d in base:
        if valid(d):base_ids[identity(d)].append(d)
    source_ids={d.get("source") for d in base}
    records=[];review=[];matches=[];dups=[];exact_skips=0;archive_skips=0
    active=set();seen_records=set();seen_archive=set()
    for url,x in sorted(state.get("products",{}).items()):
        d=x["record"]
        if x["reason"] or not valid(d):
            review.append(x);continue
        i=identity(d)
        if url in source_ids or url in active:
            dups.append(url);continue
        active.add(url)
        rk=(i,tuple(d[k] for k in FIELDS))
        if rk in seen_records:
            dups.append(url);continue
        seen_records.add(rk)
        # Bestehende Modelle werden nicht überschrieben; abweichende Händlerprofile bleiben separate Quellen.
        if i in base_ids:
            matches.append({"source":url,"model":d["model"],"brand":d["brand"],"ohm":d["ohm"],"existing_sources":[v.get("source") for v in base_ids[i]]})
            # Nur dann ein neuer Datensatz, wenn der Händler zusätzliche oder abweichende technische Werte besitzt.
            if any(all(d[k] is None or d[k]==v.get(k) for k in FIELDS) for v in base_ids[i]):
                exact_skips+=1;matches[-1]["action"]="Bestandswerte vollständig; kein doppeltes Profil";continue
            if any(v.get("kind")=="Archiv" for v in base_ids[i]):
                archive_skips+=1;matches[-1]["action"]="Archivprofil bereits vorhanden; Quelle gesondert vergleichen";continue
            matches[-1]["action"]="Zusätzliche Archivquelle, vorhandene Hersteller-/Testprofile unverändert"
        if i in seen_archive:
            review.append({**x,"reason":"Mehrere Händlerartikel mit derselben Modell-/Impedanzkennung: Varianten prüfen"});continue
        seen_archive.add(i)
        records.append(d)
    reports=state.get("catalogs",{})
    complete=bool(reports) and set(reports)==set(CATEGORIES) and all(v["next"] is None and v["expected"]==len(v["urls"]) for v in reports.values()) and len(state.get("products",{}))==len(state.get("urls",{})) and not state.get("errors")
    status={"source":ROOT,"time_utc":datetime.datetime.now(datetime.timezone.utc).isoformat(),"catalog_complete":complete,
            "catalog_counts":{k:{"expected":v["expected"],"unique_urls":len(v["urls"]),"pages":len(v["seen"]),"finished":v["next"] is None} for k,v in reports.items()},
            "unique_seen":len(state.get("urls",{})),"parsed":len(state.get("products",{})),
            "new_profiles":len(records),"matched_existing":len(matches),"matching_profiles_skipped":exact_skips,"existing_archive_skipped":archive_skips,"duplicate_or_existing_source":len(dups),
            "review":len(review),"errors":state.get("errors",{}),"ts_complete":sum(all(d[k] is not None for k in ("fs","qts","vas")) for d in records),
            "cad_complete":sum(all(d[k] is not None for k in ("outer","cut","depth")) for d in records)}
    atomic_json(out/"SoundImports-Import.json",records)
    if base:atomic_json(out/"SoundImports-Gesamtdatenbank.json",base+records)
    atomic_json(out/"SoundImports-Pruefliste.json",review)
    atomic_json(out/"SoundImports-Bestandstreffer.json",matches)
    atomic_json(out/"SoundImports-Status.json",status)
    atomic_json(out/"SoundImports-Alle-Geprueften.json",list(state.get("products",{}).values()))
    print(json.dumps(status,ensure_ascii=False,indent=2),flush=True)
    return complete

def main():
    a=argparse.ArgumentParser(description=__doc__)
    a.add_argument("--out",type=pathlib.Path,default=pathlib.Path("SoundImports-Daten"))
    a.add_argument("--base",type=pathlib.Path,help="Vorhandener CM-LautsprecherCAD JSON-Export")
    mode=a.add_mutually_exclusive_group(required=True)
    mode.add_argument("--live",action="store_true",help="Vier öffentliche Kataloge gemäß robots.txt abrufen")
    mode.add_argument("--samples",type=pathlib.Path,help="Bereits vorhandene Produkt-HTML-Dateien auswerten")
    a.add_argument("--limit",type=int,default=0,help="Optional: höchstens N neue Produktseiten verarbeiten (Testlauf)")
    args=a.parse_args();out=args.out;out.mkdir(parents=True,exist_ok=True)
    statefile=out/"Fortschritt.json"
    state=json.loads(statefile.read_text(encoding="utf-8")) if statefile.exists() else {"products":{},"urls":{},"errors":{}}
    def save():atomic_json(statefile,state)
    base=json.loads(args.base.read_text(encoding="utf-8-sig")) if args.base else []
    if not isinstance(base,list):raise ValueError("Basis muss eine JSON-Liste sein")
    try:
        if args.samples:
            for f in sorted(args.samples.glob("*.html")):
                url=product_url(ROOT+"/en/"+f.name)
                state["urls"].setdefault(url,{"category":"woofers","label":""})
                try:state["products"][url]=parse_product(f.read_text(encoding="utf-8",errors="replace"),url,"woofers")
                except ValueError as ex:state["errors"][url]=str(ex)
                else:state["errors"].pop(url,None)
                save()
        else:
            fetch=Fetcher()
            discover(fetch,state,save)
            done=0
            for url,meta in state["urls"].items():
                if url in state["products"]:continue
                try:state["products"][url]=parse_product(fetch._get(url),url,meta["category"],meta["label"])
                except (HTTPError,URLError,RuntimeError) as ex:
                    state["errors"][url]=str(ex);save();print("Netzfehler: Abruf pausiert.",ex,file=sys.stderr);break
                except ValueError as ex:state["errors"][url]=str(ex)
                else:state["errors"].pop(url,None)
                done+=1;save()
                print(f"{len(state['products'])}/{len(state['urls'])}: {url}",flush=True)
                if args.limit>0 and done>=args.limit:break
    except (KeyboardInterrupt,ValueError,RuntimeError,URLError) as ex:
        print("Pausiert:",str(ex),file=sys.stderr)
    finally:
        save()
        complete=output(state,base,out)
    return 0 if complete else 2

if __name__=="__main__":sys.exit(main())
