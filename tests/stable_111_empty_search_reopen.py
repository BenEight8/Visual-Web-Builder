"""Regression: distinguish empty DOM/empty query; maintain opacity avatar through show animation."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
rt=(root/'tests/stable_runtime.generated.js').read_text()
with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
  for width in (1350,720):
    page=browser.new_page(viewport={'width':width,'height':840})
    errs=[]
    page.on('pageerror',lambda e:errs.append(str(e)))
    page.set_content('<!doctype html><html><head></head><body></body></html>')
    page.evaluate('''() => {const mk=m=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()});Object.defineProperty(window,'localStorage',{configurable:true,value:mk(new Map([['__vwb_ui_opacity_v1','37']]))});Object.defineProperty(window,'sessionStorage',{configurable:true,value:mk(new Map())});window.fetch=async()=>new Response('{}',{status:200});}''')
    page.add_script_tag(content=rt)
    page.wait_for_timeout(360)
    get=lambda sel:page.locator('vwb-isolated-root').locator(sel)
    get('#__vwb_dom_search').click()
    page.wait_for_timeout(100)
    assert get('.vwb-dom-empty-title').inner_text()=='Aucun élément HTML à explorer'
    assert get('#__vwb_dom_search_count').inner_text()=='0 élément'
    assert get('.vwb-dom-empty-reset').count()==0
    get('#__vwb_dom_search_panel input').fill('abcdef')
    assert get('.vwb-dom-empty-title').inner_text()=='Aucun élément HTML à explorer'
    assert get('.vwb-dom-empty-reset').count()==1
    get('.vwb-dom-empty-reset').click()
    assert get('#__vwb_dom_search_panel input').input_value()==''
    assert get('#__vwb_dom_search_results button[role="option"]').count()==0
    get('#__vwb_dom_search').click()
    page.evaluate("document.body.innerHTML='<main><h1>Hello</h1><p>World</p></main>'")
    get('#__vwb_dom_search').click()
    page.wait_for_timeout(110)
    assert get('#__vwb_dom_search_results button[role="option"]').count()>0
    get('#__vwb_dom_search_panel input').fill('nonexistentkeyword')
    assert get('.vwb-dom-empty-title').inner_text()=='Aucun résultat'
    assert get('.vwb-dom-empty-reset').count()==1
    # Arrow-key navigation should not pick an empty-state action as an HTML element.
    get('#__vwb_dom_search_panel input').press('ArrowDown')
    assert get('#__vwb_dom_search_results button[aria-selected="true"]').count()==0
    get('.vwb-dom-empty-reset').click()
    assert get('#__vwb_dom_search_results button[role="option"]').count()>0
    get('#__vwb_dom_search').click()
    avatar=get('#__vwb_opacity_avatar');toggle=get('#__vwb_opacity_toggle')
    def status():
      return page.evaluate('''() => {const h=document.querySelector('vwb-isolated-root').shadowRoot; const a=h.querySelector('#__vwb_opacity_avatar'), b=h.querySelector('#__vwb_opacity_toggle'); const ar=a.getBoundingClientRect(), br=b.getBoundingClientRect();return {aDisplay:getComputedStyle(a).display,bDisplay:getComputedStyle(b).display, dx:Math.abs(ar.left-br.left),dy:Math.abs(ar.top-br.top),bw:br.width};}''')
    assert status()['aDisplay']=='flex',status()
    get('#__vwb_hide').click()
    page.wait_for_timeout(410)
    assert status()['aDisplay']=='none',status()
    get('#__vwb_fab').click()
    # Check avatar during the opening, while all other VWB buttons are visible.
    for wait in [55,95,95,95,100]:
      page.wait_for_timeout(wait)
      d=status()
      print('avatar',width,wait,d)
      assert d['aDisplay']=='flex',('avatar missing during open',width,d)
      assert d['dx']<2.0 and d['dy']<2.0,('avatar displaced',width,d)
    assert not errs,errs
    page.close()
  browser.close()
print('PASS VWB stable empty states and reopen opacity icon')
