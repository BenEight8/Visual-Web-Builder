"""Independent opacity, migration, switching scope, and persisted reload."""
from pathlib import Path
import json,re
from playwright.sync_api import sync_playwright
runtime=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
cfg={'panelWidth':1300,'panelHeight':400,'extensionVersion':'1.1.6-dev.8'}
script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',runtime,count=1)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':1500,'height':1000})
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 def mount(initial):
  page.set_content('<html><body><main>Test</main></body></html>')
  page.evaluate("""initial=>{window.saved=new Map(Object.entries(initial));const s={getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)};Object.defineProperty(window,'localStorage',{value:s,configurable:true});Object.defineProperty(window,'sessionStorage',{value:s,configurable:true});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}""",initial)
  page.add_script_tag(content=script)
  page.locator('vwb-isolated-root').locator('#__vwb_root').wait_for()
  page.wait_for_timeout(500)
  return page.locator('vwb-isolated-root')
 def alpha(expected):
  page.wait_for_function("""expected=>{const s=document.querySelector('vwb-isolated-root').shadowRoot;return ['__vwb_root','__vwb_url_dock','__vwb_zoom_dock'].every((id,i)=>Math.abs(+getComputedStyle(s.getElementById(id)).opacity-expected[i])<.015)}""",arg=expected)
 ui=mount({'__vwb_ui_opacity_v1':'40'})
 alpha([.4,.4,.4])
 ui.locator('#__vwb_opacity_toggle').click()
 ui.locator('[data-opacity-mode=separate]').click()
 alpha([.4,.4,.4])
 def set_value(target,value):
  ui.locator('[data-opacity-target='+target+']').click()
  ui.locator('#__vwb_opacity_range').evaluate('(e,n)=>{e.value=n;e.dispatchEvent(new Event("input",{bubbles:true}));}',value)
 set_value('panel',25);set_value('url',65);set_value('zoom',85)
 alpha([.25,.65,.85])
 ui.locator('[data-opacity-mode=common]').click()
 alpha([.4,.4,.4])
 ui.locator('#__vwb_opacity_range').evaluate('(e)=>{e.value=55;e.dispatchEvent(new Event("input",{bubbles:true}));}')
 alpha([.55,.55,.55])
 ui.locator('[data-opacity-mode=separate]').click()
 alpha([.25,.65,.85])
 saved=page.evaluate('Object.fromEntries(saved)')
 assert json.loads(saved['__vwb_ui_opacity_profile_v1'])=={'mode':'separate','common':55,'panel':25,'url':65,'zoom':85,'initialized':True}
 page.close();page=b.new_page(viewport={'width':1500,'height':1000});page.on('pageerror',lambda e:errors.append(str(e)))
 ui=mount(saved);alpha([.25,.65,.85])
 assert not errors,errors
 b.close()
 print('PASS common and independent opacity, preserved values and reload',flush=True)
