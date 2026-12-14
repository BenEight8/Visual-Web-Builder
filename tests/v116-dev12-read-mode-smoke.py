"""Read-mode link hints and DOM tree click remain non-mutating."""
from pathlib import Path
import json,re
from playwright.sync_api import sync_playwright
runtime=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for php in (False,True):
  cfg={'panelWidth':1300,'panelHeight':400,'extensionVersion':'1.1.6-dev.12','phpPreview':php,'phpInternalSource':php}
  script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',runtime,count=1)
  page=b.new_page(viewport={'width':1500,'height':1000})
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><body><main><a id="link" href="https://example.com/demo" style="position:fixed;top:15px;right:10px">Open destination</a><div id="target" style="width:200px;height:80px;margin:100px">Target text</div></main></body></html>')
  page.evaluate("""()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}""")
  # Test through the real runtime, including locked PHP.
  script=script.replace('  function hideLinkHoverTip(){','  window.testReadMode=()=>setEditMode(false);window.testEditMode=()=>setEditMode(true);window.testReadSelection=()=>STATE.selected;\\n  function hideLinkHoverTip(){',1).replace('selected;\\n  function','selected;\n  function')
  page.add_script_tag(content=script)
  ui=page.locator('vwb-isolated-root');ui.locator('#__vwb_root').wait_for();page.wait_for_timeout(500)
  page.evaluate('testReadMode()')
  anchor=page.locator('#link');anchor.hover();page.wait_for_timeout(200)
  tip=ui.locator('#__vwb_link_hover_tip')
  assert 'example.com/demo' in tip.inner_text() and 'show' in (tip.get_attribute('class') or '')
  a=anchor.bounding_box();t=tip.bounding_box()
  assert t['x']>=0 and t['y']>=0 and t['x']+t['width']<=1500 and t['y']+t['height']<=1000
  assert t['y']>=a['y']+a['height'] or t['y']+t['height']<=a['y'] or t['x']>=a['x']+a['width'] or t['x']+t['width']<=a['x']
  page.mouse.move(50,50);page.wait_for_timeout(150);assert 'show' not in (tip.get_attribute('class') or '')
  if not php:
   page.evaluate('testEditMode()');anchor.hover();page.wait_for_timeout(200);assert 'show' not in (tip.get_attribute('class') or '')
   page.evaluate('testReadMode()')
  ui.locator('#__vwb_dom_search').click();page.wait_for_timeout(300)
  input=ui.locator('#__vwb_dom_search_panel input')
  input.fill('#target')
  row=ui.locator('#__vwb_dom_search_results button[role=option]').filter(has_text='#target').last
  row.wait_for()
  before=page.evaluate('testReadSelection()===null')
  # Programmatic click exercises the click path without a preceding hover.
  row.evaluate('e=>e.click()')
  assert ui.locator('#__vwb_preview_box').evaluate("e=>getComputedStyle(e).display")!='none'
  assert ui.locator('#__vwb_dom_search_panel').count()==0 or ui.locator('#__vwb_dom_search_panel').is_visible()
  assert page.evaluate('testReadSelection()===null')==before
  assert not errors,errors
  page.close()
 b.close()
 print('PASS read-mode destination hint and DOM preview click without selection')
