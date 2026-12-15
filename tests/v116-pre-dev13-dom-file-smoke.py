"""Focused PRE-DEV.13: bounded family, DOM paging and source badge."""
from pathlib import Path
import json,re
from playwright.sync_api import sync_playwright
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
cfg={'panelWidth':1300,'panelHeight':400,'extensionVersion':'1.1.6-pre-dev.13','entryFileName':'stress.html'}
script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1)
marker='  function renderBreadcrumbs(){'
assert marker in script
script=script.replace(marker,'  window.testSelect=el=>select(el);\n'+marker,1)
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':1500,'height':1000})
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<html><body><main id="fixture"></main></body></html>')
 page.evaluate("""()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};let p=document.getElementById('fixture');for(let i=0;i<200;i++){const n=document.createElement('div');n.style.minHeight='1px';p.append(n);p=n;}p.id='deep';p.className='a'.repeat(100000);const f=document.createDocumentFragment();for(let i=0;i<1200;i++){const n=document.createElement('div');n.className='stress';n.textContent='item '+i;f.append(n);}document.getElementById('fixture').append(f);}""")
 page.add_script_tag(content=script)
 ui=page.locator('vwb-isolated-root');root=ui.locator('#__vwb_root');root.wait_for();page.wait_for_timeout(650)
 # With no selected node, the label must yield space before the family row wraps.
 page.evaluate("""()=>{const r=document.querySelector('vwb-isolated-root').shadowRoot.getElementById('__vwb_root');r.style.setProperty('--vwb-panel-width','1190px');}""")
 page.wait_for_timeout(350)
 label=ui.locator('#__vwb_breadcrumbs > .__vwb_canvas_label')
 assert label.evaluate("e=>getComputedStyle(e).whiteSpace")=='nowrap'
 assert label.evaluate("e=>getComputedStyle(e).textOverflow")=='ellipsis'
 # Set a width just sufficient for the fixed controls and a short label.
 page.evaluate("""()=>{const s=document.querySelector('vwb-isolated-root').shadowRoot,r=s.getElementById('__vwb_root'),top=s.getElementById('__vwb_top'),brand=s.getElementById('__vwb_brand'),actions=s.getElementById('__vwb_actions'),search=s.getElementById('__vwb_dom_search');const px=v=>parseFloat(v)||0;const style=getComputedStyle(top),ag=px(getComputedStyle(actions).columnGap);const items=[...actions.children].filter(e=>getComputedStyle(e).display!=='none');const w=Math.ceil(brand.getBoundingClientRect().width+items.reduce((sum,e)=>sum+e.getBoundingClientRect().width,0)+ag*Math.max(0,items.length-1)+search.getBoundingClientRect().width+px(style.paddingLeft)+px(style.paddingRight)+2*px(style.columnGap)+64);r.style.setProperty('--vwb-panel-width',w+'px');}""")
 page.wait_for_timeout(450)
 assert not root.evaluate("e=>e.classList.contains('__vwb_header_wrap')"),root.evaluate("e=>e.clientWidth")
 assert label.evaluate('e=>e.scrollWidth>e.clientWidth')
 label.hover();page.wait_for_timeout(250)
 assert ui.locator('#__vwb_action_tip').evaluate("e=>e.classList.contains('show')")
 page.evaluate("""()=>document.querySelector('vwb-isolated-root').shadowRoot.getElementById('__vwb_root').style.setProperty('--vwb-panel-width','1300px')""")
 page.wait_for_timeout(450)
 badge=ui.locator('#__vwb_environment');assert badge.get_attribute('data-focus-entry')=='1';badge.hover();page.wait_for_timeout(350)
 assert 'Cliquer pour ouvrir ou retrouver stress.html' in ui.locator('#__vwb_action_tip').inner_text()
 page.evaluate("testSelect(document.getElementById('deep'))");page.wait_for_timeout(200)
 more=ui.locator('.vwb-family-more');assert more.is_visible()
 assert ui.locator('#__vwb_breadcrumbs .__vwb_crumb').count()<=7
 ui.locator('#__vwb_breadcrumbs .__vwb_crumb.current').hover();page.wait_for_timeout(250)
 tooltip=ui.locator('#__vwb_crumb_info')
 assert len(tooltip.inner_text())<500 and tooltip.bounding_box()['height']<=230
 assert more.bounding_box()['width']>=48
 first=ui.locator('#__vwb_breadcrumbs .__vwb_crumb').first
 assert first.bounding_box()['width']<64
 assert first.locator('.__vwb_crumb_tag').evaluate('e=>e.clientWidth>=e.scrollWidth')
 alignment=ui.locator('#__vwb_breadcrumbs').evaluate('e=>getComputedStyle(e).justifyContent')
 wrapped=root.evaluate("e=>e.classList.contains('__vwb_header_wrap')||e.classList.contains('__vwb_header_stack')")
 assert alignment in (('center','safe center') if wrapped else ('flex-start','start','normal')),(alignment,wrapped)
 more.hover();page.wait_for_timeout(250)
 assert ui.locator('#__vwb_action_tip').is_visible()
 assert 'ancêtres intermédiaires' in ui.locator('#__vwb_action_tip').inner_text()
 # Let observer cycles run without moving the pointer at widths close to
 # the header's wrapping threshold. The panel must converge, not flicker.
 for width in (1600,1500,1400,1300,1200,1100):
  page.set_viewport_size({'width':width,'height':1000});page.mouse.move(600,200);page.wait_for_timeout(450)
  states=[]
  for _ in range(10):
   states.append(root.evaluate("e=>[e.classList.contains('__vwb_header_wrap'),e.classList.contains('__vwb_header_stack'),Math.round(e.getBoundingClientRect().height)]"));page.wait_for_timeout(50)
  assert len(set(map(tuple,states)))==1,(width,states)
 page.set_viewport_size({'width':1500,'height':1000});page.wait_for_timeout(450)
 more.click();assert ui.locator('.vwb-family-trim-item').count()==50
 ui.locator('.vwb-family-path-footer').wait_for(state='visible')
 assert ui.locator('.vwb-family-path-footer').evaluate('e=>e.parentElement.id')=='__vwb_children_panel'
 panel=ui.locator('#__vwb_children_panel')
 panel.wait_for(state='visible')
 before=panel.evaluate('e=>[e.offsetWidth,e.offsetHeight]')
 more.click();assert 'open' not in (panel.get_attribute('class') or '')
 assert panel.evaluate('e=>[e.offsetWidth,e.offsetHeight]')==before
 page.wait_for_timeout(250)
 more.click();assert ui.locator('.vwb-family-trim-item').count()==50
 assert ui.locator('.vwb-family-pages .vwb-page-button').last.evaluate('e=>getComputedStyle(e).borderRadius')=='8px'
 ui.locator('#__vwb_children_panel .head button').click()
 page.evaluate("testSelect(document.getElementById('fixture').firstElementChild)");page.wait_for_timeout(200)
 chain=ui.locator('.vwb-family-chain');assert chain.is_visible()
 page.evaluate("document.getElementById('fixture').firstElementChild.firstElementChild.style.display='none'")
 chain.click();assert ui.locator('.vwb-family-trim-item').count()==50
 panel.wait_for(state='visible')
 row=ui.locator('.vwb-family-trim-item').first
 assert row.locator('.vwb-family-hidden-reason').count()==1
 assert row.evaluate("e=>e.querySelector('.vwb-trim-label').nextElementSibling.classList.contains('vwb-family-hidden-reason')")
 current=ui.locator('#__vwb_breadcrumbs .__vwb_crumb.current')
 assert current.evaluate("e=>getComputedStyle(e).flexGrow")=='0'
 before=panel.evaluate('e=>[e.offsetWidth,e.offsetHeight]')
 chain.click();assert 'open' not in (panel.get_attribute('class') or '')
 assert '<' in ui.locator('#__vwb_action_tip').inner_text() and '>' in ui.locator('#__vwb_action_tip').inner_text()
 assert ui.locator('#__vwb_action_tip').evaluate("e=>e.classList.contains('show')")
 assert panel.evaluate('e=>[e.offsetWidth,e.offsetHeight]')==before
 page.wait_for_timeout(250)
 page.evaluate("testSelect(document.querySelector('.stress'))");page.wait_for_timeout(200)
 sibling=ui.locator('.vwb-family-siblings');sibling.wait_for(state='visible')
 sibling.hover();page.wait_for_timeout(250)
 assert 'Cliquer pour afficher les frères' in ui.locator('#__vwb_crumb_info').inner_text()
 sibling.click();panel.wait_for(state='visible')
 assert panel.locator('.title').inner_text()=='Éléments frères'
 assert panel.evaluate('e=>getComputedStyle(e).transitionProperty.includes("transform")')
 assert ui.locator('#__vwb_crumb_info').evaluate('e=>getComputedStyle(e).transitionProperty.includes("transform")')
 assert panel.locator('.vwb-sibling-current').count()==1
 assert panel.locator('.vwb-family-trim-item').count()==50
 for index in (1,2,3):
  panel.locator('.vwb-family-trim-item').nth(index).hover();page.wait_for_timeout(250)
  assert ui.locator('#__vwb_crumb_info').evaluate("e=>e.classList.contains('show')"),index
 sibling.click();assert 'open' not in (panel.get_attribute('class') or '')
 assert ui.locator('#__vwb_crumb_info').evaluate("e=>e.classList.contains('show')")
 assert 'Cliquer pour afficher les frères' in ui.locator('#__vwb_crumb_info').inner_text()
 page.wait_for_timeout(250)
 sibling.click();panel.wait_for(state='visible')
 panel.locator('.vwb-family-trim-item').nth(2).click()
 page.wait_for_timeout(200)
 assert 'open' not in (panel.get_attribute('class') or '')
 ui.locator('#__vwb_dom_search').click()
 page.wait_for_function("""()=>{const s=document.querySelector('vwb-isolated-root').shadowRoot;return !s.getElementById('__vwb_dom_search_count').textContent.includes('Indexation')&&s.querySelectorAll('.vwb-dom-tree-row').length>0}""")
 assert ui.locator('.vwb-dom-tree-row').count()<=100
 assert ui.locator('.vwb-dom-pager button').last.evaluate('e=>getComputedStyle(e).borderRadius')=='8px'
 ui.locator('.vwb-dom-pager button').last.click();assert ui.locator('.vwb-dom-tree-row').count()<=100
 assert not errors,errors
 print('PASS bounded breadcrumbs, paginated ancestor popup, DOM paging, tooltip',flush=True)
 b.close()
