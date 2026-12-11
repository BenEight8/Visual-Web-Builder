"""V115 DEV.1: classic HTML/PHP real pointer swap and release hit-test drift."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
root=Path(__file__).resolve().parents[1]
runtime=(root/'tests/stable_runtime.generated.js').read_text()
marker='setupDockMoveGrip(urlDock);setupDockMoveGrip(zoomDock);'
assert marker in runtime
hooks="""window.v115DockState=()=>[dockVertical.get(urlDock),dockVertical.get(zoomDock)];
window.v115DriftOnRelease=(name)=>{const d=name==='url'?urlDock:zoomDock;
dockGrips.get(d).addEventListener('pointerup',()=>{const original=dockMoveApproach;
dockMoveApproach=()=>({side:dockVertical.get(d),valid:true});
queueMicrotask(()=>{dockMoveApproach=original;});},{capture:true,once:true});};"""
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    for mode in ('html','php'):
        page=browser.new_page(viewport={'width':1740,'height':900})
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.set_content('<html><body><main><h1>VWB swap regression</h1></main></body></html>')
        page.evaluate("""()=>{let m=new Map([['__vwb_panel_width_v1','624'],['__vwb_url_side_position_v1','top-left'],['__vwb_zoom_side_position_v1','top-right']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}""")
        cfg={'panelWidth':624,'panelHeight':400,'extensionVersion':'1.1.5-dev.1','phpPreview':mode=='php'}
        script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',runtime,count=1)
        page.add_script_tag(content=script.replace(marker,marker+hooks,1))
        page.wait_for_timeout(650)
        remote=page.locator('vwb-isolated-root')
        url=remote.locator('#__vwb_url_dock');zoom=remote.locator('#__vwb_zoom_dock');cue=remote.locator('#__vwb_dock_swap_cue')
        def state():return page.evaluate('v115DockState()')
        def center(r):return r['x']+r['width']/2,r['y']+r['height']/2
        def swap(dock,other,name,expected,drift=False,cancel=False):
            dock.hover();page.wait_for_timeout(250)
            grip=dock.locator('.vwb-dock-move-grip')
            page.mouse.move(*center(grip.bounding_box()));page.mouse.down()
            page.mouse.move(*center(other.bounding_box()),steps=16);page.wait_for_timeout(100)
            assert cue.is_visible() and cue.evaluate("e=>e.classList.contains('active')") and 'Échanger les barres' in cue.inner_text(),(mode,name,cue.text_content())
            if drift:page.evaluate('n=>v115DriftOnRelease(n)',name)
            if cancel:page.keyboard.press('Escape')
            page.mouse.up();page.wait_for_timeout(500)
            assert state()==expected,(mode,name,state(),expected)
            assert not cue.is_visible()
            a,b=url.bounding_box(),zoom.bounding_box()
            assert a['x']+a['width']<=b['x']+1 or b['x']+b['width']<=a['x']+1,(mode,a,b)
        assert state()==['top-left','top-right'],state()
        swap(url,zoom,'url',['top-right','top-left'],drift=True)
        swap(zoom,url,'zoom',['top-left','top-right'])
        swap(url,zoom,'url',['top-left','top-right'],cancel=True)
        swap(zoom,url,'zoom',['top-right','top-left'],drift=True)
        assert page.evaluate("localStorage.getItem('__vwb_url_side_position_v1')")=='top-right'
        assert page.evaluate("localStorage.getItem('__vwb_zoom_side_position_v1')")=='top-left'
        assert not errors,errors
        print('PASS classic',mode,'both directions, forced release drift, cancellation, persisted positions',flush=True)
        page.close()
    browser.close()
