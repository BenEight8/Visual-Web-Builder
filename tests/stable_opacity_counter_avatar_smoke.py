from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    for width in (1350,720):
        pg=b.new_page(viewport={'width':width,'height':850})
        errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
        pg.set_content('<!doctype html><html><head></head><body><div id="box">Bonjour</div></body></html>')
        pg.evaluate('''() => {const mk=(m)=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()});Object.defineProperty(window,'sessionStorage',{value:mk(new Map()),configurable:true});Object.defineProperty(window,'localStorage',{value:mk(new Map()),configurable:true});window.fetch=async()=>new Response('{}',{status:200});}''')
        pg.add_script_tag(content=(root/'tests/stable_runtime.generated.js').read_text());pg.wait_for_timeout(260)
        loc=lambda s:pg.locator('vwb-isolated-root').locator(s)
        btn=loc('#__vwb_opacity_toggle');btn.click();pg.wait_for_timeout(160)
        layering=loc('#__vwb_opacity_avatar').evaluate('''e=>{let r=e.getRootNode();let hover=r.querySelector('#__vwb_hover_info');let root=r.querySelector('#__vwb_root');return {avatarAfterRoot:!!(root.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_FOLLOWING),hoverAfterAvatar:!!(e.compareDocumentPosition(hover)&Node.DOCUMENT_POSITION_FOLLOWING),zAvatar:getComputedStyle(e).zIndex,zHover:getComputedStyle(hover).zIndex}}''')
        assert layering['avatarAfterRoot'] and layering['hoverAfterAvatar'] and layering['zAvatar']==layering['zHover'],layering
        loc('.vwb-opacity-marks button[data-value="55"]').click()
        pg.wait_for_timeout(70)
        mid=loc('#__vwb_opacity_value .vwb-opacity-digits').inner_text()
        assert mid.replace('\u00a0',' ').strip()!='55',('expected counter progression',mid)
        pg.wait_for_timeout(800)
        v=loc('#__vwb_opacity_value .vwb-opacity-digits').inner_text()
        assert ''.join(v.split())=='55',v
        assert loc('#__vwb_root').evaluate('e=>e.style.opacity')=='0.55'
        loc('.vwb-opacity-marks button[data-value="85"]').click()
        pg.wait_for_timeout(70)
        up=loc('#__vwb_opacity_value .vwb-opacity-digits').inner_text()
        pg.wait_for_timeout(800)
        assert ''.join(loc('#__vwb_opacity_value .vwb-opacity-digits').inner_text().split())=='85'
        loc('#__vwb_opacity_range').focus();pg.keyboard.press('ArrowLeft');pg.wait_for_timeout(180)
        assert ''.join(loc('#__vwb_opacity_value .vwb-opacity-digits').inner_text().split())=='84'
        assert loc('#__vwb_opacity_value').evaluate('(e)=>Math.abs(e.getBoundingClientRect().right-e.parentElement.getBoundingClientRect().right)<2.5'), 'Opacity value should remain right-aligned'
        assert not errors,errors
        print(width, 'OK',layering,'decrease @70ms',repr(mid),'increase @70ms',repr(up),'final 84%')
        # No screenshot dependency; deterministic logical smoke tests.
        pg.close()
    b.close()
