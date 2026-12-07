from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).resolve().parents[1]
base='''<!doctype html><html data-vwb-node="html:1"><head data-vwb-node="html:1/head:1"><meta charset="utf-8"></head><body data-vwb-node="html:1/body:1" style="margin:0;min-height:100vh;background:#eef1f7"><h2 data-vwb-node="html:1/body:1/h2:1" id="target" style="margin:180px">Bonjour VWB</h2></body></html>'''
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1260,'height':820}); errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(base)
    page.evaluate("""() => {const mk=m=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()});Object.defineProperty(window,'sessionStorage',{value:mk(new Map()),configurable:true});Object.defineProperty(window,'localStorage',{value:mk(new Map()),configurable:true});window.fetch=async()=>new Response('{}',{status:200});}""")
    page.add_script_tag(content=(root/'tests/dev6_runtime.generated.js').read_text());page.wait_for_timeout(200)
    def js(code):return page.evaluate('''() => {const s=document.querySelector('#__vwb_isolation_host').shadowRoot;'''+code+'''}''')
    def loc(sel):return page.locator('vwb-isolated-root').locator(sel)
    # Tooltip dynamically counts actual CSS properties, including empty favorites.
    tab=loc('button[data-tab="Fond"]');tab.scroll_into_view_if_needed();tab.hover();page.wait_for_timeout(580)
    tip=js("return s.querySelector('#__vwb_category_tip').innerText")
    assert 'Fond · 16 options' in tip,tip
    page.mouse.move(800,100)
    # The HTML tab does not include redundant edit-button and explanatory line.
    page.evaluate("window.__dev6bridge.select(document.querySelector('#target'))")
    loc('button[data-tab="HTML"]').click()
    assert loc('#__vwb_text_now').count()==0
    assert js("return !s.querySelector('#__vwb_fields').innerText.includes('Double-clic sur le texte fonctionne aussi')")
    titles=loc('#__vwb_fields .__vwb_html_label_text')
    assert titles.count()>=2
    for name in ('Balise','Texte simple'):
        title=titles.filter(has_text=name).first
        title.hover();page.wait_for_timeout(180)
        assert title.evaluate('(el)=>getComputedStyle(el).cursor')=='help'
        assert title.evaluate('(el)=>getComputedStyle(el).color')=='rgb(185, 217, 255)'
    loc('button[data-tab="Avancé"]').click()
    title=loc('#__vwb_fields .__vwb_html_label_text').filter(has_text='HTML interne').first
    title.hover();page.wait_for_timeout(180)
    assert title.evaluate('(el)=>getComputedStyle(el).cursor')=='help'
    assert title.evaluate('(el)=>getComputedStyle(el).color')=='rgb(185, 217, 255)'
    # Textbar is actually clickable, not a hit-test hole through to the underlying HTML.
    page.locator('#target').dblclick();page.wait_for_timeout(100)
    state="""const bar=s.querySelector('#__vwb_textbar'),grip=s.querySelector('#__vwb_text_drag');return {rect:bar.getBoundingClientRect().toJSON(),grip:grip.getBoundingClientRect().toJSON(),cursor:getComputedStyle(grip).cursor,editing:document.querySelector('#target').getAttribute('contenteditable'),dragging:bar.classList.contains('dragging'),visible:getComputedStyle(bar).display};"""
    a=js(state);assert a['visible']=='flex' and a['cursor']=='grab' and a['editing']=='true',a
    x=a['grip']['x']+12;y=a['grip']['y']+13
    page.mouse.move(x,y);page.mouse.down()
    down=js(state);assert down['cursor']=='grabbing' and down['dragging'],down
    page.mouse.move(x+145,y+62,steps=8)
    mid=js(state);assert mid['cursor']=='grabbing' and mid['dragging'] and abs(mid['rect']['x']-a['rect']['x']-145)<2 and abs(mid['rect']['y']-a['rect']['y']-62)<2,mid
    page.mouse.up();end=js(state);assert end['cursor']=='grab' and not end['dragging'] and end['editing']=='true',end
    saved=page.evaluate("localStorage.getItem('__vwb_textbar_pos')")
    assert saved and 'left' in saved,saved
    assert not errors,errors
    print('DEV6 hotfix smoke: ALL PASS; tooltip:',tip.splitlines()[0],' labels: OK, drag distance: 145x62 px, localStorage: OK; page errors: 0')
    browser.close()
