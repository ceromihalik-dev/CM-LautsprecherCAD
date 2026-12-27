"""Erzeugt die eigenständige Offline-App, nur Python-Standardbibliothek."""
import base64, json, gzip, os, tempfile
from step_runtime import runtime,adapt
from pathlib import Path
src=Path(__file__).resolve().parent
def read(n):return (src/n).read_text(encoding="utf-8")
def data(n):return json.loads(read(n))
ver=data('desktop/package.json')['version']
def const(name,val):return 'const '+name+'='+json.dumps(val,ensure_ascii=False).replace('<','\\u003c')+';\n'
js=const('cadData',data('cad-data.json'))+const('supplierData',data('suppliers.json'))+const('stock',data('drivers.json'))+const('VERSION',ver)+const('repository',data('desktop/channel.json')['repository'])+const('fontInfo',read('fonts/OFL.txt')+read('fonts/Mono-OFL.txt'))
ocjs,wasm,lgpl,oclgpl=runtime(src)
models=data('desktop/model-index.json')
js+=const('modelData',models)
pkg=data('desktop/package.json')
links={'author':pkg['author']['url'],'project':pkg['homepage'],'donate':pkg['funding']['url'],'release':pkg['homepage']+'/releases/latest'}
links.update(jobst='https://www.jobst-audioshop.de/de/jm-sub15k-v2-subwoofer-bauplan.html',fold='https://lsv-achenbach.de/plaene/plan_subhorn18.htm',pa='https://www.lautsprecher-technik.de/lautsprecher/lautsprecherbausaetze/pa-lautsprecher-104/',waveguide='https://www.beyma.com/speakers/Fichas_Tecnicas/beyma-speakers-data-sheet-horn-TD194.pdf#page=1')
js+=const('infoLinks',links)
js+=const('stepSource',adapt(ocjs.decode())+'\n'+read('step-worker.cjs'))
js+=const('stepWasm',base64.b64encode(gzip.compress(wasm,mtime=0)).decode())
js+=const('stepLegal',read('STEP.txt')+'\n'+read('OCCT_LGPL_EXCEPTION.txt')+'\n'+lgpl.decode()+'\n'+oclgpl.decode())
js+='\n'.join(read(f+'.js') for f in ('icons','wiring','ports','machining','acoustic','accessories','fittings-art','fitting-snap','accessory-ui','layout','buy','cad-mesh','step-fit','model-import','model-manager','pa-cad','driver-cad','cad-ui','forms-bp','forms-line','forms-open','forms-fold','forms-floor','forms-pabp','forms-top','forms','pa-mount','forms-ui','form-picker','chambers','assembly','library-ui','drawing','crossover','measured','multi-filter','multi','multi-ui','measure-ui','exports','report','packages','interface','guide-data','handbook','mount-ui','volume-target','volume','volume-ui','app'))
assert '</script' not in js.lower()
fonts=''
for family,file,weight in [('DM','DMSans_400Regular',400),('DM','DMSans_700Bold',700),('Mono','DMMono_400Regular',400)]:
    fonts+='@font-face{font-family:'+family+';font-weight:'+str(weight)+';src:url(data:font/ttf;base64,'+base64.b64encode((src/'fonts'/(file+'.ttf')).read_bytes()).decode()+')}\n'
html=read('template.html').replace('%%VERSION%%',ver).replace('%%STYLE%%',fonts+read('base.css')+read('style.css')+read('multi.css')+read('interface.css')).replace('%%SCRIPTS%%',js)
out=src/'win'/'cm-lautsprechercad.html'
out.parent.mkdir(exist_ok=True)
with tempfile.NamedTemporaryFile(dir=out.parent,delete=False) as t: t.write(html.encode())
os.replace(t.name,out)
print(ver, out, out.stat().st_size)
(src/'desktop/sources.json').write_text(json.dumps(sorted({d['source'] for d in data('drivers.json') if d['source'].startswith('https://')}|{d['url'] for d in data('suppliers.json')+data('cad-data.json')}|{v[k] for v in models for k in ('url','source')}|set(links.values())),ensure_ascii=False),encoding='utf-8')
