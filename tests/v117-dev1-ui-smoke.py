"""DEV.1: static PHP identity and bounded family context menu with extreme selectors."""
from pathlib import Path
import json, os, subprocess
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
def runtime(cfg):
    subprocess.run(['node','tools/generate-stable-test-runtime.js'],cwd=root,env={**os.environ,'VWB_TEST_CONFIG':json.dumps(cfg)},check=True)
    return (root/'tests/stable_runtime.generated.js').read_text()
def prepare(page):
    page.set_content('<html><body><main><div id="target" style="height:80px">Target text</div></main></body></html>')
    page.evaluate("""()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}""")
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    for php in (True,False):
        page=browser.new_page(viewport={'width':1500,'height':1000})
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        prepare(page)
        cfg={'panelWidth':1300,'panelHeight':400,'extensionVersion':'1.1.7-dev.1','phpPreview':php,'phpInternalSource':php}
        script=runtime(cfg)
        if not php:
            marker='  function renderBreadcrumbs(){'
            assert marker in script
            script=script.replace(marker,'  window.testSelect=el=>select(el);\n'+marker,1)
            page.evaluate("()=>{const el=document.getElementById('target');el.id='very-long-id-'+ 'b'.repeat(10000);el.className='very-long-class-'+ 'c'.repeat(10000);}")
        page.add_script_tag(content=script)
        ui=page.locator('vwb-isolated-root');ui.locator('#__vwb_root').wait_for()
        if php:
            notice=ui.locator('.__vwb_static_notice')
            assert 'Aperçu statique PHP' in notice.inner_text()
            assert 'Visual Web Builder' in notice.inner_text()
            assert notice.locator('svg').count()==1
            assert ui.locator('#__vwb_toggle').inner_text()=='Édition OFF'
            assert ui.locator('#__vwb_toggle').get_attribute('aria-disabled')=='true'
            assert notice.evaluate("e=>getComputedStyle(e).backgroundColor")=='rgba(0, 0, 0, 0)'
        else:
            page.evaluate("testSelect(document.querySelector('main div'))")
            crumb=ui.locator('#__vwb_breadcrumbs .__vwb_crumb.current')
            crumb.click(button='right')
            menu=ui.locator('#__vwb_crumb_menu');menu.wait_for(state='visible')
            title=menu.locator('.title')
            assert title.evaluate('e=>e.clientHeight<=100 && e.scrollHeight>e.clientHeight')
            assert title.evaluate("e=>getComputedStyle(e).overflowY")=='auto'
            for size in ({'width':1500,'height':1000},{'width':800,'height':550}):
                page.set_viewport_size(size);page.wait_for_timeout(200)
                assert menu.is_visible(), ('menu closed unexpectedly after resize',size,errors)
                bounds=menu.bounding_box()
                assert bounds is not None, size
                assert bounds['x']>=0 and bounds['y']>=0 and bounds['x']+bounds['width']<=size['width'] and bounds['y']+bounds['height']<=size['height'],bounds
                assert bounds['width']<=320
                assert menu.get_by_role('button',name='Copier le sélecteur CSS').is_visible()
            title.evaluate('e=>e.scrollTop=e.scrollHeight')
            assert title.evaluate('e=>e.scrollTop')>0
            assert menu.get_by_role('button',name='Copier le sélecteur CSS').is_visible()
            # Escape may also clear the selection in the existing editor.
            page.keyboard.press('Escape')
            menu.wait_for(state='hidden')
            print('PASS long selector, scrollable title, reachable actions and resize',flush=True)
            # Start a fresh selection at a full viewport for the independent guard scenario.
            page.set_viewport_size({'width':1500,'height':1000})
            page.wait_for_timeout(350)
            page.evaluate("testSelect(document.querySelector('main div'))")
            crumb.wait_for(state='visible',timeout=5000)
            crumb.click(button='right',timeout=5000)
            menu.wait_for(state='visible')
            page.set_viewport_size({'width':600,'height':350})
            menu.wait_for(state='hidden')
            print('PASS narrow viewport closes the context menu',flush=True)
        assert not errors,errors
        page.close()
    browser.close()
print('PASS static PHP notice, bounded family context menu and reachable actions',flush=True)
