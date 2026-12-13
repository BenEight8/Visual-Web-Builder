"""DEV.5: actual pointer-driven ordering, independent favorite controls and Shift reattach."""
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
 cfg={'panelWidth':950,'panelHeight':400,'extensionVersion':'1.1.6-dev.5'}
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
 page.mouse.move(b['x']+b['width']*.75,b['y']+b['height']*.75,steps=12)
 ui.locator('.__vwb_favorite_drag_ghost').wait_for(state='visible')
 assert '__vwb_favorite_drop_after' in end.get_attribute('class'),end.get_attribute('class')
 page.mouse.up()
 assert page.evaluate('testFavoriteOrder()')==['width','height','color']
 assert ui.locator('.__vwb_favorite_drag_ghost').count()==0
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
 print('PASS DEV.5 favorite buttons, pointer ordering and Shift reattach',flush=True)
