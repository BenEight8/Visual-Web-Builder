"""DEV.4: host-owned popups retain the same panel opacity as local search."""
from pathlib import Path
import json, os, subprocess
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
subprocess.run(['node','tools/generate-stable-test-runtime.js'],cwd=root,env={**os.environ,'VWB_TEST_CONFIG':json.dumps({'panelWidth':1000,'panelHeight':400,'extensionVersion':'1.1.7-dev.4'})},check=True)
script=(root/'tests/stable_runtime.generated.js').read_text()
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    for enabled in (True,False):
        page=browser.new_page(viewport={'width':1500,'height':1000})
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_content('<html><body><main>Popup opacity test</main></body></html>')
        page.evaluate("""enabled=>{let m=new Map([['__vwb_ui_opacity_v1','40'],['__vwb_ui_opacity_hover_v1',enabled?'1':'0']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}""",enabled)
        page.add_script_tag(content=script)
        ui=page.locator('vwb-isolated-root');panel=ui.locator('#__vwb_root')
        panel.wait_for(state='visible')
        page.mouse.move(20,20)
        def opacity(value):
            page.wait_for_function("""v=>{const s=document.querySelector('vwb-isolated-root').shadowRoot;return Math.abs(parseFloat(s.getElementById('__vwb_root').style.opacity)-v)<.01}""",arg=value)
        opacity(.4)
        for key in ('__vwbSettingsPopupOpen','__vwbUpdatePopupOpen'):
            page.evaluate("k=>window.postMessage({[k]:true,open:true},'*')",key)
            opacity(1 if enabled else .4)
            page.evaluate("window.dispatchEvent(new Event('blur'))")
            opacity(1 if enabled else .4)
            for dock in ('#__vwb_url_dock','#__vwb_zoom_dock'):
                assert abs(float(ui.locator(dock).evaluate('e=>e.style.opacity'))-.4)<.01
            page.evaluate("k=>window.postMessage({[k]:true,open:false},'*')",key)
            opacity(.4)
            page.evaluate("window.dispatchEvent(new Event('focus'))")
        assert not errors,errors
        page.close()
    browser.close()
print('PASS settings/update popup opacity at 40%, focus transfer, close and disabled hover promotion',flush=True)
