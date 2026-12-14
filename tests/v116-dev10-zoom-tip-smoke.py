"""Zoom limit tooltip: remeasure while pinned on the first boundary click."""
from pathlib import Path
import json,re
from playwright.sync_api import sync_playwright
runtime=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
cfg={'panelWidth':1300,'panelHeight':400,'extensionVersion':'1.1.6-dev.10'}
script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',runtime,count=1)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':1500,'height':1000})
 page.set_content('<html><body><main>Zoom test</main></body></html>')
 page.evaluate("""()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}""")
 page.add_script_tag(content=script)
 ui=page.locator('vwb-isolated-root')
 ui.locator('#__vwb_root').wait_for();page.wait_for_timeout(500)
 zoom=ui.locator('#__vwb_zoom_dock');slider=zoom.locator('input[type=range]');tip=ui.locator('#__vwb_action_tip')
 for direction,start,limit,label in [('minus',25,20,'Zoom minimal atteint'),('plus',395,400,'Zoom maximal atteint')]:
  slider.evaluate("(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));}",start)
  page.wait_for_timeout(350)
  btn=zoom.locator('[data-zoom='+direction+']')
  btn.hover();page.wait_for_timeout(180);btn.click();page.wait_for_timeout(100)
  assert slider.input_value()==str(limit)
  assert label in tip.inner_text()
  def geom():
   return tip.evaluate("e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}}")
  first=geom()
  # A real pointer can click aria-disabled (the native button is not disabled).
  rect=btn.bounding_box();page.mouse.click(rect['x']+rect['width']/2,rect['y']+rect['height']/2)
  page.wait_for_timeout(100);second=geom()
  assert abs(first['x']-second['x'])<=2 and abs(first['y']-second['y'])<=2,(direction,first,second)
 b.close()
 print('PASS both zoom limit tooltips align on the first click')
