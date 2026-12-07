"""VWB 1.1.1 STABLE: free integer opacity, 7 marks, in/out animations of menu and % tooltip."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
runtime=(root/'tests/stable_runtime.generated.js').read_text()
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    for width,height in [(1440,860),(720,800)]:
        page=browser.new_page(viewport={'width':width,'height':height})
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_content('<!doctype html><html><head></head><body><p>VWB</p></body></html>')
        page.evaluate('''() => {const m=new Map();const mk=()=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()});Object.defineProperty(window,'sessionStorage',{value:mk(),configurable:true});Object.defineProperty(window,'localStorage',{value:mk(),configurable:true});window.fetch=async()=>new Response('{}',{status:200});}''')
        page.add_script_tag(content=runtime)
        page.wait_for_timeout(180)
        host=page.locator('vwb-isolated-root')
        panel=host.locator('#__vwb_opacity_panel')
        slider=host.locator('#__vwb_opacity_range')
        tip=host.locator('#__vwb_opacity_tooltip')
        btn=host.locator('#__vwb_opacity_toggle')
        assert slider.get_attribute('step')=='1'
        assert slider.get_attribute('min')=='10' and slider.get_attribute('max')=='100'
        btn.click()
        page.wait_for_timeout(330)
        assert panel.evaluate('(e) => getComputedStyle(e).opacity')=='1'
        for value in [10,11,25,40,55,69,70,74,85,96,99,100]:
            slider.fill(str(value))
            page.wait_for_timeout(260)
            v=page.evaluate('''() => {
                const s=document.querySelector('#__vwb_isolation_host').shadowRoot;
                const p=s.querySelector('#__vwb_opacity_panel').getBoundingClientRect();
                const t=s.querySelector('#__vwb_opacity_tooltip').getBoundingClientRect();
                return {value:Number(s.querySelector('#__vwb_opacity_range').value),
                        pct:s.querySelector('#__vwb_opacity_tooltip').textContent,
                        aria:s.querySelector('#__vwb_opacity_tooltip').getAttribute('aria-hidden'),
                        visible:getComputedStyle(s.querySelector('#__vwb_opacity_tooltip')).opacity,
                        surfaces:['__vwb_root','__vwb_zoom_dock','__vwb_url_dock'].map(x=>Number(s.getElementById(x).style.opacity)),
                        popup:p.toJSON(),tooltip:t.toJSON()};}''')
            assert v['value']==value and v['pct']==f'{value} %' and v['aria']=='false',v
            assert all(abs(x-value/100)<0.001 for x in v['surfaces']),v
            assert v['visible']=='1',v
            assert v['tooltip']['left']>=6 and v['tooltip']['right']<=width-5,v
            assert v['tooltip']['top']>=6 and v['tooltip']['bottom']<=height-5,v
            if v['popup']['top']-v['tooltip']['height']-7>=8:
                assert abs(v['popup']['top']-v['tooltip']['bottom']-7)<1.5,v
        # Hide on pointer leave, with a fade-out (not a sudden remove).
        hover_box=slider.bounding_box()
        page.mouse.move(hover_box['x']+hover_box['width']/2,hover_box['y']+hover_box['height']/2)
        page.wait_for_timeout(60)
        page.mouse.move(10,10)
        page.wait_for_timeout(220)
        assert tip.get_attribute('aria-hidden')=='true'
        assert tip.evaluate('(e) => getComputedStyle(e).opacity')=='0'
        # Drag precisely to an intermediate value with real mouse input.
        b=slider.bounding_box()
        page.mouse.move(b['x']+b['width']*.62,b['y']+b['height']/2)
        page.mouse.down()
        page.mouse.move(b['x']+b['width']*.72,b['y']+b['height']/2,steps=10)
        assert tip.get_attribute('aria-hidden')=='false'
        page.mouse.up()
        btn.click()  # close with fade-down, not immediate DOM removal.
        page.wait_for_timeout(220)
        assert tip.get_attribute('aria-hidden')=='true'
        assert panel.evaluate('(e) => getComputedStyle(e).opacity')=='0'
        assert len(errors)==0,errors
        print(f'{width}px: 1%-precision, tooltip + menu transitions, drag and placement OK')
        page.close()
    browser.close()
