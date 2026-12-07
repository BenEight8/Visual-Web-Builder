"""Regression: compact dock expand buttons centered; avatar never escapes hide/show animations."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
HTML='<!doctype html><html><head></head><body><div style="height:600px">VWB test</div></body></html>'
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    for w in (1440,860,720):
        page=browser.new_page(viewport={'width':w,'height':850})
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_content(HTML)
        page.evaluate('''() => {const mk=m=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()}); Object.defineProperty(window,'sessionStorage',{value:mk(new Map()),configurable:true}); Object.defineProperty(window,'localStorage',{value:mk(new Map()),configurable:true}); window.fetch=async()=>new Response('{}',{status:200});}''')
        page.add_script_tag(content=(root/'tests/stable_runtime.generated.js').read_text())
        page.wait_for_timeout(450)
        loc=lambda s:page.locator('vwb-isolated-root').locator(s)
        def geo(sel):
            return loc(sel).evaluate('''e=>{let r=e.getBoundingClientRect(),p=e.parentElement.getBoundingClientRect();return {left:r.left, top:r.top, width:r.width, height:r.height, dx:r.left+r.width/2-(p.left+p.width/2),dy:r.top+r.height/2-(p.top+p.height/2), opacity:getComputedStyle(e).opacity, display:getComputedStyle(e).display};}''')
        # Use real user controls so the runtime preserves manual compact state.
        loc('#__vwb_zoom_dock [data-zoom="compact"]').click()
        loc('#__vwb_url_dock [data-url="compact"]').click()
        page.wait_for_timeout(400)
        for s in ('#__vwb_zoom_dock .vwb-zoom-compact','#__vwb_url_dock .vwb-url-compact'):
            g=geo(s)
            print(w,s,g,flush=True)
            assert abs(g['dx'])<0.7 and abs(g['dy'])<0.7,(s,g)
        # Vary zoom digits; geometry should stay centered despite different button width.
        for z in ('20 %','100 %','400 %'):
            loc('#__vwb_zoom_dock .vwb-zoom-compact .pct').evaluate('(el,v)=>el.textContent=v',z)
            page.wait_for_timeout(40)
            g=geo('#__vwb_zoom_dock .vwb-zoom-compact')
            assert abs(g['dx'])<0.7 and abs(g['dy'])<0.7,(z,g)
        # Fader avatar must not be visible when the panel is being hidden, nor once hidden.
        avatar=loc('#__vwb_opacity_avatar')
        page.wait_for_timeout(60)
        assert avatar.evaluate('e=>getComputedStyle(e).display')=='flex'
        loc('#__vwb_hide').click()
        page.wait_for_timeout(30)
        assert avatar.evaluate('e=>getComputedStyle(e).display')=='none', 'Avatar still visible during hide animation'
        page.wait_for_timeout(400)
        assert avatar.evaluate('e=>getComputedStyle(e).display')=='none', 'Avatar reappeared after hide'
        fab=loc('#__vwb_fab')
        fab.click()
        page.wait_for_timeout(60)
        assert avatar.evaluate('e=>getComputedStyle(e).display')=='flex', 'Avatar should track the toolbar from the start of the reopening'
        page.wait_for_timeout(420)
        assert avatar.evaluate('e=>getComputedStyle(e).display')=='flex', 'Avatar did not return after show animation'
        assert not errors,errors
        print(f'PASS {w}px: dock centering and avatar hide/show sync',flush=True)
        page.close()
    browser.close()
