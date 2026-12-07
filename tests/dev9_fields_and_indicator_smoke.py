"""DEV9: indicator slide + restrained fields entrance + unchanged-field refresh."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
page_html='''<!doctype html><html data-vwb-node="html:1"><head><meta charset="utf-8"></head><body data-vwb-node="html:1/body:1"><h1 data-vwb-node="html:1/body:1/h1:1">VWB</h1></body></html>'''
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1440,'height':860})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(page_html)
    page.evaluate("""() => {const mk=m=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()});Object.defineProperty(window,'sessionStorage',{value:mk(new Map()),configurable:true});Object.defineProperty(window,'localStorage',{value:mk(new Map()),configurable:true});window.fetch=async()=>new Response('{}',{status:200});} """)
    page.add_script_tag(content=(root/'tests/dev7_runtime.generated.js').read_text())
    page.wait_for_timeout(250)
    def loc(sel):return page.locator('vwb-isolated-root').locator(sel)
    def info():return page.evaluate('''() => {const s=document.querySelector('#__vwb_isolation_host').shadowRoot;
      const tabs=s.querySelector('#__vwb_tabs'),btn=tabs.querySelector('button.active'),badge=s.querySelector('#__vwb_tab_selection_indicator');
      const fields=s.querySelector('#__vwb_fields');
      return {tab:btn.dataset.tab,indicatorDelta:Math.abs(badge.getBoundingClientRect().left-btn.getBoundingClientRect().left),
              cls:fields.className,animation:fields.getAnimations().length,animationName:getComputedStyle(fields).animationName,
              opacity:getComputedStyle(fields).opacity,transform:getComputedStyle(fields).transform,contents:fields.children.length};}''')
    init=info();assert init['animation']==0 and init['tab']=='Essentiel',init
    loc('button[data-tab="Transform"]').click();page.wait_for_timeout(340)
    loc('button[data-tab="Effets"]').click();page.wait_for_timeout(45)
    forward=info()
    assert forward['tab']=='Effets' and forward['indicatorDelta']>1 and forward['animation']==1,forward
    assert forward['animationName']=='__vwb_tab_fields_in_backward',forward  # Effets est avant Transform.
    page.wait_for_timeout(270)
    settled=info();assert settled['animation']==0 and settled['indicatorDelta']<1.25,settled
    # Clicking the already active category must not replay the animation.
    loc('button[data-tab="Effets"]').click();page.wait_for_timeout(20)
    same=info();assert same['animation']==0,same
    loc('button[data-tab="Transform"]').click();page.wait_for_timeout(35)
    backward=info();assert backward['animationName']=='__vwb_tab_fields_in_forward',backward
    # Rapid changes must cancel/restart cleanly and preserve the selected tab.
    loc('button[data-tab="Fond"]').click();page.wait_for_timeout(30)
    loc('button[data-tab="Grid"]').click();page.wait_for_timeout(350)
    rapid=info();assert rapid['tab']=='Grid' and rapid['animation']==0 and rapid['indicatorDelta']<1.25,rapid
    page.emulate_media(reduced_motion='reduce')
    loc('button[data-tab="HTML"]').click();page.wait_for_timeout(35)
    reduced=info();assert reduced['tab']=='HTML' and reduced['animation']==0 and reduced['indicatorDelta']<1.25,reduced
    assert not errors,errors
    print('DEV9: field entrance, button indicator, same-tab, rapid clicks and reduced motion PASS')
    print('selected screenshots values:', {'mid':forward,'settled':settled,'reduced':reduced})
    browser.close()
