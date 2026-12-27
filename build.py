"""Erzeugt die eigenständige Offline-App, nur Python-Standardbibliothek."""
import base64, json
from pathlib import Path
src=Path(__file__).resolve().parent
def read(n):return (src/n).read_text(encoding="utf-8")
def data(n):return json.loads(read(n))
ver=data('desktop/package.json')['version']
def const(name,val):return 'const '+name+'='+json.dumps(val,ensure_ascii=False).replace('<','\\u003c')+';\n'
js=const('cadData',data('cad-data.json'))+const('supplierData',data('suppliers.json'))+const('stock',data('drivers.json'))+const('VERSION',ver)+const('repository',data('desktop/channel.json')['repository'])+const('fontInfo',read('fonts/OFL.txt')+read('fonts/Mono-OFL.txt'))
js+='\n'.join(read(f+'.js') for f in ('icons','wiring','acoustic','accessories','fittings-art','accessory-ui','layout','buy','cad-mesh','driver-cad','cad-ui','forms-bp','forms-line','forms-open','forms','forms-ui','chambers','assembly','library-ui','drawing','crossover','measured','multi-filter','multi','multi-ui','measure-ui','exports','report','packages','app'))
assert '</script' not in js.lower()
fonts=''
for family,file,weight in [('DM','DMSans_400Regular',400),('DM','DMSans_700Bold',700),('Mono','DMMono_400Regular',400)]:
    fonts+='@font-face{font-family:'+family+';font-weight:'+str(weight)+';src:url(data:font/ttf;base64,'+base64.b64encode((src/'fonts'/(file+'.ttf')).read_bytes()).decode()+')}\n'
html=read('template.html').replace('%%VERSION%%',ver).replace('%%STYLE%%',fonts+read('base.css')+read('style.css')+read('multi.css')).replace('%%SCRIPTS%%',js)
out=src/'win'/'cm-lautsprechercad.html'
out.parent.mkdir(exist_ok=True)
out.write_bytes(html.encode())
print(ver, out, out.stat().st_size)
(src/'desktop/sources.json').write_text(json.dumps(sorted({d['source'] for d in data('drivers.json') if d['source'].startswith('https://')}|{d['url'] for d in data('suppliers.json')+data('cad-data.json')}),ensure_ascii=False),encoding='utf-8')
