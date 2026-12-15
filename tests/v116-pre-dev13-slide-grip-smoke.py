"""Regression: real slide on fallback/restore and exclusive panel-grip opacity."""
from pathlib import Path
import json,re
from playwright.sync_api import sync_playwright
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
cfg={'panelWidth':624,'panelHeight':400,'extensionVersion':'1.1.6-pre-dev.13'}
script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1)
marker='setupDockMoveGrip(urlDock);setupDockMoveGrip(zoomDock);'
assert marker in script
script=script.replace(marker,marker+'window.testLayout=()=>({side:dockSide,stacked:dockStacked});window.testPosition=()=>positionZoomDock();',1)
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':1920,'height':1000},reduced_motion='no-preference')
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<html><body><main>Dock fixture</main></body></html>')
 page.evaluate("""()=>{let m=new Map([['__vwb_panel_width_v1','624'],['__vwb_url_side_position_v1','top-left'],['__vwb_zoom_side_position_v1','bottom'],['__vwb_dock_layout_preference_v1','1'],['__vwb_ui_opacity_v1','40'],['__vwb_ui_opacity_hover_v1','1']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}""")
 page.add_script_tag(content=script)
 ui=page.locator('vwb-isolated-root');root=ui.locator('#__vwb_root');u=ui.locator('#__vwb_url_dock');z=ui.locator('#__vwb_zoom_dock')
 root.wait_for();page.wait_for_timeout(750)
 assert page.evaluate('testLayout().side')
 # Observe actual translate animations, not just class names.
 page.evaluate("""()=>{window.slides=[];const a=Element.prototype.animate;Element.prototype.animate=function(k,o){if(['__vwb_url_dock','__vwb_zoom_dock'].includes(this.id)&&Array.isArray(k)&&k.some(f=>f.translate))slides.push({id:this.id,frames:k});return a.call(this,k,o)}}""")
 page.set_viewport_size({'width':650,'height':800});page.wait_for_timeout(450)
 assert not page.evaluate('testLayout().side')
 assert page.evaluate('slides.length')>0,page.evaluate('slides')
 page.evaluate('slides.length=0');page.set_viewport_size({'width':1920,'height':1000});page.wait_for_timeout(450)
 assert page.evaluate('testLayout().side')
 assert page.evaluate('slides.length')>0,page.evaluate('slides')
 grip=root.locator('#__vwb_resize_handle')
 grip.hover();r=grip.bounding_box();page.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2);page.mouse.down()
 try:
  r=u.bounding_box();page.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2,steps=12);page.wait_for_timeout(250)
  assert u.evaluate('e=>getComputedStyle(e).pointerEvents')=='none'
  assert float(u.evaluate('e=>getComputedStyle(e).opacity'))<.43
  assert float(root.evaluate('e=>getComputedStyle(e).opacity'))>.98
 finally:page.mouse.up()
 page.wait_for_timeout(500)
 assert u.evaluate('e=>getComputedStyle(e).pointerEvents')!='none'
 u.hover();page.wait_for_timeout(300)
 assert float(u.evaluate('e=>getComputedStyle(e).opacity'))>.98
 assert not errors,errors
 print('PASS fallback and restoration slides; URL ignores captured panel resize; normal hover restored',flush=True)
 b.close()
