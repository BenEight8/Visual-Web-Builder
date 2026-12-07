from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
HTML='''<!doctype html><html><head><style>body{margin:0;background:#f5f7fa}main{min-height:1700px}section{margin:8px;padding:10px;height:260px}#deep{background:#deefff}</style></head><body><main id="main"><section id="alpha"><h1>Hello</h1><p>First text</p></section><section>Middle</section><section>Middle</section><section>Middle</section><section id="deep"><p id="last">Last element</p></section></main></body></html>'''
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in [1300,720]:
  page=browser.new_page(viewport={'width':width,'height':850})
  errs=[]
  page.on('pageerror',lambda e: errs.append(str(e)))
  page.set_content(HTML)
  page.evaluate('''() => {const mk=m=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()});Object.defineProperty(window,'localStorage',{value:mk(new Map([['__vwb_ui_opacity_v1','42']])),configurable:true});Object.defineProperty(window,'sessionStorage',{value:mk(new Map()),configurable:true});window.fetch=async()=>new Response('{}',{status:200});}''')
  page.add_script_tag(content=(root/'tests/stable_runtime.generated.js').read_text())
  page.wait_for_timeout(440)
  loc=lambda s:page.locator('vwb-isolated-root').locator(s)
  panel=loc('#__vwb_root')
  avatar=loc('#__vwb_opacity_avatar')
  toggle=loc('#__vwb_opacity_toggle')
  print('opacity before',width,panel.evaluate('e=>getComputedStyle(e).opacity'),avatar.evaluate('e=>getComputedStyle(e).backgroundColor'))
  assert abs(float(panel.evaluate('e=>getComputedStyle(e).opacity'))-0.42)<.01
  assert avatar.evaluate('e=>getComputedStyle(e).backgroundColor')=='rgba(0, 0, 0, 0)'  # The glyph stays frameless as requested.
  loc('#__vwb_hide').click()
  page.wait_for_timeout(100)
  anim=panel.evaluate('e=>getComputedStyle(e).opacity')
  assert float(anim)<.44,('hide flicker',anim)
  page.wait_for_timeout(420)
  loc('#__vwb_fab').click()
  page.wait_for_timeout(100)
  anim=panel.evaluate('e=>getComputedStyle(e).opacity')
  assert float(anim)<.44,('show flicker',anim)
  page.wait_for_timeout(400)
  final=panel.evaluate('e=>getComputedStyle(e).opacity')
  assert abs(float(final)-.42)<.01,final
  # Breadcrumb hover causes deliberate scroll.
  page.evaluate('document.querySelector("#last").click()')
  page.wait_for_timeout(90)
  page.evaluate('window.scrollTo(0,1400)')
  crumb=loc('#__vwb_breadcrumbs button.__vwb_crumb').first
  before=page.evaluate('window.scrollY')
  crumb.hover()
  page.wait_for_timeout(100)
  after=page.evaluate('window.scrollY')
  print('breadcrumb scroll', width,before,after)
  assert after<before-250
  # Dash animation running on selected preview when hovering crumb of an ancestor.
  dashed=loc('#__vwb_preview_box')
  print('dash animate',dashed.evaluate("e=>getComputedStyle(e,'::after').animationName"))
  assert dashed.evaluate("e=>getComputedStyle(e,'::after').animationName")=='__vwb_clockwise_dashes'
  # CSS option search: inactive when pointer leaves rows.
  loc('#__vwb_search_toggle').click()
  page.wait_for_timeout(80)
  rows=loc('#__vwb_search_panel .__vwb_search_result')
  assert rows.count()>2
  rows.nth(2).hover()
  assert rows.nth(2).evaluate('e=>e.classList.contains("active")')
  loc('#__vwb_search_panel .__vwb_search_summary').hover(force=True) if loc('#__vwb_search_panel .__vwb_search_summary').count() else page.mouse.move(6,6)
  page.wait_for_timeout(60)
  assert loc('#__vwb_search_panel .__vwb_search_result.active').count()==0, 'CSS search highlighted off-hover'
  loc('#__vwb_search_toggle').click()
  # DOM search results highlight on hover, clears out of row
  loc('#__vwb_dom_search').click()
  page.wait_for_timeout(90)
  domrows=loc('#__vwb_dom_search_results button[role=option]:not(.vwb-dom-tree-context)')
  assert domrows.count()>0
  domrows.first.hover()
  assert domrows.first.evaluate('e=>e.classList.contains("active")')
  loc('#__vwb_dom_search_panel input').hover()
  page.wait_for_timeout(70)
  assert loc('#__vwb_dom_search_results button.active').count()==0, 'DOM search highlighted off-hover'
  # Blank canvas generic context heading
  loc('#__vwb_dom_search').click()
  page.evaluate('''() => {document.documentElement.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:-12,clientY:-12}));}''')
  heading=loc('#__vwb_page_menu .vwb-pm-heading').inner_text()
  print('blank title',width,repr(heading))
  assert 'Actions sur la page' in heading and 'Aucun élément' in heading
  assert not errs,errs
  page.close()
  print('OK',width)
 browser.close()
