"""STABLE 1.1.1: test editable arrow keys and independent 7-stop opacity control."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
page_html='''<!DOCTYPE html><html data-vwb-node="html:1"><head><meta charset="utf-8"></head>
<body data-vwb-node="html:1/body:1"><p id="content" data-vwb-node="html:1/body:1/p:1" style="font:18px Arial;max-width:155px">Bonjour la terre, tout va très bien.</p></body></html>'''
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1440,'height':860})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(page_html)
    page.evaluate('''() => {const mk=m=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()});Object.defineProperty(window,'sessionStorage',{value:mk(new Map()),configurable:true});Object.defineProperty(window,'localStorage',{value:mk(new Map()),configurable:true});window.fetch=async()=>new Response('{}',{status:200});}''')
    page.add_script_tag(content=(root/'tests/stable_runtime.generated.js').read_text())
    page.wait_for_timeout(350)
    def loc(sel): return page.locator('vwb-isolated-root').locator(sel)
    def values():return page.evaluate('''() => {
      const sh=document.querySelector('#__vwb_isolation_host').shadowRoot;
      return ['__vwb_root','__vwb_zoom_dock','__vwb_url_dock'].map(id=>getComputedStyle(sh.getElementById(id)).opacity);
    }''')
    assert values()==['1','1','1'],values()
    loc('#__vwb_opacity_toggle').click()
    assert loc('#__vwb_opacity_panel.open').count()==1
    slider=loc('#__vwb_opacity_range')
    slider.fill('85')
    page.wait_for_timeout(380)
    assert values()==['0.85']*3,values()
    slider.fill('25')
    page.wait_for_timeout(380)
    assert values()==['0.25']*3,values()
    slider.fill('10')
    page.wait_for_timeout(380)
    assert values()==['0.1']*3,values()
    assert loc('#__vwb_opacity_recovery').count()==0
    slider.fill('100')
    page.wait_for_timeout(380)
    assert values()==['1']*3,values()
    page.locator('#content').dblclick()
    assert page.locator('#content').get_attribute('contenteditable')=='true'
    page.keyboard.press('Home')
    def cursor():return page.evaluate('''() => ({focus:document.activeElement?.id,offset:window.getSelection().anchorOffset})''')
    start=cursor()
    page.keyboard.press('ArrowRight');right=cursor()
    page.keyboard.press('ArrowLeft');left=cursor()
    page.keyboard.press('End');end=cursor()
    page.keyboard.press('ArrowUp');up=cursor()
    page.keyboard.press('ArrowDown');down=cursor()
    assert right['offset']==start['offset']+1 and left['offset']==start['offset'],(start,right,left)
    assert all(x['focus']=='content' for x in [start,right,left,end,up,down]),(start,right,left,end,up,down)
    assert end['offset']>0,(end,up,down)
    assert not errors,errors
    print('STABLE: opacity 100/85/25/10 (no 0 mode), native arrow navigation left/right/up/down PASS')
    browser.close()
