"""Exercise the actual VWB runtime at 200% page zoom and with magnetic placements."""
from pathlib import Path
import json,re
from playwright.sync_api import sync_playwright
runtime=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for php in (False,True):
  cfg={'panelWidth':900,'panelHeight':400,'extensionVersion':'1.1.6-pre-dev.13','phpPreview':php,'phpInternalSource':php}
  script=re.sub(r'const CONFIG = [^\\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',runtime,count=1)
  script=script.replace('  function hideLinkHoverTip(){','  window.testDocks={place:(kind,slot)=>{const d=kind==="url"?urlDock:zoomDock;saveDockVertical(d,slot);positionZoomDock();},allowed:(kind,slot)=>dockSlotAllowed(kind==="url"?urlDock:zoomDock,slot),read:()=>setEditMode(false),zoom:()=>applyPageZoom(200),slot:kind=>dockVertical.get(kind==="url"?urlDock:zoomDock)};\n  function hideLinkHoverTip(){',1)
  page=b.new_page(viewport={'width':1500,'height':1000},reduced_motion='reduce')
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><body><main><p>PHP / HTML fixture</p></main></body></html>')
  page.evaluate("""()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}""")
  page.add_script_tag(content=script)
  ui=page.locator('vwb-isolated-root');ui.locator('#__vwb_root').wait_for();page.wait_for_timeout(500)
  u=ui.locator('#__vwb_url_dock');z=ui.locator('#__vwb_zoom_dock')
  for slot in ('top-left','top-center','top-right','middle-left','middle-right','bottom-left','bottom-center','bottom-right','panel-left','panel-center','panel-right'):
   page.evaluate('(s)=>testDocks.place("url",s)',slot);page.wait_for_timeout(70)
   assert page.evaluate('testDocks.slot("url")')==slot
   for d in (u,z):
    if d.is_visible():
     r=d.bounding_box();assert r['x']>=-1 and r['y']>=-1 and r['x']+r['width']<=1501 and r['y']+r['height']<=1001,(slot,r)
  page.evaluate('testDocks.place("zoom","middle-left");testDocks.place("url","top-right")');page.wait_for_timeout(300)
  assert u.get_attribute('data-vwb-anchor')=='top-right'
  assert z.get_attribute('data-vwb-anchor')=='middle-left',(z.get_attribute('data-vwb-anchor'),z.bounding_box(),ui.locator('#__vwb_root').bounding_box(),page.evaluate('testDocks.allowed("zoom","middle-left")'))
  a,bx=u.bounding_box(),z.bounding_box()
  assert a['x']>=bx['x']+bx['width'] or bx['x']>=a['x']+a['width'] or a['y']>=bx['y']+bx['height'] or bx['y']>=a['y']+a['height']
  # Real pointer gesture: move the zoom bar from the middle left to top left.
  z.hover();grip=z.locator('.vwb-dock-move-grip');grip.wait_for(state='visible');page.wait_for_timeout(180)
  g=grip.bounding_box();page.mouse.move(g['x']+g['width']/2,g['y']+g['height']/2);page.mouse.down();page.mouse.move(bx['width']/2+12,46,steps=20);page.mouse.up();page.wait_for_timeout(350)
  assert page.evaluate('testDocks.slot("zoom")')=='top-left'
  assert z.get_attribute('data-vwb-anchor')=='top-left'
  assert u.locator('[data-url=compact]').inner_text()=='›'
  assert z.locator('[data-zoom=compact]').inner_text()=='‹'
  page.evaluate('testDocks.read();testDocks.zoom()');page.wait_for_timeout(300)
  assert page.evaluate('document.elementFromPoint(200,150).tagName')!='VWB-ISOLATED-ROOT'
  assert not errors,errors
  page.close()
 b.close()
 print('PASS magnetic placements, arrow directions and empty page hit testing at 200%')
