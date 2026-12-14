"""VWB diagnostic lock: actual Chromium interaction, then ordinary PHP."""
from pathlib import Path
import json,re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
runtime=(root/'tests/stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for diagnostic in (True,False):
  page=browser.new_page(viewport={'width':1500,'height':1000})
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><body><main id="target" style="padding:40px">Message</main></body></html>')
  page.evaluate("""()=>{let m=new Map([['__vwb_php_inspect','1']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}""")
  cfg={'panelWidth':950,'panelHeight':400,'extensionVersion':'1.1.6-dev.7','phpPreview':True,'phpDiagnostic':diagnostic}
  script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',runtime,count=1)
  marker='setupDockMoveGrip(urlDock);setupDockMoveGrip(zoomDock);'
  assert marker in script
  page.add_script_tag(content=script.replace(marker,marker+"window.testDiagnostic=()=>({inspect:canInspect(),locked:phpStaticEditLocked(),selected:!!STATE.selected});",1))
  ui=page.locator('vwb-isolated-root')
  toggle=ui.locator('#__vwb_toggle');toggle.wait_for()
  page.wait_for_timeout(650)
  if diagnostic:
   assert toggle.inner_text()=='Édition OFF'
   assert toggle.get_attribute('aria-disabled')=='true'
   toggle.click(force=True)
   page.locator('#target').click()
   assert page.evaluate('testDiagnostic()')=={'inspect':False,'locked':True,'selected':False}
   assert toggle.inner_text()=='Édition OFF'
   assert page.evaluate("sessionStorage.getItem('__vwb_php_inspect')")=='1'
  else:
   assert toggle.inner_text()=='Édition ON'
   assert page.evaluate('testDiagnostic().locked')==False
   assert page.evaluate('testDiagnostic().inspect')==True
  assert not errors,errors
  page.close()
 browser.close()
 print('PASS diagnostic edition locked without changing ordinary PHP preference',flush=True)
