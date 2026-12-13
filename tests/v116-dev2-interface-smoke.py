"""DEV.2: hidden family items, shared DM viewport lock and popup layering."""
from pathlib import Path
import subprocess,json,re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
runtime=(root/'tests/stable_runtime.generated.js').read_text()
fixture='<main id="parent" data-vwb-node="parent"><p id="visible" data-vwb-node="visible">Visible</p><p id="invisible" data-vwb-node="invisible" style="opacity:0">Hidden</p></main>'
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=browser.new_page(viewport={'width':1500,'height':1000});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<html><body>'+fixture+'</body></html>')
 page.evaluate("""()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}""")
 cfg={'panelWidth':560,'panelHeight':260,'extensionVersion':'1.1.6-dev.2'}
 script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',runtime,count=1)
 marker='setupDockMoveGrip(urlDock);setupDockMoveGrip(zoomDock);'
 hook="window.testFamilySelect=id=>select(document.getElementById(id));window.testGuard=()=>({local:narrowWidthActive||shortHeightActive,combined:narrowViewActive});"
 page.add_script_tag(content=script.replace(marker,marker+hook,1))
 ui=page.locator('vwb-isolated-root')
 ui.locator('#__vwb_root').wait_for();page.wait_for_timeout(650)
 toggle=ui.locator('#__vwb_toggle')
 if 'OFF' in toggle.inner_text():toggle.click()
 page.evaluate("testFamilySelect('invisible')")
 crumb=ui.locator('.__vwb_crumb').filter(has_text='p#invisible')
 eye=crumb.locator('.vwb-family-hidden-reason');eye.wait_for()
 assert eye.evaluate('e=>getComputedStyle(e).color')=='rgb(183, 165, 201)'
 crumb.hover();tip=ui.locator('#__vwb_crumb_info')
 tip.locator('.vwb-family-hidden-reason.with-text').wait_for(state='visible',timeout=4000)
 assert 'Invisible · opacity: 0' in tip.text_content(),(tip.text_content(),errors)
 assert tip.locator('.vwb-family-hidden-reason svg').count()==1
 page.evaluate("testFamilySelect('parent')")
 ui.locator('#__vwb_child_toggle').click()
 row=ui.locator('.__vwb_child_row').filter(has_text='p#invisible')
 row.locator('.vwb-family-hidden-reason').wait_for()
 row.hover();tip.locator('.vwb-family-hidden-reason.with-text').wait_for(state='visible',timeout=4000)
 assert 'Invisible · opacity: 0' in tip.text_content(),(tip.text_content(),errors)
 assert ui.locator('#__vwb_preview_box').is_hidden()
 assert page.locator('#invisible').evaluate('e=>getComputedStyle(e).opacity')=='0'
 assert not errors,errors
 page.close()
 page=browser.new_page(viewport={'width':1500,'height':950});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 html=subprocess.check_output(['node',str(root/'tests/dm7-controller-html.js')],text=True)
 page.set_content(html.replace('const api=acquireVsCodeApi()', 'window.out=[];window.acquireVsCodeApi=()=>({postMessage:m=>out.push(m)});const api=acquireVsCodeApi()',1))
 frame=page.frame_locator('#projection');ui=frame.locator('vwb-isolated-root');panel=ui.locator('#__vwb_root')
 panel.wait_for();page.wait_for_timeout(550)
 for name in ('#__vwb_search_panel','#__vwb_dom_search_panel'):
  ui.locator(name).evaluate("e=>e.classList.add('open')")
  page.wait_for_function("document.getElementById('dmbar').classList.contains('dm-search-open')")
  assert page.locator('#dmbar').evaluate("e=>getComputedStyle(e).visibility")=='hidden'
  ui.locator(name).evaluate("e=>e.classList.remove('open')")
  page.wait_for_function("!document.getElementById('dmbar').classList.contains('dm-search-open')")
 state={'document':'a'*32,'selection':1,'available':True,'edit':True,'editable':True,'count':0,'selected':'','values':{},'zoom':100,'viewportNarrow':True}
 page.evaluate("s=>window.postMessage({type:'state',state:s},'*')",state)
 panel.locator('#__vwb_narrow_guard').wait_for(state='visible')
 assert 'autre fenêtre' in panel.locator('#__vwb_narrow_guard strong').inner_text()
 state['viewportNarrow']=False
 page.evaluate("s=>window.postMessage({type:'state',state:s},'*')",state)
 panel.locator('#__vwb_narrow_guard').wait_for(state='hidden')
 page.set_viewport_size({'width':600,'height':950})
 panel.locator('#__vwb_narrow_guard').wait_for(state='visible')
 page.wait_for_function("out.some(m=>m.type==='viewport-narrow'&&m.narrow===true)")
 page.set_viewport_size({'width':1500,'height':950})
 panel.locator('#__vwb_narrow_guard').wait_for(state='hidden')
 page.wait_for_function("out.some(m=>m.type==='viewport-narrow'&&m.narrow===false)")
 assert not errors,errors
 page.close();browser.close()
 print('PASS DEV.2 hidden family indicators, popup layering and DM size coordination',flush=True)
