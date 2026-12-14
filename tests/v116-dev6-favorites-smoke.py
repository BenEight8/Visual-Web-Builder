"""DEV.6: cursor lifecycle, lateral drop markers and responsive eight-way arrows."""
from pathlib import Path
import subprocess,json,re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
runtime=(root/'tests/stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=browser.new_page(viewport={'width':1500,'height':1000});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<html><body><main id="target">Example</main></body></html>')
 page.evaluate("""()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}""")
 cfg={'panelWidth':950,'panelHeight':400,'extensionVersion':'1.1.6-dev.6'}
 script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',runtime,count=1)
 marker='setupDockMoveGrip(urlDock);setupDockMoveGrip(zoomDock);'
 hook="window.testFavoriteSetup=()=>{CSS_FAVORITES=['color','width','height'];syncCssFavoritesGroup();setTab('Favoris');renderFields();};window.testFavoriteOrder=()=>CSS_FAVORITES.slice();"
 assert marker in script
 page.add_script_tag(content=script.replace(marker,marker+hook,1))
 ui=page.locator('vwb-isolated-root');ui.locator('#__vwb_root').wait_for()
 page.wait_for_timeout(650)
 toggle=ui.locator('#__vwb_toggle')
 if 'OFF' in toggle.inner_text():toggle.click()
 page.evaluate("testFavoriteSetup()")
 row=ui.locator('[data-favorite-row="color"]');row.wait_for()
 star=row.locator('.__vwb_favorite_btn');grip=row.locator('.__vwb_favorite_grip')
 assert row.evaluate("e=>getComputedStyle(e).opacity")=='1'
 assert star.evaluate("e=>getComputedStyle(e).opacity")=='1'
 assert grip.evaluate("e=>getComputedStyle(e).opacity")=='1'
 assert grip.is_enabled()
 assert abs(grip.bounding_box()['y']-star.bounding_box()['y'])<=3
 # Force a two-column layout and check the wrap directions.
 fields=ui.locator('#__vwb_fields')
 fields.evaluate("e=>e.style.setProperty('grid-template-columns','repeat(2,minmax(0,1fr))','important')")
 for lab in ui.locator('label[data-favorite-row]').all():
  lab.evaluate("e=>e.style.setProperty('grid-column','span 1','important')")
 width=ui.locator('[data-favorite-row="width"]')
 height=ui.locator('[data-favorite-row="height"]')
 def direction(row,index):
  return row.locator('.__vwb_favorite_move').nth(index).get_attribute('data-direction')
 page.wait_for_function("""()=>{const s=document.querySelector('vwb-isolated-root').shadowRoot;return s.querySelector('[data-favorite-row="width"] .__vwb_favorite_move:nth-child(3)').dataset.direction==='sw'}""")
 assert direction(row,1)=='e'
 assert direction(width,0)=='w'
 assert direction(width,1)=='sw'
 assert direction(height,0)=='ne'
 fields.evaluate("e=>e.style.setProperty('grid-template-columns','1fr','important')")
 page.wait_for_function("""()=>{const s=document.querySelector('vwb-isolated-root').shadowRoot;return s.querySelector('[data-favorite-row="width"] .__vwb_favorite_move:nth-child(3)').dataset.direction==='s'}""")
 assert direction(width,0)=='n'
 assert direction(width,1)=='s'
 fields.evaluate("e=>e.style.setProperty('grid-template-columns','repeat(2,minmax(0,1fr))','important')")
 page.wait_for_function("""()=>{const s=document.querySelector('vwb-isolated-root').shadowRoot;return s.querySelector('[data-favorite-row="width"] .__vwb_favorite_move:nth-child(3)').dataset.direction==='sw'}""")
 # A press must close the hand even before crossing the drag threshold.
 grip.hover();page.mouse.down()
 assert grip.evaluate("e=>getComputedStyle(e).cursor")=='grabbing'
 page.mouse.up()
 assert grip.evaluate("e=>getComputedStyle(e).cursor")=='grab'
 row.locator('.__vwb_favorite_move').nth(1).click()
 assert page.evaluate('testFavoriteOrder()')==['width','color','height']
 page.wait_for_timeout(300)
 row.locator('.__vwb_favorite_move').nth(0).click()
 assert page.evaluate('testFavoriteOrder()')==['color','width','height']
 page.wait_for_timeout(300)
 end=ui.locator('[data-favorite-row="height"]')
 grip.scroll_into_view_if_needed();end.scroll_into_view_if_needed()
 a=grip.bounding_box();b=end.bounding_box()
 page.mouse.move(a['x']+a['width']/2,a['y']+a['height']/2);page.mouse.down()
 page.mouse.move(b['x']+b['width']*.25,b['y']+b['height']*.5,steps=12)
 ui.locator('.__vwb_favorite_drag_ghost').wait_for(state='visible')
 assert '__vwb_favorite_drop_before' in end.get_attribute('class')
 assert '__vwb_favorite_drop_after' not in end.get_attribute('class')
 assert end.evaluate("e=>getComputedStyle(e).outlineStyle")=='none'
 assert end.evaluate("e=>getComputedStyle(e).cursor")=='grabbing'
 page.mouse.move(b['x']+b['width']*.75,b['y']+b['height']*.25,steps=12)
 ui.locator('.__vwb_favorite_drag_ghost').wait_for(state='visible')
 assert '__vwb_favorite_drop_after' in end.get_attribute('class'),end.get_attribute('class')
 page.mouse.up()
 assert page.evaluate('testFavoriteOrder()')==['width','height','color']
 assert ui.locator('.__vwb_favorite_drag_ghost').count()==0
 assert not page.evaluate("document.documentElement.classList.contains('__vwb_favorite_grabbing')")
 assert not errors,errors
 page.close()
 page=browser.new_page(viewport={'width':1500,'height':950});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 html=subprocess.check_output(['node',str(root/'tests/dm7-controller-html.js')],text=True)
 page.set_content(html.replace('const api=acquireVsCodeApi()', 'window.out=[];window.acquireVsCodeApi=()=>({postMessage:m=>out.push(m)});const api=acquireVsCodeApi()',1))
 btn=page.locator('#dmclose');btn.wait_for();btn.hover()
 page.keyboard.down('Shift')
 assert 'revenir' in btn.inner_text()
 btn.click(modifiers=['Shift'])
 page.keyboard.up('Shift')
 page.wait_for_function("out.some(m=>m.type==='close'&&m.revealPreview===true)")
 assert not errors,errors
 page.close();browser.close()
 print('PASS DEV.6 dynamic arrows, held cursor, lateral drop and Shift reattach',flush=True)
