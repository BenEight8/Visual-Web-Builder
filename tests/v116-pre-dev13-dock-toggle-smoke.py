"""PRE-DEV.13: preserve the DEV.12 docks and button order on manual toggle."""
from pathlib import Path
import json,re
from playwright.sync_api import sync_playwright
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
for php in (False,True):
 cfg={'panelWidth':624,'panelHeight':400,'extensionVersion':'1.1.6-pre-dev.13','phpPreview':php}
 script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1)
 marker='setupDockMoveGrip(urlDock);setupDockMoveGrip(zoomDock);'
 assert marker in script
 script=script.replace(marker,marker+'window.testSlots=(u,z)=>{saveDockVertical(urlDock,u);saveDockVertical(zoomDock,z);positionZoomDock();};window.testPlacement=()=>({side:dockSide,stacked:dockStacked,preference:dockPlacementPreference});',1)
 with sync_playwright() as p:
  b=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  page=b.new_page(viewport={'width':1920,'height':1000},reduced_motion='reduce')
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><body><main>Dock fixture</main></body></html>')
  page.evaluate("""()=>{let m=new Map([['__vwb_panel_width_v1','624'],['__vwb_url_side_position_v1','top-right'],['__vwb_zoom_side_position_v1','bottom']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}""")
  page.add_script_tag(content=script)
  ui=page.locator('vwb-isolated-root');root=ui.locator('#__vwb_root');u=ui.locator('#__vwb_url_dock');z=ui.locator('#__vwb_zoom_dock');root.wait_for();page.wait_for_timeout(650)
  uc=u.locator('[data-url=compact]');zc=z.locator('[data-zoom=compact]')
  def order():
   return [uc.evaluate('e=>[...e.parentElement.children].indexOf(e)'),zc.evaluate('e=>[...e.parentElement.children].indexOf(e)')]
  def unchanged(dock,before):
   after=dock.bounding_box()
   assert all(abs(after[k]-before[k])<=1 for k in ('x','y','width','height')),(php,before,after,page.evaluate('testPlacement()'))
  assert page.evaluate('testPlacement().side'),page.evaluate('testPlacement()')
  assert uc.inner_text()=='›' and zc.inner_text()=='›'
  indices=order();assert indices[0]==0 and indices[1]==4,indices
  before=z.bounding_box()
  uc.click();page.wait_for_timeout(350);unchanged(z,before)
  u.locator('[data-url=expand]').click();page.wait_for_timeout(350);unchanged(z,before)
  assert order()==indices
  page.evaluate('testSlots("bottom","top-left")');page.wait_for_timeout(350)
  assert uc.inner_text()=='‹' and zc.inner_text()=='‹' and order()==indices
  before=u.bounding_box()
  zc.click();page.wait_for_timeout(350);unchanged(u,before)
  z.locator('[data-zoom=expand]').click();page.wait_for_timeout(350);unchanged(u,before)
  page.set_viewport_size({'width':650,'height':800});page.wait_for_timeout(450)
  assert not page.evaluate('testPlacement().side')
  page.set_viewport_size({'width':1920,'height':1000});page.wait_for_timeout(450)
  assert page.evaluate('testPlacement().side')
  assert page.evaluate('testPlacement().preference')=='1'
  assert not errors,errors
  print('PASS', 'PHP' if php else 'HTML', 'fixed collapse arrows, unchanged button order, opposite dock stays still, fallback restores',flush=True)
  b.close()
