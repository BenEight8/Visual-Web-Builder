"""Regression: real pointer gestures preserve the same VWB height in edit/navigation.
Chromium with offline storage and HTTP stubs; no native VS Code host required.
"""
from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
# Generate both configurations directly from the current source fragments.
GEN = r'''const fs=require('fs'),p='src/client/runtime/';
const src=fs.readdirSync(p).sort().filter(x=>x.endsWith('.jsfrag')).map(x=>fs.readFileSync(p+x,'utf8')).join('');
const script=Function('overlayCss','VERSION_EASTER_EGG_SOURCE',src+'\nreturn clientScript;')(()=>fs.readFileSync('src/client/overlay.css','utf8'),fs.readFileSync('src/client/version-easter-egg.js','utf8'));
process.stdout.write(script({panelWidth:1480,panelHeight:400,phpPreview:process.argv[1]==='php'}));'''

def near(actual, expected, label):
    assert abs(actual-expected)<=1, (label, actual, expected)

with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    for mode in ['html','php']:
        runtime=subprocess.check_output(['node','-e',GEN,mode],cwd=ROOT,text=True)
        for width in [1350,720]:
            page=browser.new_page(viewport={'width':width,'height':850});page.set_default_timeout(5000)
            errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
            page.set_content('<html><body><h1>Test</h1></body></html>')
            page.evaluate('''()=>{const m=new Map();const storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:storage});Object.defineProperty(window,'sessionStorage',{value:storage});window.fetch=async()=>new Response('{}',{status:200})}''')
            page.add_script_tag(content=runtime);page.wait_for_timeout(350)
            get=lambda sel:page.locator('vwb-isolated-root').locator(sel)
            shell=get('#__vwb_shell');drawer=get('#__vwb_drawer');handle=get('#__vwb_resize_handle');toggle=get('#__vwb_toggle')
            height=lambda: shell.bounding_box()['height']
            drawer_height=lambda: drawer.bounding_box()['height']
            def switch():
                before=height();toggle.click();near(height(),before,'toggle immediate');page.wait_for_timeout(90);near(height(),before,'toggle settled')
                assert get('#__vwb_tabs').is_visible() and get('#__vwb_footer').is_visible()
            def drag(delta,expected_delta=None):
                before=height();r=handle.bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2
                page.mouse.move(x,y);page.mouse.down();near(height(),before,'pointerdown')
                # Move in small increments, verifying every intermediate height.
                for step in range(1,7):
                    page.mouse.move(x,y-delta*step/6)
                    if expected_delta is None:near(height(),before+delta*step/6,'drag frame')
                page.mouse.up();page.wait_for_timeout(370)
                near(height(),before+(delta if expected_delta is None else expected_delta),'pointerup')
                near(float(page.evaluate("localStorage.getItem('__vwb_drawer_height')")),drawer_height(),'persisted height')
            switch();drag(-60);switch();drag(36);switch();drag(-72);switch();drag(48)
            # Clamp to the minimum, then exercise elastic spring and recovery.
            switch();delta=86-drawer_height();drag(delta-15,delta);switch();drag(48);switch()
            # The maximum may be limited by responsive viewport rules.
            maxh=float(drawer.evaluate('e=>parseFloat(getComputedStyle(e).maxHeight)'));delta=maxh-drawer_height()
            drag(delta+12,delta);switch();drag(-45);switch()
            assert not errors,errors
            print('PASS',mode,width,'switch, pointerdown, drag frames, min/max, elastic release, persistence',flush=True)
            page.close()
    browser.close()
