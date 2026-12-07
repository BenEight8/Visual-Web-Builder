"""DEV.26: Chromium, HTML and PHP. Actual DOM, menus, branch memory and frame geometry."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=b.new_page(viewport={'width':1520,'height':825});page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><body style="margin:20px"><main id="main"><section id="section"><label id="lbl">Classe <select id="player"><option>Guerrier</option><option>Magicien</option></select></label><div id="hidden" style="display:none"><span id="hidden-child">Hidden</span></div><p id="visible">Alpha text</p><div style="height:1200px"></div><p id="far">Bottom child</p></section></main></body></html>')
  page.evaluate('''()=>{let m=new Map([['__vwb_panel_width_v1','1350']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
  cfg={'panelWidth':1480,'panelHeight':400,'extensionVersion':'1.1.2-dev.26','phpPreview':mode=='php'}
  script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1)
  script=script.replace('  function resetPanelWidth(){','  window.testPanelWidth=setPanelPreferredWidth;\n  function resetPanelWidth(){').replace('  function closeSearch(clearQuery){','  window.testSearchOpen=openSearch;window.testSearchClose=closeSearch;\n  function closeSearch(clearQuery){')
  script=script.replace('isVersion?8000:','isVersion?800:').replace('6500,nextFact','900,nextFact').replace('5200);','650);')
  page.add_script_tag(content=script);page.wait_for_timeout(650)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  root=get('#__vwb_root');u=get('#__vwb_url_dock');z=get('#__vwb_zoom_dock');dom=get('#__vwb_dom_search_panel');crumb=get('#__vwb_breadcrumbs');child=get('#__vwb_children_tree');tip=get('#__vwb_crumb_info');action=get('#__vwb_action_tip');grip=get('#__vwb_width_grip')
  get('#__vwb_dom_search').click();page.wait_for_timeout(250)
  labels=dom.locator('.path').all_text_contents();assert labels.count('option')==2 and 'span#hidden-child' in labels,labels
  arrow=dom.locator('.vwb-dom-tree-toggle[aria-label$="select#player"]');assert arrow.count()==1;assert arrow.evaluate('e=>[e.offsetWidth,getComputedStyle(e).borderTopWidth]')==[25,'1px']
  arrow.click();page.wait_for_timeout(250);assert 'option' not in dom.locator('.vwb-dom-tree-row .path').all_text_contents();arrow.click();page.wait_for_timeout(250);assert dom.locator('.vwb-dom-tree-row .path').all_text_contents().count('option')==2
  dom.locator('input').fill('#player');page.wait_for_timeout(150);assert dom.locator('.vwb-dom-tree-row .path').all_text_contents().count('option')==2
  get('#__vwb_dom_search').click();page.locator('#visible').click();page.wait_for_timeout(100)
  parent=crumb.locator('.__vwb_crumb').filter(has_text='section#section');parent.hover();page.wait_for_timeout(300);assert 'show' in tip.get_attribute('class') and 'section' in tip.inner_text(),tip.get_attribute('class')
  page.evaluate('window.scrollBy(0,20)');page.wait_for_timeout(250);assert 'show' in tip.get_attribute('class'),tip.get_attribute('class')
  parent.click();page.wait_for_timeout(150);toggle=get('#__vwb_child_toggle');toggle.hover();page.wait_for_timeout(200);assert 'descendant' in tip.inner_text() and 'show' in tip.get_attribute('class')
  toggle.click();page.wait_for_timeout(250)
  label=child.locator('.__vwb_child_row').filter(has_text='label#lbl').first;label.locator('.twisty').click();page.wait_for_timeout(280)
  select=child.locator('.__vwb_child_row').filter(has_text='select#player').first;select.locator('.twisty').click();page.wait_for_timeout(280);assert child.locator('.__vwb_child_row').filter(has_text='Magicien').count()==1
  get('#__vwb_children_panel .head button').click();page.wait_for_timeout(250);toggle.click();page.wait_for_timeout(300)
  assert label.locator('.twisty').get_attribute('aria-expanded')=='true';assert select.locator('.twisty').get_attribute('aria-expanded')=='true'
  select.locator('.twisty').click();page.wait_for_timeout(280);get('#__vwb_children_panel .head button').click();page.wait_for_timeout(250);toggle.click();page.wait_for_timeout(300);assert select.locator('.twisty').get_attribute('aria-expanded')=='false';assert page.evaluate("JSON.parse(sessionStorage.getItem('__vwb_child_expansion_v1:'+location.pathname)).length")==1
  get('#__vwb_children_panel .head button').click();page.wait_for_timeout(250)
  # Progressive construction: the same call creates only the first batch.
  counts=page.evaluate('''()=>{testSearchOpen({select:false});let h=document.querySelector('vwb-isolated-root').shadowRoot;return [h.querySelectorAll('.__vwb_search_result').length,h.querySelector('.search-summary').textContent]}''');assert 0<counts[0]<=28,counts
  rows=get('.__vwb_search_result');page.wait_for_timeout(1700);final=rows.count();assert final>500,(counts,final)
  panel=get('#__vwb_search_panel');r=panel.bounding_box();rr=root.bounding_box();assert r['y']>=-1 and r['y']+r['height']<=rr['y']+1,(r,rr)
  for d in (u,z):
   x=d.bounding_box();assert not (r['x']<x['x']+x['width'] and x['x']<r['x']+r['width'] and r['y']<x['y']+x['height'] and x['y']<r['y']+r['height']),(r,x)
  print(mode,'search first',counts[0],'final',final,'bounds',r,flush=True)
  inp=get('#__vwb_search_input');inp.fill('opacity');page.wait_for_timeout(300);assert rows.count()<100 and 'opacity' in panel.inner_text().lower();inp.fill('');page.wait_for_timeout(50);page.evaluate('testSearchClose(false)');n=rows.count();page.wait_for_timeout(350);assert rows.count()==n
  page.evaluate('testPanelWidth(624)');page.wait_for_timeout(500);assert '__vwb_header_stack' in root.get_attribute('class');assert crumb.evaluate('e=>getComputedStyle(e).justifyContent')=='center';assert get('#__vwb_actions').evaluate('e=>getComputedStyle(e).justifyContent')=='safe center'
  # Grip interpolation on class change (real computed geometry).
  trace=grip.evaluate('''async e=>{e.classList.remove('inside');await new Promise(r=>setTimeout(r,250));let a=[parseFloat(getComputedStyle(e).left)];e.classList.add('inside');const end=performance.now()+300;while(performance.now()<end){await new Promise(requestAnimationFrame);a.push(parseFloat(getComputedStyle(e).left))}return a}''');assert any(-7.5<v<-.5 for v in trace),trace
  page.evaluate('testPanelWidth(1350)');page.wait_for_timeout(400)
  category=get('#__vwb_tabs button').first;category.click(button='right');page.wait_for_timeout(300);menu=get('#__vwb_category_menu');assert menu.is_visible();assert menu.evaluate('e=>getComputedStyle(e).backgroundColor')==dom.evaluate('e=>getComputedStyle(e).backgroundColor');assert menu.evaluate('e=>getComputedStyle(e).borderColor')==dom.evaluate('e=>getComputedStyle(e).borderColor');page.mouse.click(10,10)
  version=get('#__vwb_brand_version');version.hover();story=action.locator('.__vwb_version_story_text');story.wait_for(state='visible');assert story.text_content()=='👋😀';sizes=story.evaluate('''async e=>{let a=[];const end=performance.now()+1250;while(performance.now()<end){let r=e.getBoundingClientRect();a.push([r.width,r.height,e.textContent]);await new Promise(requestAnimationFrame)}return a}''');credit=[v for v in sizes if 'Crédits' in v[2]];assert len(credit)>4;lo=min(v[1] for v in credit);hi=max(v[1] for v in credit);assert hi-lo>5 and any(lo+1<v[1]<hi-1 for v in credit),(lo,hi,credit);assert story.evaluate('e=>getComputedStyle(e).textAlign')=='center';page.mouse.move(10,10);page.wait_for_timeout(250);assert 'show' not in action.get_attribute('class')
  assert not errors,errors;print('PASS',mode,'all targeted checks',flush=True);page.close()
 b.close()
