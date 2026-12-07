"""Chromium checks for DEV.7's requested active-category outline slide."""
from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).resolve().parents[1]
base='''<!doctype html><html data-vwb-node="html:1"><head data-vwb-node="html:1/head:1"><meta charset="utf-8"></head><body data-vwb-node="html:1/body:1"><h1 data-vwb-node="html:1/body:1/h1:1" style="margin:90px">Tests</h1></body></html>'''
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1350,'height':850})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(base)
    page.evaluate("""() => {const mk=m=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()});Object.defineProperty(window,'sessionStorage',{value:mk(new Map()),configurable:true});Object.defineProperty(window,'localStorage',{value:mk(new Map()),configurable:true});window.fetch=async()=>new Response('{}',{status:200});}""")
    page.add_script_tag(content=(root/'tests/dev7_runtime.generated.js').read_text())
    page.wait_for_timeout(220)
    tabs=page.locator('vwb-isolated-root').locator('#__vwb_tabs')
    def loc(query):return page.locator('vwb-isolated-root').locator(query)
    def info():
        return page.evaluate('''() => {const s=document.querySelector('#__vwb_isolation_host').shadowRoot;
          const strip=s.querySelector('#__vwb_tabs'),active=strip.querySelector('button.active[data-tab]'),badge=strip.querySelector('#__vwb_tab_selection_indicator');
          const a=active?.getBoundingClientRect(),b=badge?.getBoundingClientRect();
          const rect=x=>x?{x:x.x,y:x.y,w:x.width,h:x.height}:null;
          return {tab:active?.dataset.tab,active:rect(a),indicator:rect(b),transition:getComputedStyle(badge).transitionProperty,opacity:getComputedStyle(badge).opacity,fieldsAnimations:s.querySelector('#__vwb_fields').getAnimations().length,scrollLeft:strip.scrollLeft};
        }''')
    def near(a,b,eps=1.25):return abs(a-b)<eps
    def aligned(i):
        a,b=i['active'],i['indicator']
        return all(near(a[k],b[k]) for k in ['x','y','w','h'])
    initial=info();print('initial',initial)
    assert aligned(initial),initial
    # Force the initial highlight to be visible, then choose Transform > Effets.
    transform=loc('#__vwb_tabs button[data-tab="Transform"]')
    transform.scroll_into_view_if_needed();transform.click()
    page.wait_for_timeout(400)
    start=info()
    assert start['tab']=='Transform' and aligned(start) and start['fieldsAnimations']==0,start
    effets=loc('#__vwb_tabs button[data-tab="Effets"]')
    effets.scroll_into_view_if_needed()
    effets.click()
    page.wait_for_timeout(45)
    intermediate=info()
    print('transform -> effets intermediate',intermediate)
    assert intermediate['tab']=='Effets' and intermediate['fieldsAnimations']>0,intermediate
    # DEV.9: le contour glisse ET les options réapparaissent légèrement.
    assert not aligned(intermediate),intermediate
    page.wait_for_timeout(350)
    completed=info()
    assert completed['tab']=='Effets' and aligned(completed) and completed['fieldsAnimations']==0,completed
    print('transform -> effets complete',completed)
    # Opposite direction, with quick successive clicks and no leaked animations.
    transform.click();page.wait_for_timeout(30)
    loc('#__vwb_tabs button[data-tab="Fond"]').click();page.wait_for_timeout(380)
    reverse=info();assert reverse['tab']=='Fond' and aligned(reverse) and reverse['fieldsAnimations']==0,reverse
    print('rapid reversed selection',reverse)
    # Resizing with center layout / horizontal scroll keeps the badge on the active tab.
    page.set_viewport_size({'width':1800,'height':890});page.wait_for_timeout(150)
    bigger=info();assert aligned(bigger),bigger
    page.set_viewport_size({'width':720,'height':760});page.wait_for_timeout(150)
    loc('#__vwb_tabs button[data-tab="Modifs"]').scroll_into_view_if_needed()
    loc('#__vwb_tabs button[data-tab="Modifs"]').click()
    page.wait_for_timeout(360)
    scrolled=info();print('scrolled',scrolled)
    assert aligned(scrolled),scrolled
    # A category reordering must not leave the indicator stranded at its old x.
    loc('#__vwb_tabs button[data-tab="Modifs"]').click(button='right')
    menu=loc('#__vwb_category_menu')
    menu.locator('button').first.click()
    page.wait_for_timeout(310)
    reordered=info();assert aligned(reordered),reordered
    print('contextual reorder:',reordered)
    page.emulate_media(reduced_motion='reduce')
    loc('#__vwb_tabs button[data-tab="HTML"]').click();page.wait_for_timeout(30)
    reduced=info();assert aligned(reduced) and reduced['fieldsAnimations']==0,reduced
    assert not errors,errors
    print('DEV9 OUTLINE SLIDE + FIELDS APPEARANCE: ALL PASS, no page errors')
    browser.close()
